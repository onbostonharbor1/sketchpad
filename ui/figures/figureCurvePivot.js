/* figureCurvePivot.js
   ============================================================
   Figures Tab -- A Layer Welded to a Curve Point Pivots About It (Barry, 23 December, worklist item 48)
   ============================================================
   Role:
     A curve point (kind "envelope", kept with a right-click on a diamond of Show > Curve points) is a spot on the
     visible curve of another layer. It cannot move. When a Line, say, is welded to it, a drag of one of the Line's
     handles must not pull the Line off the point, and must not break the weld. Instead the whole layer turns and
     stretches about the curve point, so that:
       - a handle that is not on the point lands where the mouse is (the layer is turned and scaled about the
         point so the handle goes to the mouse), and the point stays on the layer;
       - a handle that is on the point stays there, and the layer turns about it, to face the mouse.
     The turn and scale are one similarity about the curve point, applied to every handle of the layer.

   Called from afterMove in figureLayers.js, after the handle has been moved to the mouse and before the weld walk.

   A drag of the weld disc itself, at the curve point, does the second: the layer turns to face the mouse
   (pivotWeldedLayers, called from figurePointer.js dragGroup).

   Exports:
     curvePointOfLayer(figure, layerIndex)       the curve point the layer is welded to, or null
     pivotAboutCurvePoint(tabState, layerIndex, h, before, target)   true when the layer was pivoted
     pivotWeldedLayers(tabState, weldN, mouse)   true when the weld holds a curve point, and its layers were turned
   ============================================================ */

import { applyTransform } from "/draw/drawTransform.js";
import { weldOf, pointByN } from "./figureWeldModel.js";
import { writeTargets } from "./figureWeldMove.js";

const ON_POINT = 2;       // px: a handle this near the curve point counts as being on it


/* curvePointOfLayer: the one curve point that the layer is welded to, or null. A layer welded to two or more
   curve points cannot pivot about either, so it gets null as well. */
export function curvePointOfLayer(figure, layerIndex) {
  const found = [];
  for (const point of figure.points) {
    if (point.layer !== layerIndex) continue;
    const weld = weldOf(figure, point.n);
    if (!weld) continue;
    for (const member of weld.members) {
      const other = pointByN(figure, member.n);
      if (other && other.kind === "envelope" && other.layer !== layerIndex && !found.includes(other)) found.push(other);
    }
  }
  return found.length === 1 ? found[0] : null;
} // end curvePointOfLayer


/* pivotAboutCurvePoint: the handle h of the layer has just been put at the mouse. before is the layer's handles in
   object space as they were before the step; target is the mouse spot on the canvas. Turns and scales every handle of the
   layer about its curve point (see the header). Returns true when it did. h null: no handle is held (the weld disc was
   dragged), so the layer only turns, to face the mouse. */
export function pivotAboutCurvePoint(tabState, layerIndex, h, before, target) {
  const figure   = tabState.figure;
  const layer    = figure.layers[layerIndex];
  const instance = tabState.instances?.[layerIndex];
  const curvePoint = curvePointOfLayer(figure, layerIndex);
  if (!curvePoint || !instance || !before || !target || layer.locked) return false;
  if (h !== null && !before[h]) return false;

  const spots = before.map((p) => applyTransform(layer.transform, p));    // every handle on the canvas, before the step
  const pivot = { x: curvePoint.x, y: curvePoint.y };
  const grabbed = h === null ? { x: 0, y: 0 } : { x: spots[h].x - pivot.x, y: spots[h].y - pivot.y };
  const wanted  = { x: target.x - pivot.x,  y: target.y - pivot.y };
  if (Math.hypot(wanted.x, wanted.y) < 1e-6) return false;

  // The step as a complex number k: every handle goes to pivot + k * (its place - pivot).
  let reference = grabbed;                       // the handle's own place, when it is not on the point
  let scaled = true;
  if (Math.hypot(grabbed.x, grabbed.y) < ON_POINT) {
    // The handle is on the point: it stays, and the layer turns to face the mouse. The reference is the farthest other handle.
    reference = null;
    for (let j = 0; j < spots.length; j++) {
      if (j === h) continue;
      const away = { x: spots[j].x - pivot.x, y: spots[j].y - pivot.y };
      if (!reference || Math.hypot(away.x, away.y) > Math.hypot(reference.x, reference.y)) reference = away;
    }
    scaled = false;
    if (!reference || Math.hypot(reference.x, reference.y) < 1e-6) return false;
  }
  const referenceLength = Math.hypot(reference.x, reference.y);
  let kx = (wanted.x * reference.x + wanted.y * reference.y) / (referenceLength * referenceLength);
  let ky = (wanted.y * reference.x - wanted.x * reference.y) / (referenceLength * referenceLength);
  if (!scaled) {
    const length = Math.hypot(kx, ky);
    kx /= length;
    ky /= length;
  }

  // A Line's middle handle (points[2]) is computed from its ends, and a middle that has moved makes the Line move whole,
  // so the middle is left out: the ends are written and the middle follows them.
  const computedMiddle = instance.id === "drawLine" ? 2 : -1;
  const targets = [];
  spots.forEach((spot, j) => {
    if (j === computedMiddle) return;
    if (j === h && !scaled) {
      targets.push({ layer: layerIndex, h: j, x: pivot.x, y: pivot.y });
      return;
    }
    const away = { x: spot.x - pivot.x, y: spot.y - pivot.y };
    targets.push({ layer: layerIndex, h: j, x: pivot.x + kx * away.x - ky * away.y, y: pivot.y + kx * away.y + ky * away.x });
  });
  writeTargets(tabState, targets);
  return true;
} // end pivotAboutCurvePoint



/* pivotWeldedLayers: a drag of the weld disc n, the mouse now at (mouse). When the weld holds a curve point, every
   other layer in it turns about the point to face the mouse, and true is returned; otherwise false and nothing changes. */
export function pivotWeldedLayers(tabState, weldN, mouse) {
  const figure = tabState.figure;
  const weld = weldOf(figure, weldN);
  if (!weld) return false;
  const curvePoint = weld.members.map((m) => pointByN(figure, m.n)).find((p) => p && p.kind === "envelope");
  if (!curvePoint) return false;
  let turned = false;
  for (const member of weld.members) {
    if (member.layer === curvePoint.layer) continue;
    const instance = tabState.instances?.[member.layer];
    const now = instance?.params?.points ? instance.params.points.map((p) => ({ x: p.x, y: p.y })) : null;
    if (pivotAboutCurvePoint(tabState, member.layer, null, now, mouse)) turned = true;
  }
  return turned;
} // end pivotWeldedLayers

// end figureCurvePivot.js
