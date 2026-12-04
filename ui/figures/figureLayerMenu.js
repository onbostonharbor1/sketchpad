/* figureLayerMenu.js
   ============================================================
   Figures Tab -- the Layer Menu
   ============================================================
   Role:
     The things that act on one layer, in one small menu (2026-12-02;
     before then they were in the caption menu):
       Colour...                        the system colour chooser
       Keep this layer on top           drawOrder, kept in the saved figure
       Use layer as scaffold / for stitching
       Leave layer out of image / Include layer in image
       Break apart                      Phase 7c
       Delete layer                     asks first; there is no undo

   Two ways to open it:
     * right-click a layer's number in the strip by the canvas. That
       layer is chosen first, so the menu acts on the layer clicked.
     * caption menu > Layer... opens it for the active layer, under the
       caption's "v" button.

   Every item acts on the active layer, read when the item is clicked.
   The menu is rebuilt each time it opens, so the labels (scaffold or
   stitching, in or out of the image) and the greyed items are always fresh.

   Exports:
     getLayerMenuItems(tabId)
     openLayerMenu(tabId, anchor, opensRight)
   ============================================================ */

import { uiState }                        from "/ui/uiState.js";
import { menuManager }                    from "/ui/menuManager.js";
import { deleteLayer, keepLayerOnTop }    from "./figureLayers.js";
import { redrawFigure }                   from "./figureDraw.js";
import { canBreakApart, breakApartLayer } from "./figureBreakApart.js";
import { renderLayerPanel }               from "./figureLayerPanel.js";


/* getLayerMenuItems: the layer menu's items for the active layer of a
   figure tab (a heading naming the layer, then the actions). */
export function getLayerMenuItems(tabId) {

  const tabState    = uiState.figures.tabs[tabId];
  const figure      = tabState && tabState.figure;
  const layerIndex  = figure ? figure.activeLayer : -1;
  const layer       = figure && layerIndex >= 0 ? figure.layers[layerIndex] : null;
  const inPoints    = tabState && tabState.mode === "points";
  const layerName   = layer ? (window.drawRegistry?.[layer.id]?.name || layer.id) : "";

  // The active layer now (the menu item may be clicked a moment later).
  const activeLayer = () => {
    const f = uiState.figures.tabs[tabId]?.figure;
    return f && f.activeLayer >= 0 ? f.layers[f.activeLayer] : null;
  };

  // After a change that shows in the strip (dashed box, italic number).
  const refresh = () => {
    renderLayerPanel(tabId);
    redrawFigure(tabId);
  };

  const colourItem = {
    label:    "Colour...",
    disabled: !layer,
    tooltip:  "The colour of this layer's number and discs.",
    onClick:  () => {
      // The hidden colour chooser sits in the layer's row in the strip.
      const n = uiState.figures.tabs[tabId]?.figure?.activeLayer;
      const picker = document.querySelector(
        '#figure-sidebar .figure-layer-row[data-layer="' + n + '"] input[type=color]');
      if (picker) picker.click();
    }
  };

  const onTopItem = {
    label:    "Keep this layer on top",
    disabled: !layer,
    tooltip:  "The chosen layer is drawn on top only while chosen; this keeps it on top for good (and in the saved figure).",
    onClick:  () => keepLayerOnTop(tabId)
  };

  // A stitch layer can become scaffold: kept for drawing against and for
  // other layers to attach to, never in the image. Guides keep their own role.
  const scaffoldItem = {
    label:    layer && layer.role === "scaffold" ? "Use layer for stitching" : "Use layer as scaffold",
    disabled: !layer || layer.role === "guide" || !!window.drawRegistry?.[layer.id]?.artifact,   // an artifact is always scaffold
    tooltip:  "Scaffold is shown while you work and in Show All, but never in the image or in Final.",
    onClick:  () => {
      const l = activeLayer();
      if (!l || l.role === "guide") return;
      l.role = l.role === "scaffold" ? "stitch" : "scaffold";
      refresh();
    }
  };

  const outputItem = {
    label:    layer && layer.includeInOutput === false ? "Include layer in image" : "Leave layer out of image",
    disabled: !layer,
    tooltip:  "Whether this layer's nails go into Save image for Snagit. Hidden layers still go in unless left out.",
    onClick:  () => {
      const l = activeLayer();
      if (!l) return;
      l.includeInOutput = l.includeInOutput === false;
      refresh();
    }
  };

  // Like Insert, not offered in points mode.
  const breakApartItem = {
    label:    "Break apart",
    disabled: !(layer && !inPoints && canBreakApart(tabId)),
    tooltip:  "Replaces this object with its pieces, each on its own layer. The original is hidden.",
    onClick:  () => breakApartLayer(tabId)
  };

  const deleteItem = {
    label:    "Delete layer",
    disabled: !(layer && !inPoints),
    tooltip:  "Removes this layer and its discs. Welds to other layers keep their other members. Cannot be undone.",
    onClick:  () => {
      const f = uiState.figures.tabs[tabId]?.figure;
      if (!f || f.activeLayer < 0) return;
      const n = f.activeLayer + 1;
      if (!window.confirm("Delete layer " + n + " and its points? This cannot be undone.")) return;
      deleteLayer(tabId);
    }
  };

  return [
    { heading: layer ? "Layer " + (layerIndex + 1) + " · " + layerName : "No layer chosen" },
    colourItem,
    onTopItem,
    scaffoldItem,
    outputItem,
    breakApartItem,
    deleteItem
  ];

} // end getLayerMenuItems


/* openLayerMenu: opens the layer menu at anchor. opensRight is true for
   the strip at the left of the canvas, false under the caption's "v". */
export function openLayerMenu(tabId, anchor, opensRight) {
  menuManager.open(getLayerMenuItems(tabId), anchor, { opensRight });
} // end openLayerMenu

// end figureLayerMenu.js
