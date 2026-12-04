/* utilities/artifacts/artifactShared.js
   ============================================================
   Artifacts -- what the scaffold artifacts share
   ============================================================
   Small helpers used by every scaffold artifact in this folder:
   its colour, the hollow square that marks an attach point, and
   the scaling a Size slider applies to free corners.

   An attach point is a place where another layer's handle can hold
   on: drop the handle within the weld snap radius and it snaps there
   and welds (ui/figures/figureWelds.js). An outline arm (an
   infrastructure arm marked outline: true) is a line a dropped handle
   can hold on to anywhere, sliding along it like a bead on a wire.

   Exports:
     SCAFFOLD_COLOR
     MARKER_HALF
     drawAttachMarker(pt, color)
     scaleAboutCentre(points, factor)
     centreOf(points)
     lerpPoint(a, b, t)
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { drawState } from "/draw/drawState.js";

export const SCAFFOLD_COLOR = "#2f7fb5";   // a quiet blue, so a scaffold reads as "not stitching"
export const MARKER_HALF    = 4;           // half the side of an attach-point square, in pixels


/* drawAttachMarker: a small hollow square centred on pt. */
export function drawAttachMarker(pt, color) {
  if (drawState.record) return;         // being flattened: a marker is not part of the shape
  const h = MARKER_HALF;
  const a = { x: pt.x - h, y: pt.y - h }, b = { x: pt.x + h, y: pt.y - h };
  const c = { x: pt.x + h, y: pt.y + h }, d = { x: pt.x - h, y: pt.y + h };
  drawLine(a, b, color, 1);
  drawLine(b, c, color, 1);
  drawLine(c, d, color, 1);
  drawLine(d, a, color, 1);
} // end drawAttachMarker


/* centreOf: the average of a list of points. */
export function centreOf(points) {
  const sum = points.reduce((s, p) => ({ x: s.x + p.x, y: s.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
} // end centreOf


/* scaleAboutCentre: moves every point towards or away from the
   points' centre by factor (2 doubles the size). Changes the points in
   place, because the handle dragger (ui/interactor.js) holds on to
   this very array. */
export function scaleAboutCentre(points, factor) {
  const c = centreOf(points);
  for (const p of points) {
    p.x = c.x + (p.x - c.x) * factor;
    p.y = c.y + (p.y - c.y) * factor;
  }
} // end scaleAboutCentre


/* lerpPoint: the point at fraction t of the way from a to b. */
export function lerpPoint(a, b, t) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
} // end lerpPoint

// end artifactShared.js
