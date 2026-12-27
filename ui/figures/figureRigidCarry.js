/* figureRigidCarry.js
   ============================================================
   Figures Tab -- A Partner Held at Two Spots Moves With the Object (Barry, 27 December)
   ============================================================
   Role:
     Two layers welded at two or more separate spots (a centre and a rim point, say) cannot turn apart. When one
     of them is moved, turned or resized whole -- the rotation handle, the centroid, a box corner, or the Move,
     Scale and Rotate sliders -- the other gets the same move, and so does anything held that way to it.

     "Whole" is judged from the shape: points along every line of the changed layer, before and after. If one
     move, turn and size takes all of them across, the object went as one. A stretch, or a change that alters the
     shape, does not qualify, and the welds follow as they did before. A layer with one shared spot is left alone:
     turning about one spot is allowed. Locked and sealed layers, and layers riding a template, are never carried.
     A dragged handle does not come here.

   Call order: shapeOf before the change; change and redraw; carryRigidPartners; then the welds follow.

   Exports:
     shapeOf(tabState, layers)                                  canvas points along the lines of the layers
     carryRigidPartners(tabState, layers, snapshot, before)     moves the partners; their spots join the snapshot
   ============================================================ */

import { armsOf, armPoint } from "./figurePoints.js";
import { pointByN } from "./figureWeldModel.js";
import { snapshotWeldMembers, isFrame, attachedToFrame } from "./figureWeldMove.js";
import { fitMap, mapTransform, applyTransform } from "/draw/drawTransform.js";

const ALONG    = [0, 0.25, 0.5, 0.75, 1];   // where each line is sampled
const SAME_MOVE = 0.05;                     // px: how far a sample may miss and still count as one move
const APART     = 1;                        // px: two shared spots nearer than this are one spot


/* shapeOf: points along every line of the layers (a layer index or a list), in canvas space, in a fixed order. */
export function shapeOf(tabState, layers) {
  const points = [];
  for (const i of [layers].flat()) {
    const transform = tabState.figure.layers[i].transform || null;
    for (const arm of armsOf(tabState.instances?.[i])) {
      for (const t of ALONG) points.push(armPoint(arm, t, transform));
    }
  }
  return points;
} // end shapeOf


/* wholeMove: the one move, turn and size that takes the shape before onto the shape now, or null. */
function wholeMove(before, now) {
  if (!before || before.length < 2 || before.length !== now.length) return null;
  // Fit on the first sample and the one farthest from it, then test every sample against that map.
  const distance = (p) => Math.hypot(p.x - before[0].x, p.y - before[0].y);
  let far = 0;
  for (let k = 1; k < before.length; k++) {
    if (distance(before[k]) > distance(before[far])) far = k;
  }
  const fit = fitMap([before[0], before[far]], [now[0], now[far]]);
  if (!fit) return null;
  let moved = false;
  for (let k = 0; k < before.length; k++) {
    const mapped = applyTransform(mapTransform(fit.map, null), before[k]);
    if (Math.hypot(mapped.x - now[k].x, mapped.y - now[k].y) > SAME_MOVE) return null;
    if (Math.hypot(now[k].x - before[k].x, now[k].y - before[k].y) > SAME_MOVE) moved = true;
  }
  return moved ? fit.map : null;
} // end wholeMove


/* sharedSpots: how many separate spots held layers a and b together before the change. */
function sharedSpots(figure, a, b, snapshot) {
  const spots = [];
  for (const weld of figure.welds || []) {
    const mine   = weld.members.find((m) => m.layer === a && snapshot.has(m.n));
    const theirs = weld.members.find((m) => m.layer === b);
    if (!mine || !theirs) continue;
    const spot  = snapshot.get(mine.n);
    // A partner not yet moved must still be on the spot: a weld already broken holds nothing.
    const other = snapshot.get(theirs.n) || pointByN(figure, theirs.n);
    if (!other || Math.hypot(other.x - spot.x, other.y - spot.y) > APART) continue;
    if (spots.every((s) => Math.hypot(s.x - spot.x, s.y - spot.y) > APART)) spots.push(spot);
  }
  return spots.length;
} // end sharedSpots


/* mayCarry: whether a layer can be moved along with its partner. */
function mayCarry(figure, i) {
  const layer = figure.layers[i];
  return !!layer && !layer.deleted && !layer.locked && !layer.sealed && !attachedToFrame(figure, i);
} // end mayCarry


/* carryRigidPartners: see the header. layers are the changed ones (an index or a list), already redrawn; snapshot
   is their welded spots from before; before is their shapeOf from before. A template carries its own
   followers (figureWeldMove.js), so nothing is done here when one is being changed. */
export function carryRigidPartners(tabState, layers, snapshot, before) {
  const figure  = tabState.figure;
  const changed = [layers].flat();
  if (changed.some((i) => isFrame(figure, i))) return;
  const map = wholeMove(before, shapeOf(tabState, changed));
  if (!map) return;

  const done = new Set(changed);
  const queue = [...changed];
  for (let k = 0; k < queue.length; k++) {
    for (let other = 0; other < figure.layers.length; other++) {
      if (done.has(other) || !mayCarry(figure, other) || sharedSpots(figure, queue[k], other, snapshot) < 2) continue;
      for (const [n, spot] of snapshotWeldMembers(figure, other)) snapshot.set(n, spot);
      figure.layers[other].transform = mapTransform(map, figure.layers[other].transform);
      done.add(other);
      queue.push(other);
    }
  }
} // end carryRigidPartners
