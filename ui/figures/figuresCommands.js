/* figuresCommands.js
   ============================================================
   Figures Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Figures Commands" side panel and the caption bar
     (title plus the "⋯" menu) for a figure subtab.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is figures.js.
     * Does NOT build subtabs or switch them. That is figuresNav.js.

   Caption menu, top to bottom, in groups under headings (2026-12-02;
   it was one flat list of 23):
     Help, Notes          the shared items every tab has; grayed when
                          there is nothing to show
     EDIT     Undo, Redo (figureUndo.js, Phase A4); grayed when there
              is nothing to undo or redo
     Open in VS Code (the saved figure's file, figures/<category>/<name>.json;
              grayed until saved) comes right after Edit Manifest (29 December 2026)
     FIGURE   Save, Save As... (figuresSave.js);
              Archive, Reset
              (Archive and Reset need a saved figure)
     LAYER    Layer...  opens the layer menu for the active layer
              (figureLayerMenu.js: Color,
              Break apart, Delete layer). Right-clicking a layer number
              opens the same menu.
     VIEW     Step through the drawing
     (Save image for Snagit... left this menu on 27 December: the Nails
              key's preview, figureNailPreview.js, saves the nail image at a set
              size. It had replaced Print size, Print template, Save template
              as one SVG and the nail spacing check on 2026-12-02.)
   Delete selected point left the menu: the Delete key does it.

   The caption bar itself also carries the Line and Parabola buttons
   and the active layer's name and Show checkbox. Those are added by
   addCaptionTools() in figuresNav.js after setFiguresCaption() has
   built the bar.

   Exports:
     runDocumentTool(name)        a key of the Figures tool row: save, undo, redo, nails
     wireFiguresCommandsButton()
     setFiguresCaption(title, withMenu)
     getFiguresCaptionMenuItems(title)
   ============================================================ */

import { setChainSteps } from "./figureChain.js";
import { checkMatches } from "./figureMatch.js";
import { toggleWeldPanel } from "./figureWeldPanel.js";
import { startStepping } from "/ui/draw/drawStep.js";
import { setCaptionBar }            from "/ui/caption.js";
import { openNailPreview }        from "./figureNailPreview.js";
import { openLayerMenu }          from "./figureLayerMenu.js";
import { menuManager }              from "/ui/menuManager.js";
import { makeHelpItem, makeNotesItem, makeOpenInVsCodeItem } from "/ui/menuCmds.js";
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
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { nodeDispatch } from "/ui/nodeLayer.js";
import { reportError } from "/ui/errorReport.js";


/* runDocumentTool: one of the document keys of the tool row (Save, Undo, Redo, Nails;
   figures.js setFiguresAction), run on the figure showing when the key is pressed. */
export function runDocumentTool(name) {
  const tabId = uiState.figures.activeSubtab;
  if (!uiState.figures.tabs[tabId]?.figure) return;
  const actions = {
    save:  saveFigureTab,
    undo:  undoFigure,
    redo:  redoFigure,
    nails: openNailPreview      // the nail image under a ruler (figureNailPreview.js)
  };
  actions[name](tabId);
} // end runDocumentTool


/* ============================================================
   wireFiguresCommandsButton()
   ------------------------------------------------------------
   The Commands panel (setCommandsPanel in commandsButton.js:
   Rebuild & Validate, Help) with a section of its own:
     Editing, for every figure (2026-12-02; before, caption menu items):
       Hit radius        how close a click must be to a point (px)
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
    settingsHtml: figuresPanelHtml,
    wireExtra:    () => { wireEditingSettings(); wireFiguresPanelButtons(); }
  });

} // end wireFiguresCommandsButton


/* figuresPanelHtml: the Commands panel for Figures: Save, Save As..., Duplicate Figure, Insert Figure...; then Save as template... and Add to Catalog (or Remove from Catalog); then the Editing
   settings; Archive or Delete last. The buttons follow the open figure. */
function figuresPanelHtml() {
  const ts0 = uiState.figures.tabs[uiState.figures.activeSubtab];
  const hasFigure = !!(ts0 && ts0.figure);
  const saved = isSavedFigure(ts0);
  const editingTemplate = libraryOf(ts0) === "templates";   // 22 December: Save and Save As say so while a template is open
  const heading = (words) => `<div class="cmdHeading">${words}</div>`;
  const button = (id, label, disabled, tip) =>
    `<div class="cmdButtonRow"><button id="${id}" class="cmdButton" type="button"${disabled ? " disabled" : ""} title="${tip}">${label}</button></div>`;
  return heading("Figure") +
    button("figSave", editingTemplate ? "Save template" : "Save", !hasFigure, "Saves the figure. The first time it asks for a category and a name.") +
    button("figSaveAs", editingTemplate ? "Save template as" : "Save As...", !hasFigure, "Saves the figure under a category and name you choose.") +
    button("figCopy", "Duplicate Figure", !hasFigure, hasFigure ? "Opens a copy of this figure in a new, unsaved subtab named Untitled. The original is untouched." : "No figure is open to copy.") +
    button("figInsertFigure", "Insert Figure...", !hasFigure, "Places a saved figure in this figure as one container. Pick its category, then the figure.") +
    heading("Library") +
    button("figSaveTemplate", "Save as template...", !hasFigure, "Saves this figure into the template catalog (Utilities > Templates).") +
    categoriesButtonHtml(ts0) +
    heading("Welds") +
    chainStepsHtml(ts0) +
    button("figShowWelds", "Show welds", !hasFigure, "Opens a list of this figure's welds beside the canvas: the points each joins, whether it is met, and how it was made. A click on a row selects the weld; Delete removes it.") +
    button("figCheckMatches", "Check matches", !hasFigure, "Looks at every line welded at both ends to another layer's line and names those whose nails do not land on the other line's nails.") +
    editingSettingsHtml() +
    '<div class="buttonSeparator"></div>' +
    button("figArchive", "Archive or Delete", !saved, "Asks whether to move the saved file to the archive folder or delete it, then closes the figure's tab. Edits since the last save are lost.");
} // end figuresPanelHtml




/* categoriesButtonHtml(ts): the button that takes a figure out of Categories or puts it back (worklist 98). It
   starts greyed; showCategoriesButton gives it its wording once the figure's manifest entry has been read. It
   stays greyed, with the reason on hover, for no figure, a template, inside a container (leave it first) and a
   figure not yet saved. */
function categoriesButtonHtml(ts) {
  const figure = ts && ts.figure;
  let reason = "";
  if (!figure)                         reason = "No figure";
  else if (ts.library === "templates") reason = "A template is not listed in Categories";
  else if (ts.editors?.length)         reason = "Leave the container first";
  else if (!isSavedFigure(ts))         reason = "Save the figure first";
  return `<div class="cmdButtonRow"><button id="figCategories" class="cmdButton" type="button" disabled title="${reason}"${reason ? " data-blocked" : ""}>Remove from Categories</button></div>`;
} // end categoriesButtonHtml


/* showCategoriesButton(tabId): reads whether the figure is in Categories and words the button to match:
   "Remove from Categories", or "Add to Categories" for a figure that is in Catalog only. A press writes the
   change to the manifest at once; it is not a change to the figure, so there is nothing to save or undo. */
async function showCategoriesButton(tabId) {
  const button = document.getElementById("figCategories");
  if (!button || button.hasAttribute("data-blocked")) return;
  const figure = uiState.figures.tabs[tabId].figure;
  const manifestPath = "/figures/" + figure.category + "/manifest.json";
  let inCategories;
  try {
    const entries = await fileLayer.loadJSON(manifestPath);
    inCategories = entries.find((e) => e && e.path === figure.name + ".json")?.categories !== false;
  } catch (err) { reportError("Reading " + manifestPath, err); return; }

  button.textContent = inCategories ? "Remove from Categories" : "Add to Categories";
  button.title = inCategories
    ? "Keeps this figure in Catalog only: it leaves Categories and cannot be inserted."
    : "Lists this figure in Categories again, as well as in Catalog, so it can be inserted.";
  button.disabled = false;
  button.onclick = async () => {
    button.disabled = true;
    try {
      const reply = await nodeDispatch("setFigureCategories", { category: figure.category, name: figure.name, inCategories: !inCategories });
      if (reply?.status !== "ok") throw new Error(JSON.stringify(reply));
    } catch (err) {
      showNotice("The figure's listing was not changed.\n\n" + err.message);
    }
    manifest.invalidate("figures");
    uiState.figures.needsUpdate = true;       // Categories and Catalog are read again when next shown
    await showCategoriesButton(tabId);
  };
} // end showCategoriesButton


/* wireFiguresPanelButtons: Remove from Categories and the Save, Save As..., Save as template..., Duplicate Figure, Insert Figure... and
   Archive buttons of the Commands panel. figureLayerPanel.js is loaded when first used, not when this file loads. */
function wireFiguresPanelButtons() {
  const tabId = () => uiState.figures.activeSubtab;
  showCategoriesButton(tabId());
  document.getElementById("figSave")?.addEventListener("click", () => saveFigureTab(tabId()));
  document.getElementById("figSaveAs")?.addEventListener("click", () => saveFigureAs(tabId()));
  document.getElementById("figSaveTemplate")?.addEventListener("click", () => saveAsTemplate(tabId()));
  document.getElementById("figCopy")?.addEventListener("click", () => {
    hideOffcanvas();
    copyFigureTab(tabId());
  });
  document.getElementById("figInsertFigure")?.addEventListener("click", () => {
    hideOffcanvas();
    openInsertFigure(tabId());
  });
  document.getElementById("figChainSteps")?.addEventListener("change", (event) => setChainSteps(tabId(), event.target.checked));
  document.getElementById("figShowWelds")?.addEventListener("click", () => {
    hideOffcanvas();
    toggleWeldPanel();
  });
  document.getElementById("figCheckMatches")?.addEventListener("click", () => {
    hideOffcanvas();
    checkMatches(tabId());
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


/* chainStepsHtml: the Chain Steps tick box (item 148, 26 December). It belongs to the open figure (figure.chainSteps). */
function chainStepsHtml(ts) {
  const has = !!(ts && ts.figure);
  return `
    <div id="figuresChainSteps" style="padding:0 6px">
      <label title="While ticked, Steps changes on welded layers move together"><input id="figChainSteps" type="checkbox"${has && ts.figure.chainSteps ? " checked" : ""}${has ? "" : " disabled"} /> Chain Steps</label>
      <div style="color:#777; font-size:0.9em">a Steps change reaches every stitch layer welded to this one (this figure)</div>
    </div>`;
} // end chainStepsHtml


/* editingSettingsHtml: the Editing section of the Commands panel, filled
   with the current values. */
function editingSettingsHtml() {
  return `
    <div id="figuresEditingSettings" style="padding:0 6px">
      <div><b>Editing</b> <span style="color:#777">(every figure)</span></div>
      <div style="margin-top:10px">Hit radius
        <input id="figuresHitRadius" type="text" value="${uiState.figures.hitRadius}" style="width:4em" /> px</div>
      <div style="color:#777; font-size:0.9em">how close a click must be to a point (1 to 50)</div>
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
   withMenu - true on a figure subtab: shows the "⋯" menu
   titleNote, titleNoteTip - a note shown after the title with its tooltip (a template being edited: "(template)");
              display only, the title and the figure's name are unchanged

   The menu items are built fresh each time the "⋯" is pressed
   (getFiguresCaptionMenuItems below), so a grayed or enabled item
   always reflects the moment it is opened -- for instance, "Delete
   selected point" is live only if a disc is selected right then.
   ============================================================ */
export function setFiguresCaption(title = "Figures", withMenu = false, titleNote = "", titleNoteTip = "") {

  setCommandsButtonLabel("Figures Commands");

  const caption = {
    targetId: "caption",
    title,
    titleNote,
    titleNoteTip,
    // "a ? b : c" is if-else as an expression: a function on a figure
    // subtab, null (no menu button) on the Categories subtab.
    onMenu: withMenu ? async (anchor) => {
      const items = await getFiguresCaptionMenuItems(title);
      menuManager.open(items, anchor);
    } : null
  };
  setCaptionBar(caption);
  uiState.extraCommands = withMenu ? figureCommandList : null;     // the Commands panel's buttons, for the command search

} // end setFiguresCaption


/* figureCommandList: the Commands panel's commands of the open figure, for the command search (ui/commandSearch.js):
   the same actions as the buttons, with the heading the panel gives them as the path. */
function figureCommandList() {
  const tabId = () => uiState.figures.activeSubtab;
  const ts0 = uiState.figures.tabs[tabId()];
  const hasFigure = !!(ts0 && ts0.figure);
  const saved = isSavedFigure(ts0);
  const command = (path, label, disabled, onClick) => ({ path, label, disabled, onClick });
  return [
    command("Figure", "Save", !hasFigure, () => saveFigureTab(tabId())),
    command("Figure", "Save As...", !hasFigure, () => saveFigureAs(tabId())),
    command("Figure", "Duplicate Figure", !hasFigure, () => copyFigureTab(tabId())),
    command("Figure", "Insert Figure...", !hasFigure, () => openInsertFigure(tabId())),
    command("Library", "Save as template...", !hasFigure, () => saveAsTemplate(tabId())),
    command("Welds", "Show welds", !hasFigure, () => toggleWeldPanel()),
    command("Welds", "Check matches", !hasFigure, () => checkMatches(tabId())),
    command("", "Archive or Delete", !saved, () => archiveFigureTab(tabId()))
  ];
} // end figureCommandList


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
  // The layer menu for the active layer, opened under the "⋯" button.
  const layerItem = {
    label:    "Layer...",
    disabled: !(ts0 && ts0.figure && ts0.figure.activeLayer >= 0),
    tooltip:  "Color, break apart, delete. Right-clicking a layer number opens the same menu.",
    onClick:  () => {
      // The caption's "⋯" button, so the layer menu opens where this one was.
      const anchor = document.querySelector("#caption .caption-menu-button");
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

  const resetItem = {
    label:    "Reset",
    disabled: !(isSavedFigure(ts0) && hasUnsavedChanges(ts0)),
    tooltip:  "Goes back to the last saved version, discarding changes since.",
    onClick:  () => resetFigureTab(uiState.figures.activeSubtab)
  };

  return [
    await makeHelpItem("figures", null),
    await makeNotesItem(null, title),
    makeEditManifestItem(() => editFigureManifest(ts0, uiState.figures.activeSubtab), !isSavedFigure(ts0)),
    // Open in VS Code is under Edit manifest (worklist item 253, 29 December 2026).
    makeOpenInVsCodeItem({ scriptPath: isSavedFigure(ts0) ? "/figures/" + ts0.figure.category + "/" + ts0.figure.name + ".json" : "" }),
    { heading: "Edit" },
    undoItem,
    redoItem,
    { heading: "Figure" },
    resetItem,
    { heading: "Layer" },
    layerItem,
    { heading: "View" },
    stepItem
  ];

} // end getFiguresCaptionMenuItems

// end figuresCommands.js
