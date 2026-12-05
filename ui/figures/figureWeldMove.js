/* figureWeldMove.js
   ============================================================
   Figures Tab -- Moving a Weld (Phase 8)
   ============================================================
   Role:
     When a welded layer changes, moves the other members of its
     welds to follow. Moved here from figureWelds.js (2026-11-01),
     unchanged.

   Moving a weld (propagateAfterChange(), the move-propagation rule):
     Hooked into moveHandle() (ui/interactor.js, drag and the arrow
     keys) and setTransform() (figureCentroid.js, move and turn) via a
     snapshot taken just before the change and compared just after.
     Every weld member of the layer being changed that actually moved
     seeds a breadth-first walk of the weld graph. For each neighbor
     disc reached:
       - the neighbor is a handle disc -> move that handle by the same
         canvas delta;
       - the neighbor sits exactly at one of its own object's handles
         (t = 0 or 1, and that arm end matches a handle) -> move that
         one handle by the same canvas delta;
       - the neighbor is mid-arm and BOTH ends of that specific arm are
         handles (Line, Parabola, Radiate) -> move both, so the arm
         reshapes and the object's other handles stay still;
       - anywhere else (the arm's ends are not handles at all, as for
         Regular Polygon or a node ring) -> translate the whole layer.
     Each handle moves at most once per drag (two different handles of
     one layer can each move once, which is how a corner's two members
     travel together); a second weld edge that would move the same
     handle again, or a whole layer that has already moved in pieces or
     as a whole, is left alone, which is how an unsatisfiable weld
     (two paths disagreeing about where something should land) shows up.

   A worked example. Layer 1 is a Parabola with its far end
   (line2_pt2) at (350, 350); layer 0 is a Line whose start (pt1) is
   also at (350, 350). Disc 2 sits on the Parabola's arm2 at t = 1,
   disc 1 on the Line at t = 0, and figure.welds is
     [ { members: [ { layer: 0, n: 1 }, { layer: 1, n: 2 } ] } ]
   You drag the Line's start to (410, 310):
     1. interactor.js calls beforeMove: snapshot { 1 -> (350, 350) }
        (only layer 0's welded discs; the Line is the layer moving).
     2. the handle moves, the Line redraws, refreshPoints puts disc 1
        at (410, 310).
     3. afterMove calls propagateAfterChange: disc 1 moved by
        (+60, -40), so it seeds the walk.
     4. its weld's other member is disc 2: anchored, t = 1, and the
        end of arm2 is the Parabola's own handle line2_pt2. So that
        one handle moves by (+60, -40), to (410, 310).
     5. disc 2 is queued in turn, but its weld has no member left
        that hasn't been reached, so the walk ends; one redraw.
   The Parabola's other end and its corner do not move: only the
   welded end follows, and the parabola reshapes.

   Exports:
     snapshotWeldMembers(figure, layerIndex)
     propagateAfterChange(tabId, layerIndex, snapshot)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform, translateTransform } from "/draw/drawTransform.js";
import { moveFreePoint, refreshPoints, nearestOnArm } from "./figurePoints.js";
import { EPS, pointByN, weldOf } from "./figureWeldModel.js";
// figureDraw.js -> figureCentroid.js -> this file -> figureDraw.js is a
// circular import, but it is fine: redrawFigure is only used inside a
// function body, well after every module has finished loading.
import { redrawFigure } from "./figureDraw.js";


/* ============================================================
   snapshotWeldMembers(figure, layerIndex)
   ------------------------------------------------------------
   The current canvas position of every welded disc on one layer,
   taken just before that layer is about to change. { n -> {x,y} }.
   ============================================================ */
export function snapshotWeldMembers(figure, layerIndex) {
  const snap = new Map();
  if (!figure.welds || !figure.welds.length) return snap;

  for (const weld of figure.welds) {
    for (const m of weld.members) {
      if (m.layer !== layerIndex) continue;
      const p = pointByN(figure, m.n);
      if (p) snap.set(p.n, { x: p.x, y: p.y });
    }
  }
  return snap;
} // end snapshotWeldMembers


/* ------------------------------------------------------------
   findHandleIndex(instance, pt)
   The index in instance.params.points whose object-space position
   matches pt, or -1. Used to tell a real handle apart from a node an
   object only derives (Regular Polygon's, say).
   ------------------------------------------------------------ */
// Matching by position (to a millionth of a pixel) rather than by name
// works for every object without a table of field names: an arm's a and
// b are the object's own params (pt1, line2_pt2 ...), and the handles
// array is kept equal to them by the object's update().
function findHandleIndex(instance, pt) {
  const pts = instance?.params?.points || [];
  for (let i = 0; i < pts.length; i++) {
    if (Math.abs(pts[i].x - pt.x) < 1e-6 && Math.abs(pts[i].y - pt.y) < 1e-6) return i;
  }
  return -1;
} // end findHandleIndex


/* ------------------------------------------------------------
   moveFollowerHandle(instance, idx, xform, dx, dy)
   Moves one handle by a canvas-space delta and re-syncs the object.
   ------------------------------------------------------------ */
// The delta is in canvas pixels but handles are stored in object space,
// so: handle to canvas, add the delta, back to object space. For a layer
// that has been turned, this is what makes a sideways drag of the partner
// come out sideways on screen.
function moveFollowerHandle(instance, idx, xform, dx, dy) {
  const obj = instance.params.points[idx];
  const canvasPt = applyTransform(xform, obj);
  const moved = inverseTransform(xform, canvasPt.x + dx, canvasPt.y + dy);
  instance.params.points[idx] = { x: moved.x, y: moved.y };
  if (typeof instance.update === "function") instance.update(instance.params);
  return true;
} // end moveFollowerHandle


/* ------------------------------------------------------------
   translateWholeLayer(figure, layerIndex, dx, dy)
   The fallback for a node with no real handle of its own.
   ------------------------------------------------------------ */
function translateWholeLayer(figure, layerIndex, dx, dy) {
  const layer = figure.layers[layerIndex];
  if (!layer) return false;
  layer.transform = translateTransform(layer.transform, dx, dy);
  return true;
} // end translateWholeLayer


/* ------------------------------------------------------------
   applyFollowerMove(tabState, point, dx, dy, moved)
   Moves one follower disc's layer by the canvas delta, choosing
   handle-move, arm-translate, or whole-layer-translate as described
   in the header. True if something moved.

   moved tracks what has already been done to each layer THIS drag, at
   the right grain to tell a real conflict from two independent moves
   that just happen to land on the same layer: moved.get(layerIndex) =
   { whole: bool, handles: Set<index> }. A second whole-layer-translate
   of the same layer is refused (that IS a conflict -- the unsatisfiable
   case), and so is moving the same handle index twice, but two
   DIFFERENT handle indices on one layer are both allowed -- that is
   exactly how a weld ties two of an object's own corner handles
   together (cornerPartners(), above) and moves them as one.
   ------------------------------------------------------------ */
function applyFollowerMove(tabState, point, dx, dy, moved) {

  const figure = tabState.figure;
  const xform  = figure.layers[point.layer]?.transform || null;

  if (point.kind === "free") {
    // Not a layer move at all -- its own point, independent of anything
    // else on its layer -- so there is no conflict to guard here.
    return moveFreePoint(point, point.x + dx, point.y + dy, xform);
  }

  let layerMoved = moved.get(point.layer);
  if (!layerMoved) { layerMoved = { whole: false, handles: new Set() }; moved.set(point.layer, layerMoved); }
  if (layerMoved.whole) return false;   // already moved as a whole; nothing more to add

  const instance = tabState.instances?.[point.layer];

  // A handle disc rides on one handle of its object: move that handle.
  if (point.kind === "handle") {
    if (!instance?.params?.points?.[point.h]) return false;
    if (layerMoved.handles.has(point.h)) return false;
    moveFollowerHandle(instance, point.h, xform, dx, dy);
    layerMoved.handles.add(point.h);
    return true;
  }

  if (!instance || typeof instance.infrastructure !== "function") return false;
  const arm = instance.infrastructure().find((a) => a.id === point.arm);
  if (!arm) return false;

  const applyWhole = () => {
    if (layerMoved.handles.size) return false;   // handles already moved piecemeal; a whole move now would double them
    if (!translateWholeLayer(figure, point.layer, dx, dy)) return false;
    layerMoved.whole = true;
    return true;
  };
  const applyHandle = (idx) => {
    if (layerMoved.handles.has(idx)) return false;   // this exact handle already moved this pass
    if (!moveFollowerHandle(instance, idx, xform, dx, dy)) return false;
    layerMoved.handles.add(idx);
    return true;
  };

  // An arc or ring (Phase 7d's explicit-points arm shape) has no handle
  // at either end to move on its own.
  if (arm.points) return applyWhole();

  const atStart = Math.abs(point.t) < 1e-9;
  const atEnd   = Math.abs(point.t - 1) < 1e-9;

  if (atStart || atEnd) {
    const idx = findHandleIndex(instance, atStart ? arm.a : arm.b);
    if (idx >= 0) return applyHandle(idx);
    return applyWhole();
  }

  // Mid-arm: the arm translates (its own two ends move) if both ends
  // are real handles, so the object's other handles stay (provisional
  // rule, Phase 8 spec).
  const idxA = findHandleIndex(instance, arm.a);
  const idxB = findHandleIndex(instance, arm.b);
  if (idxA >= 0 && idxB >= 0) {
    const okA = applyHandle(idxA);
    const okB = applyHandle(idxB);
    return okA || okB;
  }

  return applyWhole();

} // end applyFollowerMove


/* ============================================================
   moveDiscOnto(tabId, point, x, y)
   ------------------------------------------------------------
   Moves a disc's layer so the disc lands on (x, y), canvas space
   (2026-12-04, S22: a points-mode click welds and joins). It moves
   the way a weld follower moves (applyFollowerMove): the handle the
   disc sits on, the arm it sits mid-way along, or the whole layer;
   a free disc just moves. Anything already welded to that layer
   follows (propagateAfterChange). True if something moved.
   ============================================================ */
export function moveDiscOnto(tabId, point, x, y) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !point) return false;
  const dx = x - point.x, dy = y - point.y;
  if (Math.hypot(dx, dy) < 1e-9) return false;
  const snapshot = snapshotWeldMembers(tabState.figure, point.layer);
  const didMove  = applyFollowerMove(tabState, point, dx, dy, new Map());
  if (!didMove) return false;
  refreshPoints(tabState);
  propagateAfterChange(tabId, point.layer, snapshot);
  return true;
} // end moveDiscOnto


/* ------------------------------------------------------------
   followTiedHandle(tabState, point, dx, dy)
   The driving layer's own other handle at a tied corner (a Parabola's
   line1_pt2 and line2_pt1, say): moves just that handle, never the
   layer, which the user is already moving. True if a handle moved.
   ------------------------------------------------------------ */
function followTiedHandle(tabState, point, dx, dy) {
  const instance = tabState.instances?.[point.layer];
  if (!instance) return false;

  let idx = point.kind === "handle" ? point.h : -1;
  if (point.kind === "anchored") {
    const arm = instance.infrastructure?.().find((a) => a.id === point.arm);
    if (!arm || arm.points) return false;
    if (Math.abs(point.t) < 1e-9)          idx = findHandleIndex(instance, arm.a);
    else if (Math.abs(point.t - 1) < 1e-9) idx = findHandleIndex(instance, arm.b);
  }
  if (!instance.params.points[idx]) return false;

  return moveFollowerHandle(instance, idx, tabState.figure.layers[point.layer].transform || null, dx, dy);
} // end followTiedHandle


/* ------------------------------------------------------------
   slideBead(tabState, bead, partner)
   A bead (an anchored disc marked slide, on a scaffold outline) moves
   to the outline spot nearest to its partner disc, on any outline arm
   of its scaffold (so it can pass round a corner onto the next side).
   The partner is then put exactly on that spot: if it rides on a
   handle (a handle disc, or an anchored disc at an arm end that is a
   handle), that handle is moved there. True if anything moved.
   ------------------------------------------------------------ */
function slideBead(tabState, bead, partner) {
  if (!partner) return false;
  const figure   = tabState.figure;
  const scaffold = tabState.instances?.[bead.layer];
  if (!scaffold || typeof scaffold.infrastructure !== "function") return false;
  const sx = figure.layers[bead.layer]?.transform || null;

  let best = null;
  for (const arm of scaffold.infrastructure()) {
    if (!arm.outline) continue;
    const near = nearestOnArm(arm, partner.x, partner.y, sx);
    if (near && (!best || near.d < best.d)) best = { ...near, arm: arm.id };
  }
  if (!best) return false;
  bead.arm = best.arm; bead.t = best.t; bead.x = best.x; bead.y = best.y;

  // Put the partner's handle on the bead.
  const cx = best.x - partner.x, cy = best.y - partner.y;
  if (Math.hypot(cx, cy) <= EPS) return true;
  const inst  = tabState.instances?.[partner.layer];
  const px    = figure.layers[partner.layer]?.transform || null;
  let idx = -1;
  if (partner.kind === "handle") idx = partner.h;
  else if (partner.kind === "anchored" && inst && typeof inst.infrastructure === "function") {
    const arm = inst.infrastructure().find((a) => a.id === partner.arm);
    if (arm && !arm.points) {
      if (Math.abs(partner.t) < 1e-9)          idx = findHandleIndex(inst, arm.a);
      else if (Math.abs(partner.t - 1) < 1e-9) idx = findHandleIndex(inst, arm.b);
    }
  }
  if (idx >= 0 && inst?.params?.points?.[idx]) {
    moveFollowerHandle(inst, idx, px, cx, cy);
    partner.x = best.x; partner.y = best.y;
  }
  return true;
} // end slideBead


/* ============================================================
   propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle)
   ------------------------------------------------------------
   Compares the welded discs of layerIndex against snapshot (from
   snapshotWeldMembers, taken before the change) and walks the weld
   graph outward for every one that moved. Redraws once at the end if
   anything followed. A layer moves at most once per call.

   drivenHandle (Phase A1): the index of the handle being dragged, when
   the change is one handle's move. Only that handle of the driving
   layer counts as already moved, so a weld can still move the layer's
   OTHER handles: this is what makes a tied corner (two handles of one
   layer welded together) travel together, which it did not before
   (Welding walk-through, Walk-through 3). Without it (a move or turn
   of the whole layer, a slider) the whole driving layer is spoken for,
   as before.

   Carried discs (Phase A1): when a follower's layer moves, its other
   welded discs may move with it (the whole layer slid along, or a
   scaffold corner moved and took its sides with it). Each of those
   is passed on too, with its own move, so a chain through a scaffold
   keeps going.

   Beads (Phase A1): a follower disc marked slide sits on a scaffold's
   outline. It does not move the scaffold: it slides to the outline
   spot nearest to where its partner now is, and that partner is put
   back on the outline there, so a handle attached to an outline runs
   along it like a bead on a wire.
   ============================================================ */
export function propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle = null) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !snapshot || !snapshot.size) return;
  const figure = tabState.figure;

  // What has already been done to each layer this call -- see
  // applyFollowerMove's own header for why this is per-handle, not just
  // per-layer. The driving layer itself counts as fully spoken for
  // (whole: true blocks it from being touched again by a path that
  // loops back to it), since the user's own drag already moved it.
  // The one exception is a tied corner (followTiedHandle below).
  // A Map is a lookup table: moved.get(layer) / moved.set(layer, value).
  // queue is the work list of discs whose move still has to be passed
  // on (first in, first out: a breadth-first walk). queued remembers
  // every disc already reached, so a loop of welds cannot go round
  // forever.
  const moved = new Map([[layerIndex, drivenHandle === null
    ? { whole: true,  handles: new Set() }
    : { whole: false, handles: new Set([drivenHandle]) }]]);
  const queue = [];
  const queued = new Set();

  for (const [n, before] of snapshot) {
    const p = pointByN(figure, n);
    if (!p) continue;
    const dx = p.x - before.x, dy = p.y - before.y;
    // Any real movement counts, however small: a slow drag moves less than
    // half a pixel at a time, and a follower left behind never catches up.
    if (Math.hypot(dx, dy) > 0.001) { queue.push({ n, dx, dy }); queued.add(n); }
  }

  let followed = false;

  while (queue.length) {
    const { n, dx, dy } = queue.shift();
    const weld = weldOf(figure, n);
    if (!weld) continue;

    for (const m of weld.members) {
      if (m.n === n || queued.has(m.n)) continue;
      const mp = pointByN(figure, m.n);
      if (!mp) continue;

      // A bead on a scaffold outline slides instead of moving its scaffold.
      if (mp.slide) {
        if (slideBead(tabState, mp, pointByN(figure, n))) followed = true;
        queued.add(m.n);
        continue;
      }

      // A disc of the driving layer that was on the same spot as a dragged
      // one, and stayed behind, is the other handle of a tied corner.
      const before = snapshot.get(n);
      const tiedHere = m.layer === layerIndex && before &&
                       Math.hypot(mp.x - before.x, mp.y - before.y) <= EPS;

      // The follower's layer's welded discs, before it moves: moving it can
      // carry its OTHER welded discs too (a whole-layer move, or a scaffold
      // corner that reshapes its sides), and each of those passes its own
      // move on to its partners (Phase A1).
      const layerBefore = tiedHere ? null : snapshotWeldMembers(figure, mp.layer);

      const didMove = tiedHere ? followTiedHandle(tabState, mp, dx, dy)
                               : applyFollowerMove(tabState, mp, dx, dy, moved);
      if (!didMove) continue;

      queued.add(m.n);
      followed = true;
      queue.push({ n: m.n, dx, dy });   // chain onward, same delta

      if (!layerBefore) continue;
      refreshPoints(tabState);          // where that layer's discs are now
      for (const [k, was] of layerBefore) {
        if (k === m.n || queued.has(k)) continue;
        const q = pointByN(figure, k);
        if (!q) continue;
        const kx = q.x - was.x, ky = q.y - was.y;
        if (Math.hypot(kx, ky) > EPS) { queued.add(k); queue.push({ n: k, dx: kx, dy: ky }); }
      }
    }
  }

  if (followed) {
    refreshPoints(tabState);
    redrawFigure(tabId);
  }

} // end propagateAfterChange

// end figureWeldMove.js
