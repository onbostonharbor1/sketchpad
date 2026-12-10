/* figuresCommands.js
   ============================================================
   Figures Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Figures Commands" side panel and the caption bar
     (title plus the "v" menu) for a figure subtab.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is figures.js.
     * Does NOT build subtabs or switch them. That is figuresNav.js.

   Caption menu, top to bottom, in groups under headings (2026-12-02;
   it was one flat list of 23):
     Help, Notes          the shared items every tab has; grayed when
                          there is nothing to show
     EDIT     Undo, Redo (figureUndo.js, Phase A4); grayed when there
              is nothing to undo or redo
     FIGURE   Save, Save As... (figuresSave.js); Copy; Flatten into
              artifact... (figureFlatten.js, 2026-12-04); Archive, Reset
              (Archive and Reset need a saved figure); Show Script
              (S31, 6 December: the saved figure's file,
              figures/<category>/<name>.json; grayed until saved)
     LAYER    Layer...  opens the layer menu for the active layer
              (figureLayerMenu.js: Color,
              Break apart, Delete layer). Right-clicking a layer number
              opens the same menu.
     VIEW     Step through the drawing
     IMAGE    Save image for Snagit...  the nails as a large PNG
              (figureImage.js). Replaced Print size, Print template,
              Save template as one SVG and the nail spacing check on
              2026-12-02: Barry sizes and tiles the picture in Snagit.
   Delete selected point left the menu: the Delete key does it.

   The caption bar itself also carries the Line and Parabola buttons
   and the active layer's name and Show checkbox. Those are added by
   addCaptionTools() in figuresNav.js after setFiguresCaption() has
   built the bar.

   Exports:
     wireFiguresCommandsButton()
     setFiguresCaption(title, withMenu)
     getFiguresCaptionMenuItems(title)
   ============================================================ */

import { startStepping } from "/ui/draw/drawStep.js";
import { setCaptionBar }            from "/ui/caption.js";
import { saveNailImage }          from "./figureImage.js";
import { openLayerMenu }          from "./figureLayerMenu.js";
import { canBreakApart, breakApartLayer } from "./figureBreakApart.js";
import { hideOffcanvas }            from "/ui/offcanvas.js";
import { menuManager }              from "/ui/menuManager.js";
import { makeHelpItem, makeNotesItem, makeShowScriptItem } from "/ui/menuCmds.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { setCommandsButtonLabel, setCommandsPanel } from "/ui/commandsButton.js";
import { uiState }                  from "/ui/uiState.js";
import { redrawFigure }                    from "./figureDraw.js";
import { saveFigureTab, saveFigureAs, isSavedFigure, copyFigureTab, resetFigureTab, archiveFigureTab } from "./figuresSave.js";
import { hasUnsavedChanges }       from "./figureModel.js";
import { saveAsTemplate }          from "./figureTemplateCatalog.js";
import { undoFigure, redoFigure, canUndo, canRedo } from "./figureUndo.js";


/* ============================================================
   wireFiguresCommandsButton()
   ------------------------------------------------------------
   The Commands panel (setCommandsPanel in commandsButton.js:
   Rebuild & Validate, Help) with two sections of its own:
     Break apart (10 December, Barry): the chosen layer's Break apart,
       the same command as its layer menu's (breakApartHtml).
     Editing, for every figure (2026-12-02; before, caption menu items):
     Editing, for every figure (2026-12-02; before, caption menu items):
       Hit radius        how close a points-mode click must be (px)
       Weld snap radius  how close a dropped handle must land to weld (px)
     Each is written to uiState.figures the moment it changes (no OK);
     a number out of range is named in red and the old value put back.
   ============================================================ */
export function wireFiguresCommandsButton() {

  setCommandsPanel({
    title:    "Figures Commands",
    idPrefix: "figures",
    refreshTab: async () => {
      // Imported here: figures.js imports this file.
      const { initFiguresTab } = await import("./figures.js");
      await initFiguresTab(false);
    },
    settingsHtml: editingSettingsHtml,
    extraHtml:    breakApartHtml(),
    wireExtra:    () => { wireEditingSettings(); wireBreakApartButton(); }
  });

} // end wireFiguresCommandsButton


/* breakApartHtml: the Break apart button for the Commands panel (Barry, 10 December: the layer menu's
   command, also here, where it is easier to find). Its state is set when the panel opens (wireBreakApartButton). */
function breakApartHtml() {
  return '<div class="cmdButtonRow"><button id="figuresBreakApartButton" class="cmdButton" type="button">Break apart</button></div>';
} // end breakApartHtml


/* wireBreakApartButton: greys the button unless the chosen layer can break apart, and runs the same command as
   the layer menu's when it is pressed (the panel closes first). */
function wireBreakApartButton() {
  const button = document.getElementById("figuresBreakApartButton");
  const tabId  = uiState.figures.activeSubtab;
  button.disabled = !canBreakApart(tabId);
  button.title    = "Replaces the chosen layer with its pieces, each on its own layer. The original is hidden.";
  button.addEventListener("click", () => {
    hideOffcanvas();
    breakApartLayer(tabId);
  });
} // end wireBreakApartButton


/* editingSettingsHtml: the Editing section of the Commands panel, filled
   with the current values. */
function editingSettingsHtml() {
  return `
    <div id="figuresEditingSettings" style="padding:0 6px">
      <div><b>Editing</b> <span style="color:#777">(every figure)</span></div>
      <div style="margin-top:10px">Hit radius
        <input id="figuresHitRadius" type="text" value="${uiState.figures.hitRadius}" style="width:4em" /> px</div>
      <div style="color:#777; font-size:0.9em">how close a points-mode click must be (1 to 50)</div>
      <div style="margin-top:10px">Weld snap radius
        <input id="figuresSnapRadius" type="text" value="${uiState.figures.snapRadius}" style="width:4em" /> px</div>
      <div style="color:#777; font-size:0.9em">how close a dropped handle must land to weld (1 to 50)</div>
      <div id="figuresEditingMessage" style="color:#b00000; margin-top:6px"></div>
    </div>`;
} // end editingSettingsHtml


/* wireEditingSettings: writes each Editing value through as it changes. */
function wireEditingSettings() {

  const message = document.getElementById("figuresEditingMessage");

  // A pixel radius from 1 to 50; anything else is named and put back.
  const wireRadius = (inputId, key, name) => {
    const input = document.getElementById(inputId);
    input.onchange = () => {
      const n = Number(input.value.trim());
      if (input.value.trim() !== "" && Number.isFinite(n) && n >= 1 && n <= 50) {
        uiState.figures[key] = n;
        message.textContent = "";
      } else {
        message.textContent = name + ": a number of pixels from 1 to 50. Kept " + uiState.figures[key] + ".";
        input.value = String(uiState.figures[key]);
      }
    };
  };
  wireRadius("figuresHitRadius",  "hitRadius",  "Hit radius");
  wireRadius("figuresSnapRadius", "snapRadius", "Weld snap radius");

} // end wireEditingSettings


/* ============================================================
   setFiguresCaption(title, withMenu)
   ------------------------------------------------------------
   title    - caption text (default "Figures")
   withMenu - true on a figure subtab: shows the "v" menu

   The menu items are built fresh each time the "v" is pressed
   (getFiguresCaptionMenuItems below), so a grayed or enabled item
   always reflects the moment it is opened -- for instance, "Delete
   selected point" is live only if a disc is selected right then.
   ============================================================ */
export function setFiguresCaption(title = "Figures", withMenu = false) {

  setCommandsButtonLabel("Figures Commands");

  setCaptionBar({
    targetId: "caption",
    title,
    // "a ? b : c" is if-else as an expression: a function on a figure
    // subtab, null (no menu button) on the Categories subtab.
    onMenu: withMenu ? async (anchor) => {
      const items = await getFiguresCaptionMenuItems(title);
      menuManager.open(items, anchor);
    } : null
  });

} // end setFiguresCaption


/* ============================================================
   getFiguresCaptionMenuItems(title)
   ------------------------------------------------------------
   Returns the menu as an array of items. Each item is a plain
   object the shared menuManager understands:
     { label, onClick, disabled?, tooltip? }, or { heading } for a
   group title (see the header for the groups).
   ============================================================ */
export async function getFiguresCaptionMenuItems(title) {

  // The active figure tab, read when the item is clicked.
  const activeTab = () => uiState.figures.tabs[uiState.figures.activeSubtab];

  const ts0 = activeTab();

  const stepItem = {
    label:    "Step through the drawing",
    disabled: !(ts0 && ts0.figure),
    tooltip:  "Draw the figure one line at a time, in drawing order; the current line is marked in red. 'Active layer only' steps just the active layer.",
    onClick:  () => {
      const id = uiState.figures.activeSubtab;
      startStepping({ redraw: () => redrawFigure(id),
                      activeLayer: () => uiState.figures.tabs[id]?.figure?.activeLayer });
    }
  };
  // The layer menu for the active layer, opened under the "v" button.
  const layerItem = {
    label:    "Layer...",
    disabled: !(ts0 && ts0.figure && ts0.figure.activeLayer >= 0),
    tooltip:  "Color, break apart, delete. Right-clicking a layer number opens the same menu.",
    onClick:  () => {
      // The caption's "v" button, so the layer menu opens where this one was.
      const anchor = [...document.querySelectorAll("#caption .caption-buttons button")]
        .find((button) => button.textContent.trim() === "v");
      if (anchor) openLayerMenu(uiState.figures.activeSubtab, anchor, false);
    }
  };

  // Phase A4: undo and redo (figureUndo.js), also Ctrl+Z and Ctrl+Y.
  const undoItem = {
    label:    "Undo (Ctrl+Z)",
    disabled: !canUndo(ts0),
    tooltip:  "Takes back the last change to the figure. Files already written (Save, Flatten) stay written.",
    onClick:  () => undoFigure(uiState.figures.activeSubtab)
  };
  const redoItem = {
    label:    "Redo (Ctrl+Y)",
    disabled: !canRedo(ts0),
    tooltip:  "Puts back the change Undo took back.",
    onClick:  () => redoFigure(uiState.figures.activeSubtab)
  };

  const saveItem = {
    label:   "Save",
    tooltip: "Saves the figure. The first time it asks for a category and a name.",
    onClick: () => saveFigureTab(uiState.figures.activeSubtab)
  };
  const saveAsItem = {
    label:   "Save As...",
    tooltip: "Saves the figure under a category and name you choose.",
    onClick: () => saveFigureAs(uiState.figures.activeSubtab)
  };

  const hasFigure = !!(ts0 && ts0.figure);
  const copyItem = {
    label:    "Copy",
    disabled: !hasFigure,
    tooltip:  "Opens a copy of this figure in a new subtab. The copy is unsaved.",
    onClick:  () => copyFigureTab(uiState.figures.activeSubtab)
  };
  // TP10 (Barry, 9 December): Save as template replaces Flatten into artifact.
  const templateItem = {
    label:    "Save as template...",
    disabled: !hasFigure,
    tooltip:  "Saves this figure into the template catalog (Utilities > Templates), offered in Template... > Templates. The figure is not changed, and the template keeps no link to it.",
    onClick:  () => saveAsTemplate(uiState.figures.activeSubtab)
  };
  const archiveItem = {
    label:    "Archive",
    disabled: !isSavedFigure(ts0),
    tooltip:  "Moves the saved file to the archive folder and removes it from the list. The figure stays open, unsaved.",
    onClick:  () => archiveFigureTab(uiState.figures.activeSubtab)
  };
  const resetItem = {
    label:    "Reset",
    disabled: !(isSavedFigure(ts0) && hasUnsavedChanges(ts0)),
    tooltip:  "Goes back to the last saved version, discarding changes since.",
    onClick:  () => resetFigureTab(uiState.figures.activeSubtab)
  };

  // The nail image for Snagit (figureImage.js).
  const fig0 = ts0 && ts0.figure;
  const imageItem = {
    label:    "Save image for Snagit...",
    disabled: !fig0,
    tooltip:  "Saves the nails as a large PNG (about 4000 pixels across, thin crosshairs) to Downloads, to size and tile in Snagit. Nails coloured in turn.",
    onClick:  () => saveNailImage(uiState.figures.activeSubtab)
  };

  return [
    await makeHelpItem("figures", null),
    await makeNotesItem(null, title),
    { heading: "Edit" },
    undoItem,
    redoItem,
    { heading: "Figure" },
    saveItem,
    saveAsItem,
    copyItem,
    templateItem,
    archiveItem,
    resetItem,
    makeShowScriptItem({ isScript: isSavedFigure(ts0),
                         scriptPath: isSavedFigure(ts0) ? "/figures/" + ts0.figure.category + "/" + ts0.figure.name + ".json" : "",
                         filename: title }, showScriptOffcanvas),
    { heading: "Layer" },
    layerItem,
    { heading: "View" },
    stepItem,
    { heading: "Image" },
    imageItem
  ];

} // end getFiguresCaptionMenuItems

// end figuresCommands.js
