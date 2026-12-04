/* figureLayerMenu.js
   ============================================================
   Figures Tab -- the Layer Menu
   ============================================================
   Role:
     The things that act on one layer, in one small menu (2026-12-02;
     before then they were in the caption menu):
       Color...                         the system color chooser
       Keep this layer on top           drawOrder, kept in the saved figure
       Break apart                      Phase 7c
       Delete layer                     asks first; there is no undo

   Two ways to open it:
     * right-click a layer's number in the strip by the canvas. That
       layer is chosen first, so the menu acts on the layer clicked.
     * caption menu > Layer... opens it for the active layer, under the
       caption's "v" button.

   Every item acts on the active layer, read when the item is clicked.
   The menu is rebuilt each time it opens, so the greyed items are always
   fresh. (Use layer as scaffold and Leave layer out of image were dropped
   on 2026-12-03: scaffolds are artifacts now, Phase A1.)

   Exports:
     getLayerMenuItems(tabId)
     openLayerMenu(tabId, anchor, opensRight)
   ============================================================ */

import { uiState }                        from "/ui/uiState.js";
import { menuManager }                    from "/ui/menuManager.js";
import { deleteLayer, keepLayerOnTop }    from "./figureLayers.js";
import { canBreakApart, breakApartLayer } from "./figureBreakApart.js";


/* getLayerMenuItems: the layer menu's items for the active layer of a
   figure tab (a heading naming the layer, then the actions). */
export function getLayerMenuItems(tabId) {

  const tabState    = uiState.figures.tabs[tabId];
  const figure      = tabState && tabState.figure;
  const layerIndex  = figure ? figure.activeLayer : -1;
  const layer       = figure && layerIndex >= 0 ? figure.layers[layerIndex] : null;
  const inPoints    = tabState && tabState.mode === "points";
  const layerName   = layer ? (layer.params?.title || window.drawRegistry?.[layer.id]?.name || layer.id) : "";   // a flattened template by its own name

  const colorItem = {
    label:    "Color...",
    disabled: !layer,
    tooltip:  "The color of this layer's number and discs.",
    onClick:  () => {
      // The hidden color chooser sits in the layer's row in the strip.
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
    colorItem,
    onTopItem,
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
