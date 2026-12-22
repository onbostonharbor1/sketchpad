/* figureLayerMenu.js
   ============================================================
   Figures Tab -- the Layer Menu
   ============================================================
   Role:
     The things that act on one layer, in one small menu (2026-12-02;
     before then they were in the caption menu):
       Color...                         the system color chooser
       Break apart                      Phase 7c
       Delete layer                     no question since Phase A4:
                                        Ctrl+Z brings the layer back
       Leave family                     a wedge only (20 December): it
                                        gets a family of its own

   Two ways to open it:
     * right-click a layer's number in the strip by the canvas. That
       layer is chosen first, so the menu acts on the layer clicked.
     * caption menu > Layer... opens it for the active layer, under the
       caption's "v" button.

   Every item acts on the active layer, read when the item is clicked.
   The menu is rebuilt each time it opens, so the greyed items are always
   fresh. (Use layer as template and Leave layer out of image were dropped
   on 2026-12-03: templates are artifacts now, Phase A1. Keep this layer
   on top was dropped on 2026-12-04: stacking shows only in Show All,
   Final and the image, and barely matters there. drawOrder stays in the
   figure, so saved figures draw the same.)

   Exports:
     getLayerMenuItems(tabId)
     openLayerMenu(tabId, anchor, opensRight)
   ============================================================ */

import { uiState }                        from "/ui/uiState.js";
import { menuManager }                    from "/ui/menuManager.js";
import { deleteLayer, duplicateLayer, layersOfSet, toggleLayerLocked, toggleLayerSealed } from "./figureLayers.js";
import { canBreakApart, breakApartLayer } from "./figureBreakApart.js";
import { layerLabel, isTemplateLayer }    from "./figureModel.js";
import { enterContainer, leaveContainer, editorDepth } from "./figureEditors.js";
import { showWeldNotice }                 from "./figurePointer.js";
import { weldOf }                         from "./figureWeldModel.js";
import { redrawFigure }                   from "./figureDraw.js";
import { rememberForUndo }                from "./figureUndo.js";
import { renderLayerPanel }               from "./figureLayerPanel.js";
import { familySize, leaveFamily }        from "./figureWedges.js";


/* getLayerMenuItems: the layer menu's items for the active layer of a
   figure tab (a heading naming the layer, then the actions). */
export function getLayerMenuItems(tabId) {

  const tabState    = uiState.figures.tabs[tabId];
  const figure      = tabState && tabState.figure;
  const layerIndex  = figure ? figure.activeLayer : -1;
  const layer       = figure && layerIndex >= 0 ? figure.layers[layerIndex] : null;
  const layerName   = layer?.name || (layer ? (layer.kind === "container" ? (layer.figure?.name || "Container")
                                                          : (layer.params?.title || window.drawRegistry?.[layer.id]?.name || layer.id)) : "");

  const colorItem = {
    label:    "Color...",
    disabled: !layer,
    tooltip:  "The color of this layer's number in the strip.",
    onClick:  () => {
      // The hidden color chooser sits in the layer's row in the strip.
      const n = uiState.figures.tabs[tabId]?.figure?.activeLayer;
      const picker = document.querySelector(
        '#figure-sidebar .figure-layer-row[data-layer="' + n + '"] input[type=color]');
      if (picker) picker.click();
    }
  };

  const breakApartItem = {
    label:    "Break apart",
    disabled: !(layer && layer.kind !== "container" && canBreakApart(tabId)),
    tooltip:  "Replaces this object with its pieces, each on its own layer. The original is hidden.",
    onClick:  () => breakApartLayer(tabId)
  };

  const deleteItem = {
    label:    "Delete layer",
    disabled: !layer,
    tooltip:  "Removes this layer and its points. Welds to other layers keep their other members. Ctrl+Z brings it back.",
    onClick:  () => {
      // Phase A4: with undo there is no question first.
      const f = uiState.figures.tabs[tabId]?.figure;
      if (!f || f.activeLayer < 0) return;
      const name = layerLabel(f, f.activeLayer);
      if (deleteLayer(tabId)) showWeldNotice("Layer " + name + " deleted. Ctrl+Z brings it back.");
    }
  };

  // Pinned weld (12 December as "Lock Weld"; renamed 20 December, so "lock" means only a locked layer):
  // a toggle for the weld that holds the selected point. A pinned weld does not slide (Alt-drag) and
  // Delete does not remove it.
  const selPoint = tabState ? tabState.selectedPoint : null;
  const selWeld  = figure && selPoint !== null && selPoint !== undefined ? weldOf(figure, selPoint) : null;
  const pinItem = {
    label:    (selWeld && selWeld.pinned ? "✓ " : "") + "Pin weld",
    disabled: !selWeld,
    tooltip:  "Pins the weld that holds the selected point: it does not slide, and Delete does not remove it.",
    onClick:  () => {
      const ts = uiState.figures.tabs[tabId];
      const w  = ts && ts.figure && ts.selectedPoint !== null ? weldOf(ts.figure, ts.selectedPoint) : null;
      if (!w) return;
      rememberForUndo(tabId);
      w.pinned = !w.pinned;
      redrawFigure(tabId);
    }
  };

  // Rigid move (13 December, item 4): only for the pieces of a break apart; ticked by default.
  const rigidItem = {
    label:    (layer && layer.rigid !== false ? "✓ " : "") + "Rigid move",
    disabled: !(layer && layer.breakApart),
    tooltip:  "Ticked: moving this piece moves the pieces welded to it by the same amount. Unticked: it moves alone.",
    onClick:  () => {
      const ts = uiState.figures.tabs[tabId];
      const l  = ts?.figure?.layers[ts.figure.activeLayer];
      if (!l || !l.breakApart) return;
      rememberForUndo(tabId);
      l.rigid = l.rigid === false;
      redrawFigure(tabId);
    }
  };

  // Leave family (20 December, worklist item 24): a wedge out of its family, so it can differ
  // while the rest keep changing together. One undo step.
  const leaveFamilyItem = {
    label:    "Leave family",
    disabled: !(layer && layer.wedge && familySize(figure, layer) > 1),
    tooltip:  "Takes this wedge out of its family: its Color, Steps, Line width and size then change on their own, and the others no longer change it.",
    onClick:  () => {
      const ts = uiState.figures.tabs[tabId];
      const l  = ts?.figure?.layers[ts.figure.activeLayer];
      if (!l || !l.wedge || familySize(ts.figure, l) < 2) return;
      rememberForUndo(tabId);
      leaveFamily(ts.figure, l);
      renderLayerPanel(tabId);
      redrawFigure(tabId);
      showWeldNotice("Layer " + layerLabel(ts.figure, ts.figure.activeLayer) + " left its family: it now changes on its own. Ctrl+Z puts it back.");
    }
  };

  // Sealed (15 December): the layer's shape cannot change; only its own
  // transform moves it. Shown in the strip as a square. Undoable.
  const sealedItem = {
    label:    (layer && layer.sealed ? "✓ " : "") + "Sealed",
    disabled: !layer,
    tooltip:  "Ticked: the template's shape is fixed. It has no handles, its own controls are replaced by its operation sliders (scale, translate across and down, rotate), and it moves only by those.",
    onClick:  () => {
      const ts = uiState.figures.tabs[tabId];
      if (ts?.figure) toggleLayerSealed(tabId, ts.figure.activeLayer);
    }
  };

  // Sealed is offered only for templates (16 December): a template is a figure, and the sealed template keeps its shape.
  const items = [
    { heading: layer ? "Layer " + layerLabel(figure, layerIndex) + " · " + layerName : "No layer chosen" },
    colorItem,
    breakApartItem,
    deleteItem,
    pinItem,
    rigidItem
  ];
  if (layer && layer.wedge) items.push(leaveFamilyItem);
  if (isTemplateLayer(layer)) items.push(sealedItem);
  // A locked layer (20 December, Build 506): every item above is greyed out; it can still be
  // duplicated or unlocked.
  if (layer) {
    if (layer.locked) for (const item of items) if (item.onClick) item.disabled = true;
    items.push(
      { label: layersOfSet(uiState.figures.tabs[tabId]).length > 0 ? "Duplicate layers" : "Duplicate layer",     // a set is chosen
        onClick: () => duplicateLayer(tabId) },
      { label: "Rename layer", disabled: !!layer.locked, onClick: () => renameLayerInStrip(tabId, layerIndex, layerName) },
      { label: layer.locked ? "Unlock layer" : "Lock layer", onClick: () => toggleLayerLocked(tabId, layerIndex) }
    );
  }
  // Containers (17 December, stage 5): enter one to change what is inside it; leave to come back out.
  if (layer && layer.kind === "container" && !layer.wedge) {
    items.push({ label: "Enter container", disabled: !!layer.locked,      // a locked container stays shut (Build 506)
                 tooltip: "Opens this container's contents for editing. Leave brings you back out.",
                 onClick: () => enterContainer(tabId, layerIndex) });
  }
  // Edge welds (Barry, 17 December): what a weld from outside may do to the container.
  //   none       nothing: only its own sliders move it, and welded objects follow
  //   translate  a weld may move it (the default for an inserted figure since 22 December)
  //   full       a weld may move, turn and resize it (two welds fit it)
  if (layer?.kind === "container" && !layer.wedge) {
    const current = layer.weldTarget || "none";
    for (const mode of ["none", "translate", "full"]) {
      items.push({
        label:    (current === mode ? "✓ " : "") + "Edge welds · " + mode,
        disabled: !!layer.locked,
        onClick:  () => { rememberForUndo(tabId); layer.weldTarget = mode; renderLayerPanel(tabId); }
      });
    }
  }
  if (editorDepth(tabState) > 0) {
    items.push({ label: "Leave container", tooltip: "Back out of the container being edited, to the figure it sits in.",
                 onClick: () => leaveContainer(tabId) });
  }
  return items;

} // end getLayerMenuItems


/* renameLayerInStrip: the layer's row in the strip becomes a text box holding its name. Enter keeps
   the new name (one undo step), Escape or a click elsewhere leaves it as it was. An empty name falls
   back to the object's own name. */
function renameLayerInStrip(tabId, layerIndex, shownName) {
  const tabState = uiState.figures.tabs[tabId];
  const layer = tabState?.figure?.layers[layerIndex];
  const row = document.querySelector('#figure-sidebar .figure-layer-row[data-layer="' + layerIndex + '"]');
  if (!layer || !row) return;

  const nameBox = document.createElement("input");
  nameBox.type = "text";
  nameBox.className = "figure-layer-rename";
  nameBox.value = layer.name || shownName;
  nameBox.maxLength = 80;
  nameBox.setAttribute("aria-label", "Layer name");
  row.replaceChildren(nameBox);

  nameBox.addEventListener("click", (event) => event.stopPropagation());    // not a click on the row
  nameBox.addEventListener("keydown", (event) => {
    event.stopPropagation();                                                  // not a Figures shortcut
    if (event.key === "Escape") nameBox.blur();
    if (event.key === "Enter") {
      nameBox.onblur = null;
      rememberForUndo(tabId);
      layer.name = nameBox.value.trim();
      renderLayerPanel(tabId);
      redrawFigure(tabId);
    }
  });
  nameBox.onblur = () => renderLayerPanel(tabId);                           // nothing kept
  nameBox.focus();
  nameBox.select();
} // end renameLayerInStrip


/* openLayerMenu: opens the layer menu at anchor. opensRight is true for
   the strip at the left of the canvas, false under the caption's "v". */
export function openLayerMenu(tabId, anchor, opensRight) {
  menuManager.open(getLayerMenuItems(tabId), anchor, { opensRight });
} // end openLayerMenu

// end figureLayerMenu.js
