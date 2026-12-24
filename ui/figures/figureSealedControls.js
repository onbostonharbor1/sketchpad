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

     A wedge also has a Spread all slider (figureSpread.js, item 51), greyed when the wedge has left its family.

   Exports:
     isSealedTemplate(layer)
     sealedControlsInfo(tabId, layerIndex)
     withPlaceControls(tabId, layerIndex, info)   Move X, Move Y and Scale for any other layer (item 73)
   ============================================================ */

import { uiState }                         from "/ui/uiState.js";
import { newTransform, applyTransform, linearOf, mapAbout } from "/draw/drawTransform.js";
import { isTemplateLayer, groupOf }        from "./figureModel.js";
import { guidesFollowing, withFamilyOfGuide } from "./figureWedges.js";
import { mapLayers, centreOfLayers, groupMembers } from "./figureCentroid.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure }                    from "./figureDraw.js";
import { commitArmedUndo, holdUndo }       from "./figureUndo.js";
import { refreshInteractor }               from "/ui/interactor.js";
import { wedgeSet }                       from "./figureWedges.js";
import { spreadOf, familyOfChosen, setFamilySpread } from "./figureSpread.js";

const WEDGE_SETTINGS = ["steps", "color", "lineWidth"];   // a wedge shows its object's settings; a chosen group changes them all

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
   whole group where it is (or about `centre`, when one is given: a wedge group turns and sizes about its pivot).
   The Move sliders then show the chosen layer's new place. */
function moveGroup(tabId, members, cur, parameters, centre = null) {
  const ts   = uiState.figures.tabs[tabId];
  const old  = cur.transform;
  const turn = parameters.rotate * Math.PI / 180;
  const size = parameters.scale / 100;
  const moved = parameters.translateX !== (old.tx || 0) || parameters.translateY !== (old.ty || 0);

  let map = null;
  if (moved) {
    map = { a: 1, b: 0, c: 0, d: 1, e: parameters.translateX - (old.tx || 0), f: parameters.translateY - (old.ty || 0) };
  } else {
    const about = centre || centreOfLayers(ts, members);
    if (!about) return;
    const L = linearOf({ angle: turn - (old.angle || 0), tx: 0, ty: 0, scale: size / (old.scale === undefined ? 1 : old.scale) });
    map = mapAbout(about.x, about.y, L);
  }

  // A whole wedge family takes its bisector guide with it.
  const moving = [...members, ...guidesFollowing(ts.figure, members)];
  const starts = new Map(moving.map((i) => [i, { ...(ts.figure.layers[i].transform || newTransform()) }]));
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
      scale:      { widget: "macro", type: "scale" },
      translateX: { widget: "macro", type: "translateX" },
      translateY: { widget: "macro", type: "translateY" },
      rotate:     { widget: "macro", type: "rotate", roundShown: true, label: "Rotate (degrees)" }
    },
    init()   {},
    update() {},
    draw()   {}
  };

  // Item 51: a wedge family can be pulled apart: each wedge moves outward by the Spread. Every wedge shows the
  // slider, chosen alone or with its family; it is greyed for a wedge that has left its family (Barry, 23 December).
  if (layer.wedge) {
    parameters.spread = spreadOf(layer);
    parameters.loose  = familyOfChosen(ts).length === 0;
    entry.controls.spread = { widget: "range", roundShown: true, min: 0, max: 300, step: 1, label: "Spread all",
                              disabledWhen: { key: "loose", value: true, why: "This wedge has left its family." } };
  }

  // A wedge (Barry, BA3) also shows its object's Steps, Color and Line width; they change this wedge, or every wedge when the group is chosen.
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
      // Item 51: Spread moves each wedge of the family outward by the same distance.
      if (cur.wedge && !parameters.loose && parameters.spread !== spreadOf(cur)) {
        setFamilySpread(tabId, familyOfChosen(ts), parameters.spread);
        parameters.translateX = cur.transform.tx;
        parameters.translateY = cur.transform.ty;
        setSliderShown("translateX", parameters.translateX);
        setSliderShown("translateY", parameters.translateY);
        redrawFigure(tabId);
        refreshInteractor();
        return;
      }
      // A wedge changes alone, or with every wedge of its group when the group row has chosen them (item 38).
      if (cur.wedge) {
        const set = wedgeSet(ts, layerIndex);
        for (const i of set) {
          const pieceParams = ts.figure.layers[i].figure.layers[0].params;
          for (const key of WEDGE_SETTINGS) pieceParams[key] = parameters[key];
        }
        if (set.length > 1) {
          moveGroup(tabId, set, cur, parameters, cur.wedge.pivot);
          redrawFigure(tabId);
          refreshInteractor();
          return;
        }
      }
      // The bisector guide chosen by itself takes its wedge family along (item 92, 23 December).
      const family = withFamilyOfGuide(ts.figure, [layerIndex]);
      if (family.length > 1) {
        const pivot = ts.figure.layers.find((l, i) => l.wedge && family.includes(i)).wedge.pivot;
        moveGroup(tabId, family, cur, parameters, pivot);
        redrawFigure(tabId);
        refreshInteractor();
        return;
      }
      const changed  = layerIndex;
      const snapshot = snapshotWeldMembers(ts.figure, changed);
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


/* withPlaceControls: the info of an unsealed layer's own controls, with Move X, Move Y and Scale added (item 73,
   Barry, 23 December). The three are not parameters of the object: they read the layer's transform as it is now,
   and a change to one moves or sizes the chosen layer (and any layers chosen with it) through moveGroup. An object
   with a setting of one of these names keeps its own. */
export function withPlaceControls(tabId, layerIndex, info) {
  const ts    = uiState.figures.tabs[tabId];
  const layer = ts.figure.layers[layerIndex];
  if (!layer.transform) layer.transform = newTransform();
  const object = info.drawRegistry;
  const now = {
    translateX: () => layer.transform.tx || 0,
    translateY: () => layer.transform.ty || 0,
    scale:      () => (layer.transform.scale === undefined ? 1 : layer.transform.scale) * 100
  };
  const added = Object.keys(now).filter((key) => !(key in object.params));
  let changed = null;   // {key, value}: the Move or Scale slider just used

  // The object's own parameters, read and written where they are, with the three beside them.
  const parameters = {};
  for (const key of Object.keys(object.params)) {
    Object.defineProperty(parameters, key, { enumerable: true, get: () => object.params[key], set: (v) => { object.params[key] = v; } });
  }
  const controls = { ...(object.controls || object.params) };
  for (const key of added) {
    Object.defineProperty(parameters, key, { enumerable: true, get: now[key], set: (value) => { changed = { key, value }; } });
    controls[key] = { widget: "macro", type: key };
  }

  return {
    drawRegistry: { name: object.name, params: parameters, controls, help: object.help },
    parameters,
    redrawHandler: () => {
      if (!changed) { info.redrawHandler(); return; }
      const values = { translateX: now.translateX(), translateY: now.translateY(), scale: now.scale(),
                       rotate: (layer.transform.angle || 0) * 180 / Math.PI, [changed.key]: changed.value };
      changed = null;
      commitArmedUndo(tabId, "place:" + layerIndex);
      const members = withFamilyOfGuide(ts.figure, groupMembers(ts));
      moveGroup(tabId, members, ts.figure.layers[layerIndex], values);
      redrawFigure(tabId);
      refreshInteractor();
    },
    onParamChange: info.onParamChange
  };
} // end withPlaceControls
