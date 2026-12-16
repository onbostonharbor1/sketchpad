/* figureSealedControls.js
   ============================================================
   Figures Tab -- the three sliders of a sealed template (16 December)
   ------------------------------------------------------------
   Role:
     A sealed template keeps its shape. It moves only by its own three
     operations: turn, move and uniform size (Barry, 15 December: "I can
     manipulate the sealed container (probably by sliders) when it is
     selected. No other kinds of movement are allowed.").
     This module builds those three sliders for the active layer and
     writes them into the layer's transform. The centroid tools (turn
     handle, move, corner squares) act on the same transform, so the
     sliders are one more way to make the same change.

     The sliders are built with the same parameter controls the Draw
     tab uses, so they sit in the action area under the template's own
     controls. Only sealed template layers get them.

   Units:
     Turn is shown in degrees and stored as radians in the transform.
     Move is in canvas pixels. Size is a percentage; the transform's
     scale is size / 100. A stretch (transform.m) is removed, because a
     sealed template takes no stretch.

   Exports:
     isSealedTemplate(layer)
     sealedControlsInfo(tabId, layerIndex)
   ============================================================ */

import { uiState }                         from "/ui/uiState.js";
import { newTransform }                    from "/draw/drawTransform.js";
import { isTemplateLayer }                 from "./figureModel.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure }                    from "./figureDraw.js";
import { commitArmedUndo }                 from "./figureUndo.js";

/* isSealedTemplate(layer): true when the layer is a template and sealed. */
export function isSealedTemplate(layer) {
  return isTemplateLayer(layer) && !!layer.sealed;
} // end isSealedTemplate

/* sealedControlsInfo(tabId, layerIndex): the info object that
   buildParameterControls takes for a sealed template's three sliders.
   Its parameters are read from the layer's transform now, and each
   slider change writes the transform back and lets welds follow. */
export function sealedControlsInfo(tabId, layerIndex) {

  const ts    = uiState.figures.tabs[tabId];
  const layer = ts.figure.layers[layerIndex];
  if (!layer.transform) layer.transform = newTransform();
  const t = layer.transform;

  const parameters = {
    turn:  (t.angle || 0) * 180 / Math.PI,
    moveX: t.tx || 0,
    moveY: t.ty || 0,
    size:  (t.scale === undefined ? 1 : t.scale) * 100
  };

  // A registry-shaped entry: the controls renderer reads params and controls from it.
  const entry = {
    name:   "Sealed template operations",
    params: parameters,
    controls: {
      turn:  { widget: "range", min: -180, max: 180, step: 1,   label: "Turn (degrees):" },
      moveX: { widget: "range", min: -600, max: 600, step: 1,   label: "Move across:" },
      moveY: { widget: "range", min: -600, max: 600, step: 1,   label: "Move down:" },
      size:  { widget: "range", min: 10,   max: 400, step: 1,   label: "Uniform size (%):" }
    },
    init()   {},
    update() {},
    draw()   {}
  };

  return {
    drawRegistry: entry,
    parameters,
    redrawHandler: () => {
      const cur = ts.figure.layers[layerIndex];
      if (!cur || !cur.transform) return;
      commitArmedUndo(tabId, "sealed:" + layerIndex);   // the same undo step as the other controls
      const snapshot = snapshotWeldMembers(ts.figure, layerIndex);
      cur.transform.angle = parameters.turn * Math.PI / 180;
      cur.transform.tx    = parameters.moveX;
      cur.transform.ty    = parameters.moveY;
      cur.transform.scale = parameters.size / 100;
      delete cur.transform.m;                          // no stretch on a sealed template
      redrawFigure(tabId);
      propagateAfterChange(tabId, layerIndex, snapshot);
    },
    onParamChange: () => {}
  };
} // end sealedControlsInfo
