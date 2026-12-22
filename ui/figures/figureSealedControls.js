/* figureSealedControls.js
   ============================================================
   Figures Tab -- the three sliders of a sealed template (16 December)
   ------------------------------------------------------------
   Role:
     A sealed template keeps its shape and has no handles: they are not
     drawn or grabbed. It moves by its sliders: scale, translate and rotate
     (Barry, 16 December). Since 22 December it also has the centroid
     diamond and box, for a move and a turn only (figureCentroid.js).
     This module builds the three sliders for the active layer and
     writes them into the layer's transform.

     The sliders are built with the same parameter controls the Draw
     tab uses, so they sit in the action area under the template's own
     controls. Only sealed template layers get them.

   Units:
     A template group (a template from the catalog with several layers, layer.group) moves, turns and
     sizes as one unit (22 December): a slider change is given to every layer of the group as one canvas
     map, so the welds inside the group stay met. The sliders show the chosen layer's transform; Scale
     and Rotate work about the centre of the whole group.

     Rotate is shown in degrees and stored as radians in the transform.
     Move X and Move Y are in canvas pixels. Scale is a percentage; the
     transform's scale is scale / 100. A stretch (transform.m) is removed, because a
     sealed template takes no stretch.

   Exports:
     isSealedTemplate(layer)
     sealedControlsInfo(tabId, layerIndex)
   ============================================================ */

import { uiState }                         from "/ui/uiState.js";
import { newTransform, applyTransform, linearOf, mapAbout } from "/draw/drawTransform.js";
import { isTemplateLayer, groupOf }        from "./figureModel.js";
import { mapLayers, centreOfLayers }       from "./figureCentroid.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure }                    from "./figureDraw.js";
import { commitArmedUndo, holdUndo }       from "./figureUndo.js";
import { refreshInteractor }               from "/ui/interactor.js";
import { siblings, resizeWedges }          from "./figureWedges.js";

const WEDGE_SETTINGS = ["steps", "color", "lineWidth"];   // shared by every wedge of a family

/* isSealedTemplate(layer): true when the layer is a sealed template or a container (a container is
   sealed from outside, 17 December): it gets the three sliders in place of its own controls. */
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

/* moveGroup(tabId, members, cur, parameters): a slider of a template group has changed. The change is worked out as
   one canvas map from the chosen layer's transform (cur.transform, as it was) to the slider values, and every layer
   of the group is given that map (mapLayers): a Move slider is a shift; Scale and Rotate keep the centre of the
   whole group where it is. The Move sliders then show the chosen layer's new place. */
function moveGroup(tabId, members, cur, parameters) {
  const ts   = uiState.figures.tabs[tabId];
  const old  = cur.transform;
  const turn = parameters.rotate * Math.PI / 180;
  const size = parameters.scale / 100;
  const moved = parameters.translateX !== (old.tx || 0) || parameters.translateY !== (old.ty || 0);

  let map = null;
  if (moved) {
    map = { a: 1, b: 0, c: 0, d: 1, e: parameters.translateX - (old.tx || 0), f: parameters.translateY - (old.ty || 0) };
  } else {
    const centre = centreOfLayers(ts, members);
    if (!centre) return;
    const L = linearOf({ angle: turn - (old.angle || 0), tx: 0, ty: 0, scale: size / (old.scale === undefined ? 1 : old.scale) });
    map = mapAbout(centre.x, centre.y, L);
  }

  const starts = new Map(members.map((i) => [i, { ...(ts.figure.layers[i].transform || newTransform()) }]));
  holdUndo(tabId, () => mapLayers(tabId, starts, map));   // the slider's own undo step was taken by the caller

  parameters.translateX = cur.transform.tx;
  parameters.translateY = cur.transform.ty;
  setSliderShown("translateX", parameters.translateX);
  setSliderShown("translateY", parameters.translateY);
} // end moveGroup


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
      scale:      { widget: "range", roundShown: true, min: 10,   max: 400, step: 1, label: "Scale (%):" },
      translateX: { widget: "range", roundShown: true, min: -600, max: 600, step: 1, label: "Move X" },
      translateY: { widget: "range", roundShown: true, min: -600, max: 600, step: 1, label: "Move Y" },
      rotate:     { widget: "range", roundShown: true, min: -180, max: 180, step: 1, label: "Rotate (degrees):" }
    },
    init()   {},
    update() {},
    draw()   {}
  };

  // A wedge (Barry, BA3) also shows its object's Steps, Color and Line width; they change every wedge of its family.
  if (layer.wedge) {
    const pieceParams = layer.figure.layers[0].params;
    for (const key of WEDGE_SETTINGS) {
      parameters[key] = pieceParams[key];
      entry.controls[key] = { widget: "macro", type: key };
    }
  }
  return {
    drawRegistry: entry,
    parameters,
    redrawHandler: () => {
      const cur = ts.figure.layers[layerIndex];
      if (!cur || !cur.transform) return;
      commitArmedUndo(tabId, "sealed:" + layerIndex);   // the same undo step as the other controls
      const group = groupOf(ts.figure, layerIndex);
      if (group.length > 1 && isTemplateLayer(cur)) {     // a template group moves as one unit (22 December)
        moveGroup(tabId, group, cur, parameters);
        return;
      }
      // A wedge changes its whole family: the same settings, and a resize about the family's centre.
      const changed  = cur.wedge ? siblings(ts.figure, cur) : layerIndex;
      const snapshot = snapshotWeldMembers(ts.figure, changed);
      if (cur.wedge) {
        for (const i of changed) {
          const pieceParams = ts.figure.layers[i].figure.layers[0].params;
          for (const key of WEDGE_SETTINGS) pieceParams[key] = parameters[key];
        }
        const resizeBy = (parameters.scale / 100) / (cur.transform.scale || 1);
        if (Math.abs(resizeBy - 1) > 1e-9) {
          resizeWedges(ts.figure, cur, resizeBy);
          // Resizing about the family's centre moves this wedge too; the Move sliders follow.
          parameters.translateX = cur.transform.tx;
          parameters.translateY = cur.transform.ty;
          setSliderShown("translateX", parameters.translateX);
          setSliderShown("translateY", parameters.translateY);
        }
      }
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
      propagateAfterChange(tabId, changed, snapshot);
    },
    onParamChange: () => {}
  };
} // end sealedControlsInfo
