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
     templateLines     true while Template lines is ticked (TP8)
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
   ============================================================ */

import { setCurrentTabId }     from "./figuresState.js";
import { TEMPLATE_CHOICES, ARTIFACT_CHOICES, insertTemplate } from "./figureTemplates.js";
import { fillCatalogOptions } from "./figureTemplateCatalog.js";
import { setFiguresCaption }   from "./figuresCommands.js";
import {
  insertableGroups,
  insertLayer,
  insertContainer,
  setLayerVisible
}                             from "./figureLayers.js";
import { menuManager }        from "/ui/menuManager.js";
import { manifest }           from "/ui/manifest.js";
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
  hasUnsavedChanges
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
let figureShowWired = false;     // the listener below is added once

export function setFiguresSubtabs() {

  // figuresSave.js asks for a figure to be shown (after Save, or opening a
  // saved one) with this event, because it cannot import this file.
  if (!figureShowWired) {
    figureShowWired = true;
    document.addEventListener("figure-show", (e) => {
      if (uiState.figures.tabs[e.detail.tabId]) switchToFigureTab(e.detail.tabId);
    });
    // 13 December: Archive closes the figure's tab (figuresSave.js asks, then sends this).
    document.addEventListener("figure-close", (e) => {
      closeTab(e.detail.tabId, { force: e.detail.force === true });
    });
  }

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
  if (activeTabId === "tab-categories") catBtn.classList.add("active");
  catBtn.textContent = "Categories";
  catBtn.onclick     = () => switchToCategories();

  catLi.appendChild(catBtn);
  bar.appendChild(catLi);

  // Figure tabs
  for (const tabId in uiState.figures.tabs) {
    if (tabId === "tab-categories") continue;

    const tab = uiState.figures.tabs[tabId];

    const li  = document.createElement("li");
    li.className = "nav-item";

    const btn = document.createElement("button");
    btn.className = "nav-link";
    if (activeTabId === tabId) btn.classList.add("active");

    // "a?.b" reads b only if a exists (otherwise gives undefined instead
    // of an error); "x || y" gives y when x is empty. So: the figure's
    // name, else a title, else the tab id without its "tab-" prefix.
    const label = document.createElement("span");
    label.textContent = tab.manifestTitle || tab.figure?.name || tab.title || tabId.replace("tab-", "");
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

     middle : Line and Parabola shortcut buttons, and Template...
              (Rectangle, Polygon, Ellipse and the curves left the
              caption on 2026-12-02: they head the Insert... panel,
              figureInsertPanel.js)
     right  : "Layer N . Name" and the Show checkbox (filled in by
              figureLayerPanel.js), just left of the "v" button

   The full registry list is the Insert Object list in the left
   command area (see updateFigureButtons).
   ============================================================ */
function addCaptionTools(tabId) {

  const caption = document.getElementById("caption");
  const btnRow  = caption?.querySelector(".caption-buttons");
  if (!caption || !btnRow) return;

  // ---- middle: Line, Parabola, Template... -----------------------------
  const mid = document.createElement("div");
  mid.id = "figureCaptionTools";
  mid.style.cssText = "display:flex; gap:8px; flex-grow:1; justify-content:center;";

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
    b.textContent = label;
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
  // Templates: guide shapes to draw against (figureTemplates.js).
  const tpl = document.createElement("select");
  tpl.id = "figureTemplateSelect";
  tpl.title = "Insert a guide (lines to draw against) or an artifact (a template other layers attach to by being dropped on it)";
  const options = (list) => list.map((c) => "<option value='" + c.value + "'>" + c.label + "</option>").join("");
  tpl.innerHTML = "<option value=''>Template...</option>" +
    "<optgroup label='Guides'>" + options(TEMPLATE_CHOICES) + "</optgroup>" +
    "<optgroup label='Artifacts'>" + options(ARTIFACT_CHOICES) + "</optgroup>";
  setTimeout(fillCatalogOptions, 0); // TP6: the template catalog, its own group (once the pulldown is on the page)
  tpl.onchange = () => {
    const choice = tpl.value;
    tpl.value = "";
    if (choice) insertTemplate(tabId, choice);
  };
  mid.appendChild(tpl);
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
  showLabel.title = "Show or hide the active layer while editing. The final drawing always shows everything.";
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
   Categories tab; the Insert Object list shows only on a figure
   tab. Both are created by figures.js (setFiguresAction).

   Also wires the Show All checkbox to the active figure and the
   Insert Object menu. It runs on every subtab change, so the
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
  show("figureBr1",          !live);
  show("figureInsertMenu",   live);
  show("figureInsertPictures", live);
  show("figureBr2",          live);
  show("figurePreviewLabel",  live);
  show("figureBrPreview",     live);
  show("figureSeePointsLabel", live);
  show("figureBrSeePoints",    live);
  show("figureTemplateLinesLabel", live);
  show("figureBrTemplateLines",    live);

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

  // Template lines checkbox: tabState.templateLines (TP8). redrawFigure and
  // the nail image read it.
  const lines = document.getElementById("figureTemplateLinesCheck");
  if (lines) {
    lines.checked = !!uiState.figures.tabs[tabId]?.templateLines;
    lines.onchange = () => {
      const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      if (!t || !t.figure) return;
      t.templateLines = lines.checked;
      redrawFigure(uiState.figures.activeSubtab);
    };
  }

  // Insert Object: a menu of groups that pull off to the right (S26). A
  // group of one object is that object, on the top level.
  const insertMenu = document.getElementById("figureInsertMenu");
  if (!insertMenu) return;
  // The saved figures for the Container submenu are read in advance (savedFigureItems),
  // so the menu opens at once; the list is the one read the last time the buttons updated.
  savedFigureItems(tabId).then((list) => { savedFigureCache = list; });
  insertMenu.onclick = () => {
    if (!live) return;
    const item = (obj) => ({ label: obj.name, key: obj.key, onClick: () => insertLayer(tabId, obj.key) });
    const items = insertableGroups().map((group) =>
      group.objects.length === 1 ? item(group.objects[0])
                                 : { label: group.title, submenu: group.objects.map(item) });
    // A container: a saved figure placed as one unit (17 December, stage 3).
    if (savedFigureCache.length) items.push({ label: "Container", submenu: savedFigureCache });
    menuManager.open(items, insertMenu, { opensRight: true });
  };

} // end updateFigureButtons


// The last list read by savedFigureItems (menu items for each saved figure).
let savedFigureCache = [];

/* savedFigureItems(tabId)
   The saved figures of the figures library as menu items (Insert Object >
   Container). Picking one inserts a copy of it as a container (insertContainer,
   figureLayers.js). Read from the manifest, as the template catalog is. */
async function savedFigureItems(tabId) {
  let items;
  try { items = await manifest.get("figures"); } catch (err) { return []; }
  const cats = manifest.getRegistry("figures") || [];
  const out = [];
  cats.forEach((category, i) => {
    for (const e of (items[i] || [])) {
      const title = e.title || e.filename || e.path;
      out.push({
        label: category + " / " + title,
        onClick: () => insertSavedFigure(tabId, category, e.path, title)
      });
    }
  });
  return out;
} // end savedFigureItems


/* insertSavedFigure(tabId, category, path, title)
   Fetches a saved figure file and inserts a copy of it as a container. */
async function insertSavedFigure(tabId, category, path, title) {
  let source;
  try {
    const res = await fetch("/figures/" + encodeURIComponent(category) + "/" + encodeURIComponent(path), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    source = await res.json();
    if (!Array.isArray(source?.layers)) throw new Error("the file is not a figure");
  } catch (err) {
    reportError("Inserting container " + category + "/" + path, err, "file:/figures/" + category + "/" + path);
    window.alert("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return;
  }
  insertContainer(tabId, source, title);
} // end insertSavedFigure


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
export function switchToCategories() {

  setCurrentTabId("tab-categories");
  uiState.figures.activeSubtab = "tab-categories";
  renderSubtabs();

  showElement(document.getElementById("text"), true, "block");

  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, false);

  showElement(document.getElementById("action"), false);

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
    import("/ui/figures/figuresDisplay.js").then(m => m.loadFiguresCategories());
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
  renderSubtabs();

  showElement(document.getElementById("text"), false);

  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, true, "flex");

  const sidebar = document.getElementById("figure-sidebar");
  if (sidebar) showElement(sidebar, true, "flex");

  const action = document.getElementById("action");
  showElement(action, true, "block");

  setFiguresCaption(tabState.figure.name, true);
  addCaptionTools(tabId);
  updateFigureButtons();     // again: the caption tools exist only now

  // Layer list, controls of the active layer, and the picture.
  renderLayerPanel(tabId);
  redrawFigure(tabId);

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
    groupLayers:      []                          // Ctrl+click set of layers (TP1)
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
      !window.confirm("\"" + ts.figure.name + "\" has changes that are not saved. Close it anyway?")) {
    return;
  }

  delete uiState.figures.tabs[tabId];
  disarmInteractor();
  deactivateFigureInput();
  deactivateCentroid();
  deactivateUndoKeys();

  if (uiState.figures.activeSubtab === tabId) {
    switchToCategories();
  } else {
    renderSubtabs();
  }

} // end closeTab
