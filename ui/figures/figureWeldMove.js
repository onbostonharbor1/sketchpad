/* figureWeldMove.js
   ============================================================
   Figures Tab -- moving welded points (the array model, 14 December)
   ============================================================
   Every object is an array of points: its handles (params.points), and
   its nails. Nail i of a straight arm is the spot i / steps along it
   (figureNails.js). A weld is a set of array positions, one from each
   object, that hold the same spot. An anchored point stores its nail
   index i as an integer; its canvas position comes from the object's
   arrays (refreshPoints). Nothing is stored as a fraction.

   Rules (Barry, 6 to 14 December):
     - A weld is never refused. A weld that cannot be met is shown broken.
     - A drag moves the point grabbed. The solver (figureSolver.js) works out
       where every welded point must be; settle applies the corrections, one
       point at a time, until the welds agree.
     - Rigid ticked on a welded layer: a drag on a weld moves that whole
       layer by the drag. Rigid unticked: only the welded point moves.
     - A handle drag lengthens its arm. A welded nail in the middle of a
       bare arm bends the arm to reach its spot. The nail keeps its number.
     - A spoke with a handle at one end (the middle) and none at the other,
       whose length is the object's radius (Inner Star, Circular Parabola),
       is stretched by changing the radius, once its middle is held by a weld
       (27 December, Barry: the weld resizes the object).
     - A point on a rectangle's side keeps its place on the side. The side
       grows or shrinks at the end that moves least.
       Ticked Rectangular: the opposite side moves with it.
     - No sliding: a weld point never moves to a different nail by itself.

   Exports used elsewhere:
     snapshotWeldMembers, isFrame, startStep, followOrStop, handleCanvasDelta,
     propagateAfterChange, memberHandle, bendCost, heldElsewhere,
     bringWithinLayer, whyNoBend, slideWeldPoint, slideBoxPoint, trialState, restoreTrial,
     weldDragStep, weldGrabMember, moveDiscOnto, boxWeldCount,
     writeTargets, translateWholeLayer, movesAsWhole, declaresWhole
   Settled 15 December: settle uses figureSolver.js, not the chain walk.
   ============================================================ */

import { infrastructureOf } from "/draw/infrastructure.js";
import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform, translateTransform, fitMap, mapTransform } from "/draw/drawTransform.js";
import { refreshPoints, NODE_CORNER_OBJECTS } from "./figurePoints.js";
import { weldIsMet, pointByN, weldOf, apartPoints, weldKey } from "./figureWeldModel.js";
// figureDraw.js -> figureCentroid.js -> this file -> figureDraw.js is a
// circular import, but it is fine: redrawFigure is only used inside a
// function body, well after every module has finished loading.
import { redrawFigure } from "./figureDraw.js";
import { solveWelds } from "./figureSolver.js";
import { setting } from "/ui/settings.js";
import { debugLog } from "/ui/debugLog.js";

// A point counts as moved when it is further than this from where it was known to be.
const MOVED = 0.001;
// Placements allowed in one settle. A weld not met within this many is left broken.
const SETTLE_LIMIT = 400;


/* dist: the distance between two points. */
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
} // end dist

/* logState(label, figure): the layers and the weld points, for the Log checkbox (ui/debugLog.js).
   Its text is built only when logging is on. */
function logState(label, figure) {
  debugLog(() => {
    const layers = figure.layers.map((l, i) => {
      const t = l.transform;
      const xf = t ? `t(${t.tx.toFixed(1)},${t.ty.toFixed(1)})` + (t.m ? `m(${t.m.a.toFixed(3)},${t.m.d.toFixed(3)})` : "") : "none";
      return `L${i}:${xf}${l.sealed ? " sealed" : ""}${l.role ? " " + l.role : ""}`;
    }).join(" | ");
    const welds = (figure.welds || []).map((w) => w.members.map((m) => {
      const p = pointByN(figure, m.n);
      return p ? `${m.n}@L${p.layer}(${p.x.toFixed(1)},${p.y.toFixed(1)})` : `${m.n}?`;
    }).join(" = ")).join(" ; ");
    return `${label} :: ${layers} :: welds ${welds}`;
  });
} // end logState


/* ------------------------------------------------------------
   isFrame(figure, layerIndex): a template (weld template) is a frame.
   ------------------------------------------------------------ */
export function isFrame(figure, layerIndex) {
  const layer = figure.layers[layerIndex];
  // A template is a frame only while sealed. Unsealed, it is an ordinary layer and moves with its welds (17 December).
  return !!layer && !layer.deleted && layer.role === "template" && !!layer.sealed;
} // end isFrame


/* ------------------------------------------------------------
   findHandleIndex(instance, pt): the index in params.points whose
   object-space position is pt, or -1.
   ------------------------------------------------------------ */
function findHandleIndex(instance, pt) {
  const pts = instance?.params?.points || [];
  for (let i = 0; i < pts.length; i++) {
    if (Math.abs(pts[i].x - pt.x) < 1e-6 && Math.abs(pts[i].y - pt.y) < 1e-6) return i;
  }
  return -1;
} // end findHandleIndex


/* straightArm(instance, point): the straight arm an anchored point sits on, or null
   (a ring or curve, or a point that is not anchored). */
function straightArm(instance, point) {
  if (point.kind !== "anchored" || !instance) return null;
  const arm = infrastructureOf(instance).find((a) => a.id === point.arm);
  return arm && !arm.points ? arm : null;
} // end straightArm


/* ------------------------------------------------------------
   memberHandle(tabState, point): the handle of the point's object that sits
   on the point, or -1. A handle point's h; an anchored point at nail 0 or at
   the last nail of a straight arm has that arm end's handle.
   ------------------------------------------------------------ */
export function memberHandle(tabState, point) {
  const instance = tabState.instances?.[point.layer];
  if (!instance) return -1;
  if (point.kind === "handle") return instance.params?.points?.[point.h] ? point.h : -1;
  const arm = straightArm(instance, point);
  if (!arm) return -1;
  if (point.f <= 1e-9)        return findHandleIndex(instance, arm.a);
  if (point.f >= 1 - 1e-9)    return findHandleIndex(instance, arm.b);
  return -1;
} // end memberHandle


/* ------------------------------------------------------------
   indicesAt(points, spot): the indices of every handle sitting at a spot
   (a corner shared by two arms is two handles at one spot).
   ------------------------------------------------------------ */
function indicesAt(points, spot) {
  const out = [];
  if (!spot) return out;
  for (let j = 0; j < points.length; j++) {
    if (Math.abs(points[j].x - spot.x) <= 1e-6 && Math.abs(points[j].y - spot.y) <= 1e-6) out.push(j);
  }
  return out;
} // end indicesAt

/* weldSpotsOnLayer(tabState, layer, points): the spots (object space) where a weld sits on this
   layer: each weld member on the layer, at its handle or at the end of its arm. Read before a
   write, while coincident handles still share a spot. */
function weldSpotsOnLayer(tabState, layer, points) {
  const spots = [];
  const figure = tabState.figure;
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      const p = pointByN(figure, m.n);
      if (!p || p.layer !== layer) continue;
      const h = memberHandle(tabState, p);
      if (h >= 0) spots.push(points[h]);
    }
  }
  return spots;
} // end weldSpotsOnLayer

/* handlesMovedWith(points, spots, j): the handles that move with handle j. Every handle at
   j's spot moves together when a weld sits on that spot (a corner shared by two arms, welded);
   otherwise handle j moves alone (19 December: the parabola's arms). */
function handlesMovedWith(points, spots, j) {
  const spot = points[j];
  const welded = spots.some((s) => Math.abs(s.x - spot.x) <= 1e-6 && Math.abs(s.y - spot.y) <= 1e-6);
  return welded ? indicesAt(points, spot) : [j];
} // end handlesMovedWith

/* writeTargets(tabState, targets): THE ONLY place a handle (or a radius) is written. targets is a list of
   { layer, h, x, y } in canvas spots, or { layer, radius } (a spoke stretched by its radius), produced by planPlace or the solver. A corner is one node
   only where a weld sits on it (handlesMovedWith): the handles at a welded spot move together,
   and handles that merely share a spot do not. Canvas spots map back into object space through
   the layer's transform. Each object's update() runs once, then any welded corner the update
   split is joined again on the value the update gave. */
export function writeTargets(tabState, targets) {
  const byLayer = new Map();
  for (const t of targets) {
    if (tabState.figure.layers[t.layer]?.locked) continue;
    if (t.radius !== undefined) {                    // a spoke stretched by its object's radius (bendPlan)
      const instance = tabState.instances?.[t.layer];
      if (!instance) continue;
      instance.params.radius = t.radius;
      if (typeof instance.update === "function") instance.update(instance.params);
      continue;
    }
    if (!byLayer.has(t.layer)) byLayer.set(t.layer, []);
    byLayer.get(t.layer).push(t);
  }
  for (const [layer, list] of byLayer) {
    const instance = tabState.instances?.[layer];
    if (!instance) continue;
    const xform = tabState.figure.layers[layer]?.transform || null;
    const points = instance.params.points;
    const spots = weldSpotsOnLayer(tabState, layer, points);       // before the write
    const groups = points.map((q, j) => handlesMovedWith(points, spots, j));
    debugLog(() => `writeTargets L${layer} groups ${JSON.stringify(groups)} targets ${list.map((t) => `h${t.h}->(${t.x.toFixed(1)},${t.y.toFixed(1)})`).join(" ")}`);
    for (const t of list) {
      const obj = inverseTransform(xform, t.x, t.y);
      for (const j of groups[t.h]) points[j] = { x: obj.x, y: obj.y };
    }
    const beforeUpdate = points.map((q) => ({ x: q.x, y: q.y }));
    if (typeof instance.update === "function") instance.update(instance.params);
    for (const group of groups) {
      if (group.length < 2) continue;
      const changed = group.find((j) => points[j].x !== beforeUpdate[j].x || points[j].y !== beforeUpdate[j].y);
      if (changed === undefined) continue;
      for (const j of group) points[j] = { x: points[changed].x, y: points[changed].y };
    }
  }
} // end writeTargets


/* ------------------------------------------------------------
   armHolds(tabState, layerIndex, arm, skipN): what already holds the ends
   and the middle of a straight arm. A handle end welded to something is
   held (moving it would move its partner). An end nail welded is held. A
   welded nail between the ends (middle) means no straight bend can keep it.
   skipN: the point being placed, whose own weld does not hold it.
   ------------------------------------------------------------ */
function armHolds(tabState, layerIndex, arm, skipN) {
  const figure = tabState.figure;
  const instance = tabState.instances?.[layerIndex];
  const ia = findHandleIndex(instance, arm.a);
  const ib = findHandleIndex(instance, arm.b);
  const holds = { heldA: false, heldB: false, middle: false };
  for (const p of figure.points) {
    if (p.layer !== layerIndex || p.n === skipN || !weldOf(figure, p.n)) continue;
    if (p.kind === "handle") {
      if (p.h === ia) holds.heldA = true;
      if (p.h === ib) holds.heldB = true;
      continue;
    }
    if (p.kind !== "anchored") continue;
    if (p.arm !== arm.id) {
      // A welded nail on another arm of this object that shares one of this arm's
      // handles: moving that handle would move the nail, so the handle is held.
      // A corner is shared by the arms that meet at its spot (the parabola's corner pair, diagonal case).
      const other = infrastructureOf(instance).find((a) => a.id === p.arm);
      if (!other) continue;
      for (const end of [other.a, other.b]) {
        if (!end) continue;           // a ring arm (the rim) has points, no ends
        const h = findHandleIndex(instance, end);
        if (h < 0) continue;
        if (h === ia) holds.heldA = true;
        if (h === ib) holds.heldB = true;
      }
      continue;
    }
    if (p.f <= 1e-9)             holds.heldA = true;
    else if (p.f >= 1 - 1e-9)    holds.heldB = true;
    else                         holds.middle = true;
  }
  return holds;
} // end armHolds


/* ------------------------------------------------------------
   radiusPlan(instance, ia, ib, holds, A, B, t, at): the plan, if any, that brings the nail at fraction t of a spoke to
   the canvas spot at by changing the object's radius. It applies to a spoke with a handle at its start (A, held by a
   weld) and none at its far end (B, set by params.radius): the whole spoke scales about A. Returns a list of
   zero or one { radius, from, to }.
   ------------------------------------------------------------ */
function radiusPlan(instance, ia, ib, holds, A, B, t, at) {
  const radius = instance.params?.radius;
  if (!(ib < 0 && ia >= 0 && holds.heldA && !holds.heldB && t > 1e-9 && Number.isFinite(radius) && radius > 0)) return [];
  const reach = dist(A, B);
  const want  = dist(A, at);
  if (reach <= 1e-9 || want <= 1e-9) return [];
  return [{ radius: radius * (want / t) / reach, from: B, to: { x: A.x + (at.x - A.x) / t, y: A.y + (at.y - A.y) / t } }];
} // end radiusPlan


/* ------------------------------------------------------------
   bendPlan(tabState, layerIndex, arm, i, at, skipN): how to bend a straight
   arm so its nail i lands on the canvas spot at. Only a free end moves; the
   other end stays put. A spoke with no handle at its far end is stretched by
   the object's radius instead (plan.radius, no plan.h).

   The arithmetic. With A and B the arm's ends on the canvas and t = i / steps,
   nail i is A + t (B - A).
     - holding A, move B:  B' = A + (at - A) / t
     - holding B, move A:  A' = (at - t B) / (1 - t)
   The end that has to move less is chosen. Returns { h, to, from, cost }, or
   null when no end can move.
   ------------------------------------------------------------ */
function bendPlan(tabState, layerIndex, arm, t, at, skipN) {
  if (!arm || arm.points) return null;
  const instance = tabState.instances?.[layerIndex];
  const xform = tabState.figure.layers[layerIndex]?.transform || null;
  if (!instance) return null;
  const holds = armHolds(tabState, layerIndex, arm, skipN);

  const A = applyTransform(xform, arm.a);
  const B = applyTransform(xform, arm.b);
  const ia = findHandleIndex(instance, arm.a);
  const ib = findHandleIndex(instance, arm.b);

  const plans = [];
  // A weld partway along the arm stops its ends being moved one at a time, but not a stretch of the whole spoke by
  // the radius: that carries the welded nail along, and the caller refuses the weld if that pulls it apart.
  if (holds.middle) {
    plans.push(...radiusPlan(instance, ia, ib, holds, A, B, t, at));
    return plans[0] || null;
  }
  if (!holds.heldB && ib >= 0 && t > 1e-9) {
    plans.push({ h: ib, from: B, to: { x: A.x + (at.x - A.x) / t, y: A.y + (at.y - A.y) / t } });
  }
  plans.push(...radiusPlan(instance, ia, ib, holds, A, B, t, at));
  if (!holds.heldA && ia >= 0 && t < 1 - 1e-9) {
    plans.push({ h: ia, from: A, to: { x: (at.x - t * B.x) / (1 - t), y: (at.y - t * B.y) / (1 - t) } });
  }
  let best = null;
  for (const plan of plans) {
    plan.cost = dist(plan.to, plan.from);
    if (!best || plan.cost < best.cost) best = plan;
  }
  return best;
} // end bendPlan


/* ------------------------------------------------------------
   planPlace(tabState, point, x, y): the handle targets that put a point on the
   canvas spot (x, y). A handle point, or an anchored point at an arm end, moves
   its handle. Any other anchored
   point bends its arm, or stretches its object's radius. Returns a list of
   { layer, h, x, y } or { layer, radius }, or null when it cannot. Nothing is written here: writeTargets (via settle) writes.
   ------------------------------------------------------------ */
function planPlace(tabState, point, x, y) {
  if (tabState.figure.layers[point.layer].locked) return null;
  const instance = tabState.instances?.[point.layer];
  if (!instance) return null;
  if (point.kind === "magic") return magicTargets(tabState, point, x, y);
  const h = memberHandle(tabState, point);
  if (h >= 0) return [{ layer: point.layer, h, x, y }];
  const arm = straightArm(instance, point);
  const plan = bendPlan(tabState, point.layer, arm, point.f, { x, y }, point.n);
  if (!plan) return null;
  if (plan.radius !== undefined) return [{ layer: point.layer, radius: plan.radius }];
  return [{ layer: point.layer, h: plan.h, x: plan.to.x, y: plan.to.y }];
} // end planPlace


/* magicTargets(tabState, point, x, y): a drag on a magic point translates its side: the side's two corners
   move by the drag, so the side keeps its length and angle (19 December, worklist item 1). A rectangle with
   Rectangular ticked moves the side only along its normal, so its corners keep right angles. Canvas spots. */
function magicTargets(tabState, point, x, y) {
  const figure = tabState.figure;
  const instance = tabState.instances?.[point.layer];
  // A regular polygon's corners are not handles: its magic points are fixed, and what is welded to them moves.
  if (instance && NODE_CORNER_OBJECTS.includes(instance.id)) return null;
  const corners = instance?.params?.points;
  if (!corners || !corners[point.side]) return null;
  const xform = figure.layers[point.layer]?.transform || null;
  const h1 = point.side, h2 = (point.side + 1) % corners.length;
  const a = applyTransform(xform, corners[h1]), b = applyTransform(xform, corners[h2]);
  let dx = x - point.x, dy = y - point.y;
  if (instance.id === "rectangle" && instance.params.rectangular !== false) {
    const sx = b.x - a.x, sy = b.y - a.y;
    const len = Math.hypot(sx, sy) || 1;
    const nx = -sy / len, ny = sx / len;             // the side's normal
    const along = dx * nx + dy * ny;
    dx = along * nx;
    dy = along * ny;
  }
  return [
    { layer: point.layer, h: h1, x: a.x + dx, y: a.y + dy },
    { layer: point.layer, h: h2, x: b.x + dx, y: b.y + dy }
  ];
} // end magicTargets

/* ------------------------------------------------------------
   weldedSpots(figure): every welded point's spot now. { n -> {x, y} }.
   ------------------------------------------------------------ */
function weldedSpots(figure) {
  const spots = new Map();
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      const p = pointByN(figure, m.n);
      if (p) spots.set(p.n, { x: p.x, y: p.y });
    }
  }
  return spots;
} // end weldedSpots


/* ------------------------------------------------------------
   snapshotWeldMembers(figure, layerIndex): the spot of every welded point on
   one layer, or on each of a list of layers, taken before a change.
   For one sealed template (a frame) it also keeps where the frame's own
   handles were (framePoints), so propagateAfterChange can tell a turn
   from a move: one weld alone cannot.
   ------------------------------------------------------------ */
export function snapshotWeldMembers(figure, layerIndex) {
  const snap = new Map();
  if (!figure.welds || !figure.welds.length) return snap;
  const layers = Array.isArray(layerIndex) ? layerIndex : [layerIndex];
  if (layers.length === 1 && isFrame(figure,layers[0])) {
    const frame = figure.layers[layers[0]];
    snap.framePoints = (frame.params.points || []).map((p) => applyTransform(frame.transform, p));
  }
  for (const weld of figure.welds) {
    for (const m of weld.members) {
      if (!layers.includes(m.layer)) continue;
      const p = pointByN(figure, m.n);
      if (p) snap.set(p.n, { x: p.x, y: p.y });
    }
  }
  return snap;
} // end snapshotWeldMembers


/* ------------------------------------------------------------
   settle(tabState, before): the change has moved some welded points. Each
   point whose spot changed is a source: every point welded to it is placed
   on its spot (placeOn), and whatever that move changes is a source in turn.
   Stops when nothing is out of place, or after SETTLE_LIMIT placements. A
   weld still out of place then is left broken; nothing is refused.
   before: each welded point's spot before the change ({ n -> {x, y} }).
   ------------------------------------------------------------ */
/* attachedToFrame(figure, layerIndex): a layer welded to a frame (a template) by any
   point. Such a layer rides its frame: it moves whole, and the frame never follows (15 December). */
export function attachedToFrame(figure, layerIndex) {
  for (const weld of figure.welds || []) {
    const onLayer = weld.members.some((m) => m.layer === layerIndex);
    if (onLayer && weld.members.some((m) => m.layer !== layerIndex && isFrame(figure, m.layer))) return true;
  }
  return false;
} // end attachedToFrame

/* frameMates(figure, layerIndex): the other layers that share a weld with this layer and are
   frames (sealed templates). They move with it when it rides them, so a weld of three
   objects stays together (Barry, 19 December: a template is just an organization when unsealed). */
function frameMates(figure, layerIndex) {
  const mates = new Set();
  for (const weld of figure.welds || []) {
    if (!weld.members.some((m) => m.layer === layerIndex)) continue;
    for (const m of weld.members) {
      if (m.layer !== layerIndex && isFrame(figure, m.layer)) mates.add(m.layer);
    }
  }
  return [...mates];
} // end frameMates

/* followAnchorPair(figure, index, solved, pulls): a layer held by exactly two of the solved weld
   points follows them with one fitted move: shift, turn and resize together (fitMap). Moving the
   ends one after the other would pull the first one out of place again while placing the second.
   Only a Line that is not sealed, or a container whose weld target is full, follows this way; a
   locked layer, or one being pulled itself, does not. Returns true when the layer was moved. */
function followAnchorPair(figure, index, solved, pulls) {
  const layer = figure.layers[index];
  const fullContainer = layer.kind === "container" && layer.weldTarget === "full";
  const unsealedLine  = layer.id === "drawLine" && !layer.sealed;
  if (layer.locked || !(fullContainer || unsealedLine)) return false;

  const pair = figure.points.filter(point => point.layer === index && solved.has(point.n));
  if (pair.length !== 2 || pair.some(point => pulls.has(point.n))) return false;

  const result = fitMap(pair, pair.map(point => solved.get(point.n)));
  if (!result || Math.hypot(result.map.a, result.map.b) < 1e-8) return false;   // no fit, or a collapse to a point
  layer.transform = mapTransform(result.map, layer.transform);
  return true;
} // end followAnchorPair

/* rideDelta(figure, layerIndex, solved): the one translation every welded point of the layer
   needs within the configured weld tolerance, or null for a stretch or resize.
   solved: the solver's spot for each welded point. */
function rideDelta(figure, layerIndex, solved) {
  const deltas = [];
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      if (m.layer !== layerIndex) continue;
      const p = pointByN(figure, m.n);
      const want = solved.get(m.n);
      if (!p || !want) continue;
      const delta = { x: want.x - p.x, y: want.y - p.y };
      if (deltas.some((d) => dist(delta, d) > setting("solverTolerance"))) return null;   // they need different moves
      deltas.push(delta);
    }
  }
  return deltas[0] ?? null;
} // end rideDelta

/* weldMovesContainer: true when a weld from outside may move this container: its weld target is
   translate or full. With none (the default, Barry 17 December) only the container's own sliders
   move it, and what is welded to its box follows. */
function weldMovesContainer(layer) {
  return !!layer && layer.kind === "container" && (layer.weldTarget === "translate" || layer.weldTarget === "full");
} // end weldMovesContainer

/* isBoxLike(p): a point a container holds on its outside, for welds: a box point, or an end of a wedge (item 38). */
function isBoxLike(p) {
  return !!p && (p.kind === "box" || p.kind === "end");
} // end isBoxLike

/* boxWeldCount(figure, layerIndex): how many welds join the layer to the box of a container that a weld may
   move (Edge welds translate or full). A layer held at two or more such welds cannot reshape without
   pulling them apart, so dragging a handle of it moves it whole, with the container (22 December). */
export function boxWeldCount(figure, layerIndex) {
  let count = 0;
  for (const weld of figure.welds || []) {
    if (!weld.members.some((m) => m.layer === layerIndex)) continue;
    const onBox = weld.members.some((m) => m.layer !== layerIndex && isBoxLike(pointByN(figure, m.n)) &&
                                           weldMovesContainer(figure.layers[m.layer]));
    if (onBox) count++;
  }
  return count;
} // end boxWeldCount


/* buildModel(tabState, wholeMoved): the solver's model of the figure now: every
   welded point's spot, its weld, and whether it is fixed. Fixed: a sealed object,
   and a layer already moved whole. A frame is not fixed: a welded point of a
   frame can be moved by the welds that reach it (the rectangle lengthens). */
function buildModel(tabState, wholeMoved) {
  const figure = tabState.figure;
  const model = { points: new Map(), welds: [], pulls: [] };
  for (const weld of figure.welds || []) {
    const ids = [];
    for (const m of weld.members) {
      const p = pointByN(figure, m.n);
      if (!p) continue;
      ids.push(m.n);
      const layer = figure.layers[p.layer];
      // A container's box point is fixed unless its weld target lets a weld from outside move it
      // (Barry, 17 December: none, the default; translate; or full). Points inside it never move.
      const movableBox = isBoxLike(p) && weldMovesContainer(layer);
      const fixed = layer?.locked || p.kind === "envelope" ||
        (layer?.sealed && !movableBox) || wholeMoved.has(p.layer);
      model.points.set(m.n, { x: p.x, y: p.y, fixed });
    }
    if (ids.length > 1) model.welds.push(ids);
  }
  return model;
} // end buildModel

/* recordBroken(tabState): the welds whose points are apart now (by where the points actually are,
   so a weld the solver left out counts too), kept as tabState.brokenKeys (weldKey) for the open
   padlock. Returns the keys that are newly broken since the last record. */
export function recordBroken(tabState) {
  const figure = tabState.figure;
  const keys = new Set();
  for (const weld of figure.welds || []) {
    if (!weldIsMet(figure, weld, setting("solverTolerance"))) keys.add(weldKey(weld));
  }
  const old = tabState.brokenKeys || new Set();
  tabState.brokenKeys = keys;
  return [...keys].filter((k) => !old.has(k));
} // end recordBroken


/* weldsBox: true when point n shares a weld with a point on a container's box. */
function weldsBox(figure, n) {
  const weld = weldOf(figure, n);
  return !!weld && weld.members.some((m) => isBoxLike(pointByN(figure, m.n)));
} // end weldsBox

/* settle: after a change, moves what is welded to the changed points until every weld is met or
   cannot be (see the header). Locked, sealed and frame layers are not moved by it. */
function settle(tabState, before, { whole = false, moved = [], pulls = null, to = null, slide = false } = {}) {
  const figure = tabState.figure;
  const wholeMoved = new Set(moved);                   // layers that move whole in this change
  refreshPoints(tabState);
  // A point the change puts on a spot (a join, a drag, a bring-in): its targets are planned and written here.
  if (to) {
    const point = pointByN(figure, to.n);
    const targets = point && planPlace(tabState, point, to.x, to.y);
    if (!targets) return false;
    writeTargets(tabState, targets);
    refreshPoints(tabState);
  }

  // Pulled points: the ones the change set (pulls), else every welded point whose spot
  // moved since before. Their spots are the anchors of the solve.
  const pullIds = new Set(pulls || []);
  if (!pulls) {
    for (const weld of figure.welds || []) {
      for (const m of weld.members) {
        const p = pointByN(figure, m.n);
        const was = before.get(m.n);
        if (p && was && dist(was, p) > MOVED) pullIds.add(m.n);
      }
    }
  }
  debugLog(() => `settle pulls [${[...pullIds].join(",")}] whole [${[...wholeMoved].join(",")}] whole-flag ${whole}`);
  if (!pullIds.size) return true;

  // Each pass: solve where every welded point must be, then correct the first point
  // that is out of place. Points that cannot be moved are skipped, so nothing loops.
  const skip = new Set();
  let placed = 0;
  while (placed < SETTLE_LIMIT) {
    const model = buildModel(tabState, wholeMoved);
    for (const n of pullIds) {
      const p = pointByN(figure, n);
      if (p && model.points.has(n)) model.pulls.push({ id: n, x: p.x, y: p.y });   // the solver takes no pull on a point it has not got
    }
    const solved = solveWelds(model, { tolerance: setting("solverTolerance") }).points;   // where every welded point must be

    let fix = null;
    for (const [n, want] of solved) {
      if (pullIds.has(n) || skip.has(n) || model.points.get(n)?.fixed) continue;
      const p = pointByN(figure, n);
      if (p && dist(p, want) > MOVED) { fix = { n, p, want }; break; }
    }
    if (!fix) break;

    const { n, p, want } = fix;
    debugLog(() => `fix n${n} L${p.layer} at (${p.x.toFixed(1)},${p.y.toFixed(1)}) want (${want.x.toFixed(1)},${want.y.toFixed(1)}) whole-flag ${whole} movesAsWhole ${movesAsWhole(tabState, p.layer)} frame ${attachedToFrame(figure, p.layer)}`);
    if (isBoxLike(p)) {
      // A container's box point (or a wedge's end) out of place (only when its weld target lets a weld move it):
      // the container follows whole, fitted to two welds when it has them (full), else translated.
      wholeMoved.add(p.layer);
      if (!followAnchorPair(figure, p.layer, solved, pullIds)) {
        translateWholeLayer(figure, p.layer, want.x - p.x, want.y - p.y);
      }
    } else if (!slide && !wholeMoved.has(p.layer) && weldsBox(figure, n) && movesAsWhole(tabState, p.layer)) {
      // Welded to a container's box (19 December, worklist item 1): the box moved, so the line is translated, not reshaped.
      wholeMoved.add(p.layer);
      translateWholeLayer(figure, p.layer, want.x - p.x, want.y - p.y);
    } else if (!whole && !wholeMoved.has(p.layer) && followAnchorPair(figure, p.layer, solved, pullIds)) {
      // A Line held by two welds: shifted, turned and resized in one move (followAnchorPair moved it).
      wholeMoved.add(p.layer);
    } else if (!wholeMoved.has(p.layer) && attachedToFrame(figure, p.layer) && rideDelta(figure, p.layer, solved)) {
      // Rides its frame: every welded point of the layer moves by the same amount, so it is translated whole.
      const d = rideDelta(figure, p.layer, solved);

      // The layer and every frame welded to it move together, so the whole weld moves.
      for (const li of [p.layer, ...frameMates(figure, p.layer)]) {
        // A frame this change already moved (or is pulling) is where the move came from;
        // moving it again by the same amount would break the weld.
        if (wholeMoved.has(li) || figure.points.some((q) => q.layer === li && pullIds.has(q.n))) continue;
        wholeMoved.add(li);
        translateWholeLayer(figure, li, d.x, d.y);
      }
    } else if (whole && movesAsWhole(tabState, p.layer) && !wholeMoved.has(p.layer)) {
      wholeMoved.add(p.layer);
      translateWholeLayer(figure, p.layer, want.x - p.x, want.y - p.y);
    } else {
      const targets = planPlace(tabState, p, want.x, want.y);

      if (targets) writeTargets(tabState, targets);
      else if (!wholeMoved.has(p.layer) && movesAsWhole(tabState, p.layer)) {
        // The point cannot reach its spot on its own shape (an ellipse's point stays on its circle): the object moves whole.
        wholeMoved.add(p.layer);

        translateWholeLayer(figure, p.layer, want.x - p.x, want.y - p.y);
      }
    }
    refreshPoints(tabState);
    const after = pointByN(figure, n);
    if (!after || dist(after, want) > MOVED) skip.add(n);
    placed++;
  }
  refreshPoints(tabState);
  recordBroken(tabState);
  return true;
} // end settle


/* settleAndRecord(tabState, before, options): settle, and return the weld keys
   that this change broke (not broken before it). */
function settleAndRecord(tabState, before, options) {
  const old = new Set(tabState.brokenKeys || []);
  settle(tabState, before, options);
  const broken = [...(tabState.brokenKeys || [])].filter((k) => !old.has(k));
  if (broken.length) debugLog(() => "welds apart by more than " + setting("solverTolerance") + " px: " + broken.join(", "));
  return broken;
} // end settleAndRecord

/* ------------------------------------------------------------
   translateWholeLayer(figure, layerIndex, dx, dy): moves a layer as a rigid
   body by a canvas amount (its transform), for Rigid.
   ------------------------------------------------------------ */
export function translateWholeLayer(figure, layerIndex, dx, dy) {
  const layer = figure.layers[layerIndex];
  debugLog(() => `translateWholeLayer L${layerIndex} by (${dx.toFixed(1)},${dy.toFixed(1)})`);
  if (layer && !layer.locked) layer.transform = translateTransform(layer.transform, dx, dy);
} // end translateWholeLayer


/* carryFrameFollowers: when a sealed template (a frame) has been moved, turned or resized, each layer
   welded to it, and to no other frame, gets the same move, so its welds stay met without bending it.
   The move is fitted from where the frame's handles were (snapshot.framePoints) to where they are now.
   Locked and sealed layers are left where they are. The followers' welded points join the snapshot. */
function carryFrameFollowers(figure, frameIndex, snapshot) {
  const frame = figure.layers[frameIndex];
  const handlesNow = frame.params.points.map((p) => applyTransform(frame.transform, p));
  if (handlesNow.length !== snapshot.framePoints.length) return;
  const fit = fitMap(snapshot.framePoints, handlesNow);
  if (!fit || fit.worst >= 1e-5) return;                               // not one move
  const { a, b, c, d } = fit.map;
  if (Math.abs(a * d - b * c) <= 1e-9) return;                         // a collapse, not a move

  const followers = new Set();
  for (const weld of figure.welds || []) {
    if (!weld.members.some((m) => m.layer === frameIndex)) continue;
    for (const m of weld.members) {
      const layer = figure.layers[m.layer];
      if (m.layer !== frameIndex && !layer.locked && !layer.sealed && frameMates(figure, m.layer).length === 1) followers.add(m.layer);
    }
  }
  for (const i of followers) {
    for (const [n, spot] of snapshotWeldMembers(figure, i)) snapshot.set(n, spot);
    figure.layers[i].transform = mapTransform(fit.map, figure.layers[i].transform);
  }
} // end carryFrameFollowers


/* ------------------------------------------------------------
   propagateAfterChange(tabId, layerIndex, snapshot): after a change to the
   layer's welded points (a handle drag, a turn, a move), the welds follow.
   snapshot: snapshotWeldMembers taken before the change.
   ------------------------------------------------------------ */
export function propagateAfterChange(tabId, layerIndex, snapshot) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !snapshot || !snapshot.size) return;
  logState(`propagate begin (layer ${layerIndex})`, tabState.figure);
  if (snapshot.framePoints?.length && isFrame(tabState.figure, layerIndex)) carryFrameFollowers(tabState.figure, layerIndex, snapshot);
  settle(tabState, snapshot);
  logState("propagate end", tabState.figure);
  redrawFigure(tabId);
} // end propagateAfterChange


/* ------------------------------------------------------------
   startStep(figure): taken before a drag step moves anything. The copy of the
   figure to put back, and the welds already apart. Kept for the callers that
   pass it; nothing is refused now.
   ------------------------------------------------------------ */
export function startStep(figure) {
  return { state: trialState(figure), apart: apartPoints(figure, setting("solverTolerance")) };
} // end startStep


/* ------------------------------------------------------------
   followOrStop(tabId, layerIndex, snapshot, ...): the change has been made;
   the welds follow. Nothing is stopped or put back (the array model never
   refuses a move). Returns "" for the callers that show a note.
   ------------------------------------------------------------ */
export function followOrStop(tabId, layerIndex, snapshot) {
  propagateAfterChange(tabId, layerIndex, snapshot);
  return "";
} // end followOrStop


/* weldOnLoop(figure, weld): true when the weld lies on a closed loop of welded layers: its members' layers are still
   joined to one another through the other welds, so the layers form a ring (a quadrilateral of four lines, say).
   Items 40: such a weld is dragged by its corner alone. */
function weldOnLoop(figure, weld) {
  const layers = [...new Set(weld.members.map((m) => m.layer))];
  if (layers.length < 2) return false;
  const reached = new Set([layers[0]]);
  const queue = [layers[0]];
  for (let k = 0; k < queue.length; k++) {
    for (const other of figure.welds || []) {
      if (other === weld || !other.members.some((m) => m.layer === queue[k])) continue;
      for (const m of other.members) {
        if (reached.has(m.layer)) continue;
        reached.add(m.layer);
        queue.push(m.layer);
      }
    }
  }
  return layers.slice(1).some((li) => reached.has(li));
} // end weldOnLoop


/* ------------------------------------------------------------
   weldDragStep(tabId, n, dx, dy): one step of a drag on the weld n (the weld
   disc). Rigid: each other welded layer whose Rigid box is ticked moves whole
   by the drag. The grabbed point moves by the drag, and the welds follow.
   ------------------------------------------------------------ */
export function weldDragStep(tabId, n, dx, dy) {
  const ts     = uiState.figures.tabs[tabId];
  const figure = ts?.figure;
  const point  = figure ? pointByN(figure, n) : null;
  const weld   = figure ? weldOf(figure, n) : null;
  if (!point || !weld || figure.layers[point.layer].locked) return "";
  // A sealed template's points are fixed (see weldedSpots): nothing is refused. The weld that cannot be met is shown broken.
  const before = weldedSpots(figure);
  logState(`weldDrag begin n${n} L${point.layer} d(${dx.toFixed(1)},${dy.toFixed(1)})`, figure);

  // A weld on a closed loop of welded layers moves its corner alone (item 40, Barry 22 December): translating the
  // layers whole would carry the whole loop. The layers meeting there pivot and stretch about their far ends instead.
  const onLoop = weldOnLoop(figure, weld);
  const moved = new Set([point.layer]);
  for (const m of weld.members) {
    if (onLoop || moved.has(m.layer) || figure.layers[m.layer].sealed || !movesAsWhole(ts, m.layer)) continue;
    translateWholeLayer(figure, m.layer, dx, dy);
    moved.add(m.layer);
  }
  refreshPoints(ts);
  // A magic point moves its own side, not the whole object (19 December, worklist item 1).
  const rigid = !onLoop && movesAsWhole(ts, point.layer) && point.kind !== "magic";
  if (rigid) translateWholeLayer(figure, point.layer, dx, dy);
  const to = rigid ? null : { n: point.n, x: point.x + dx, y: point.y + dy };
  const newlyBroken = settleAndRecord(ts, before, { whole: !onLoop, moved: [...moved], pulls: [point.n], to });
  logState("weldDrag end", figure);
  redrawFigure(tabId);
  // The move is the normal outcome; the broken weld is news, so the note needs no Tick
  // (Barry, 20 December: "do the movement but break the lock").
  return newlyBroken.length
    ? "Moved. A weld could not be kept, so it is broken: an open padlock marks it."
    : "";
} // end weldDragStep


/* ------------------------------------------------------------
   movesAsWhole(tabState, layerIndex): when a drag on a weld moves this welded
   layer as a whole. A rectangle moves whole when Rectangular is ticked (Barry,
   15 December); other layers when Rigid is not unticked. Unticked: only the
   welded point moves.
   ------------------------------------------------------------ */
export function movesAsWhole(tabState, layerIndex) {
  const layer = tabState.figure.layers[layerIndex];
  if (!layer) return false;
  const instance = tabState.instances?.[layerIndex];
  if (declaresWhole(instance)) return WHOLE_RULE[instance.id](instance.params);
  return layer.rigid !== false;
} // end movesAsWhole

/* WHOLE_RULE: the objects with their own rule for moving whole on a weld drag, by registry id (18 December: this
   was a movesWhole method on each object, which the draw registry does not carry). A rectangle moves whole when
   Rectangular is ticked (Barry, 15 December). Objects not listed follow the layer's Rigid flag. */
const WHOLE_RULE = {
  rectangle: (p) => p.rectangular !== false
};

/* declaresWhole(instance): the object has its own rule in WHOLE_RULE. */
export function declaresWhole(instance) {
  return !!instance && typeof WHOLE_RULE[instance.id] === "function";
} // end declaresWhole


/* ------------------------------------------------------------
   weldGrabMember(tabState, weld): the member of a weld that a press on the
   weld disc should grab: among the members on layers that are not locked, the
   first one with a handle at its spot (a parabola end point, say), else the
   first of them. A rectangle's side point has no handle, and a locked layer
   does not move, so grabbing either would move nothing.
   ------------------------------------------------------------ */
export function weldGrabMember(tabState, weld) {
  // A member on a locked layer cannot move, so a drag by it would do nothing: free layers come first,
  // then, among them, a member with a handle under it (20 December, worklist item 3).
  const layers = tabState.figure.layers;
  const free = weld.members.filter((m) => !layers[m.layer]?.locked);
  const choices = free.length ? free : weld.members;
  for (const m of choices) {
    const p = pointByN(tabState.figure, m.n);
    if (p && handlesAtPoint(tabState, p).length) return m;
  }
  return choices[0];
} // end weldGrabMember


/* handlesAtPoint(tabState, point): the handles of the point's object that sit
   at the point's spot (a Parabola's corner has two). */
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


/* ------------------------------------------------------------
   slideBoxPoint(tabId, n, k): puts the box point n of a container on place k of its side (item 39), then the welds
   follow: the line end welded there comes with it. The container does not move: the point is the one pulled.
   ------------------------------------------------------------ */
export function slideBoxPoint(tabId, n, k) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const point    = pointByN(figure, n);
  if (!point || point.kind !== "box") return;
  const before = weldedSpots(figure);
  point.k = k;
  refreshPoints(tabState);
  settle(tabState, before, { slide: true });   // the line pivots and stretches; it is not carried whole
  redrawFigure(tabId);
} // end slideBoxPoint


/* ------------------------------------------------------------
   slideWeldPoint(tabId, n, layerIndex, arm, i): puts the point n on nail i of
   its arm (the point's line), then the welds follow. A handle point becomes a
   nail point, since the weld leaves the handle.
   ------------------------------------------------------------ */
export function slideWeldPoint(tabId, n, layerIndex, arm, i) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const point    = pointByN(figure, n);
  if (!point) return;
  const before = weldedSpots(figure);
  point.kind = "anchored";
  delete point.h;
  point.arm = arm.id;
  point.f   = i / arm.steps;
  refreshPoints(tabState);
  settle(tabState, before);
  redrawFigure(tabId);
} // end slideWeldPoint


/* ------------------------------------------------------------
   bringWithinLayer(tabState, point, x, y, heldHandles): puts a point on the
   canvas spot (x, y) without moving its layer as a whole (a join of two
   points of one object). heldHandles is accepted for the caller; a handle
   that is held is not moved by the array model, so it is not checked here.
   ------------------------------------------------------------ */
export function bringWithinLayer(tabState, point, x, y) {
  return settle(tabState, weldedSpots(tabState.figure), { to: { n: point.n, x, y } }) === true;
} // end bringWithinLayer


/* ------------------------------------------------------------
   bendCost(tabState, layerIndex, arm, i, at): how far the free end of the arm
   would move for nail i to land on at, or Infinity if it cannot bend. A
   right-click join uses it to choose the nail that moves the free end least.
   ------------------------------------------------------------ */
export function bendCost(tabState, layerIndex, arm, i, at) {
  const plan = bendPlan(tabState, layerIndex, arm, i / arm.steps, at, null);
  return plan ? plan.cost : Infinity;
} // end bendCost


/* ------------------------------------------------------------
   whyNoBend(tabState, layerIndex, armId, i): in words, why nail i of the arm
   cannot bend, or "" if it can.
   ------------------------------------------------------------ */
export function whyNoBend(tabState, layerIndex, armId, i) {
  const instance = tabState.instances?.[layerIndex];
  const arm = infrastructureOf(instance).find((a) => a.id === armId);
  if (!arm) return "";
  if (arm.points) return "its line is part of a curve or ring, which cannot bend";
  const holds = armHolds(tabState, layerIndex, arm, null);
  if (holds.middle) return "its line has another welded point between its ends";
  if (holds.heldA && holds.heldB) return "both ends of its line are held";
  return "";
} // end whyNoBend


/* ------------------------------------------------------------
   heldElsewhere(tabState, point): true if the point's layer has a welded point
   in some other weld than the point's own.
   ------------------------------------------------------------ */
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
   handleCanvasDelta(layer, before, after): how far a handle moved on the
   canvas, from its object-space place before a step to after it.
   ------------------------------------------------------------ */
export function handleCanvasDelta(layer, before, after) {
  const a = applyTransform(layer.transform, before);
  const b = applyTransform(layer.transform, after);
  return { dx: b.x - a.x, dy: b.y - a.y };
} // end handleCanvasDelta


/* ------------------------------------------------------------
   trialState(figure) / restoreTrial(tabState, state): copy and put back what
   a move can change. Kept for the callers that try a step and take it back.
   Each layer's params object is kept and refilled, because the live object
   shares it; the object is built afresh from them (init).
   ------------------------------------------------------------ */
export function trialState(figure) {
  return {
    params:     figure.layers.map((l) => structuredClone(l.params)),
    transforms: figure.layers.map((l) => structuredClone(l.transform)),
    points:     structuredClone(figure.points),
    welds:      structuredClone(figure.welds || []),
    nextPoint:  figure.nextPoint
  };
} // end trialState

/* restoreTrial: puts the figure back as trialState took it, before the next way of joining is tried. */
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
    const inst = tabState.instances?.[i];
    if (inst && typeof inst.init === "function") inst.init();
  });
  figure.points    = structuredClone(state.points);
  figure.welds     = structuredClone(state.welds);
  figure.nextPoint = state.nextPoint;
  refreshPoints(tabState);
} // end restoreTrial

/* ------------------------------------------------------------
   moveDiscOnto(tabId, point, x, y): a right-click join moves the joining point
   onto the spot (x, y). Human placement is never exact, so the point's object
   moves to meet the anchor; nothing is refused, and the welds follow.
   ------------------------------------------------------------ */
export function moveDiscOnto(tabId, point, x, y, options = {}) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !point || tabState.figure.layers[point.layer]?.locked) return false;
  const before = weldedSpots(tabState.figure);
  // First try (no bend): a rigid layer shifts whole, so its nail lands on the weld point
  // (Barry: "the other shifts so its nail lands on the weld point"). A handle is moved, not the layer.
  if (options.bend === false && movesAsWhole(tabState, point.layer) && memberHandle(tabState, point) < 0) {
    // A plain shift is not settled: a weld it pulls apart stays apart, so the join
    // sees it and tries the bend instead.
    translateWholeLayer(tabState.figure, point.layer, x - point.x, y - point.y);
    refreshPoints(tabState);
    redrawFigure(tabId);
    return true;
  }
  if (!settle(tabState, before, { to: { n: point.n, x, y } })) return false;
  redrawFigure(tabId);
  return true;
} // end moveDiscOnto

// end figureWeldMove.js
