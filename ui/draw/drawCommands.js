/* drawCommands.js
   ============================================================
   Draw Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Draw Maintenance" side panel and the caption bar
     (title plus the "v" menu) for a Draw subtab. What the menu items
     do is in drawActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is draw.js.
     * Does NOT render objects or build subtabs: drawRunner.js, drawNav.js.

   Caption menu, top to bottom: Help, Notes, Save as PNG, Save as
   Pattern, Copy Object, Reset Parameters, Sweep a setting, Animate a setting, Step
   through the drawing; then Save as Secondary (an object) or Save
   Secondary and Archive Secondary (a saved setting); Delete
   Secondary (grayed on an object).

   Exports:
     wireDrawCommandsButton()        the Draw Maintenance panel (with "Do not use in Figures" for the open object)
     setDrawCaption()
     getDrawCaptionMenuItems()
     clearDrawCaption()
     setDrawAction()
   ============================================================ */

import { menuManager } from "/ui/menuManager.js";
import { openSweepPanel } from "/ui/draw/drawSweep.js";
import { openAnimatePanel } from "/ui/draw/drawAnimate.js";
import { startStepping } from "/ui/draw/drawStep.js";
import { registryKeyOf } from "/ui/draw/drawInstance.js";
import { isNotInFigures, setNotInFigures } from "/ui/draw/drawNotes.js";

/* openRegistryKey: the registry key of the object open in Draw, or null. */
function openRegistryKey() {
  const info = uiState.draw.tabs?.[uiState.draw.activeSubtab];
  return info?.drawRegistry ? registryKeyOf(info.drawRegistry) : null;
} // end openRegistryKey
import { setCaptionBar } from "/ui/caption.js";
import { makeHelpItem, makeNotesItem, makeShowScriptItem } from "/ui/menuCmds.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { drawUndoMenuItems } from "/ui/draw/drawUndo.js";
import { uiState } from "/ui/uiState.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { createPngFromActiveDrawObject, createPatternFromActiveDrawObject, copyActiveDrawObject, resetActiveDrawObject, saveActiveDrawObjectAsSecondary, saveActiveSecondaryObject, archiveActiveSecondaryObject, deleteActiveSecondaryObject } from "./drawActions.js";


/* ============================================================
   wireDrawCommandsButton()
   ============================================================ */
/* wireDrawCommandsButton: the Commands button opens the Draw Maintenance panel (setCommandsPanel in commandsButton.js). */
export function wireDrawCommandsButton() {

  setCommandsPanel({
    title:    "Draw Maintenance",
    idPrefix: "draw",
    refreshTab: async () => {
      const { initDrawTab } = await import("/ui/draw/draw.js");
      await initDrawTab(true);
    },
    // "Do not use in Figures" for the object open in Draw (8 December):
    // ticked, the object is left out of Figures' Insert lists; the tick is
    // written to its category's manifest (ui/draw/drawNotes.js). With no
    // object open (the categories page) there is no box.
    settingsHtml: () => {
      const key = openRegistryKey();
      if (!key) return "";
      const checked = isNotInFigures(key) ? " checked" : "";
      return `<label class="cmdCheckRow" title="Leave this object out of Insert Object and Insert... in Figures. Figures that already use it still open.">` +
             `<input type="checkbox" id="drawNotInFigures"${checked}> Do not use in Figures</label>`;
    },
    wireExtra: () => {
      const box = document.getElementById("drawNotInFigures");
      const key = openRegistryKey();
      if (!box || !key) return;
      box.addEventListener("change", () => setNotInFigures(key, box.checked));
    }
  });

} // end wireDrawCommandsButton


/* ============================================================
   setDrawCaption(entry)
   ------------------------------------------------------------
   Builds the full caption bar for a draw object tab.
   Title rule: entry.name
   No prev/next -- Draw uses subtabs, not a linear list.
   ============================================================ */
export function setDrawCaption(entry) {

  if (!entry) {
    clearDrawCaption();
    return;
  }

  const title = entry.name || "(untitled)";

  setCaptionBar({
    targetId: "caption",
    title,

    // No onPrev / onNext -- Draw tab navigation is via subtabs.

    onMenu: async (anchor) => {
      const menuItems = await getDrawCaptionMenuItems(entry);
      menuManager.open(menuItems, anchor);
    }
  });

} // end setDrawCaption


/* ============================================================
   getDrawCaptionMenuItems(entry)
   ------------------------------------------------------------
   Returns the menu as an array of items, one plain object each
   that the shared menuManager understands:
     { label, onClick, disabled?, tooltip? }
   (see the header for the order).
   ============================================================ */
export async function getDrawCaptionMenuItems(entry) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs?.[tabId];

  const menuContext = {
    id:       entry.id       || entry.name,
    category: entry.category || "uncategorized"
  };

  const registryKey = registryKeyOf(entry);
  const isSecondary = !!info?.secondary;

  const savePngItem = {
    label:   "Save as PNG",
    onClick: () => createPngFromActiveDrawObject(menuContext)
  };
  const savePatternItem = {
    label:   "Save as Pattern",
    onClick: () => createPatternFromActiveDrawObject(menuContext)
  };
  const copyItem = {
    label:   "Copy Object",
    onClick: () => copyActiveDrawObject()
  };
  const resetItem = {
    label:   "Reset Parameters",
    onClick: () => resetActiveDrawObject()
  };
  const sweepItem = {
    label:   "Sweep a setting...",
    tooltip: "Pictures of the object across a range of one setting; click one to use it.",
    onClick: () => openSweepPanel()
  };
  const animateItem = {
    label:   "Animate a setting...",
    tooltip: "Run the object slowly through a range of one or two settings, in an overlay; use the values of any frame.",
    onClick: () => openAnimatePanel()
  };
  const stepItem = {
    label:   "Step through the drawing",
    tooltip: "Draw the object one line at a time; the current line is marked in red.",
    onClick: () => startStepping()
  };
  const saveAsSecondaryItem = {
    label:   "Save as Secondary",
    onClick: () => saveActiveDrawObjectAsSecondary(menuContext)
  };
  const saveSecondaryItem = {
    label:   "Save Secondary",
    onClick: () => saveActiveSecondaryObject(menuContext)
  };
  const archiveSecondaryItem = {
    label:   "Archive Secondary",
    onClick: () => archiveActiveSecondaryObject(menuContext)
  };
  const deleteSecondaryItem = {
    label:    "Delete Secondary",
    disabled: !isSecondary,
    tooltip:  isSecondary
      ? "Delete these saved settings for good (file, picture and list entry)"
      : "Open a saved setting (the > beside an object's picture) to delete it",
    onClick:  () => deleteActiveSecondaryObject()
  };

  return [
    await makeHelpItem("draw", null),
    // S31 (6 December): the object's own file in drawRegistry/.
    // Its path (drawRegistry/<category>/<key>.js) is entry.file (drawRegistry.js).
    makeShowScriptItem({ isScript: !!registryKey, scriptPath: registryKey ? (window.drawRegistry[registryKey]?.file || "") : "",
                         filename: entry.name }, showScriptOffcanvas),
    await makeNotesItem(registryKey ? (window.drawRegistry[registryKey]?.file || null) : null, entry.name),
    ...drawUndoMenuItems(uiState.draw.activeSubtab),     // S34: Edit, Undo, Redo
    { heading: "Object" },
    savePngItem,
    savePatternItem,
    copyItem,
    resetItem,
    sweepItem,
    animateItem,
    stepItem,
    // A saved setting (secondary) is saved or archived; a primary object is saved as one.
    ...(isSecondary ? [saveSecondaryItem, archiveSecondaryItem] : [saveAsSecondaryItem]),
    deleteSecondaryItem
  ];

} // end getDrawCaptionMenuItems


/* ============================================================
   clearDrawCaption()
   ============================================================ */
/* clearDrawCaption: empties the caption bar. */
export function clearDrawCaption() {
  const el = document.getElementById("caption");
  if (el) el.innerHTML = "";
} // end clearDrawCaption


/* ============================================================
   setDrawAction()
   ------------------------------------------------------------
   No-op placeholder -- parameter controls are injected directly
   by the draw object's own init()/render().
   ============================================================ */
export function setDrawAction() {
  // Parameter controls are wired by drawRunner / parameterControls.
  // This function exists as the hook consumed by DrawTabSpec and
  // drawNav.switchTab(); it intentionally does nothing here.
} // end setDrawAction

// end drawCommands.js
