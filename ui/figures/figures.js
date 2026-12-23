/* figures.js
   ============================================================
   Figures Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Figures tab. Owns exactly
     three things:

       1. FiguresTabSpec -- the object consumed by setUI.js to
          drive tab activation (init / restore / save).

       2. Lifecycle functions -- initFiguresTab().

       3. UI region setup -- setFiguresAction(), setFiguresText(),
          setFiguresSketchpad().

   What does NOT live here:
     * Subtab construction and navigation    -> figures/figuresNav.js
     * Category loading and figure loading   -> figures/figuresDisplay.js
     * Shared module-level state variables   -> figures/figuresState.js
     * The figure data model                 -> figures/figureModel.js
     * Commands button and caption bar       -> figures/figuresCommands.js
     * Layers: insert, select, delete, hide  -> figures/figureLayers.js
     * Drawing the figure                    -> figures/figureDraw.js
     * Layer strip, controls, arming         -> figures/figureLayerPanel.js
     * Break apart                           -> figures/figureBreakApart.js
     * Points (green points, weld members)   -> figures/figurePoints.js
     * Points along a layer's lines          -> figures/figureNails.js
     * Mouse and keys                        -> figures/figurePointer.js
     * Undo and redo                         -> figures/figureUndo.js
     * Moving and turning a whole layer      -> figures/figureCentroid.js
     * Welds: making them (clicks, drops)    -> figures/figureWelds.js
     * Welds: the data                       -> figures/figureWeldModel.js
     * Welds: partners following a move      -> figures/figureWeldMove.js
     * Welds: the plus marks                 -> figures/figureWeldMarks.js
     * The layer transform (the math)        -> draw/drawTransform.js

   How the files depend on each other (an arrow means "imports"):

     figures.js       -> figuresCommands, figuresState, figuresNav, figuresDisplay
     figuresNav       -> figuresState, figuresCommands, figureLayers, figureDraw,
                         figureLayerPanel, figurePointer, figureCentroid, figureModel
     figuresCommands  -> figureLayers, figureDraw, figureBreakApart, figurePoints,
                         figureModel, figuresSave
     figuresDisplay   -> figuresState, figuresSave
     figuresSave      -> figureLayers, figureDraw, figureModel, figuresState
     figureLayers     -> figureDraw, figureLayerPanel, figurePoints, figurePointer,
                         figureCentroid, figureWelds, figureWeldMove
     figureLayerPanel -> figureLayers, figureDraw, figurePointer, figureCentroid
     figureBreakApart -> figureLayers
     figureDraw       -> figurePoints, figureCentroid, figureWeldMarks
     figurePointer    -> figurePoints, figureWelds
     figureCentroid   -> figureWeldMove
     figurePoints     -> figureWeldModel
     figureWelds      -> figureDraw, figurePoints, figureWeldModel, figureWeldMove
     figureWeldMove   -> figureDraw, figurePoints, figureWeldModel
     figureWeldMarks  -> figureWeldModel
     Some of these go round in a loop (figureLayers and figureLayerPanel
     import each other; figureDraw -> figureCentroid -> figureWeldMove ->
     figureDraw). That is safe here: each imported function is only
     called inside a function body, after every module has loaded.
     figureModel, figuresState: no imports at all.

   Where the figure's state lives:
     uiState.figures = {
       activeSubtab: "tab-categories" or "tab-figure-N",
       tabs: {
         "tab-categories": { type: "categories" },
         "tab-figure-1":   { type: "figure", figure, instances, mode,
                             selectedPoint, centroidSelected, preview }
       },
       hitRadius: 5,     how close a click must be to pick a point (px)
       saved: null       reserved for the TabSpec save/restore pattern
     }
     Because it is all in uiState, a figure survives switching to
     another main tab and back with no saving needed (CLAUDE.md:
     "state is written through immediately").
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { insertLayer } from "./figureLayers.js";
import { breakApartLayer } from "./figureBreakApart.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import { openInsertPanel } from "./figureInsertPanel.js";
import { openTemplatePanel } from "./figureTemplatePanel.js";
import { runDocumentTool } from "./figuresCommands.js";
import { manifest }                  from "/ui/manifest.js";
import {
  setFiguresCaption,
  wireFiguresCommandsButton
}                                    from "/ui/figures/figuresCommands.js";
import {
  resetFiguresState,
  setCurrentTabId
}                                    from "/ui/figures/figuresState.js";
import {
  setFiguresSubtabs,
  renderSubtabs,
  switchToCategories,
  switchToFigureTab,
  openNewFigureTab
}                                    from "/ui/figures/figuresNav.js";
import { loadFiguresCategories }     from "/ui/figures/figuresDisplay.js";
import { openSavedFigure }           from "/ui/figures/figuresSave.js";
import { leaveUtilitiesEditor }      from "/ui/figures/figureHost.js";
import { showWeldNotice }            from "/ui/figures/figurePointer.js";
import { insertTemplate }             from "/ui/figures/figureTemplates.js";


import { showElement } from "/ui/visibility.js";
/* ============================================================
   FiguresTabSpec
   ------------------------------------------------------------
   setUI.js activates every main tab through one of these. Its
   decision order: if the tab needs an update, init(true); else if
   it was saved, restore; else init(false). Figures keeps its state
   in uiState (see above), uiState.figures.saved stays null, and setUI
   therefore always calls init(), which itself shows whatever subtab was
   active last; so it needs no restore. (The save() hooks went on
   7 December, S10: nothing ever called them.)
   ============================================================ */
export const FiguresTabSpec = {
  theme: "theme-figures",

  init: initFiguresTab,

  action:    setFiguresAction,
  subtabs:   setFiguresSubtabs,
  caption:   setFiguresCaption,
  text:      setFiguresText,
  sketchpad: setFiguresSketchpad
};


/* ============================================================
   initFiguresTab(restored)
   ------------------------------------------------------------
   Called every time the Figures tab is shown. Rebuilds the tab's
   screen regions and returns to the subtab that was active.
   ============================================================ */
export function initFiguresTab(restored = false) {

  // A guard only: uiState.js already declares uiState.figures with these
  // same values (CLAUDE.md: every global value is declared in its state
  // object), so this block does not normally run. "!uiState.figures" is
  // true only if that declaration were ever removed.
  if (!uiState.figures) {
    uiState.figures = {
      activeSubtab: "tab-categories",
      tabs: {
        "tab-categories": { type: "categories" }
      },
      hitRadius: 5,
      snapRadius: 10,
      saved: null
    };
  }

  leaveUtilitiesEditor();    // an editor session shown by a Utilities subtab is not a Figures subtab (Build 528)

  setCommandsButtonLabel("Figures Commands");
  wireFiguresCommandsButton();

  setFiguresAction();
  setFiguresSubtabs();
  setFiguresCaption();
  setFiguresText();
  setFiguresSketchpad();

  loadFiguresCategories(uiState.figures.catalog === true);

  renderSubtabs();

  const activeId = uiState.figures.activeSubtab;

  // Go back to the figure that was showing, if it still exists.
  if (activeId && activeId !== "tab-categories") {
    if (uiState.figures.tabs[activeId]) {
      switchToFigureTab(activeId);
    } else {
      switchToCategories();
    }
  } else {
    switchToCategories(uiState.figures.catalog === true);
  }

  // Home asked for a saved figure (uiState.launch, set by homeNav.js).
  consumeLaunchIfForFigures();

  // Register with the manifest system once, so a Rebuild & Validate
  // re-runs this init. A function is an object in JavaScript, so it can
  // carry a property (_registered) that remembers it was done.
  if (!initFiguresTab._registered) {
    manifest.register("figures", () => initFiguresTab(false));
    initFiguresTab._registered = true;
  }

} // end initFiguresTab


/* buildEditorRegions: the left-side tools and the canvas an editor session needs, for a host other than the
   Figures tab (a Utilities subtab, figureHost.js). The caption, strip and controls are built by switchToFigureTab. */
export function buildEditorRegions() {
  setFiguresAction();
  setFiguresSketchpad();
} // end buildEditorRegions


/* ============================================================
   consumeLaunchIfForFigures()
   ------------------------------------------------------------
   If Home launched this tab for a saved figure, clears the launch
   request and opens the figure. figurePath looks like
   "/figures/<category>/<file>.json". Utilities > Templates > Edit sends
   "/templates/<category>/<file>.json": the template opens as a figure of
   its own, with a note (TP10).
   ============================================================ */
function consumeLaunchIfForFigures() {

  const launch = uiState.launch;
  if (!launch.pending || launch.targetTab !== "figures") return;

  const parts = String(launch.figurePath || "").split("/");     // "", "figures", category, file
  const fromUtilities = launch.sourceTab === "utilities";      // closing the figure returns there (17 December)
  const markReturn = (tabId) => {
    if (fromUtilities && uiState.figures.tabs[tabId]) uiState.figures.tabs[tabId].returnTab = "utilities";
  };
  const objectKey    = launch.sourceType === "object" ? launch.registryKey : null;
  const objectParams = launch.objectParams;
  launch.pending     = false;
  launch.sourceTab   = null;
  launch.targetTab   = null;
  launch.sourceType  = null;
  launch.figurePath  = null;
  launch.registryKey = null;
  launch.objectParams = null;

  // Draw's Break apart: the open object as a new figure, broken apart into its pieces, each a layer with handles (13 December).
  if (objectKey) {
    openNewFigureTab();
    const tabId = uiState.figures.activeSubtab;
    insertLayer(tabId, objectKey, { params: objectParams });
    breakApartLayer(tabId);
    return;
  }

  // "/artifact/<choice>": a built-in artifact, as a new figure holding it (Edit in Utilities).
  if (parts.length === 3 && parts[1] === "artifact") {
    openNewFigureTab();
    const tabId = uiState.figures.activeSubtab;
    insertTemplate(tabId, decodeURIComponent(parts[2]));
    markReturn(tabId);
    showWeldNotice("A new figure holding the artifact. Save as template keeps it in the catalog.");
    return;
  }
  if (parts.length !== 4 || (parts[1] !== "figures" && parts[1] !== "templates")) {
    throw new Error("consumeLaunchIfForFigures: bad figure path: " + parts.join("/"));
  }

  // Alerts by itself if it cannot open.
  openSavedFigure(parts[2], parts[3], parts[1]).then((tabId) => {
    if (tabId) markReturn(tabId);
    if (tabId && parts[1] === "templates") {
      showWeldNotice("Editing the template " + parts[2] + "/" + parts[3].replace(/\.json$/i, "") +
                     ". Figures that already hold a copy keep their copy; Save As makes a variant.");
    }
  });

} // end consumeLaunchIfForFigures


/* ============================================================
   UI Region Setup Functions
   ============================================================ */

/* ------------------------------------------------------------
   The Figures left side (20 December: two rows, Barry chose them)
   ------------------------------------------------------------
   Under the Commands button, in the permanent #button div:
     the tool row    small keys with tooltips: Insert ..., Template...,
                     then Save, Undo, Redo and Nails. Save carries
                     a red dot while the figure has unsaved changes.
     the Show group  a box titled Show with four tick boxes: All (every
                     layer at full strength), Points, Templates and Curve
                     points (the places on a fan's stitched curve where a
                     Line can be joined, off at first)
     Create Figure   on the Categories subtab only
   Built once here; updateFigureButtons() (figuresNav.js) shows them per
   subtab and keeps the tick boxes and the Save dot in step. Every element
   carries the class "tab-extra", so clearDivs() removes them when another
   main tab is shown (CLAUDE.md: #button is permanent).
   ------------------------------------------------------------ */

// The pictures on the tool keys: SVG paths in a 20 by 20 box, drawn in the text colour.
const TOOL_PICTURES = {
  insert:   "M3 3h14v14H3z M10 6v8 M6 10h8",
  template: "M3 5h14v10H3z",
  save:     "M4 3h10l3 3v11H4z M7 3v5h6V3 M7 17v-5h7v5",
  undo:     "M8 5L4 9l4 4 M4 9h8a4 4 0 0 1 0 8H9",
  redo:     "M12 5l4 4-4 4 M16 9H8a4 4 0 0 0 0 8h3",
  nails:    "M5 5h.1 M10 5h.1 M15 5h.1 M5 10h.1 M10 10h.1 M15 10h.1 M5 15h.1 M10 15h.1 M15 15h.1"
};


/* toolKey: one small key of the tool row, with its picture, its tooltip and the name a screen reader says. */
function toolKey(id, picture, name, tooltip, onClick) {
  const key = document.createElement("button");
  key.type = "button";
  key.id = id;
  key.className = "figure-tool-key";
  key.title = tooltip;
  key.setAttribute("aria-label", name);
  // The template picture is drawn dashed, like a guide.
  const dash = picture === "template" ? ' stroke-dasharray="2 2"' : "";
  const width = picture === "nails" ? 3 : 1.6;     // the nails are fat dots
  key.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="' + TOOL_PICTURES[picture] +
                  '" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round"' +
                  ' stroke-linejoin="round" fill="none"' + dash + '/></svg>';
  key.onclick = onClick;
  return key;
} // end toolKey


/* showTickBox: one labelled tick box of the Show group. */
function showTickBox(id, text, tooltip) {
  const label = document.createElement("label");
  label.title = tooltip;
  const tickBox = document.createElement("input");
  tickBox.type = "checkbox";
  tickBox.id = id;
  label.appendChild(tickBox);
  label.appendChild(document.createTextNode(" " + text));
  return label;
} // end showTickBox


/* setFiguresAction: builds the tool row, the Show group and Create Figure under the Commands button. */
function setFiguresAction() {
  // Built once: a restore finds them already there.
  if (document.getElementById("createFigureButton")) return;

  const buttonDiv = document.getElementById("button");
  if (!buttonDiv) return;

  // The tool row. Each key acts on the figure showing when it is pressed.
  const toolRow = document.createElement("div");
  toolRow.id = "figureToolRow";
  toolRow.className = "tab-extra";
  toolRow.append(
    toolKey("figureInsertPictures", "insert", "Insert ...",
            "Insert ...: add an object as a new layer, from a panel of pictures",
            () => openInsertPanel(uiState.figures.activeSubtab)),
    toolKey("figureTemplateButton", "template", "Template...",
            "Template...: add a guide, an artifact or a saved template",
            () => openTemplatePanel(uiState.figures.activeSubtab)),
    toolKey("figureSaveKey",  "save",  "Save",  "Save the figure (a red dot: unsaved changes)", () => runDocumentTool("save")),
    toolKey("figureUndoKey",  "undo",  "Undo",  "Undo (Ctrl+Z)",                                () => runDocumentTool("undo")),
    toolKey("figureRedoKey",  "redo",  "Redo",  "Redo (Ctrl+Y)",                                () => runDocumentTool("redo")),
    toolKey("figureNailsKey", "nails", "Nails", "See the nail image, size it against a ruler, and save it for Snagit",
            () => runDocumentTool("nails"))
  );
  // A small gap between the insert keys and the document keys.
  toolRow.children[1].classList.add("figure-tool-gap");
  buttonDiv.appendChild(toolRow);

  // The Show group: a titled box of four tick boxes, wired in figuresNav.js.
  const showGroup = document.createElement("fieldset");
  showGroup.id = "figureShowGroup";
  showGroup.className = "tab-extra";
  const title = document.createElement("legend");
  title.textContent = "Show";
  showGroup.append(
    title,
    showTickBox("figurePreviewCheck", "All",
                "Show hidden layers at full strength, for comparison. Nails previews the actual output."),
    showTickBox("figureSeePointsCheck", "Points",
                "Draw every visible layer's points (nails) on top of its lines, so you can see where a weld can go. " +
                "Ctrl+right-click on the canvas ticks and unticks it"),
    showTickBox("figureShowTemplatesCheck", "Templates",
                "Show the guides and templates in every display, printing and the nail image, as grey lines. Unticked, none show"),
    showTickBox("figureCurvePointsCheck", "Curve points",
                "Mark the places on the chosen layer's stitched curve where a Line can be joined (small diamonds)")
  );
  buttonDiv.appendChild(showGroup);

  // Create Figure: the Categories subtab only.
  const create = document.createElement("button");
  create.id          = "createFigureButton";
  create.className   = "cmdButton tab-extra";
  create.type        = "button";
  create.textContent = "Create Figure";
  create.onclick     = openNewFigureTab;   // the function itself, not a call: run on click
  buttonDiv.appendChild(create);

} // end setFiguresAction

// The #text region holds the category list. A placeholder until
// loadFiguresCategories() fills it.
function setFiguresText() {
  const el = document.getElementById("text");
  if (el) el.innerHTML = "Loading categories...";
} // end setFiguresText

// Moves the one shared drawing canvas (window.drawCanvas, used by
// every tab) into this tab's #sketchpad region, unless it is already
// there.
function setFiguresSketchpad() {
  const sketchpad = document.getElementById("sketchpad");
  const canvas    = window.drawCanvas;

  if (sketchpad && canvas && !sketchpad.contains(canvas)) {
    sketchpad.appendChild(canvas);
    showElement(canvas, true, "block");
  }
} // end setFiguresSketchpad
