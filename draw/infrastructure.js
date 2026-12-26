/* draw/infrastructure.js
   ============================================================
   Infrastructure lines, recorded by the shared builders (9 December)
   ============================================================
   Figures needs to know which lines an object is built on: its nails,
   green points and welds all sit on them. Once an object has drawn, only
   strokes are left, so the lines are recorded while they are made.

   A shared builder that is given a name (createArms(thing, lines,
   "radial"), createNodes(thing, "ring")) reports each line it makes with
   noteArm. Nothing is recorded unless a collection is running, so normal
   drawing is unchanged. A builder given no name records nothing: the
   name is how a recipe says "these are nail lines".

   collectArms(drawIt) runs a drawing with drawState.arms set: drawLine
   and drawCircle then draw nothing (draw/drawUtilities.js), and the
   builders' reports are gathered and returned. infrastructureOf(instance)
   is how Figures asks for an object's lines.

   An arm is in the shape Figures reads (ui/figures/figurePoints.js):
     { id, a, b, steps, from, to }   a straight line, nails at t = i / steps
     { id, points, steps, from, to } any other run of points (a bent line,
                                     a ring of nodes)
   from..to is the part a Trim or Shorten leaves.

   The first arm noted under an id wins: a recipe that goes round the same
   lines twice (drawInverseStar, clockwise then back) records them once.

   Exports:
     noteArm(arm)          record one arm, if a collection is running
     collectArms(drawIt)   run drawIt() without drawing; the arms recorded
     infrastructureOf(instance)       the arms an object's draw records
     lineArm(id, thing, line, pts)    the arm for a line and the points put on it
     armOfPoints(id, pts, closed)     the arm for a run of points (closed: a ring)
     trimmedRange(steps, truncate, shorten)   the from..to a trim leaves
   ============================================================ */

import { drawState } from "/draw/drawState.js";


/* plain: a point as a plain { x, y }, so a recorded arm shares nothing with the drawing. */
function plain(pt) {
  return { x: pt.x, y: pt.y };
} // end plain


/* isBent: true when the thing's lineTransform bends its lines (ptsOnLine in drawUtilities.js), so the points
   on a line are not on the straight run between its ends. */
function isBent(thing) {
  const type = (thing.lineTransform || {}).type;
  return type === "flexAtMiddle" || type === "bendAtMid";
} // end isBent


/* trimmedRange: the clamp changeLine() (drawRegular.js) applies, as the index window { from, to } it leaves
   of an arm with steps + 1 points, instead of a cut-down array. Truncate cuts from the end, Shorten from the
   start, always leaving at least two points. */
export function trimmedRange(steps, truncate, shorten) {
  truncate = Number(truncate) || 0;
  shorten  = Number(shorten)  || 0;
  const available = Math.max(0, (steps + 1) - 2);
  if (truncate + shorten > available) {
    const ratio = available / (truncate + shorten);
    truncate = Math.floor(truncate * ratio);
    shorten  = Math.floor(shorten * ratio);
  }
  return { from: shorten, to: steps - truncate };
} // end trimmedRange


/* lineArm: the arm for a line and the points put on it (before any trim): straight from end to end, or the
   points themselves when the line is bent; from..to is what the thing's Truncate and Shorten leave. */
export function lineArm(id, thing, line, pts) {
  const steps = pts.length - 1;
  const { from, to } = trimmedRange(steps, thing.truncate, thing.shorten);
  if (isBent(thing)) return { id, points: pts.map(plain), steps, from, to };
  return { id, a: plain(line.start), b: plain(line.end), steps, from, to };
} // end lineArm


/* armOfPoints: the arm for a run of points, all of it kept. closed: a ring, whose first point is repeated at
   the end so stepping wraps round (figureNails.js isClosed). */
export function armOfPoints(id, pts, closed = false) {
  const points = pts.map(plain);
  if (closed && points.length) points.push({ ...points[0] });
  return { id, points, steps: points.length - 1, from: 0, to: points.length - 1 };
} // end armOfPoints

/* noteArm: records one arm while collectArms is running; otherwise does nothing. */
export function noteArm(arm) {
  const arms = drawState.arms;
  if (!arms) return;
  if (arms.some((known) => known.id === arm.id)) return;
  arms.push(arm);
} // end noteArm


/* collectArms: runs drawIt() with nothing drawn and returns the arms its builders recorded. drawState.arms
   is put back even if the drawing fails, so a failure cannot leave the canvas blank for good. */
export function collectArms(drawIt) {
  const before = drawState.arms;
  drawState.arms = [];
  try {
    drawIt();
    return drawState.arms;
  } finally {
    drawState.arms = before;
  }
} // end collectArms

/* infrastructureOf(instance): an object's lines, the ones Figures finds nails, green points and welds on: what its
   draw records. No object has a function of its own for this; one that draws nothing has none. */
export function infrastructureOf(instance) {
  return typeof instance?.draw === "function" ? collectArms(() => instance.draw()) : [];
} // end infrastructureOf

// end infrastructure.js
