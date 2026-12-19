/* figureSealedControls.js
   ============================================================
   Figures Tab -- the three sliders of a sealed template (16 December)
   ------------------------------------------------------------
   Role:
     A sealed template keeps its shape and has no handles. It moves only
     by its three sliders: scale, translate and rotate (Barry, 16
     December). The centroid box is not shown on it, and its handles are
     not drawn or grabbed.
     This module builds the three sliders for the active layer and
     writes them into the layer's transform.

     The sliders are built with the same parameter controls the Draw
     tab uses, so they sit in the action area under the template's own
     controls. Only sealed template layers get them.

   Units:
     Rotate is shown in degrees and stored as radians in the transform.
     Translate across (x) and translate down (y) are in canvas pixels. Scale is a percentage; the
     transform's scale is scale / 100. A stretch (transform.m) is removed, because a
     sealed template takes no stretch.

   Exports:
     isSealedTemplate(layer)
     sealedControlsInfo(tabId, layerIndex)
   ============================================================ */

import { uiState }                         from "/ui/uiState.js";
import { newTransform, applyTransform, linearOf } from "/draw/drawTransform.js";
import { isTemplateLayer }                 from "./figureModel.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure }                    from "./figureDraw.js";
import { commitArmedUndo }                 from "./figureUndo.js";
import { refreshInteractor }               from "/ui/interactor.js";

/* isSealedTemplate(layer): true when the layer is a template and sealed. */
export function isSealedTemplate(layer) {
  return (isTemplateLayer(layer) || layer.kind === "container") && !!layer.sealed;   // a container is sealed from outside (17 December)
} // end isSealedTemplate

/* objectCentre(ts, layerIndex): the centroid of a layer in object space,
   the middle of the bounds its drawing made (figureCentroid.js uses the
   same centre). Null until the layer has been drawn. */
function objectCentre(ts, layerIndex) {
  const b = ts.instances?.[layerIndex]?.bounds;
  if (!b) return null;
  return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
} // end objectCentre

/* setSliderShown(key, value): shows a translate value on its slider and
   readout after a turn or size has moved the layer. The slider's input
   is named tab-draw-<key> (see the buildParameterControls call in
   figureLayerPanel.js). */
function setSliderShown(key, value) {
  const input = document.getElementById("tab-draw-" + key);
  if (!input) return;
  const shown = String(Math.round(value));
  input.value = shown;
  const wrap = input.closest(".ctrl-rangehdr-wrap");
  const readout = wrap ? wrap.querySelector(".ctrl-rangehdr-value") : null;
  if (readout) readout.textContent = shown;
} // end setSliderShown

/* sealedControlsInfo(tabId, layerIndex): the info object that
   buildParameterControls takes for a sealed template's three sliders.
   Its parameters are read from the layer's transform now, and each
   slider change writes the transform back and lets welds follow. */
export function sealedControlsInfo(tabId, layerIndex) {

  const ts    = uiState.figures.tabs[tabId];
  const layer = ts.figure.layers[layerIndex];
  if (!layer.transform) layer.transform = newTransform();
  const t = layer.transform;

  // Three operations (16 December): scale, translate and rotate. Translate
  // has an across (x) and a down (y) slider (17 December, Barry: "add a y axis slider").
  const parameters = {
    scale:      (t.scale === undefined ? 1 : t.scale) * 100,
    translateX: t.tx || 0,
    translateY: t.ty || 0,
    rotate:     (t.angle || 0) * 180 / Math.PI
  };

  // A registry-shaped entry: the controls renderer reads params and controls from it.
  const entry = {
    name:   "Sealed template operations",
    params: parameters,
    controls: {
      scale:      { widget: "range", min: 10,   max: 400, step: 1, label: "Scale (%):" },
      translateX: { widget: "range", min: -600, max: 600, step: 1, label: "Translate across (x):" },
      translateY: { widget: "range", min: -600, max: 600, step: 1, label: "Translate down (y):" },
      rotate:     { widget: "range", min: -180, max: 180, step: 1, label: "Rotate (degrees):" }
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
      const old    = cur.transform;
      const turn   = parameters.rotate * Math.PI / 180;
      const size   = parameters.scale / 100;
      const centre = objectCentre(ts, layerIndex);

      // Turn and size keep the layer's centroid where it is (worklist item 1,
      // 19 December). A translate slider that moved sets the position itself.
      const moved = parameters.translateX !== (old.tx || 0) || parameters.translateY !== (old.ty || 0);
      let tx = parameters.translateX;
      let ty = parameters.translateY;
      if (!moved && centre) {
        const C = applyTransform(old, centre);         // where the centroid is now
        const L = linearOf({ angle: turn, tx: 0, ty: 0, scale: size });
        tx = C.x - (L.a * centre.x + L.c * centre.y);  // shift that puts it back there
        ty = C.y - (L.b * centre.x + L.d * centre.y);
        parameters.translateX = tx;
        parameters.translateY = ty;
        setSliderShown("translateX", tx);
        setSliderShown("translateY", ty);
      }

      cur.transform.angle = turn;
      cur.transform.tx    = tx;
      cur.transform.ty    = ty;
      cur.transform.scale = size;
      delete cur.transform.m;                          // no stretch on a sealed template
      redrawFigure(tabId);
      refreshInteractor();   // the red handles move with the shape while a slider runs
      propagateAfterChange(tabId, layerIndex, snapshot, new Set([layerIndex]));   // a sealed frame moves whole (item 5)
    },
    onParamChange: () => {}
  };
} // end sealedControlsInfo
