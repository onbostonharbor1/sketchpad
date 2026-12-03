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
     FIGURE   Save, Save As... (figuresSave.js); Copy, Archive, Reset
              (Archive and Reset need a saved figure); Show Script
              (grayed: not built yet)
     LAYER    Layer...  opens the layer menu for the active layer
              (figureLayerMenu.js: Colour, Keep on top, scaffold, print,
              Break apart, Delete layer). Right-clicking a layer number
              opens the same menu.
     VIEW     Step through the drawing; Show nail spacing problems
     PRINT    Print size...  print width, nail diameter, clearance: the
              values saved with the figure (figurePrintSizeDialog.js);
              Print template...; Save template as one SVG...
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
import { spacingProblems, printTemplate, saveOneSheetSVG, toUnits, unitName } from "./figurePrint.js";
import { openLayerMenu }          from "./figureLayerMenu.js";
import { openPrintSizeDialog }    from "./figurePrintSizeDialog.js";
import { menuManager }              from "/ui/menuManager.js";
import { makeHelpItem, makeNotesItem } from "/ui/menuCmds.js";
import { setCommandsButtonLabel, setCommandsButtonHandler } from "/ui/commandsButton.js";
import { showOffcanvas } from "/ui/offcanvas.js";
import { formatRebuildReportShared } from "/ui/rebuildSync.js";
import { nodeRebuildAndValidateManifests } from "/ui/nodeLayer.js";
import { openHelpHomeOverlay }      from "/ui/help.js";
import { uiState }                  from "/ui/uiState.js";
import { redrawFigure }                    from "./figureDraw.js";
import { saveFigureTab, saveFigureAs, isSavedFigure, copyFigureTab, resetFigureTab, archiveFigureTab } from "./figuresSave.js";
import { hasUnsavedChanges }       from "./figureModel.js";


/* ============================================================
   wireFiguresCommandsButton()
   ------------------------------------------------------------
   The Commands button at the top left opens a slide-in panel
   ("offcanvas", a Bootstrap term) for things that belong to the
   Figures tab as a whole, not to one figure:
     Rebuild & Validate  asks the Node service to rebuild every
                         manifest, then reloads this tab
     Help                closes the panel and opens the help overlay
     Editing, for every figure (2026-12-02; before, caption menu items):
       Print units       inches or millimetres, for Print size... and
                         the printed cover sheet
       Hit radius        how close a points-mode click must be (px)
       Weld snap radius  how close a dropped handle must land to weld (px)
     Each is written to uiState.figures the moment it changes (no OK);
     a number out of range is named in red and the old value put back.
   ============================================================ */
export function wireFiguresCommandsButton() {

  setCommandsButtonHandler(() => {
    showOffcanvas({
      title: "Figures Commands",
      // buildBody is called with the panel's body element once the
      // panel exists; it fills the body and wires the buttons.
      buildBody(offcanvasBodyEl) {

        offcanvasBodyEl.innerHTML = `
          <div class="cmdButtonRow">
            <button id="figuresRebuildValidateButton" class="cmdButton" type="button">
              Rebuild &amp; Validate
            </button>
          </div>
          <div class="cmdButtonRow">
            <button id="figuresHelpButton" class="cmdButton" type="button">
              Help
            </button>
          </div>
          <div class="buttonSeparator"></div>
          ${editingSettingsHtml()}
          <div class="buttonSeparator"></div>
          <div id="figuresRebuildReport"></div>
        `;
        wireEditingSettings();

        document.getElementById("figuresRebuildValidateButton")
          .addEventListener("click", async () => {
            const out = document.getElementById("figuresRebuildReport");
            out.textContent = "Running Global Rebuild...";

            const report = await nodeRebuildAndValidateManifests();

            // import() inside a function loads the module only when it is
            // needed, here only after a rebuild. It also avoids an import
            // loop at load time (figures.js imports this file).
            const { syncSystemStateAfterRebuild } = await import("/ui/rebuildSync.js");
            await syncSystemStateAfterRebuild();

            const { initFiguresTab } = await import("./figures.js");
            await initFiguresTab(false);

            out.textContent = formatRebuildReportShared(report);
          });

        document.getElementById("figuresHelpButton")
          .addEventListener("click", () => {
            const closeBtn = document.querySelector('[data-bs-dismiss="offcanvas"]');
            if (closeBtn) closeBtn.click();
            openHelpHomeOverlay();
          });
      }
    });
  });

} // end wireFiguresCommandsButton


/* editingSettingsHtml: the Editing section of the Commands panel, filled
   with the current values. */
function editingSettingsHtml() {
  const units = uiState.figures.printUnits === "mm" ? "mm" : "in";
  return `
    <div id="figuresEditingSettings" style="padding:0 6px">
      <div><b>Editing</b> <span style="color:#777">(every figure)</span></div>
      <div style="margin-top:8px">Print units</div>
      <label><input type="radio" name="figuresPrintUnits" value="in" ${units === "in" ? "checked" : ""} /> inches</label>
      <label style="margin-left:12px"><input type="radio" name="figuresPrintUnits" value="mm" ${units === "mm" ? "checked" : ""} /> millimetres</label>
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

  // Units change what the ruler guides show, so an open figure is redrawn.
  document.querySelectorAll("input[name='figuresPrintUnits']").forEach((radio) => {
    radio.onchange = () => {
      uiState.figures.printUnits = radio.value;
      const tabId = uiState.figures.activeSubtab;
      if (uiState.figures.tabs[tabId]?.figure) redrawFigure(tabId);
    };
  });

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

  // Not built yet: shown grayed out so the menu has its final shape.
  const later = (label) => ({
    label,
    disabled: true,
    tooltip:  "Not available yet",
    onClick:  () => {}
  });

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
    tooltip:  "Colour, keep on top, scaffold, print, break apart, delete. Right-clicking a layer number opens the same menu.",
    onClick:  () => {
      // The caption's "v" button, so the layer menu opens where this one was.
      const anchor = [...document.querySelectorAll("#caption .caption-buttons button")]
        .find((button) => button.textContent.trim() === "v");
      if (anchor) openLayerMenu(uiState.figures.activeSubtab, anchor, false);
    }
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

  // Print aids (Phase 9, figurePrint.js).
  const fig0 = ts0 && ts0.figure;
  const spacingItem = {
    label:    (ts0 && ts0.showSpacing ? "Hide" : "Show") + " nail spacing problems",
    disabled: !fig0,
    tooltip:  "Rings in red every pair of nails closer than the nail diameter plus clearance.",
    onClick:  () => {
      const id = uiState.figures.activeSubtab;
      const ts = activeTab();
      if (!ts) return;
      ts.showSpacing = !ts.showSpacing;
      if (ts.showSpacing) {
        const r = spacingProblems(ts);
        window.alert(r.message);
        if (!r.ok) ts.showSpacing = false;
      }
      redrawFigure(id);
    }
  };
  const printItem = {
    label:    "Print template...",
    disabled: !(fig0 && fig0.scale),
    tooltip:  "Opens the template at true size, one sheet per page, with a calibration line. Needs the print width set (Print size...).",
    onClick:  () => printTemplate(uiState.figures.activeSubtab)
  };
  const svgItem = {
    label:    "Save template as one SVG...",
    disabled: !(fig0 && fig0.scale),
    tooltip:  "The whole template at true size in one SVG file, to tile by hand. Nails can be coloured in turn.",
    onClick:  () => saveOneSheetSVG(uiState.figures.activeSubtab)
  };
  // Print width, nail diameter and clearance: the values saved with the figure.
  const scaleText = fig0 && fig0.scale ? toUnits(fig0.scale * 100) + " " + (uiState.figures.printUnits === "mm" ? "mm" : "in") + " per 100 px" : "not set";
  const printSizeItem = {
    label:    "Print size...",
    disabled: !fig0,
    tooltip:  "Print width, nail diameter and clearance, in " + unitName() + " (units: Figures Commands). Scale now: " + scaleText + ".",
    onClick:  () => openPrintSizeDialog(uiState.figures.activeSubtab)
  };

  return [
    await makeHelpItem("figures", null),
    await makeNotesItem(null, title),
    { heading: "Figure" },
    saveItem,
    saveAsItem,
    copyItem,
    archiveItem,
    resetItem,
    later("Show Script"),
    { heading: "Layer" },
    layerItem,
    { heading: "View" },
    stepItem,
    spacingItem,
    { heading: "Print" },
    printSizeItem,
    printItem,
    svgItem
  ];

} // end getFiguresCaptionMenuItems

// end figuresCommands.js
