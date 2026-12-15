/* figureWeldMove.js
   ============================================================
   Figures Tab -- Moving a Weld (Phase 8; follow rule of Phase A4)
   ============================================================
   Role:
     When a welded layer changes, moves the other members of its
     welds to follow. Also slides a weld point along a line
     (slideWeldPoint, Phase A4), and lets a caller try a move and take
     it back (trialState / restoreTrial).

   Moving a weld (propagateAfterChange(), the move-propagation rule):
     Hooked into moveHandle() (ui/interactor.js, drag and the arrow
     keys) and setTransform() (figureCentroid.js, move and turn) via a
     snapshot taken just before the change and compared just after.
     Every weld member of the layer being changed that actually moved
     seeds a breadth-first walk of the weld graph. For each neighbor
     point reached, the follow rule (one rule everywhere, Barry,
     2026-12-06):
       - the weld sits at one of the neighbor's own handles (a handle
         point, or a point at t = 0 or 1 whose arm end is a handle) ->
         that handle moves by the same canvas delta, and the object
         reshapes;
       - otherwise -> the whole layer shifts by the delta;
       - and if that shift would pull another weld apart, the arm bends
         instead (S37, Barry 2026-12-06): the arm's end that is not
         held (not in a weld, not a corner shared with another handle)
         moves so the point lands exactly, the arm pivoting and
         stretching about its held end (bendArm). An arm already
         welded partway along turns and stretches about that weld
         instead, both ends moving (pivot-stretch, Barry 7 December).
         A ring, a curve, an arm held at both ends, or one welded at two
         places along it cannot bend, and then the weld comes apart as
         before (a join or a slide is refused instead).
     A weld between two points of the SAME layer (S39, 7 December): when
     one of them moves with its layer's own handle, the other follows by
     its handle, else its arm bends (followWithinLayer); a layer never
     shifts to meet itself.
     How "would pull apart" is found: propagateAfterChange does the
     plain walk first; if that leaves a weld apart, it puts everything
     back and walks again letting the layers that are welded elsewhere
     bend, and keeps whichever leaves fewer welds apart.
     So ends bend and crossings carry: a weld at handles reshapes the
     objects in it and goes no further, while a weld mid-line moves
     the other layer whole, and on through its other welds. (Until
     Phase A4 a third case moved both ends of a mid-arm weld's arm,
     reshaping a Parabola welded part way along; it was dropped.)
     Each handle moves at most once per drag (two different handles of
     one layer can each move once, which is how a corner's two members
     travel together); a second weld edge that would move the same
     handle again, or a whole layer that has already moved in pieces or
     as a whole, is left alone, which is how an unsatisfiable weld
     (two paths disagreeing about where something should land) shows up.

   A worked example. Layer 1 is a Parabola with its far end
   (line2_pt2) at (350, 350); layer 0 is a Line whose start (pt1) is
   also at (350, 350). Point 2 sits on the Parabola's arm2 at t = 1,
   point 1 on the Line at t = 0, and figure.welds is
     [ { members: [ { layer: 0, n: 1 }, { layer: 1, n: 2 } ] } ]
   You drag the Line's start to (410, 310):
     1. interactor.js calls beforeMove: snapshot { 1 -> (350, 350) }
        (only layer 0's welded points; the Line is the layer moving).
     2. the handle moves, the Line redraws, refreshPoints puts point 1
        at (410, 310).
     3. afterMove calls propagateAfterChange: point 1 moved by
        (+60, -40), so it seeds the walk.
     4. its weld's other member is point 2: anchored, t = 1, and the
        end of arm2 is the Parabola's own handle line2_pt2. So that
        one handle moves by (+60, -40), to (410, 310).
     5. point 2 is queued in turn, but its weld has no member left
        that hasn't been reached, so the walk ends; one redraw.
   The Parabola's other end and its corner do not move: only the
   welded end follows, and the parabola reshapes.

   Riding a frame (TP2, Barry 9 December): a scaffold (a weld template)
   is a frame. A layer is attached to a frame if it is welded to it,
   directly or through other layers (attachedLayers). When the frame
   changes -- a handle dragged, its box, a slider -- the change is worked
   out as one map of the canvas from where its handles were to where they
   are now (fitMap, drawTransform.js), and every attached layer's
   transform gets that same map (rideFrame). So every kind of object
   rides the same way, however many welds hold it, and the welds to the
   frame stay met because both sides moved alike. Then the usual walk
   runs with the frame and its riders all counted as already moved, for
   ordinary welds to layers that are not riding.
     - A layer attached to two frames does not ride either (a conflict);
       its welds are left to the usual rules and show red if they part.
     - A frame edit that is not one map (a free corner of a polygon
       dragged, its number of sides changed) rides nobody: the usual
       rules again, until a non-affine map is designed.
     - No frame exception (13 December, item 5): a frame is an ordinary object.
       A weld that comes apart stops the edit as for any object (followOrStop).

   Exports:
     snapshotWeldMembers(figure, layerIndex)
     isFrame(figure, layerIndex)
     attachedLayers(figure, frameIndex)
     startStep(figure)
     followOrStop(tabId, layerIndex, snapshot, start, drivenHandle)
     propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle)
     memberHandle(tabState, point)
     moveDiscOnto(tabId, point, x, y, { bend })
     bringWithinLayer(tabState, point, x, y, heldHandles)
     bendCost(tabState, layerIndex, arm, t, at)
     heldElsewhere(tabState, point)
     whyNoBend(tabState, layerIndex, armId, t)
     slideWeldPoint(tabId, n, layerIndex, arm, i)
     trialState(figure), restoreTrial(tabState, state)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform, translateTransform, rotateTransformAbout,
         scaleTransformAbout, fitMap, mapTransform } from "/draw/drawTransform.js";
import { refreshPoints } from "./figurePoints.js";
import { EPS, pointByN, weldOf, unmetWelds, apartPoints } from "./figureWeldModel.js";
import { layerLabel } from "./figureModel.js";
// figureDraw.js -> figureCentroid.js -> this file -> figureDraw.js is a
// circular import, but it is fine: redrawFigure is only used inside a
// function body, well after every module has finished loading.
import { redrawFigure } from "./figureDraw.js";


/* ============================================================
   snapshotWeldMembers(figure, layerIndex)
   ------------------------------------------------------------
   The current canvas position of every welded disc on one layer (or on
   each of a list of layers, TP1), taken just before it is about to
   change. { n -> {x,y} }.
   ============================================================ */
export function snapshotWeldMembers(figure, layerIndex) {
  const snap = new Map();
  if (!figure.welds || !figure.welds.length) return snap;
  const layers = Array.isArray(layerIndex) ? layerIndex : [layerIndex];   // TP1: one layer or several

  for (const weld of figure.welds) {
    for (const m of weld.members) {
      if (!layers.includes(m.layer)) continue;
      const p = pointByN(figure, m.n);
      if (p) snap.set(p.n, { x: p.x, y: p.y });
    }
  }
  // TP2: a frame's handles where they are now, on the canvas, so the
  // change can be read as one map afterwards (rideFrame).
  snap.frames = new Map();
  for (const li of layers) if (isFrame(figure, li)) snap.frames.set(li, frameHandles(figure, li));
  return snap;
} // end snapshotWeldMembers


/* ------------------------------------------------------------
   isFrame(figure, layerIndex): a scaffold (weld template) is a frame
   (TP2). A guide is never welded to, so it carries nothing.
   ------------------------------------------------------------ */
export function isFrame(figure, layerIndex) {
  const layer = figure.layers[layerIndex];
  return !!layer && !layer.deleted && layer.role === "scaffold";
} // end isFrame


// frameHandles: a layer's handles (params.points) on the canvas.
function frameHandles(figure, layerIndex) {
  const layer = figure.layers[layerIndex];
  return (layer.params?.points || []).map((p) => applyTransform(layer.transform || null, p));
} // end frameHandles


/* ------------------------------------------------------------
   attachedLayers(figure, frameIndex) -> Set of layer indices
   Every layer welded to the frame, directly or through other layers
   (TP2). The walk does not go through another frame: what is welded
   only to that one belongs to it.
   ------------------------------------------------------------ */
export function attachedLayers(figure, frameIndex) {
  const found = new Set();
  const todo  = [frameIndex];
  while (todo.length) {
    const li = todo.shift();
    for (const weld of figure.welds || []) {
      if (!weld.members.some((m) => m.layer === li)) continue;
      for (const m of weld.members) {
        if (m.layer === frameIndex || found.has(m.layer)) continue;
        if (figure.layers[m.layer]?.deleted) continue;
        found.add(m.layer);
        todo.push(m.layer);          // item 5 (13 December): a template is an ordinary object; frames follow too
      }
    }
  }
  return found;
} // end attachedLayers


/* ------------------------------------------------------------
   rideFrame(tabState, drivers, snapshot) -> [rider layer indices]
   TP2. For each frame among the drivers whose handles were noted in the
   snapshot: the map from where they were to where they are now; if it
   is one map (it misses by less than RIDE_MISS px), every layer attached
   to that frame, and to no other frame, gets it on its transform. The
   riders' welded points, before they ride, are added to the snapshot so
   their moves are passed on to layers that are not riding. Returns the
   riders (empty when nothing rode).
   ------------------------------------------------------------ */
const RIDE_MISS = 0.5;

function rideFrame(tabState, drivers, snapshot) {
  const figure = tabState.figure;
  const riders = [];
  if (!snapshot.frames) return riders;
  for (const [frame, before] of snapshot.frames) {
    const fit = fitMap(before, frameHandles(figure, frame));
    if (!fit || fit.worst > RIDE_MISS) continue;            // not one map: the usual rules
    const isNothing = Math.abs(fit.map.a - 1) < 1e-9 && Math.abs(fit.map.d - 1) < 1e-9 &&
                      Math.abs(fit.map.b) < 1e-9 && Math.abs(fit.map.c) < 1e-9 &&
                      Math.abs(fit.map.e) < 1e-9 && Math.abs(fit.map.f) < 1e-9;
    if (isNothing) continue;
    const others = [...snapshot.frames.keys()].filter((f) => f !== frame);
    for (const li of attachedLayers(figure, frame)) {
      if (drivers.includes(li) || riders.includes(li)) continue;
      // Attached to another frame too (one not moving with this one): a conflict, no ride.
      const elsewhere = figure.layers.some((l, f) => f !== frame && !others.includes(f) &&
                                                    isFrame(figure, f) && attachedLayers(figure, f).has(li));
      if (elsewhere) continue;
      for (const [n, at] of snapshotWeldMembers(figure, li)) if (!snapshot.has(n)) snapshot.set(n, at);
      const layer = figure.layers[li];
      Object.assign(layer.transform, mapTransform(fit.map, layer.transform));
      riders.push(li);
    }
  }
  if (riders.length) refreshPoints(tabState);
  return riders;
} // end rideFrame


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
  // 14 December (Barry: with Rectangular ticked a rectangle stays square whichever of its corners the walk moves):
  // every walk move of a corner of a ticked four-corner rectangle sets the corner's neighbours (keepRightAngles).
  if (instance.params.rectangular !== false && instance.params.points.length === 4) {
    keepRightAngles(instance.params.points, idx);
  }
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


/* weldedGroupLayers(figure, layerIndex): the layers joined to layerIndex by welds, directly or through other
   layers (10 December). They move together when one of them is dragged. */
export function weldedGroupLayers(figure, layerIndex) {
  // Item 4 (13 December): a layer whose rigid move is unticked moves alone, and does not pull the layers it is
  // welded to. A ticked layer (the default, and always for layers that are not break-apart pieces) moves its group.
  if (figure.layers[layerIndex]?.rigid === false) return [layerIndex];
  const group = new Set([layerIndex]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const w of figure.welds || []) {
      const layers = w.members.map((m) => m.layer);
      if (!layers.some((li) => group.has(li))) continue;
      for (const li of layers) {
        if (figure.layers[li]?.rigid === false) continue;
        if (!group.has(li)) { group.add(li); grew = true; }
      }
    }
  }
  return [...group];
} // end weldedGroupLayers


/* handleCanvasDelta(layer, before, after): how far a handle moved on the canvas, from its object-space place
   before a step to after it (through the layer's transform, so a turned or scaled layer is measured right). */
export function handleCanvasDelta(layer, before, after) {
  const a = applyTransform(layer.transform, before);
  const b = applyTransform(layer.transform, after);
  return { dx: b.x - a.x, dy: b.y - a.y };
} // end handleCanvasDelta


/* carryWeldedGroup(tabId, layerIndex, dx, dy): moves the whole welded group of layerIndex by a canvas amount, rigidly,
   so no weld comes apart (12 December: a plain drag on a weld moves what it holds). A group with a frame (scaffold) in
   it does not move; the note for that case is returned, else "". */
export function carryWeldedGroup(tabId, layerIndex, dx, dy) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  for (const li of weldedGroupLayers(figure, layerIndex)) translateWholeLayer(figure, li, dx, dy);
  refreshPoints(tabState);
} // end carryWeldedGroup


/* ------------------------------------------------------------
   endIsHeld(tabState, layerIndex, h, layerMoved, skipN)
   True if handle h of the layer must stay where it is while one of
   its arms bends (S37): it has already moved this pass, another of
   the layer's own handles sits on it (a Parabola's corner: moving one
   of the two would split the corner), or a welded point of the layer
   sits on it. skipN: the point being moved, whose own weld does not
   hold it.
   ------------------------------------------------------------ */
function endIsHeld(tabState, layerIndex, h, layerMoved, skipN = null) {
  if (layerMoved && layerMoved.handles.has(h)) return true;
  const figure   = tabState.figure;
  const instance = tabState.instances?.[layerIndex];
  const pts      = instance?.params?.points || [];
  const here     = pts[h];
  if (!here) return true;
  for (let k = 0; k < pts.length; k++) {
    if (k !== h && Math.abs(pts[k].x - here.x) < 1e-6 && Math.abs(pts[k].y - here.y) < 1e-6) return true;
  }
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      if (m.layer !== layerIndex || m.n === skipN) continue;
      const p = pointByN(figure, m.n);
      if (p && memberHandle(tabState, p) === h) return true;
    }
  }
  return false;
} // end endIsHeld


/* ------------------------------------------------------------
   secondMovedWeld(tabState, point, queued)
   For a follower's welded point whose partner has just moved: another
   welded point of the same layer whose partner has moved too (it is in
   queued, the points already moved this walk). Returns { point, target }
   with target the partner's place now, or null if there is none, or more
   than one (three or more places cannot all be fitted by a turn and a
   stretch, so the layer follows weld by weld as before).
   ------------------------------------------------------------ */
function secondMovedWeld(tabState, point, queued) {
  const figure = tabState.figure;
  const found  = [];
  for (const weld of figure.welds || []) {
    const mine = weld.members.find((m) => m.layer === point.layer && m.n !== point.n);
    if (!mine || weld.members.some((m) => m.n === point.n)) continue;
    const partner = weld.members.find((m) => m.layer !== point.layer && queued.has(m.n));
    if (!partner) continue;
    const q = pointByN(figure, mine.n);
    const p = pointByN(figure, partner.n);
    if (q && p) found.push({ point: q, target: { x: p.x, y: p.y } });
  }
  return found.length === 1 ? found[0] : null;
} // end secondMovedWeld


/* ------------------------------------------------------------
   fitTwoWelds(tabState, first, second, secondTarget)
   Moves a follower layer so both of its welded points land on their
   partners at once (Barry, 8 December: a Line welded twice to a Circular
   Parabola's ring stretches when the ring is resized). first's target is
   its partner's place now, found from its weld; second's is given.
   - Both on one straight arm whose two ends are handles nobody else
     holds (a Line): the two ends move so the arm runs through both
     places. With s and t the two points' fractions along the arm and A',
     B' their targets, the arm's direction becomes D = (B' - A') / (t - s),
     its first end A' - s D and its second that plus D. The handles are
     moved in object space through the layer's transform.
   - Anywhere else on the layer: the whole layer turns about the first
     point, scales about it and shifts, so both land (rotateTransformAbout,
     scaleTransformAbout, translateTransform); its shape stays the same.
   Not used when both points sit on handles: then each handle follows its
   own weld and the object reshapes, as it always has. A scaffold never
   follows this way (a scaffold stays put). True if moved.
   ------------------------------------------------------------ */
function fitTwoWelds(tabState, first, second, secondTarget) {
  const figure   = tabState.figure;
  const layer    = figure.layers[first.layer];
  const instance = tabState.instances?.[first.layer];
  if (!layer || !instance || instance.scaffold || layer.role === "scaffold") return false;

  const partnerOf = (pt) => {
    const weld = weldOf(figure, pt.n);
    const m = weld?.members.find((w) => w.layer !== pt.layer);
    return m ? pointByN(figure, m.n) : null;
  };
  const firstPartner = partnerOf(first);
  if (!firstPartner) return false;
  const A2 = { x: firstPartner.x, y: firstPartner.y };
  const B2 = secondTarget;
  const A  = { x: first.x,  y: first.y };
  const B  = { x: second.x, y: second.y };
  const span = Math.hypot(B.x - A.x, B.y - A.y);
  if (span < EPS) return false;                          // the two points are one place: nothing to fit
  // Both on handles: each handle follows its own weld and the object
  // reshapes, as before (a Parabola held by two corners of a scaffold).
  if (memberHandle(tabState, first) >= 0 && memberHandle(tabState, second) >= 0) return false;

  // A straight arm with both points on it and free ends: stretch the arm.
  if (first.kind === "anchored" && second.kind === "anchored" && first.arm === second.arm &&
      Math.abs(first.t - second.t) > 1e-6) {
    const arm = instance.infrastructure?.().find((a) => a.id === first.arm);
    const ia  = arm && !arm.points ? findHandleIndex(instance, arm.a) : -1;
    const ib  = arm && !arm.points ? findHandleIndex(instance, arm.b) : -1;
    if (ia >= 0 && ib >= 0 && !endIsHeld(tabState, first.layer, ia, null, first.n) &&
        !endIsHeld(tabState, first.layer, ia, null, second.n) &&
        !endIsHeld(tabState, first.layer, ib, null, first.n) &&
        !endIsHeld(tabState, first.layer, ib, null, second.n) &&
        heldOnArm(tabState, first.layer, arm, first.t).filter((t) => Math.abs(t - second.t) > 1e-6).length === 0) {
      const s = first.t, t = second.t;
      const D  = { x: (B2.x - A2.x) / (t - s), y: (B2.y - A2.y) / (t - s) };
      const E1 = { x: A2.x - s * D.x, y: A2.y - s * D.y };
      const E2 = { x: E1.x + D.x, y: E1.y + D.y };
      const xform = layer.transform || null;
      const Aend = applyTransform(xform, arm.a);
      const Bend = applyTransform(xform, arm.b);
      moveFollowerHandle(instance, ia, xform, E1.x - Aend.x, E1.y - Aend.y);
      moveFollowerHandle(instance, ib, xform, E2.x - Bend.x, E2.y - Bend.y);
      return true;
    }
  }

  // Anywhere else: turn, scale and shift the whole layer.
  const turn  = Math.atan2(B2.y - A2.y, B2.x - A2.x) - Math.atan2(B.y - A.y, B.x - A.x);
  const scale = Math.hypot(B2.x - A2.x, B2.y - A2.y) / span;
  let t = rotateTransformAbout(layer.transform, A.x, A.y, turn);
  t = scaleTransformAbout(t, A.x, A.y, scale);
  t = translateTransform(t, A2.x - A.x, A2.y - A.y);
  // Into the layer's own transform object, not a new one, so everything
  // holding the layer sees it (as figureCentroid.js setTransform does).
  if (layer.transform) Object.assign(layer.transform, t); else layer.transform = t;
  return true;
} // end fitTwoWelds


/* ------------------------------------------------------------
   heldOnArm(tabState, layerIndex, arm, t)
   The fractions along the arm of the layer's welded points that sit
   on it partway (not at a handle end, which endIsHeld covers), other
   than the point at t itself. A bend must keep each of them where it
   is: moving one end would slide such a point off its weld.
   ------------------------------------------------------------ */
function heldOnArm(tabState, layerIndex, arm, t) {
  const figure = tabState.figure;
  const held   = [];
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      if (m.layer !== layerIndex) continue;
      const p = pointByN(figure, m.n);
      if (!p || p.kind !== "anchored" || p.arm !== arm.id) continue;
      if (Math.abs(p.t - t) < 1e-6) continue;                        // the point being moved
      if (memberHandle(tabState, p) >= 0) continue;                   // an end on a handle: endIsHeld's case
      if (!held.some((s) => Math.abs(s - p.t) < 1e-6)) held.push(p.t);
    }
  }
  return held;
} // end heldOnArm


/* ------------------------------------------------------------
   planBend(tabState, layerIndex, arm, t, at, layerMoved, skipN)
   How to bend a straight arm so its point at fraction t lands on
   `at` (canvas space): { moves: [{ h, dx, dy }], cost, kind }, the
   handles to move and by how much on the canvas, and how far the
   furthest moves; or null if the arm cannot bend. kind is "bend" or
   "pivot".

   The arithmetic. With A and B the arm's ends on the canvas, its
   point at t is A + t (B - A).
   - Bend (S37): holding A and moving B, the point lands on W when
     B' = A + (W - A) / t. Holding B and moving A, when
     A' = (W - t B) / (1 - t). If both ends are free, the end that has
     to move less is chosen (the far end, usually).
   - Pivot-stretch (Barry, 7 December): when the arm is already welded
     partway along, at fraction s (point S), moving one end would slide
     S off its weld. Instead both ends move, turning and stretching the
     arm about S: the arm's direction becomes D = (W - S) / (t - s), so
     A' = S - s D and B' = A' + D. The point at s stays on S and the
     point at t lands on W. Both ends must be free to move. Nails stay
     evenly spaced, so their spacing changes.
   Why null: a ring or curve (arm.points); two or more points already
   welded partway along (no straight line keeps them all); an end that
   must move is held. whyNoBend says which, for the refusal message.
   A layer's transform turns, shifts and scales evenly, so fractions are
   the same on the canvas as in object space.
   ------------------------------------------------------------ */
function planBend(tabState, layerIndex, arm, t, at, layerMoved, skipN = null) {
  if (!arm || arm.points) return null;
  const instance = tabState.instances?.[layerIndex];
  if (!instance) return null;
  const xform = tabState.figure.layers[layerIndex]?.transform || null;
  const A = applyTransform(xform, arm.a);
  const B = applyTransform(xform, arm.b);
  const ia = findHandleIndex(instance, arm.a);
  const ib = findHandleIndex(instance, arm.b);
  const aFree = ia >= 0 && !endIsHeld(tabState, layerIndex, ia, layerMoved, skipN);
  const bFree = ib >= 0 && !endIsHeld(tabState, layerIndex, ib, layerMoved, skipN);
  const held  = heldOnArm(tabState, layerIndex, arm, t);

  // Already welded partway along: pivot-stretch about that point, or nothing.
  if (held.length > 1) return null;
  if (held.length === 1) {
    if (!aFree || !bFree) return null;
    const s  = held[0];
    const S  = { x: A.x + s * (B.x - A.x), y: A.y + s * (B.y - A.y) };
    const D  = { x: (at.x - S.x) / (t - s), y: (at.y - S.y) / (t - s) };
    const A2 = { x: S.x - s * D.x, y: S.y - s * D.y };
    const B2 = { x: A2.x + D.x, y: A2.y + D.y };
    const moves = [{ h: ia, dx: A2.x - A.x, dy: A2.y - A.y }, { h: ib, dx: B2.x - B.x, dy: B2.y - B.y }];
    return { moves, cost: Math.max(...moves.map((m) => Math.hypot(m.dx, m.dy))), kind: "pivot" };
  }

  let best = null;
  const consider = (h, from, to) => {
    const dx = to.x - from.x, dy = to.y - from.y;
    const cost = Math.hypot(dx, dy);
    if (!best || cost < best.cost) best = { moves: [{ h, dx, dy }], cost, kind: "bend" };
  };
  if (bFree && t > 1e-6) {
    consider(ib, B, { x: A.x + (at.x - A.x) / t, y: A.y + (at.y - A.y) / t });
  }
  if (aFree && t < 1 - 1e-6) {
    consider(ia, A, { x: (at.x - t * B.x) / (1 - t), y: (at.y - t * B.y) / (1 - t) });
  }
  return best;
} // end planBend


/* ============================================================
   whyNoBend(tabState, layerIndex, armId, t)
   ------------------------------------------------------------
   Why the arm a point sits on cannot bend, in words for a refusal
   message (figureWelds.js), or "" if it can. Checked in the order
   planBend checks.
   ============================================================ */
export function whyNoBend(tabState, layerIndex, armId, t) {
  const instance = tabState.instances?.[layerIndex];
  const arm = instance?.infrastructure?.().find((a) => a.id === armId);
  if (!arm) return "";
  if (arm.points) return "its line is part of a curve or ring, which cannot bend";
  const figure = tabState.figure;
  const onNail = figure.points.find((p) => p.layer === layerIndex && p.kind === "anchored" && p.arm === armId &&
                                           Math.abs(p.t - t) < 1e-6 && weldOf(figure, p.n));
  if (onNail) return "its point nearest here is already in a weld";
  const held = heldOnArm(tabState, layerIndex, arm, t);
  if (held.length > 1) return "its line is already welded at two places along it";
  const ia = findHandleIndex(instance, arm.a);
  const ib = findHandleIndex(instance, arm.b);
  const aFree = ia >= 0 && !endIsHeld(tabState, layerIndex, ia, null);
  const bFree = ib >= 0 && !endIsHeld(tabState, layerIndex, ib, null);
  if (held.length === 1 && !(aFree && bFree)) {
    return "its line is welded partway along and an end is held, so it cannot turn and stretch about that weld";
  }
  if (held.length === 0 && !aFree && !bFree) return "both ends of its line are held";
  return "";
} // end whyNoBend


/* ============================================================
   bendCost(tabState, layerIndex, arm, t, at)
   ------------------------------------------------------------
   How far the free end would have to move for the arm's point at t
   to land on `at`, or Infinity if the arm cannot bend. A right-click
   join uses it to pick, among the nails near the weld point, the one
   that moves the free end least (figureWelds.js weldAtClick).
   ============================================================ */
export function bendCost(tabState, layerIndex, arm, t, at) {
  const plan = planBend(tabState, layerIndex, arm, t, at, null);
  return plan ? plan.cost : Infinity;
} // end bendCost


/* ============================================================
   heldElsewhere(tabState, point)
   ------------------------------------------------------------
   True if the point's layer has a welded point in some other weld
   than the point's own: shifting that layer whole would carry the
   other weld along, so it is a layer that may need to bend.
   ============================================================ */
export function heldElsewhere(tabState, point) {
  const figure = tabState.figure;
  const own    = weldOf(figure, point.n);
  for (const weld of figure.welds || []) {
    if (weld === own) continue;
    if (weld.members.some((m) => m.layer === point.layer && m.n !== point.n)) return true;
  }
  return false;
} // end heldElsewhere


/* ------------------------------------------------------------
   bendArm(tabState, point, dx, dy, layerMoved)
   Bends the arm a point sits on so the point moves by (dx, dy) on the
   canvas (planBend): one end moves, or for an arm already welded
   partway along, both (pivot-stretch). True if it bent.
   ------------------------------------------------------------ */
function bendArm(tabState, point, dx, dy, layerMoved) {
  if (point.kind !== "anchored") return false;
  const instance = tabState.instances?.[point.layer];
  if (!instance || typeof instance.infrastructure !== "function") return false;
  const arm  = instance.infrastructure().find((a) => a.id === point.arm);
  const plan = planBend(tabState, point.layer, arm, point.t, { x: point.x + dx, y: point.y + dy }, layerMoved, point.n);
  if (!plan) return false;
  const xform = tabState.figure.layers[point.layer]?.transform || null;
  for (const move of plan.moves) {
    moveFollowerHandle(instance, move.h, xform, move.dx, move.dy);
    layerMoved.handles.add(move.h);
  }
  return true;
} // end bendArm


/* keepRightAngles(points, h): a four-corner rectangle, corners 0..3 in order, sides 0..3 (side s joins corners s and
   s+1). Side 0 and side 2 run across, sides 1 and 3 run up and down. Moving corner h, the corner across the side that
   runs across from it takes its height, and the corner across the side that runs up and down takes its width
   (14 December). Points are object space. */
function keepRightAngles(points, h) {
  const next = (h + 1) % 4, prev = (h + 3) % 4;
  if (h % 2 === 0) {
    points[next].y = points[h].y;
    points[prev].x = points[h].x;
  } else {
    points[next].x = points[h].x;
    points[prev].y = points[h].y;
  }
} // end keepRightAngles


/* ============================================================
   memberHandle(tabState, point)
   ------------------------------------------------------------
   The index of the object's own handle a point sits on, or -1: a
   handle point's h, or for an anchored point at either end of a
   straight arm (t = 0 or 1), the handle at that end if there is one.
   A point on a ring or mid-line is on no handle.
   ============================================================ */
export function memberHandle(tabState, point) {
  const instance = tabState.instances?.[point.layer];
  if (!instance) return -1;
  if (point.kind === "handle") return instance.params?.points?.[point.h] ? point.h : -1;
  if (point.kind !== "anchored" || typeof instance.infrastructure !== "function") return -1;
  const arm = instance.infrastructure().find((a) => a.id === point.arm);
  if (!arm || arm.points) return -1;
  if (Math.abs(point.t) < 1e-9)     return findHandleIndex(instance, arm.a);
  if (Math.abs(point.t - 1) < 1e-9) return findHandleIndex(instance, arm.b);
  return -1;
} // end memberHandle


/* armWeldedPartway: true if the straight arm the point sits on has another
   of its layer's welded points partway along it (heldOnArm). */
function armWeldedPartway(tabState, point) {
  if (point.kind !== "anchored") return false;
  const arm = tabState.instances?.[point.layer]?.infrastructure?.().find((a) => a.id === point.arm);
  return !!arm && !arm.points && heldOnArm(tabState, point.layer, arm, point.t).length > 0;
} // end armWeldedPartway


/* ------------------------------------------------------------
   applyFollowerMove(tabState, point, dx, dy, moved, bend)
   Moves one follower point's layer by the canvas delta, by the follow
   rule in the header: its handle, or the whole layer. With bend true
   (the second try, S37), a layer welded elsewhere bends the point's
   arm instead of shifting, if the arm can bend. True if something
   moved.

   moved tracks what has already been done to each layer THIS drag, at
   the right grain to tell a real conflict from two independent moves
   that just happen to land on the same layer: moved.get(layerIndex) =
   { whole: bool, handles: Set<index> }. A second whole-layer shift of
   the same layer is refused (that IS a conflict -- the unsatisfiable
   case), and so is moving the same handle index twice, but two
   DIFFERENT handle indices on one layer are both allowed -- that is
   exactly how a weld ties two of an object's own corner handles
   together (a joined Parabola corner) and moves them as one.
   ------------------------------------------------------------ */
function applyFollowerMove(tabState, point, dx, dy, moved, bend = false) {

  const figure = tabState.figure;
  const xform  = figure.layers[point.layer]?.transform || null;

  let layerMoved = moved.get(point.layer);
  if (!layerMoved) { layerMoved = { whole: false, handles: new Set() }; moved.set(point.layer, layerMoved); }
  if (layerMoved.whole) return false;   // already moved as a whole; nothing more to add

  const instance = tabState.instances?.[point.layer];
  if (!instance) return false;

  // An arm welded partway along (a Line welded once, then welded again at
  // its end): moving the end's handle alone would slide the first weld's
  // point off it, so on the bending try the arm turns and stretches about
  // that weld instead (pivot-stretch, planBend).
  if (bend && heldElsewhere(tabState, point) && armWeldedPartway(tabState, point) &&
      bendArm(tabState, point, dx, dy, layerMoved)) return true;

  const h = memberHandle(tabState, point);
  if (h >= 0) {
    if (layerMoved.handles.has(h)) return false;   // this exact handle already moved this pass
    moveFollowerHandle(instance, h, xform, dx, dy);
    layerMoved.handles.add(h);
    return true;
  }

  // 14 December (Barry: the line lengthens and the weld keeps its place on it): a point on a bare arm bends the arm
  // so the point keeps its fraction along it. A layer is not shifted whole here.
  if (bendArm(tabState, point, dx, dy, layerMoved)) return true;
  return false;

} // end applyFollowerMove


/* ============================================================
   moveDiscOnto(tabId, point, x, y, { bend })
   ------------------------------------------------------------
   Moves a point's layer so the point lands on (x, y), canvas space:
   a right-click weld brings each joining layer's nail onto the weld
   point this way (figureWelds.js weldAtClick). It moves the way a
   weld follower moves (applyFollowerMove): the handle the point sits
   on, or the whole layer, or with bend true and the layer welded
   elsewhere, its arm bends (S37). Anything already welded to that
   layer follows (propagateAfterChange). True if something moved.
   ============================================================ */
export function moveDiscOnto(tabId, point, x, y, { bend = false } = {}) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !point) return false;
  const dx = x - point.x, dy = y - point.y;
  if (Math.hypot(dx, dy) < 1e-9) return false;
  const snapshot = snapshotWeldMembers(tabState.figure, point.layer);
  const didMove  = applyFollowerMove(tabState, point, dx, dy, new Map(), bend);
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
  const idx = memberHandle(tabState, point);
  if (!instance || idx < 0) return false;
  return moveFollowerHandle(instance, idx, tabState.figure.layers[point.layer].transform || null, dx, dy);
} // end followTiedHandle


/* followWithinLayer: a point of a layer moves by (dx, dy) without its layer
   shifting (S39): by its handle, if it sits on one that has not already
   moved this pass, else by bending its arm (bendArm). True if it moved. */
function followWithinLayer(tabState, point, dx, dy, layerMoved) {
  const instance = tabState.instances?.[point.layer];
  if (!instance) return false;
  const idx = memberHandle(tabState, point);
  if (idx >= 0 && !layerMoved.handles.has(idx)) {
    moveFollowerHandle(instance, idx, tabState.figure.layers[point.layer].transform || null, dx, dy);
    layerMoved.handles.add(idx);
    return true;
  }
  return bendArm(tabState, point, dx, dy, layerMoved);
} // end followWithinLayer


/* ============================================================
   bringWithinLayer(tabState, point, x, y, heldHandles)
   ------------------------------------------------------------
   Moves a point onto canvas spot (x, y) without moving its layer as a
   whole (S39, joining two points of one object): by its handle, else
   by bending its arm. heldHandles: handles of the layer that must stay
   (the other point's). True if it moved.
   ============================================================ */
export function bringWithinLayer(tabState, point, x, y, heldHandles = []) {
  const layerMoved = { whole: false, handles: new Set(heldHandles) };
  return followWithinLayer(tabState, point, x - point.x, y - point.y, layerMoved);
} // end bringWithinLayer


/* ============================================================
   propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle)
   ------------------------------------------------------------
   Compares the welded points of layerIndex against snapshot (from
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

   Carried points (Phase A1): when a follower's layer moves, its other
   welded points may move with it (the whole layer shifted, or a
   scaffold corner moved and took its sides with it). Each of those
   is passed on too, with its own move, so a chain keeps going.

   (Phase A1's beads, points that slid along a scaffold's outline as
   their partner moved, were dropped in Phase A4: a weld point is
   slid along a line on purpose instead, slideWeldPoint below.)
   ============================================================ */
export function propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle = null) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !snapshot || !snapshot.size) return;
  const figure = tabState.figure;

  // TP2: a frame's attached layers ride it first; then they count as
  // driving layers too, so the walk only reaches layers that are not riding.
  const drivers = Array.isArray(layerIndex) ? layerIndex : [layerIndex];
  const riders  = rideFrame(tabState, drivers, snapshot);
  if (riders.length) layerIndex = [...drivers, ...riders];

  // S37: the plain walk first. If it leaves a weld apart, put everything
  // back and walk again letting the layers welded elsewhere bend; keep
  // whichever leaves fewer welds apart. A weld that was already apart
  // before this change stays apart either way, so only a real gain
  // counts.
  const before   = trialState(figure);
  let followed   = walkWelds(tabState, layerIndex, snapshot, drivenHandle, false);
  const apart    = unmetWelds(figure).size;
  if (apart > 0) {
    const plain = trialState(figure);
    restoreTrial(tabState, before);
    const bent = walkWelds(tabState, layerIndex, snapshot, drivenHandle, true);
    if (unmetWelds(figure).size < apart) followed = bent;
    else restoreTrial(tabState, plain);
  }

  if (followed || riders.length) {
    refreshPoints(tabState);
    redrawFigure(tabId);
  }

} // end propagateAfterChange


/* ============================================================
   startStep(figure) / followOrStop(tabId, layerIndex, snapshot, start, drivenHandle)
   ------------------------------------------------------------
   A drag that would pull a weld apart stops (Barry, 8 December, D1).
   startStep, taken before a drag step moves anything: a copy of the
   figure to put back (trialState) and the welds already apart
   (apartPoints). followOrStop, after the step has moved the dragged
   handle or layer: the welded layers follow (propagateAfterChange); if a
   weld that was whole has come apart all the same, everything goes back
   to how it was before the step, the dragged thing included, and the
   message for the note is returned ("" when the step stood). The drag
   goes on: the next step is tried from the mouse's new place, so it
   follows again once the mouse is somewhere every weld can be kept.
   A weld already apart before the step stops nothing. Used for handle
   drags (figureLayers.js) and for moving, turning and resizing a layer
   by its centroid (figureCentroid.js). Sliders are not stopped.
   ============================================================ */
export function startStep(figure) {
  return { state: trialState(figure), apart: apartPoints(figure) };
} // end startStep

/* handleIsWelded(figure, layerIndex, h): true when handle h of that layer is a weld member (13 December).
   A free handle (no weld) is not carried with a welded group when it moves. */
/* moveWeldPointAlone(tabId, n, dx, dy): moves the points of the weld n by a canvas amount, and nothing else. A
   handle point moves its handle. An anchored point (a point on an arm) moves the handles that sit at its spot (a
   Parabola's corner has two, both at one spot). No layer is translated as a whole. Each handle moves once. */
export function moveWeldPointAlone(tabId, n, dx, dy) {
  const ts = uiState.figures.tabs[tabId];
  const weld = ts ? weldOf(ts.figure, n) : null;
  if (!weld) return false;
  // Work out every handle to move before moving any, since a move changes the others' spots.
  const moves = new Map();   // "layer:h" -> the handle to move once
  for (const m of weld.members) {
    const point = pointByN(ts.figure, m.n);
    if (!point) continue;
    const instance = ts.instances?.[point.layer];
    if (!instance) continue;
    const hs = point.kind === "handle" ? [memberHandle(ts, point)] : handlesAtPoint(ts, point);
    for (const h of hs) {
      if (h < 0) continue;
      const key = point.layer + ":" + h;
      if (!moves.has(key)) moves.set(key, { instance, h, xform: ts.figure.layers[point.layer]?.transform || null });
    }
  }
  for (const mv of moves.values()) moveFollowerHandle(mv.instance, mv.h, mv.xform, dx, dy);
  refreshPoints(ts);
  return moves.size > 0;
} // end moveWeldPointAlone


/* weldDragStep(tabId, n, dx, dy): one step of a plain drag on a weld (14 December: the only constraint is that
   a weld may not be pulled apart). The step is taken, and if it pulls a weld apart it is put back, as a handle
   drag is (followOrStop). Returns the note to show, or "". */
/* anchoredSpots(figure): where each anchored point (a point on a scaffold's side or a line) is now: Map n -> {x, y}.
   A frame's side moves when its corner moves, so its anchored points move with it (refreshPoints). */
function anchoredSpots(figure) {
  const spots = new Map();
  for (const p of figure.points || []) if (p.kind === "anchored") spots.set(p.n, { x: p.x, y: p.y });
  return spots;
} // end anchoredSpots


/* followAnchoredPartners(tabId, spotsBefore): an anchored point that moved (its frame's side moved) takes its welded
   handles with it: each handle welded to it is moved to its new spot, so the weld is not pulled apart (TP2: anything
   attached to a template moves with it). Moving a handle goes through moveWeldPointAlone, so its own welds follow. */
function followAnchoredPartners(tabId, spotsBefore) {
  const ts = uiState.figures.tabs[tabId];
  if (!ts) return;
  refreshPoints(ts);
  const figure = ts.figure;
  // 14 December (Barry: the line a weld sits on gets longer, the weld keeps its place on it: point 15 of 30 stays
  // point 15): a partner on a bare arm, with no handle of its own at its spot, bends its arm so the point keeps
  // its fraction along the arm and lands on the moved spot (bendArm, planBend).
  const movedLayers = new Map();
  for (const [n, was] of spotsBefore) {
    const p = pointByN(figure, n);
    if (!p || Math.hypot(p.x - was.x, p.y - was.y) < EPS) continue;
    const w = weldOf(figure, n);
    if (!w) continue;
    for (const m of w.members) {
      if (m.n === n) continue;
      // 14 December: a welded point that is on an arm end (anchored, with the arm's own handle at its spot) is
      // carried by that handle, aimed at the anchored point's new spot (one object at a time).
      const q = pointByN(figure, m.n);
      if (!q || Math.hypot(q.x - p.x, q.y - p.y) < EPS) continue;
      const h = memberHandle(ts, q);
      const inst = ts.instances?.[q.layer];
      if (!inst) continue;
      if (h < 0) {
        let layerMoved = movedLayers.get(q.layer);
        if (!layerMoved) { layerMoved = { whole: false, handles: new Set() }; movedLayers.set(q.layer, layerMoved); }
        bendArm(ts, q, p.x - q.x, p.y - q.y, layerMoved);
        refreshPoints(ts);
        continue;
      }
      const xform = figure.layers[q.layer]?.transform || null;
      const now = applyTransform(xform, inst.params.points[h]);
      moveFollowerHandle(inst, h, xform, p.x - now.x, p.y - now.y);
      refreshPoints(ts);
    }
  }
} // end followAnchoredPartners


export function weldDragStep(tabId, n, dx, dy) {
  const ts = uiState.figures.tabs[tabId];
  if (!ts) return "";
  const figure = ts.figure;
  const spotsBefore = anchoredSpots(figure);
  const pointsBefore = new Map(figure.points.map((p) => [p.n, { x: p.x, y: p.y }]));
  // 14 December (Barry: "if rigid is checked, the entire rectangle moves"): the other layers welded to the grabbed
  // point's layer move with the drag when their Rigid move box is ticked. An unticked layer moves only its welded point.
  const carried = rigidPartnersOf(figure, pointByN(figure, n)?.layer);
  // 14 December (Barry: points move, and a weld marks where the point sits on the next object): only the grabbed
  // handle moves by the drag. Its welded partners are then carried to its new spot by the welds (propagateAfterChange
  // below), one object at a time, instead of each being moved by the drag as well.
  const grabbed = pointByN(figure, n);
  if (grabbed && grabbed.kind === "handle") {
    moveFollowerHandle(ts.instances[grabbed.layer], grabbed.h, figure.layers[grabbed.layer]?.transform || null, dx, dy);
    refreshPoints(ts);
  } else if (grabbed) {
    // An anchored grabbed point: the handles at its spot move, each to its own target (a tied corner's second handle
    // moves through the first's update, so it is moved only the rest of the way).
    const xform = figure.layers[grabbed.layer]?.transform || null;
    const instance = ts.instances[grabbed.layer];
    const aims = handlesAtPoint(ts, grabbed).map((h) => {
      const at = applyTransform(xform, instance.params.points[h]);
      return { h, x: at.x + dx, y: at.y + dy };
    });
    for (const { h, x, y } of aims) {
      const now = applyTransform(xform, instance.params.points[h]);
      moveFollowerHandle(instance, h, xform, x - now.x, y - now.y);
    }
    refreshPoints(ts);
  }
  // 14 December (Barry: only the welded point moves; the rectangle is not translated): no other layer is moved as a
  // whole here. The welded partners follow their points below.
  for (const li of carried) translateWholeLayer(figure, li, dx, dy);
  if (carried.length) refreshPoints(ts);
  followAnchoredPartners(tabId, spotsBefore);
  // 14 December (Barry: the arms welded to a moved point move with it; that is what a weld is): every other weld of
  // a point that moved is walk-followed, as a handle drag is (propagateAfterChange). The move is never put back.
  const point = pointByN(figure, n);
  // 14 December (Barry: the rectangle's weld point moved with its rigid layer while the parabola end stayed behind):
  // the layers carried by a rigid move drive the walk as well.
  if (point) propagateAfterChange(tabId, [point.layer, ...carried], pointsBefore);
  return "";
} // end weldDragStep


/* weldGrabMember(tabState, weld): the member a press on a weld grabs. A member whose spot has handles of its
   layer (a parabola's end point, say) is grabbed first, so the handle moves; a member on a bare arm (a rectangle's
   side) has none, and dragging it would move nothing. Falls back to the first member (14 December). */
export function weldGrabMember(tabState, weld) {
  for (const m of weld.members) {
    const point = pointByN(tabState.figure, m.n);
    if (point && handlesAtPoint(tabState, point).length) return m;
  }
  return weld.members[0];
} // end weldGrabMember


/* rigidPartnersOf(figure, layerIndex): the layers welded to layerIndex, directly or through other welds, that have
   their Rigid move box ticked (14 December). Unlike weldedGroupLayers, layerIndex's own box does not decide this:
   it is the partners' boxes that say whether they are carried. Returns [] for no layer. */
function rigidPartnersOf(figure, layerIndex) {
  if (!Number.isInteger(layerIndex)) return [];
  const group = new Set([layerIndex]);
  const out = [];
  let grew = true;
  while (grew) {
    grew = false;
    for (const w of figure.welds || []) {
      const layers = w.members.map((m) => m.layer);
      if (!layers.some((li) => group.has(li))) continue;
      for (const li of layers) {
        if (group.has(li) || figure.layers[li]?.rigid === false) continue;
        group.add(li);
        out.push(li);
        grew = true;
      }
    }
  }
  return out;
} // end rigidPartnersOf


/* handlesAtPoint(tabState, point): the indices of the handles of point's layer that sit at the point's spot (an
   anchored point is on an arm; a Parabola's corner has two handles at one spot), or []. */
function handlesAtPoint(tabState, point) {
  const instance = tabState.instances?.[point.layer];
  const xform = tabState.figure.layers[point.layer]?.transform || null;
  const pts = instance?.params?.points || [];
  const found = [];
  for (let i = 0; i < pts.length; i++) {
    const at = applyTransform(xform, pts[i]);
    if (Math.abs(at.x - point.x) < 0.5 && Math.abs(at.y - point.y) < 0.5) found.push(i);
  }
  return found;
} // end handlesAtPoint


function handleIsWelded(figure, layerIndex, h) {
  if (!Number.isInteger(h)) return false;
  const point = (figure.points || []).find((q) => q.layer === layerIndex && q.kind === "handle" && q.h === h);
  return !!point && !!weldOf(figure, point.n);
} // end handleIsWelded


export function followOrStop(tabId, layerIndex, snapshot, start, drivenHandle = null, delta = null) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !start) return "";
  const figure = tabState.figure;
  propagateAfterChange(tabId, layerIndex, snapshot, drivenHandle);
  // Item 5 (13 December): no frame exception; a template is an ordinary object, so the usual weld rules apply.
  const broken = [...unmetWelds(figure)].find((w) => !w.members.some((m) => start.apart.has(m.n)));
  if (!broken) return "";
  // 10 December (Barry: "everything connected; this is how welds work"): a handle drag moves the whole welded
  // group by the handle's own movement, rigidly, so no weld comes apart. The step is put back first, then the
  // group is carried. A frame in the group moves with it (12 December).
  // 13 December (Barry: "a press on a free handle moves only that handle"): the group is carried only when the
  // pressed handle is itself welded. A free handle that pulls a weld apart is stopped below, not carried.
  // 14 December (Barry: dragging an end point lengthens its arm and the line it is welded to; nothing is carried):
  // the handle's move stands and the welds follow it (propagateAfterChange above).
  // 14 December (Barry: a move is not refused; a weld it pulls apart shows as broken): the move stands.
  refreshPoints(tabState);
  redrawFigure(tabId);
  return "";
} // end followOrStop


/* ------------------------------------------------------------
   walkWelds(tabState, layerIndex, snapshot, drivenHandle, bend)
   One walk of the weld graph for propagateAfterChange (its header
   explains it); bend is passed to every follower's move. True if
   anything followed.
   ------------------------------------------------------------ */
function walkWelds(tabState, layerIndex, snapshot, drivenHandle, bend) {

  const figure = tabState.figure;

  // What has already been done to each layer this call -- see
  // applyFollowerMove's own header for why this is per-handle, not just
  // per-layer. The driving layer itself counts as fully spoken for
  // (whole: true blocks it from being touched again by a path that
  // loops back to it), since the user's own drag already moved it.
  // The one exception is a tied corner (followTiedHandle below).
  // A Map is a lookup table: moved.get(layer) / moved.set(layer, value).
  // queue is the work list of points whose move still has to be passed
  // on (first in, first out: a breadth-first walk). queued remembers
  // every point already reached, so a loop of welds cannot go round
  // forever.
  // layerIndex may be a list (TP1: several layers moved together by one
  // map); each of them is spoken for, as the one driving layer is.
  const drivers = Array.isArray(layerIndex) ? layerIndex : [layerIndex];
  // Only the first is the layer whose handle may have been dragged; the
  // others (a set, TP1, or a frame's riders, TP2) moved whole.
  const moved = new Map(drivers.map((li, k) => [li, drivenHandle === null || k > 0
    ? { whole: true,  handles: new Set() }
    : { whole: false, handles: new Set([drivenHandle]) }]));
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

      // A point of the driving layer that was on the same spot as a dragged
      // one, and stayed behind, is the other handle of a tied corner.
      const before = snapshot.get(n);
      const tiedHere = drivers.includes(m.layer) && before &&
                       Math.hypot(mp.x - before.x, mp.y - before.y) <= EPS;

      // The follower's layer's welded points, before it moves: moving it can
      // carry its OTHER welded points too (a whole-layer move, or a scaffold
      // corner that reshapes its sides), and each of those passes its own
      // move on to its partners (Phase A1).
      const layerBefore = tiedHere ? null : snapshotWeldMembers(figure, mp.layer);

      // Another point of the driving layer, welded to a point of that same layer
      // that moved (a weld within one object, S39):
      // it comes by its handle or by bending, never by shifting its own layer.
      // A tied corner is the case where it sits on a handle, so it is checked
      // first; a point between nails on the same spot is not a tied corner.
      const movedPoint = pointByN(figure, n);
      const sameLayer  = !!movedPoint && movedPoint.layer === m.layer && drivers.includes(m.layer);

      // Item 5 (14 December): a template is an ordinary object, so a frame follows
      // what is welded to it as any other layer does. No frame exception here.

      // A layer welded at two places whose partners have both moved follows
      // both at once (Barry, 8 December): fitted through the two new places
      // in one step, instead of following one weld and dropping the other.
      if (!tiedHere && !sameLayer && !moved.has(mp.layer)) {
        const second = secondMovedWeld(tabState, mp, queued);
        if (second && fitTwoWelds(tabState, mp, second.point, second.target)) {
          moved.set(mp.layer, { whole: true, handles: new Set() });
          followed = true;
          refreshPoints(tabState);
          for (const q of [mp, second.point]) {
            queued.add(q.n);
            const now = pointByN(figure, q.n);
            const was = layerBefore?.get(q.n);
            queue.push({ n: q.n, dx: was ? now.x - was.x : dx, dy: was ? now.y - was.y : dy });
          }
          for (const [k, was] of layerBefore || []) {
            if (queued.has(k)) continue;
            const q = pointByN(figure, k);
            if (!q) continue;
            const kx = q.x - was.x, ky = q.y - was.y;
            if (Math.hypot(kx, ky) > EPS) { queued.add(k); queue.push({ n: k, dx: kx, dy: ky }); }
          }
          continue;
        }
      }

      const didMove = tiedHere && memberHandle(tabState, mp) >= 0 ? followTiedHandle(tabState, mp, dx, dy)
                    : sameLayer ? followWithinLayer(tabState, mp, dx, dy, moved.get(m.layer))
                                : applyFollowerMove(tabState, mp, dx, dy, moved, bend);
      if (!didMove) continue;

      queued.add(m.n);
      followed = true;
      queue.push({ n: m.n, dx, dy });   // chain onward, same delta

      if (!layerBefore) continue;
      refreshPoints(tabState);          // where that layer's points are now
      for (const [k, was] of layerBefore) {
        if (k === m.n || queued.has(k)) continue;
        const q = pointByN(figure, k);
        if (!q) continue;
        const kx = q.x - was.x, ky = q.y - was.y;
        if (Math.hypot(kx, ky) > EPS) { queued.add(k); queue.push({ n: k, dx: kx, dy: ky }); }
      }
    }
  }

  if (followed) refreshPoints(tabState);
  return followed;

} // end walkWelds


/* ============================================================
   slideWeldPoint(tabId, n, layerIndex, arm, i)
   ------------------------------------------------------------
   Phase A4: moves a weld point along one of its lines to nail i.
   n is the weld member on layerIndex whose line it is; arm that line
   (an arm object of that layer). The member is put on the nail (a
   handle point becomes a point on the line, since the weld is leaving
   the handle), and every other member follows by the follow rule
   (propagateAfterChange with this layer as the driver, so this layer
   itself never moves). A green point slides the same way; with no
   weld, nothing else moves. Whether the move pulled another weld
   apart is the caller's question (figurePointer.js refuses it).
   ============================================================ */
export function slideWeldPoint(tabId, n, layerIndex, arm, i) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const point    = pointByN(figure, n);
  if (!point) return;
  const was = new Map([[n, { x: point.x, y: point.y }]]);

  point.kind = "anchored";
  delete point.h;
  point.arm = arm.id;
  point.t   = i / arm.steps;
  refreshPoints(tabState);

  propagateAfterChange(tabId, layerIndex, was);
  refreshPoints(tabState);
} // end slideWeldPoint


/* ============================================================
   trialState(figure) / restoreTrial(tabState, state)
   ------------------------------------------------------------
   Phase A4: try a move and take it back if it pulls a weld apart.
   trialState copies what a move can change (each layer's params and
   transform, the points, the welds); restoreTrial puts the copies
   back. Each layer's params object is kept and only its contents are
   replaced, because the layer's live object shares it (figureLayers.js
   header), and the object is built afresh from them (init). An array in the params
   (points, above all) is kept too and refilled, because the handle
   dragger (interactor.js) holds the chosen layer's points array while
   a drag goes on, and a drag can now try a move and take it back
   (propagateAfterChange, S37). What is put back is a fresh copy of
   the state, so one state can be put back more than once (a join
   tries twice, S37).
   ============================================================ */
export function trialState(figure) {
  return {
    params:     figure.layers.map((l) => structuredClone(l.params)),
    transforms: figure.layers.map((l) => structuredClone(l.transform)),
    points:     structuredClone(figure.points),
    welds:      structuredClone(figure.welds || []),
    nextPoint:  figure.nextPoint
  };
} // end trialState

export function restoreTrial(tabState, state) {
  const figure = tabState.figure;
  figure.layers.forEach((layer, i) => {
    const saved = structuredClone(state.params[i]);
    for (const key of Object.keys(layer.params)) if (!(key in saved)) delete layer.params[key];
    for (const [key, value] of Object.entries(saved)) {
      const current = layer.params[key];
      if (Array.isArray(current) && Array.isArray(value)) { current.length = 0; current.push(...value); }
      else layer.params[key] = value;
    }
    layer.transform = structuredClone(state.transforms[i]);
    // init(), not update(): an object keeps working geometry of its own
    // (a Parabola's two Line objects), and update() would take the restored
    // handles as a drag of that geometry (a moved middle handle shifts the
    // whole arm). init() builds it afresh from the params, as opening a
    // saved figure does (figureLayers.js rebuildInstances).
    const inst = tabState.instances?.[i];
    if (inst && typeof inst.init === "function") inst.init();
  });
  figure.points    = structuredClone(state.points);
  figure.welds     = structuredClone(state.welds);
  figure.nextPoint = state.nextPoint;
  refreshPoints(tabState);
} // end restoreTrial

// end figureWeldMove.js
