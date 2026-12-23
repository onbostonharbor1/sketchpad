/* figuresNav.js
   ============================================================
   Figures Tab -- Subtab Construction and Navigation
   ============================================================
   Role:
     Owns everything related to building the Figures subtab bar,
     switching between tabs, and managing tab lifecycle (open/close).

   Architectural rules:
     * Does NOT own the TabSpec, init(), restore(), or save().
       Those live in figures.js.
     * Does NOT load categories. That lives in figuresDisplay.js.
     * Does NOT build caption bars or menu items.
       Those live in figuresCommands.js.
     * Reads figuresRegistry via getters from figuresState.js.

   The subtab bar:
     [Categories] [Untitled 1 x] [Untitled 2 x] ...
     Categories is always first and cannot be closed. Each figure
     subtab shows its figure's name and a close mark. The data for
     each subtab is uiState.figures.tabs[tabId]; the active one is
     uiState.figures.activeSubtab.

   What one figure subtab holds (tabState, uiState.figures.tabs[tabId]):
     type              "figure"
     figure            the plain data (figureModel.js)
     instances         one live drawing object per layer, same index
                       as figure.layers (figureLayers.js)
     selectedPoint     the number of the selected green point or weld
                       member, or null (figurePointer.js)
     undo              the undo and redo stacks (figureUndo.js)
     centroidSelected  true while the active layer's diamond is selected
     preview           true while Show All is ticked
     seePoints         true while See points is ticked (every layer's points drawn)
     showTemplates     true while Show Templates is ticked (worklist item 4)
     groupLayers       layers added to the chosen one with Ctrl+click, moved
                       together by the box (figureCentroid.js, TP1)
   All but figure are view state: they would not be saved with the
   figure.

   Exports:
     setFiguresSubtabs()
     renderSubtabs()
     updateFigureButtons()
     setSeePoints(tabId, on)
     switchToCategories()
     switchToFigureTab(tabId)
     openNewFigureTab()
     closeTab(tabId)
     figureTabLabel(tabId)
     updateFigureTabMark(tabId)
     updateSaveKey(tabId)   -- the Save key of the tool row carries a red dot while the figure has unsaved changes, and the figure's...
   ============================================================ */

import { layoutCanvasView } from "/ui/canvasView.js";
import { setCurrentTabId }     from "./figuresState.js";
import { setFiguresCaption }   from "./figuresCommands.js";
import { libraryOf }           from "./figuresSave.js";
import { hostOf, kindOf, leaveUtilitiesEditor } from "./figureHost.js";
import {
  insertLayer,
  setLayerVisible
}                             from "./figureLayers.js";
import { reportError }        from "/ui/errorReport.js";
import { redrawFigure }      from "./figureDraw.js";
import { renderLayerPanel }  from "./figureLayerPanel.js";
import { rememberForUndo, holdUndo, deactivateUndoKeys } from "./figureUndo.js";
import { deactivateFigureInput, ensureWeldNotice } from "./figurePointer.js";
import { deactivateCentroid }    from "./figureCentroid.js";
import {
  createEmptyFigure,
  nextUntitledName,
  nextFigureTabId,
  hasUnsavedChanges, rootFigureOf
}                             from "./figureModel.js";
import { disarmInteractor } from "/ui/interactor.js";
import { weldHandleDrop }   from "./figureWelds.js";
import { uiState }          from "/ui/uiState.js";


import { showElement } from "/ui/visibility.js";
import { setting } from "/ui/settings.js";
/* ============================================================
   setFiguresSubtabs()
   ------------------------------------------------------------
   Puts an empty tab bar (a Bootstrap "nav-tabs" list) into #subtabs.
   renderSubtabs() fills it.
   ============================================================ */
export function setFiguresSubtabs() {

  // The "figure-show" and "figure-close" events (figuresSave.js cannot import this file) are heard in figureHost.js.

  const el = document.getElementById("subtabs");
  if (!el) throw new Error("setFiguresSubtabs: #subtabs not found");

  el.innerHTML = "";

  const bar = document.createElement("ul");
  bar.className = "nav nav-tabs figure-subtabs";
  el.appendChild(bar);

} // end setFiguresSubtabs


/* ============================================================
   renderSubtabs()
   ------------------------------------------------------------
   Rebuilds the whole bar from uiState.figures.tabs. Called on every
   switch, open and close; rebuilding is simpler than patching and
   the bar is small.
   ============================================================ */
export function renderSubtabs() {

  const bar = document.querySelector("#subtabs ul");
  if (!bar) return;

  bar.innerHTML = "";

  const activeTabId = uiState.figures.activeSubtab;

  // Categories tab (always present)
  const catLi  = document.createElement("li");
  catLi.className = "nav-item";

  const catBtn = document.createElement("button");
  catBtn.className  = "nav-link";
  if (activeTabId === "tab-categories" && !uiState.figures.catalog) catBtn.classList.add("active");
  catBtn.textContent = "Categories";
  catBtn.onclick     = () => switchToCategories();

  catLi.appendChild(catBtn);
  bar.appendChild(catLi);

  // Catalog (Build 503): the same list, showing only the figures marked Add to Catalog.
  const catalogLi  = catLi.cloneNode(true);
  const catalogBtn = catalogLi.querySelector("button");
  catalogBtn.textContent = "Catalog";
  catalogBtn.classList.toggle("active", activeTabId === "tab-categories" && !!uiState.figures.catalog);
  catalogBtn.onclick = () => switchToCategories(true);
  bar.appendChild(catalogLi);

  // Figure tabs
  for (const tabId in uiState.figures.tabs) {
    if (tabId === "tab-categories") continue;

    const tab = uiState.figures.tabs[tabId];
    if (hostOf(tab) !== "figures") continue;      // an editor session of Utilities has its subtab there (figureHost.js)

    const li  = document.createElement("li");
    li.className = "nav-item";

    const btn = document.createElement("button");
    btn.className = "nav-link";
    if (activeTabId === tabId) btn.classList.add("active");

    // "a?.b" reads b only if a exists (otherwise gives undefined instead
    // of an error); "x || y" gives y when x is empty. So: the figure's
    // name, else a title, else the tab id without its "tab-" prefix.
    const label = document.createElement("span");
    label.className = "tab-label";
    label.textContent = figureTabLabel(tabId);
    btn.dataset.tabId = tabId;
    btn.appendChild(label);

    const close = document.createElement("span");
    close.textContent   = " ×";
    close.style.cursor  = "pointer";
    close.style.marginLeft = "5px";
    close.onclick = (e) => {
      // The close mark sits inside the tab button. Without this the click
      // would also reach the button and switch to the tab being closed.
      e.stopPropagation();
      closeTab(tabId);
    };
    btn.appendChild(close);

    btn.onclick = () => switchToFigureTab(tabId);

    li.appendChild(btn);
    bar.appendChild(li);
  }

  updateFigureButtons();

} // end renderSubtabs


/* ============================================================
   addCaptionTools(tabId)
   ------------------------------------------------------------
   Puts the figure's tools in the gray caption bar (same row as the
   title and the "v" menu button). Call after setFiguresCaption(),
   which rebuilds the bar.

     left   : Line and Parabola shortcut buttons, after the title
              (Rectangle, Polygon, Ellipse and the curves left the
              caption on 2026-12-02: they head the Insert... panel,
              figureInsertPanel.js)
     right  : "Layer N . Name" and the Show checkbox (filled in by
              figureLayerPanel.js), just left of the "v" button

   The full registry list is the Insert ... panel in the left
   command area (see updateFigureButtons).
   ============================================================ */
function addCaptionTools(tabId) {

  const caption = document.getElementById("caption");
  const btnRow  = caption?.querySelector(".caption-buttons");
  if (!caption || !btnRow) return;

  // ---- left, after the title: Line and Parabola ---------------------------
  const mid = document.createElement("div");
  mid.id = "figureCaptionTools";
  mid.style.cssText = "display:flex; gap:8px;";

  // [button text, registry key, tooltip]
  const tools = [
    ["Line",      "drawLine",  "Insert a line as a new layer"],
    ["Parabola",  "parabola",  "Insert a parabola (curve-stitch between two arms) as a new layer. Its corner is joined: Alt-drag the corner, or right-click its weld mark, to part the arms"]
  ];

  // "const [a, b, c] of list" unpacks each three-element entry into names.
  for (const [label, key, tip] of tools) {
    const b = document.createElement("button");
    b.type = "button";
    b.id = "figureInsert_" + key;     // the tests find the buttons by these ids
    b.setAttribute("aria-label", label);
    // A picture in place of the name (Build 503): a slanting line, or a parabola's curve.
    const path = key === "drawLine" ? "M3 16 L29 3" : "M2 2 Q16 34 30 2";
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 19">'
                + '<path d="' + path + '" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
    b.title = tip;
    b.onclick = () => {
      // One undo step for the insert and, for the Parabola, its joined corner.
      rememberForUndo(tabId);
      holdUndo(tabId, () => {
        insertLayer(tabId, key);
        // The Parabola button's parabola comes with its corner joined (Barry,
        // 2026-12-04): its two corner handles (1, line1_pt2, and 3, line2_pt1)
        // are welded, as if the corner had been dropped on itself. The Draw
        // tab's Parabola and the Insert panel's are not joined.
        if (key === "parabola") {
          const figure = uiState.figures.tabs[tabId].figure;
          weldHandleDrop(tabId, figure.layers.length - 1, 1);
        }
      });
    };
    mid.appendChild(b);
  }
  caption.insertBefore(mid, btnRow);
  ensureWeldNotice();               // the notes' place, its size fixed so a note never moves the canvas

  // ---- right: active layer name and Show checkbox ----------------
  const info = document.createElement("span");
  info.style.cssText = "display:inline-flex; align-items:center; gap:8px; margin-right:10px;";

  const label = document.createElement("span");
  label.id = "figureLayerLabel";       // filled by updateLayerInfo() in figureLayerPanel.js
  info.appendChild(label);

  const showLabel = document.createElement("label");
  showLabel.style.cssText = "display:inline-flex; align-items:center; gap:3px; margin:0;";
  showLabel.title = "Show or hide the active layer while editing. Hidden stitch layers still contribute nails when included in output.";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.id   = "figureLayerShow";
  box.onchange = () => {
    const fig = uiState.figures.tabs[tabId]?.figure;
    if (fig && fig.activeLayer >= 0) setLayerVisible(tabId, fig.activeLayer, box.checked);
  };
  showLabel.appendChild(box);
  showLabel.appendChild(document.createTextNode("Show"));
  info.appendChild(showLabel);

  btnRow.insertBefore(info, btnRow.firstChild);

} // end addCaptionTools


/* ============================================================
   updateFigureButtons()
   ------------------------------------------------------------
   The left command area. Create Figure shows only on the
   Categories tab; the Insert ... panel shows only on a figure
   tab. Both are created by figures.js (setFiguresAction).

   Also wires the Show All checkbox to the active figure and the
   Insert ... panel. It runs on every subtab change, so the
   wiring always points at the figure on screen.
   ============================================================ */
export function updateFigureButtons() {

  const tabId = uiState.figures.activeSubtab;
  // "!!x" turns any value into a plain true or false. live: a figure
  // subtab is showing (not Categories).
  const live  = !!uiState.figures.tabs[tabId]?.figure;

  // Small helper: display "" means the element's normal display,
  // "none" hides it.
  const show = (id, on) => {
    const el = document.getElementById(id);
    if (el) showElement(el, on, "");
  };
  show("createFigureButton", !live);
  show("figureToolRow",      live);
  show("figureShowGroup",    live);
  if (live) updateSaveKey(tabId);

  // Show All checkbox: tabState.preview. redrawFigure reads it.
  const prev = document.getElementById("figurePreviewCheck");
  if (prev) {
    prev.checked = !!uiState.figures.tabs[tabId]?.preview;
    prev.onchange = () => {
      const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      if (!t || !t.figure) return;
      t.preview = prev.checked;
      redrawFigure(uiState.figures.activeSubtab);
    };
  }

  // See points checkbox: tabState.seePoints. redrawFigure reads it;
  // Ctrl+right-click on the canvas flips it too (figurePointer.js).
  const see = document.getElementById("figureSeePointsCheck");
  if (see) {
    see.checked = !!uiState.figures.tabs[tabId]?.seePoints;
    see.onchange = () => setSeePoints(uiState.figures.activeSubtab, see.checked);
  }

  // Show Templates checkbox: tabState.showTemplates. redrawFigure and the
  // nail image read it.
  const tplShow = document.getElementById("figureShowTemplatesCheck");
  if (tplShow) {
    tplShow.checked = !!uiState.figures.tabs[tabId]?.showTemplates;
    tplShow.onchange = () => {
      const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      if (!t || !t.figure) return;
      t.showTemplates = tplShow.checked;
      redrawFigure(uiState.figures.activeSubtab);
    };
  }

  // Curve points checkbox (20 December): tabState.showCurvePoints, off at first.
  // The crossing marks (figureMagic.js) add the chosen layer's curve points while it is ticked.
  const curvePoints = document.getElementById("figureCurvePointsCheck");
  if (curvePoints) {
    curvePoints.checked = !!uiState.figures.tabs[tabId]?.showCurvePoints;
    curvePoints.onchange = () => {
      const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      if (!t || !t.figure) return;
      t.showCurvePoints = curvePoints.checked;
      redrawFigure(uiState.figures.activeSubtab);
    };
  }

} // end updateFigureButtons


/* figureTabLabel(tabId): the text of a figure subtab: the name of the figure the tab holds (the root figure, not
   the container being edited inside it), then " *" while the figure has unsaved changes
   (21 December, as a Draw subtab's label has). Built from the name each time, so the mark is never part of the
   name or of the saved file. */
export function figureTabLabel(tabId) {
  const tab  = uiState.figures.tabs[tabId];
  const name = tab.manifestTitle || rootFigureOf(tab)?.name || tab.title || tabId.replace("tab-", "");
  const marked = tab.figure && hasUnsavedChanges(tab) ? name + " *" : name;
  return (kindOf(tab)?.tabMark || "") + marked;       // a template being edited carries a T (22 December); the kinds are in figureHost.js
} // end figureTabLabel


/* updateFigureTabMark(tabId): sets the figure subtab's label to match whether the figure has unsaved changes. */
export function updateFigureTabMark(tabId) {
  const tab = uiState.figures.tabs[tabId];
  if (!tab || !tab.figure) return;
  const label = document.querySelector(`#subtabs [data-tab-id="${tabId}"] .tab-label`);
  if (label) label.textContent = figureTabLabel(tabId);
} // end updateFigureTabMark


/* updateSaveKey: the Save key of the tool row carries a red dot while the figure has unsaved changes, and the
   figure's subtab label carries " *" (updateFigureTabMark, both from hasUnsavedChanges). */
export function updateSaveKey(tabId) {
  updateFigureTabMark(tabId);
  const saveKey  = document.getElementById("figureSaveKey");
  const tabState = uiState.figures.tabs[tabId];
  if (!saveKey || !tabState || !tabState.figure) return;
  const unsaved = hasUnsavedChanges(tabState);
  saveKey.classList.toggle("unsaved", unsaved);
  saveKey.setAttribute("aria-label", unsaved ? "Save (unsaved changes)" : "Save");
} // end updateSaveKey





/* ============================================================
   setSeePoints(tabId, on)
   ------------------------------------------------------------
   Turns See points on or off for a figure tab (tabState.seePoints),
   keeps the checkbox in step, and redraws. The checkbox and
   Ctrl+right-click both come here.
   ============================================================ */
export function setSeePoints(tabId, on) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;
  tabState.seePoints = on;
  const see = document.getElementById("figureSeePointsCheck");
  if (see) see.checked = on;
  redrawFigure(tabId);
} // end setSeePoints


/* ============================================================
   switchToCategories()
   ------------------------------------------------------------
   Shows the category list (#text) and hides the drawing area, the
   layer strip and the controls.
   ============================================================ */
export function switchToCategories(catalog = false) {
  if (!!uiState.figures.catalog !== catalog) uiState.figures.needsUpdate = true;
  uiState.figures.catalog = catalog;

  setCurrentTabId("tab-categories");
  uiState.figures.activeSubtab = "tab-categories";
  renderSubtabs();

  showElement(document.getElementById("text"), true, "block");

  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, false);

  // The left column belongs to the figure just left (its layer controls); empty it, so Recent, drawn into it
  // when the list loads (renderRecent), does not show beside stale controls (worklist 26).
  const action = document.getElementById("action");
  action.innerHTML = "";
  showElement(action, false);

  setFiguresCaption("Figures", false);

  const btnContainer = document.getElementById("figure-sidebar");
  if (btnContainer) {
    btnContainer.innerHTML  = "";
    showElement(btnContainer, false);
  }

  // Set elsewhere when the saved-figure list has changed; reload it once.
  // import(...).then(...) loads the module and runs the function when ready.
  if (uiState.figures.needsUpdate) {
    uiState.figures.needsUpdate = false;
    import("/ui/figures/figuresDisplay.js").then(m => m.loadFiguresCategories(catalog));
  }

} // end switchToCategories


/* ============================================================
   switchToFigureTab(tabId)
   ------------------------------------------------------------
   Shows one figure: hides the category list, shows the drawing
   area and the layer strip, builds the caption bar and its tools,
   then the layer panel (which also arms the mouse handling) and
   the picture.
   ============================================================ */
export function switchToFigureTab(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState) return;

  setCurrentTabId(tabId);
  uiState.figures.activeSubtab = tabId;
  if (hostOf(tabState) === "figures") renderSubtabs();    // a Utilities session's subtab is built by utilitiesNav.js

  showElement(document.getElementById("text"), false);

  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, true, "flex");

  const sidebar = document.getElementById("figure-sidebar");
  if (sidebar) showElement(sidebar, true, "flex");

  const action = document.getElementById("action");
  showElement(action, true, "block");

  const kind = kindOf(tabState);
  const editingTemplate = !!kind;
  setFiguresCaption(rootFigureOf(tabState).name, true,       // the figure the tab holds, not a container open inside it (22 December)
    editingTemplate ? "(" + kind.label.toLowerCase() + ")" : "",
    editingTemplate ? "A " + kind.label.toLowerCase() + " is open for editing. Figures holding a copy of it are not changed." : "");
  addCaptionTools(tabId);
  updateFigureButtons();     // again: the caption tools exist only now

  // Layer list, controls of the active layer, and the picture.
  renderLayerPanel(tabId);
  redrawFigure(tabId);
  layoutCanvasView();        // this figure's own zoom and position (ui/canvasView.js)

} // end switchToFigureTab


/* ============================================================
   openNewFigureTab()
   ------------------------------------------------------------
   Creates an empty, unnamed figure in a new subtab and shows it.
   The figure lives in uiState.figures.tabs[tabId].figure, so it
   survives switching to another main tab and back.
   ============================================================ */
export function openNewFigureTab() {

  const tabs  = uiState.figures.tabs;
  const tabId = nextFigureTabId(tabs);

  // instances is not set here; insertLayer() creates the array with the
  // first layer. preview is not set either; undefined counts as false.
  tabs[tabId] = {
    type:        "figure",
    figure:      createEmptyFigure(nextUntitledName(tabs)),
    selectedPoint: null,
    centroidSelected: false,   // the active layer's centroid is selected (view state)
    seePoints:        setting("seePointsStart"),  // Settings (S11)
    showTemplates:    true,                       // Show Templates is ticked when a figure opens; Show All is not (worklist item 46)
    groupLayers:      [],                         // Ctrl+click set of layers (TP1)
    weldRing:         null                        // during a handle drag, where it would weld (figureWeldMarks.js)
  };

  switchToFigureTab(tabId);

} // end openNewFigureTab


/* ============================================================
   closeTab(tabId)
   ------------------------------------------------------------
   Throws the figure away (after asking, if it has unsaved changes),
   stops every mouse listener that may belong to it, and shows
   another subtab.
   ============================================================ */
export function closeTab(tabId, { force = false } = {}) {

  // A figure with changes since it was saved (or never saved) asks first,
  // unless the caller has already asked (force: Archive, 13 December).
  const ts = uiState.figures.tabs[tabId];
  if (!force && ts && hasUnsavedChanges(ts) &&
      !window.confirm("\"" + rootFigureOf(ts).name + "\" has changes that are not saved. Close it anyway?")) {
    return;
  }

  const returnTab = ts && ts.returnTab;     // "utilities" for a figure opened from Utilities (17 December)
  const inUtilities = hostOf(ts) === "utilities";     // an editor session shown by a Utilities subtab (Build 528)
  delete uiState.figures.tabs[tabId];
  delete uiState.canvasView.views["figures/" + tabId];   // a new figure that reuses the id starts fitted
  disarmInteractor();
  deactivateFigureInput();
  deactivateCentroid();
  deactivateUndoKeys();

  if (inUtilities) {
    leaveUtilitiesEditor();
    // Back to the template list; the bar is rebuilt without the session's subtab.
    import("/ui/utilities/utilitiesNav.js").then((nav) => nav.switchUtilityTab("tab-artifacts"));
    return;
  }

  if (uiState.figures.activeSubtab === tabId) {
    if (returnTab === "utilities") {
      // Loaded here, not imported: setUI.js imports the figure tab, which imports this file.
      import("/ui/setUI.js").then(({ setUI }) => setUI("utilities"));
    } else {
      switchToCategories();
    }
  } else {
    renderSubtabs();
  }

} // end closeTab
