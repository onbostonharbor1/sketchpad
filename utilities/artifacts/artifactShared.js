/* utilities/artifacts/artifactShared.js
   ============================================================
   Artifacts -- what the template artifacts share
   ============================================================
   Small helpers used by every template artifact in this folder:
   its colour, the hollow square that marks an attach point, and
   the scaling a Size slider applies to free corners.

   An attach point is a place where another layer's handle can hold
   on: drop the handle within the weld snap radius and it snaps there
   and welds (ui/figures/figureWelds.js). An outline arm (an
   infrastructure arm marked outline: true) is a line a dropped handle
   can hold on to anywhere, sliding along it like a bead on a wire.

   Template spans (TP3, Barry 9 December): a template is vertices and the
   spans between them, and each span has its own number of points, set by
   its own slider (span1, span2 ... in params), whatever the Steps of an
   object welded to it. The points are only places to weld or snap to:
   never nails, never printed. They are spaced by length along the span.

   Exports:
     TEMPLATE_COLOR
     GUIDE_COLOR
     spanCount(params, k, fallback)
     spanControls(count, word)
     withSpanDefaults(params, count, fallback)
     drawSpanPoints(arms, color)
     MARKER_HALF
     drawAttachMarker(pt, color)
     scaleAboutCentre(points, factor)
     centreOf(points)
     lerpPoint(a, b, t)
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { drawState } from "/draw/drawState.js";

export const TEMPLATE_COLOR = "#2f7fb5";   // a quiet blue, so a template reads as "not stitching"
export const MARKER_HALF    = 4;           // half the side of an attach-point square, in pixels
export const GUIDE_COLOR    = "#8a8a8a";   // the same grey as the guides in figureTemplates.js


/* drawAttachMarker: a small hollow square centred on pt, drawn only when Figures' Show > Points is ticked
   (drawState.pointMarks, set by figureDraw.js); never in Draw, Utilities or the nail image. */
export function drawAttachMarker(pt, color) {
  if (!drawState.pointMarks) return;
  if (drawState.record) return;         // being exported as template lines: a marker is not part of the picture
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

/* spanCount: span k's number of points (params.span<k>), at least 1. */
export function spanCount(params, k, fallback = 10) {
  return Math.max(1, Math.round(Number(params["span" + k] ?? fallback)));
} // end spanCount


/* withSpanDefaults: gives span1 .. span<count> a value where they have none
   (a new template, or one saved before TP3). */
export function withSpanDefaults(params, count, fallback = 10) {
  for (let k = 1; k <= count; k++) if (params["span" + k] === undefined) params["span" + k] = fallback;
} // end withSpanDefaults


/* spanControls: one slider per span, "Side 1 points" and so on (word "Side"),
   or just "Points" for a template with one span. */
export function spanControls(count, word = "Side") {
  const out = {};
  for (let k = 1; k <= count; k++) {
    out["span" + k] = { widget: "range", min: 1, max: 120, step: 1,
                        label: count === 1 ? "Points" : word + " " + k + " points" };
  }
  return out;
} // end spanControls


/* drawSpanPoints: a small dot at each point of each span, so you can see
   where a weld or a snap will land. The ends are left to the corner
   markers. Only when Show > Points is ticked; not in a template export. */
export function drawSpanPoints(arms, color) {
  if (!drawState.pointMarks || drawState.record) return;
  for (const arm of arms) {
    for (let i = 1; i < arm.steps; i++) {
      const p = arm.points ? pointAlong(arm.points, i / arm.steps)
                           : { x: arm.a.x + (arm.b.x - arm.a.x) * i / arm.steps, y: arm.a.y + (arm.b.y - arm.a.y) * i / arm.steps };
      drawLine({ x: p.x - 1.5, y: p.y }, { x: p.x + 1.5, y: p.y }, color, 2);
    }
  }
} // end drawSpanPoints


// pointAlong: the point a fraction t of the length along a chain of points.
function pointAlong(points, t) {
  const upTo = [0];
  for (let i = 1; i < points.length; i++) upTo.push(upTo[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const want = t * upTo[upTo.length - 1];
  let i = 1;
  while (i < points.length - 1 && upTo[i] < want) i++;
  const piece = upTo[i] - upTo[i - 1], f = piece > 0 ? (want - upTo[i - 1]) / piece : 0;
  return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * f, y: points[i - 1].y + (points[i].y - points[i - 1].y) * f };
} // end pointAlong

// end artifactShared.js
