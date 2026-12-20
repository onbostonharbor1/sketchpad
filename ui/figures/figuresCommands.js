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
     FIGURE   Save, Save As... (figuresSave.js); Copy;
              Archive, Reset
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
import { nailImage, saveNailImage }          from "./figureImage.js";
import { openLayerMenu }          from "./figureLayerMenu.js";
import { menuManager }              from "/ui/menuManager.js";
import { makeHelpItem, makeNotesItem, makeShowScriptItem } from "/ui/menuCmds.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { setCommandsButtonLabel, setCommandsPanel } from "/ui/commandsButton.js";
import { uiState }                  from "/ui/uiState.js";
import { redrawFigure }                    from "./figureDraw.js";
import { saveFigureTab, saveFigureAs, isSavedFigure, copyFigureTab, resetFigureTab, archiveFigureTab, libraryOf } from "./figuresSave.js";
import { makeEditManifestItem } from "/ui/menuCmds.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { fileLayer } from "/ui/fileLayer.js";
import { manifest } from "/ui/manifest.js";
import { hasUnsavedChanges }       from "./figureModel.js";
import { saveAsTemplate }          from "./figureTemplateCatalog.js";
import { undoFigure, redoFigure, canUndo, canRedo, rememberForUndo } from "./figureUndo.js";
import { hideOffcanvas } from "/ui/offcanvas.js";
import { openInsertFigure } from "./figureInsertFigure.js";


/* ============================================================
   wireFiguresCommandsButton()
   ------------------------------------------------------------
   The Commands panel (setCommandsPanel in commandsButton.js:
   Rebuild & Validate, Help) with a section of its own:
     Editing, for every figure (2026-12-02; before, caption menu items):
       Hit radius        how close a points-mode click must be (px)
       Weld snap radius  how close a dropped handle must land to weld (px)
     Each is written to uiState.figures the moment it changes (no OK);
     a number out of range is named in red and the old value put back.
   ============================================================ */
// Use the same handlers as Commands and the caption menu.
export function addDocumentTools(tabId, host) {
  const row = document.createElement("div");
  row.className = "figure-document-tools tab-extra";
  for (const [name, run] of Object.entries({
    Save:saveFigureTab, Undo:undoFigure, Redo:redoFigure, Copy:copyFigureTab, Nails:previewNails
  })) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.onclick = () => run(tabId);
    row.append(button);
  }
  host.append(row);
}

// Preview and download the very same canvas, even for a nondeterministic object.
function previewNails(tabId) {
  let image;
  try { image = nailImage(uiState.figures.tabs[tabId]); }
  catch (err) { window.alert(err.message); return; }
  if (!image) { window.alert("No nails in this figure."); return; }
  const dialog = document.createElement("dialog");
  dialog.style.cssText = "border:1px solid #abb8c4;border-radius:8px";
  const close = document.createElement("button");
  close.textContent = "Close";
  close.onclick = () => dialog.close();
  const save = document.createElement("button");
  save.textContent = "Save image for Snagit";
  save.onclick = () => saveNailImage(tabId,image);
  image.canvas.style.cssText = "display:block;max-width:80vw;max-height:72vh;object-fit:contain";
  dialog.append(image.nails + " nails · " + image.canvas.width + " × " + image.canvas.height + " px ", save, close, image.canvas);
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

// Bind the Commands button to the active Figures subtab.
export function wireFiguresCommandsButton() {

  setCommandsPanel({
    title:    "Figures Commands",
    idPrefix: "figures",
    refreshTab: async () => {
      // Imported here: figures.js imports this file.
      const { initFiguresTab } = await import("./figures.js");
      await initFiguresTab(false);
    },
    settingsHtml: figuresPanelHtml,
    wireExtra:    () => { wireEditingSettings(); wireFiguresPanelButtons(); }
  });

} // end wireFiguresCommandsButton


/* figuresPanelHtml: the Commands panel for Figures (11 December): the Editing
   settings, then Save, Save As..., Save as template... and Archive, which
   left the figure caption. Their buttons follow the open figure. */
function figuresPanelHtml() {
  const ts0 = uiState.figures.tabs[uiState.figures.activeSubtab];
  const hasFigure = !!(ts0 && ts0.figure);
  const saved = isSavedFigure(ts0);
  const button = (id, label, disabled, tip) =>
    `<div class="cmdButtonRow"><button id="${id}" class="cmdButton" type="button"${disabled ? " disabled" : ""} title="${tip}">${label}</button></div>`;
  const membership = hasFigure && !ts0.editors?.length && ts0.library !== "templates"
    ? '<label><input type="checkbox" id="figCatalog" '+(ts0.figure.catalog ? "checked" : "")+'> Add to Catalog</label>' : "";
  return editingSettingsHtml() + membership +
    '<div class="buttonSeparator"></div>' +
    button("figSave", "Save", !hasFigure, "Saves the figure. The first time it asks for a category and a name.") +
    button("figSaveAs", "Save As...", !hasFigure, "Saves the figure under a category and name you choose.") +
    button("figSaveTemplate", "Save as template...", !hasFigure, "Saves this figure into the template catalog (Utilities > Templates).") +
    button("figInsertFigure", "Insert Figure...", !hasFigure, "Places a saved figure in this figure as one container. Pick its category, then the figure.") +
    button("figCompare","Compare Figures...",!hasFigure,"Overlay another open Figure or the last saved version.") +
    button("figArchive", "Archive", !saved, "Moves the saved file to the archive folder and closes the figure's tab. Edits since the last save are lost.");
} // end figuresPanelHtml




/* wireFiguresPanelButtons: the Save, Save As..., Save as template... and Archive buttons of the Commands panel. */
function wireFiguresPanelButtons() {
  const tabId = () => uiState.figures.activeSubtab;
  document.getElementById("figCatalog")?.addEventListener("change", async e => {
    const id = tabId(), ts = uiState.figures.tabs[id];
    rememberForUndo(id);
    if (e.target.checked) ts.figure.catalog = true;
    else delete ts.figure.catalog;
    const {renderLayerPanel} = await import("./figureLayerPanel.js");
    renderLayerPanel(id);
  });
  document.getElementById("figSave")?.addEventListener("click", () => saveFigureTab(tabId()));
  document.getElementById("figSaveAs")?.addEventListener("click", () => saveFigureAs(tabId()));
  document.getElementById("figSaveTemplate")?.addEventListener("click", () => saveAsTemplate(tabId()));
  document.getElementById("figInsertFigure")?.addEventListener("click", () => {
    hideOffcanvas();
    openInsertFigure(tabId());
  });
  document.getElementById("figCompare")?.addEventListener("click", async () => {
    const id=tabId();
    hideOffcanvas();
    const {compareFigures}=await import("./figureCompare.js");
    compareFigures(id);
  });
  document.getElementById("figArchive")?.addEventListener("click", () => archiveFigureTab(tabId()));
} // end wireFiguresPanelButtons


/* editFigureManifest(ts): Edit Manifest for a saved figure. Its entry is in
   <figures or templates>/<category>/manifest.json, matched by file name. */
async function editFigureManifest(ts, tabId) {

  const root      = libraryOf(ts);
  const category  = ts.figure.category;
  const fileName  = ts.figure.name + ".json";
  const basedir   = root + "/" + category;
  const manifestPath = "/" + basedir + "/manifest.json";

  let entries;
  try { entries = await fileLayer.loadJSON(manifestPath); }
  catch (err) { window.alert("Edit Manifest: cannot read " + manifestPath + ".\n\n" + err.message); return; }
  const item = Array.isArray(entries) ? entries.find(e => e && e.path === fileName) : null;
  if (!item) { window.alert("Edit Manifest: " + fileName + " has no entry in " + manifestPath + ".\nAdd one there, or rebuild the manifests."); return; }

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

  // 13 December: the tab shows the manifest title after an edit (the file name stays the figure's name).
  // Read the saved entry again, store the title on the tab, and ask figuresNav.js to redraw the tabs.
  try {
    const fresh = await fileLayer.loadJSON(manifestPath);
    const saved = Array.isArray(fresh) ? fresh.find(e => e && e.path === fileName) : null;
    if (saved) ts.manifestTitle = String(saved.title || "");
  } catch (err) { /* the tab keeps its name; the manifest itself was saved */ }
  manifest.invalidate(basedir);
  document.dispatchEvent(new CustomEvent("figure-show", { detail: { tabId } }));
} // end editFigureManifest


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
    tooltip:  "Takes back the last change to the figure. Files already written (Save) stay written.",
    onClick:  () => undoFigure(uiState.figures.activeSubtab)
  };
  const redoItem = {
    label:    "Redo (Ctrl+Y)",
    disabled: !canRedo(ts0),
    tooltip:  "Puts back the change Undo took back.",
    onClick:  () => redoFigure(uiState.figures.activeSubtab)
  };

  const hasFigure = !!(ts0 && ts0.figure);
  const copyItem = {
    label:    "Copy",
    disabled: !hasFigure,
    tooltip:  "Opens a copy of this figure in a new subtab. The copy is unsaved.",
    onClick:  () => copyFigureTab(uiState.figures.activeSubtab)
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
    makeEditManifestItem(() => editFigureManifest(ts0, uiState.figures.activeSubtab), !isSavedFigure(ts0)),
    { heading: "Edit" },
    undoItem,
    redoItem,
    { heading: "Figure" },
    copyItem,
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
