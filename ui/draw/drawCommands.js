/* drawCommands.js
   ============================================================
   Draw Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Draw Maintenance" side panel and the caption bar
     (title plus the "⋯" menu) for a Draw subtab. What the menu items
     do is in drawActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is draw.js.
     * Does NOT render objects or build subtabs: drawRunner.js, drawNav.js.

   Caption menu, top to bottom: Help, Notes, Edit Manifest, Duplicate,
   Reset Parameters, Sweep settings, Animate, Step; then Save Secondary and Archive Secondary (a saved setting).
   Draw Maintenance panel (off-screen, Commands button): Do not use in
   Figures for the open object; Save as PNG, Save as Pattern, Save as
   Secondary (an object) and Delete Secondary (grayed on an object).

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
import { armInteractor } from "/ui/interactor.js";
import { isNotInFigures, setNotInFigures } from "/ui/draw/drawNotes.js";

/* openRegistryKey: the registry key of the object open in Draw, or null. */
function openRegistryKey() {
  const info = uiState.draw.tabs?.[uiState.draw.activeSubtab];
  return info?.drawRegistry ? registryKeyOf(info.drawRegistry) : null;
} // end openRegistryKey
import { setCaptionBar } from "/ui/caption.js";
import { makeHelpItem, makeNotesItem, makeShowScriptItem, makeEditManifestItem } from "/ui/menuCmds.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { fileLayer } from "/ui/fileLayer.js";
import { manifest } from "/ui/manifest.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { drawUndoMenuItems, undoDraw, redoDraw } from "/ui/draw/drawUndo.js";
import { toolKey, toolRow, wordKey } from "/ui/toolKeys.js";
import { uiState } from "/ui/uiState.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { createPngFromActiveDrawObject, createPatternFromActiveDrawObject, copyActiveDrawObject, resetActiveDrawObject, saveActiveDrawObjectAsSecondary, saveActiveSecondaryObject, archiveActiveSecondaryObject, deleteActiveSecondaryObject } from "./drawActions.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes


/* panelMenuContext: the id and category the save actions need (the same two
   fields the caption menu passes), from the object open in Draw. Null when no object is open. */
function panelMenuContext() {
  const key = openRegistryKey();
  const entry = key ? window.drawRegistry[key] : null;
  if (!entry) return null;
  return { id: entry.id || entry.name, category: entry.category || "uncategorized" };
} // end panelMenuContext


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
      const secondary = !!uiState.draw.tabs?.[uiState.draw.activeSubtab]?.secondary;
      return `<label class="cmdCheckRow" title="Leave this object out of the Insert ... panel in Figures. Figures that already use it still open.">` +
             `<input type="checkbox" id="drawNotInFigures"${checked}> Do not use in Figures</label>` +
             `<div class="buttonSeparator"></div>` +
             `<div class="cmdButtonRow"><button id="drawSavePng" class="cmdButton" type="button">Save as PNG</button></div>` +
             `<div class="cmdButtonRow"><button id="drawSavePattern" class="cmdButton" type="button">Save as Pattern</button></div>` +
             `<div class="cmdButtonRow"><button id="drawSaveSecondary" class="cmdButton" type="button"${secondary ? " disabled" : ""}>Save as Secondary</button></div>` +
             `<div class="cmdButtonRow"><button id="drawDeleteSecondary" class="cmdButton" type="button"${secondary ? "" : " disabled"}` +
             ` title="${secondary ? "Delete these saved settings for good (file, picture and list entry)" : "Open a saved setting (the > beside an object's picture) to delete it"}">Delete Secondary</button></div>`;
    },
    wireExtra: () => {
      const box = document.getElementById("drawNotInFigures");
      const key = openRegistryKey();
      if (box && key) box.addEventListener("change", () => setNotInFigures(key, box.checked));
      const context = panelMenuContext();
      if (!context) return;
      document.getElementById("drawSavePng")?.addEventListener("click", () => createPngFromActiveDrawObject(context));
      document.getElementById("drawSavePattern")?.addEventListener("click", () => createPatternFromActiveDrawObject(context));
      document.getElementById("drawSaveSecondary")?.addEventListener("click", () => saveActiveDrawObjectAsSecondary(context));
      document.getElementById("drawDeleteSecondary")?.addEventListener("click", () => deleteActiveSecondaryObject());
    }
  });

} // end wireDrawCommandsButton


/* ============================================================
   editDrawObjectManifest(key)
   ------------------------------------------------------------
   Edit Manifest for one Draw object: its title and status, as the
   Gallery and Patterns items have it. The entry lives in the manifest of
   the object's category folder, drawRegistry/<category>/manifest.json,
   matched by its file name (path). The current title and status are read
   from that file first; if it cannot be read the dialog does not open, so
   a blank status can never be saved over a real one.
   ============================================================ */
async function editDrawObjectManifest(key) {

  const file = window.drawRegistry[key]?.file || "";         // "/drawRegistry/<category>/<key>.js"
  const parts = file.split("/");                             // "", "drawRegistry", category, name.js
  if (parts.length !== 4 || parts[1] !== "drawRegistry") throw new Error("editDrawObjectManifest: no category folder for " + key);
  const category  = parts[2];
  const fileName  = parts[3];
  const basedir   = "drawRegistry/" + category;
  const manifestPath = "/" + basedir + "/manifest.json";

  let entries;
  try { entries = await fileLayer.loadJSON(manifestPath); }
  catch (err) { showNotice("Edit Manifest: cannot read " + manifestPath + ".\n\n" + err.message); return; }
  const item = Array.isArray(entries) ? entries.find(e => e && e.path === fileName) : null;
  if (!item) { showNotice("Edit Manifest: " + fileName + " has no entry in " + manifestPath + ".\nAdd one there, or rebuild the manifests."); return; }

  const ok = await openEditManifestDialog({
    dialogTitle:       "Edit Manifest",
    manifestPath:      manifestPath,
    matchField:        "path",
    matchValue:        fileName,
    fileLabel:         fileName,
    initialTitle:      String(item.title  || ""),
    initialStatus:     String(item.status || ""),
    statusPresets:     ["new", "working", "current", "favorite"],
    allowCustomStatus: true,
    allowClearStatus:  true
  });
  if (!ok) return;

  manifest.invalidate(basedir);
} // end editDrawObjectManifest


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

  const copyItem = {
    label:   "Duplicate",
    onClick: () => copyActiveDrawObject()
  };
  const resetItem = {
    label:   "Reset Parameters",
    onClick: () => resetActiveDrawObject()
  };
  const sweepItem = {
    label:   "Sweep settings...",
    tooltip: "Pictures of the object across a range of one setting; click one to use it.",
    onClick: () => openSweepPanel()
  };
  const animateItem = {
    label:   "Animate...",
    tooltip: "Run the object slowly through a range of one or two settings, in an overlay; use the values of any frame.",
    onClick: () => openAnimatePanel()
  };
  const stepItem = {
    label:   "Step",
    tooltip: "Draw the object one line at a time; the current line is marked in red.",
    onClick: () => startStepping()
  };
  // Break apart (13 December): the object is drawn as its wedges, each sliding along its bisector in this same
  // object (Inverse Star's setApart). Objects without setApart have no Break apart.
  const apartOn = !!entry.params?.apart;
  const apartItem = {
    label:    apartOn ? "Put together" : "Break apart",
    disabled: typeof entry.setApart !== "function",
    tooltip:  apartOn ? "Puts the wedges back into the object." : "Draws the object as its wedges, each sliding along its bisector.",
    onClick:  () => {
      const st = uiState.draw.tabs[uiState.draw.activeSubtab];
      if (!st || !st.drawRegistry || typeof st.drawRegistry.setApart !== "function") return;
      st.drawRegistry.setApart(!st.drawRegistry.params.apart);
      armInteractor(st.drawRegistry);
      st.redrawHandler?.();
    }
  };
  const saveSecondaryItem = {
    label:   "Save Secondary",
    onClick: () => saveActiveSecondaryObject(menuContext)
  };
  const archiveSecondaryItem = {
    label:   "Archive Secondary",
    onClick: () => archiveActiveSecondaryObject(menuContext)
  };

  return [
    await makeHelpItem("draw", null),
    // S31 (6 December): the object's own file in drawRegistry/.
    // Its path (drawRegistry/<category>/<key>.js) is entry.file (drawRegistry.js).
    makeShowScriptItem({ isScript: !!registryKey, scriptPath: registryKey ? (window.drawRegistry[registryKey]?.file || "") : "",
                         filename: entry.name }, showScriptOffcanvas),
    await makeNotesItem(registryKey ? (window.drawRegistry[registryKey]?.file || null) : null, entry.name),
    // Edit Manifest for the open object: its title and status in drawRegistry/<category>/manifest.json.
    ...(registryKey ? [makeEditManifestItem(() => editDrawObjectManifest(registryKey))] : []),
    ...drawUndoMenuItems(uiState.draw.activeSubtab),     // S34: Edit, Undo, Redo
    { heading: "Object" },
    copyItem,
    resetItem,
    sweepItem,
    animateItem,
    stepItem,
    apartItem,
    // A saved setting (secondary) is saved or archived; a primary object is saved as one.
    ...(isSecondary ? [saveSecondaryItem, archiveSecondaryItem] : []),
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
   Builds the Draw tool row under the Commands button when the
   active subtab holds an object. (The parameter controls are put
   into #action by the draw object's own render.)
   ============================================================ */
/* setDrawAction: the Undo and Redo keys, Sweep and Use in figure for the open object; none on Categories. */
export function setDrawAction() {
  if (document.getElementById("drawToolRow")) return;
  const info = uiState.draw.tabs[uiState.draw.activeSubtab];
  const buttonDiv = document.getElementById("buttonExtras");
  if (!buttonDiv || info?.type !== "object") return;

  // Each key acts on the object showing when it is pressed.
  buttonDiv.appendChild(toolRow("drawToolRow", [
    toolKey("drawUndoKey", "undo", "Undo", "Undo (Ctrl+Z)", () => undoDraw(uiState.draw.activeSubtab)),
    toolKey("drawRedoKey", "redo", "Redo", "Redo (Ctrl+Y)", () => redoDraw(uiState.draw.activeSubtab))
  ]));

  buttonDiv.appendChild(wordKey("drawSweepButton", "Sweep",
                                "Small pictures of the object across a range of one or two settings; click one to use it",
                                () => openSweepPanel()));
  buttonDiv.appendChild(wordKey("drawUseInFigureButton", "Use in figure",
                                "Starts a new figure holding this object with its settings", useInFigure));
} // end setDrawAction


/* useInFigure: opens Figures with a new figure holding a copy of the open object and its settings. */
async function useInFigure() {
  const info = uiState.draw.tabs[uiState.draw.activeSubtab];
  const key  = openRegistryKey();
  if (!info?.drawRegistry || !key) return;
  if (isNotInFigures(key)) {
    showNotice("This object is marked Do not use in Figures (Draw Commands).", "news");
    return;
  }
  Object.assign(uiState.launch, {
    pending:      true,
    sourceTab:    "draw",
    targetTab:    "figures",
    sourceType:   "useInFigure",
    registryKey:  key,
    objectParams: structuredClone(info.drawRegistry.params)
  });
  const { setUI } = await import("/ui/setUI.js");
  setUI("figures");
} // end useInFigure

// end drawCommands.js
