/* figureWelds.js
   ============================================================
   Figures Tab -- Welds (Phase 8)
   ============================================================
   Role:
     A weld ties together discs that sit at the same spot on different
     layers (or, for a corner, two discs on the same layer). A weld is
     not itself draggable: dragging one of its member discs (because the
     disc is on a handle, or is a free disc) moves every other member's
     layer to follow, so the figure keeps meeting at that point.

   Creating and removing a weld (right-click, figurePointer.js):
     toggleWeldAt() is the whole of it. Right-click a disc already in a
     group to drop it out (dissolving the group if that leaves fewer
     than two members). Right-click a disc not in a group: if another
     disc (any layer, the same layer included, for tying a corner) sits
     within hit radius, join or start a group with it. Right-click a
     bare infrastructure point: numbers it first (the same as a left
     click would), but only if that creates a disc that lands on an
     existing one, or on another arm of its own object at the same
     spot -- otherwise nothing happens, so right-clicking empty
     infrastructure cannot litter the figure with lone discs.
     Creating a weld never moves anything: discs must already coincide.

     cornerPartners(): an object's own corner handles (a Parabola's
     line1_pt2 and line2_pt1, say) are separate fields, independent by
     default (Phase 7's "fan/bowtie" finding) -- only one of them is
     ever the disc a corner click lands on (findCandidate's own tie-
     break always prefers the first arm), so welding just that one to
     something else leaves the object's OTHER corner handle behind,
     splitting the object's own corner the moment the weld moves it.
     toggleWeldAt() calls cornerPartners() on every weld it makes, so
     reaching another arm's matching candidate at the same spot numbers
     it too and pulls it into the same group -- this is what actually
     makes "two members on the same layer, for a corner" (the spec's
     own words) reachable from a single right-click, not just a shape
     the data model happens to allow.

   Dropping a handle on a handle (weldHandleDrop(), Phase 8 next pass):
     When a drag of one of the active layer's handles ends (interactor.js
     onRelease) within uiState.figures.snapRadius (10 px; Figures
     Figures Commands > Weld snap radius) of another handle -- any handle of
     any visible layer, the same layer included -- the dropped handle
     snaps exactly onto that one and the two weld. No points mode and no
     discs to place first. A weld is made of discs, so each side gets one
     if it has none: an anchored disc where an infrastructure point sits
     under the handle, otherwise a handle disc (figurePoints.js, kind
     "handle") that rides on the handle itself. cornerPartners() runs as
     for a right-click, so dropping on a Parabola corner ties both of its
     corner handles, and dropping a Parabola's corner handle on its own
     twin ties its corner. Only on release: dragging across a handle on
     the way somewhere else does nothing. A wrong weld is undone the
     usual way, right-click in points mode.

   Scaffold artifacts (Phase A1, 2026-12-03): a handle dropped within
     snap range of a scaffold (utilities/artifacts/) holds on to it with
     no right-click needed: on an attach point (a corner, a division
     point, a grid point) it snaps there; anywhere on an outline it
     snaps to the nearest spot and is marked to slide along it
     (figureWeldMove.js). Alt held on release drops without welding;
     Alt-drag pulls a welded handle loose (detachHandle); right-click a
     weld mark in normal mode removes the weld (removeWeldAtMark). Discs
     made by these automatic welds (auto: true) are deleted when their
     weld goes.

   Split (2026-11-01): this file used to hold the weld data, the
   follow-on moves and the marks as well. They moved, unchanged:
     figureWeldModel.js  the weld groups: find, join, remove
     figureWeldMove.js   moving a weld: snapshot, propagate
     figureWeldMarks.js  the plus marks

   Exports:
     toggleWeldAt(tabState, x, y, radius)
     weldHandleDrop(tabId, layerIndex, h, { alt })
     detachHandle(tabId, layerIndex, h)
     removeWeldAtMark(tabState, x, y, radius)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform } from "/draw/drawTransform.js";
import { findCandidate, addAnchoredPoint, addHandlePoint, handleNameOf, armsOf, armPoint,
         nearestOnArm, deletePoint } from "./figurePoints.js";
import { EPS, weldOf, createOrJoinWeld, removeFromWeld } from "./figureWeldModel.js";
import { snapshotWeldMembers, propagateAfterChange, moveDiscOnto } from "./figureWeldMove.js";
// figureDraw.js imports figureWeldMarks.js, not this file, so this is
// not a circular import.
import { redrawFigure } from "./figureDraw.js";


/* ------------------------------------------------------------
   cornerPartners(tabState, point)
   ------------------------------------------------------------
   A Parabola's two corner handles (line1_pt2 and line2_pt1, say) are
   two separate fields, independent by default (Phase 7's "fan/bowtie"
   finding): they only start out at the same spot, nothing keeps them
   there. So a weld made on just one of them does not, by itself, tie
   the object's own corner together -- the spot found here is arm1's
   end; arm2's start is a different field entirely, untouched by
   anything that moves arm1's. This finds the other arm(s) of the
   SAME layer that also have a candidate sitting exactly on point's
   spot, numbering one there (figurePoints.js already has a disc there
   only by coincidence, never by sharing a number) if none exists yet.
   Returns the discs found, so the caller can weld them in too -- this
   is what actually makes "weld a corner" (same-layer members) reachable
   from a single right-click, since right-clicking an already-anchored
   spot otherwise only ever finds the ONE disc already sitting there.
   ------------------------------------------------------------ */
function cornerPartners(tabState, point) {

  // Only an anchored disc sits on an arm of its object, so only it can be
  // at a corner. A free disc has no arm: without this check every arm of
  // its layer looked like "another arm", and a free disc lying on its own
  // object's handle was "corner tied" to it.
  if (point.kind !== "anchored") return [];

  const figure   = tabState.figure;
  const instance = tabState.instances?.[point.layer];
  if (!instance) return [];

  const xform = figure.layers[point.layer]?.transform || null;
  const found = [];

  for (const arm of armsOf(instance)) {
    if (arm.id === point.arm) continue;

    for (let i = arm.from; i <= arm.to; i++) {
      const t  = i / arm.steps;
      const pt = armPoint(arm, t, xform);
      if (Math.hypot(pt.x - point.x, pt.y - point.y) > EPS) continue;

      let disc = figure.points.find((p) =>
        p.layer === point.layer && p.arm === arm.id && Math.abs(p.t - t) < 1e-9);
      if (!disc) disc = addAnchoredPoint(figure, { layer: point.layer, arm: arm.id, t, x: pt.x, y: pt.y });
      found.push(disc);
      break;   // one candidate on this arm is enough
    }
  }

  return found;
} // end cornerPartners


/* ============================================================
   weldByClick(tabId, point, radius)
   ------------------------------------------------------------
   S22 (2026-12-04): the points-mode click rule. If a point on another
   visible layer is within radius of `point` (on the active layer),
   the two are welded and joined: `point`'s layer moves so that it
   lands on the other (moveDiscOnto), then the weld is made. Returns
   the notice to show, or null when there is nothing to weld or the
   two are already welded.
   ============================================================ */
export function weldByClick(tabId, point, radius) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !point) return null;
  const figure = tabState.figure;

  let other = null, best = radius;
  for (const p of figure.points) {
    if (p.layer === point.layer) continue;
    const layer = figure.layers[p.layer];
    if (!layer || !layer.visible || layer.deleted) continue;
    const d = Math.hypot(p.x - point.x, p.y - point.y);
    if (d <= best) { best = d; other = p; }
  }
  if (!other) return null;
  const weld = weldOf(figure, point.n);
  if (weld && weld.members.some((m) => m.n === other.n)) return null;     // already one point

  moveDiscOnto(tabId, point, other.x, other.y);
  createOrJoinWeld(figure, point.n, other.n);
  return "Welded.";
} // end weldByClick


/* ============================================================
   toggleWeldAt(tabState, x, y, radius)
   ------------------------------------------------------------
   The right-click action. Returns { kind: "weld"|"unweld"|"none",
   message, point? }.
   ============================================================ */
export function toggleWeldAt(tabState, x, y, radius) {

  const figure = tabState.figure;

  // The disc nearest (px, py) within radius, on ANY visible layer (not
  // just the active one -- a weld joins layers), optionally skipping one
  // disc by number. Used twice: for the disc under the cursor, then for
  // a partner sitting on that disc.
  const discAt = (px, py, excludeN = null) => {
    let best = null, bestDist = radius;
    for (const p of figure.points) {
      if (p.n === excludeN) continue;
      const layer = figure.layers[p.layer];
      if (!layer || !layer.visible) continue;
      const d = Math.hypot(p.x - px, p.y - py);
      if (d < bestDist) { bestDist = d; best = p; }
    }
    return best;
  };

  let clicked = discAt(x, y);

  if (!clicked) {
    // No disc there yet. A bare infrastructure point is only numbered
    // if doing so lands it on a disc that is already there, or on
    // another arm of its own object's candidates at the same spot (a
    // Parabola corner reached from its empty side) -- otherwise there
    // is nothing to weld, and nothing is created.
    const candidate = findCandidate(tabState, x, y, radius);
    if (!candidate) return { kind: "none", message: "Nothing to weld here." };

    const partner = discAt(candidate.x, candidate.y);
    const probe   = { kind: "anchored", layer: candidate.layer, arm: candidate.arm, x: candidate.x, y: candidate.y };
    if (!partner && !cornerPartners(tabState, probe).length) {
      return { kind: "none", message: "Nothing to weld here." };
    }

    clicked = addAnchoredPoint(figure, candidate);
  }

  if (weldOf(figure, clicked.n)) {
    removeFromWeld(figure, clicked.n);
    return { kind: "unweld", point: clicked, message: "Weld removed." };
  }

  // Same-layer partners are allowed on purpose: that is how two corner
  // handles of one object get tied together. corners finds them even
  // when clicked is the only one of them with a disc of its own yet.
  const partner = discAt(clicked.x, clicked.y, clicked.n);
  const corners = cornerPartners(tabState, clicked);

  if (!partner && !corners.length) {
    return { kind: "none", point: clicked, message: "Nothing to weld here." };
  }

  // S22: two points on different layers become one: the active layer's
  // point moves onto the other before they are welded.
  if (partner && partner.layer !== clicked.layer) {
    const mover  = clicked.layer === figure.activeLayer ? clicked : (partner.layer === figure.activeLayer ? partner : null);
    const target = mover === clicked ? partner : clicked;
    if (mover) moveDiscOnto(uiState.figures.activeSubtab, mover, target.x, target.y);
  }
  if (partner) createOrJoinWeld(figure, clicked.n, partner.n);
  for (const c of corners) createOrJoinWeld(figure, clicked.n, c.n);

  return {
    kind: "weld", point: clicked,
    message: corners.length ? "Welded (corner tied)." : "Welded."
  };

} // end toggleWeldAt


/* ------------------------------------------------------------
   discOnHandle(tabState, layerIndex, h)
   ------------------------------------------------------------
   A disc on handle h of the layer, found or made. Prefers, in turn:
   an existing handle disc on that same handle; an existing anchored
   disc at the handle's spot; a new anchored disc on an infrastructure
   point at the spot; a new handle disc. Never a free disc, since a free
   disc does not follow the handle. Null if the layer has no handle h.
   ------------------------------------------------------------ */
function discOnHandle(tabState, layerIndex, h) {

  const figure   = tabState.figure;
  const instance = tabState.instances?.[layerIndex];
  const hp       = instance?.params?.points?.[h];
  if (!hp) return null;

  const xform = figure.layers[layerIndex]?.transform || null;
  const at    = applyTransform(xform, hp);
  const here  = (p) => p.layer === layerIndex && Math.hypot(p.x - at.x, p.y - at.y) <= EPS;

  const onHandle = figure.points.find((p) => here(p) && p.kind === "handle" && p.h === h);
  if (onHandle) return onHandle;

  const anchored = figure.points.find((p) => here(p) && p.kind === "anchored");
  if (anchored) return anchored;

  for (const arm of armsOf(instance)) {
    for (let i = arm.from; i <= arm.to; i++) {
      const t  = i / arm.steps;
      const pt = armPoint(arm, t, xform);
      if (Math.hypot(pt.x - at.x, pt.y - at.y) <= EPS) {
        return addAnchoredPoint(figure, { layer: layerIndex, arm: arm.id, t, x: pt.x, y: pt.y });
      }
    }
  }

  return addHandlePoint(figure, layerIndex, h, at.x, at.y, handleNameOf(instance, h));

} // end discOnHandle


/* ------------------------------------------------------------
   scaffoldTarget(tabState, layerIndex, at)
   ------------------------------------------------------------
   Phase A1: where a handle dropped at canvas point "at" would hold on
   a scaffold artifact (any visible layer but the dropped handle's own
   whose object is marked scaffold). An attach point within snap range
   wins (the nearest); failing that, the nearest spot on an outline arm
   within snap range. Returns { layer, arm, t, x, y, d, slide } (slide
   true for an outline spot) or null.
   ------------------------------------------------------------ */
function scaffoldTarget(tabState, layerIndex, at) {

  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const snap      = uiState.figures.snapRadius;
  let point = null, outline = null;

  figure.layers.forEach((layer, li) => {
    const inst = instances[li];
    if (li === layerIndex || !layer || layer.deleted || !layer.visible || !inst || !inst.scaffold) return;
    const xform = layer.transform || null;
    const arms  = armsOf(inst);

    for (const ap of (typeof inst.attachPoints === "function" ? inst.attachPoints() : [])) {
      const arm = arms.find((x) => x.id === ap.arm);
      if (!arm) continue;
      const c = armPoint(arm, ap.t, xform);
      const d = Math.hypot(c.x - at.x, c.y - at.y);
      if (d <= snap && (!point || d < point.d)) point = { layer: li, arm: arm.id, t: ap.t, x: c.x, y: c.y, d, slide: false };
    }
    for (const arm of arms) {
      if (!arm.outline) continue;
      const near = nearestOnArm(arm, at.x, at.y, xform);
      if (near && near.d <= snap && (!outline || near.d < outline.d)) {
        outline = { layer: li, arm: arm.id, t: near.t, x: near.x, y: near.y, d: near.d, slide: true };
      }
    }
  });

  return point || outline;

} // end scaffoldTarget


/* ------------------------------------------------------------
   discOnScaffold(tabState, target)
   ------------------------------------------------------------
   The scaffold's side of an automatic weld: an anchored disc on the
   target's arm at its t (an existing one at that spot if there is
   one), marked slide for an outline spot and auto when made here.
   ------------------------------------------------------------ */
function discOnScaffold(tabState, target) {
  const figure = tabState.figure;
  const existing = figure.points.find((p) =>
    p.layer === target.layer && p.kind === "anchored" && Math.hypot(p.x - target.x, p.y - target.y) <= EPS);
  if (existing) return existing;
  const disc = addAnchoredPoint(figure, { layer: target.layer, arm: target.arm, t: target.t, x: target.x, y: target.y });
  disc.auto = true;
  if (target.slide) disc.slide = true;
  return disc;
} // end discOnScaffold


/* ------------------------------------------------------------
   dropUnweldedAutoDiscs(figure)
   ------------------------------------------------------------
   Discs an automatic weld made (auto: true) that are no longer in any
   weld are deleted, so undoing an attachment leaves nothing behind.
   ------------------------------------------------------------ */
function dropUnweldedAutoDiscs(figure) {
  for (const p of [...figure.points]) {
    if (p.auto && !weldOf(figure, p.n)) deletePoint(figure, p.n);
  }
} // end dropUnweldedAutoDiscs


/* ------------------------------------------------------------
   findDropTarget(tabState, layerIndex, h, at)
   ------------------------------------------------------------
   What handle h of layer layerIndex would weld to if dropped at `at`
   (canvas space): { target, onScaffold } with exactly one of them set,
   or null. target is the nearest other handle on a visible layer within
   the snap radius; onScaffold a scaffold attach point or outline
   (scaffoldTarget) when that is nearer, or when the handle target is a
   scaffold's own corner (a corner counts as its attach point, so the drop
   is an attachment, marked auto, rather than a plain handle weld). The
   alignment grid's origin is never a target.
------------------------------------------------------------ */
function findDropTarget(tabState, layerIndex, h, at, skip = null) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];

  let target = null;
  let best   = uiState.figures.snapRadius;
  figure.layers.forEach((layer, li) => {
    if (!layer || !layer.visible || instances[li]?.alignmentGrid) return;
    const pts = instances[li]?.params?.points || [];
    pts.forEach((pt, hi) => {
      if (li === layerIndex && hi === h) return;
      if (skip && skip.has(li + ":" + hi)) return;
      const c = applyTransform(layer.transform || null, pt);
      const d = Math.hypot(c.x - at.x, c.y - at.y);
      if (d <= best) { best = d; target = { layer: li, h: hi, x: c.x, y: c.y }; }
    });
  });

  // Phase A1: a scaffold attach point or outline, if nearer (or no handle is near).
  const onScaffold = scaffoldTarget(tabState, layerIndex, at);
  const targetOnScaffold = target && instances[target.layer]?.scaffold;
  if (onScaffold && (!target || onScaffold.d < best || (targetOnScaffold && onScaffold.d <= best + EPS))) target = null;
  if (!target && !onScaffold) return null;
  return { target, onScaffold: target ? null : onScaffold };
} // end findDropTarget


/* hasWeldTargetNear: true when handle h of layer layerIndex, dropped at
   `at` (canvas space), would weld or attach to something. The alignment
   grid gives way to such a target (alignmentGrid.js). */
export function hasWeldTargetNear(tabId, layerIndex, h, at) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return false;
  return !!findDropTarget(tabState, layerIndex, h, at, travellingHandles(tabState, layerIndex, h));
} // end hasWeldTargetNear


/* travellingHandles: the handles sitting on handle h of layer layerIndex
   right now, as a Set of "layer:handle" strings. Welded handles sit
   together and travel together (a joined Parabola corner's other handle,
   for one), so they are not something new to weld to. */
function travellingHandles(tabState, layerIndex, h) {
  const out = new Set();
  const { figure, instances = [] } = tabState;
  const own = instances[layerIndex]?.params?.points?.[h];
  if (!own) return out;
  const here = applyTransform(figure.layers[layerIndex]?.transform || null, own);
  figure.layers.forEach((layer, li) => {
    if (!layer || !layer.visible) return;
    (instances[li]?.params?.points || []).forEach((pt, hi) => {
      const c = applyTransform(layer.transform || null, pt);
      if (Math.hypot(c.x - here.x, c.y - here.y) <= EPS) out.add(li + ":" + hi);
    });
  });
  return out;
} // end travellingHandles


/* ============================================================
   weldHandleDrop(tabId, layerIndex, h, { alt })
   ------------------------------------------------------------
   Called when a drag of handle h of layer layerIndex ends (see the
   header). Returns null for an ordinary drag that ended nowhere near
   another handle or a scaffold (nothing to say), otherwise { message }.

   Phase A1 (scaffold artifacts): failing a handle within snap range,
   a scaffold attach point or outline within snap range is the target;
   the handle snaps there and welds to a disc made on the scaffold
   (discOnScaffold). Whichever target is nearer wins when both a handle
   and a scaffold attach point are in range. alt (the Alt key held on
   release) drops the handle where it is, welding nothing.
   A handle dropped back next to the partner it is already welded to
   says nothing (it used to say "Already welded." after every drag).
   ============================================================ */
export function weldHandleDrop(tabId, layerIndex, h, { alt = false } = {}) {

  if (alt) return null;
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const instance  = instances[layerIndex];
  const own       = instance?.params?.points?.[h];
  if (!own) return null;

  if (instance.alignmentGrid) return null;        // the alignment grid's origin welds to nothing
  const xform   = figure.layers[layerIndex]?.transform || null;
  const dropped = applyTransform(xform, own);

  // 1. What it was dropped on: another handle, or a scaffold.
  const found = findDropTarget(tabState, layerIndex, h, dropped);
  if (!found) return null;
  const { target, onScaffold } = found;
  const spot = target || onScaffold;

  // 2. Snap the dropped handle exactly onto the spot. This is a move
  //    like any other, so anything already welded to the dropped handle
  //    follows it the last few pixels.
  const firstNew = figure.nextPoint;
  const snapshot = snapshotWeldMembers(figure, layerIndex);
  const o = inverseTransform(xform, spot.x, spot.y);
  own.x = o.x;
  own.y = o.y;
  if (typeof instance.update === "function") instance.update(instance.params);
  redrawFigure(tabId);
  propagateAfterChange(tabId, layerIndex, snapshot, h);

  // 3. A disc on each side, plus the other corner handle of any corner
  //    either one sits on (not on a scaffold: its corners are single handles).
  const discs = [];
  const add = (d) => { if (d && !discs.includes(d)) discs.push(d); };
  add(discOnHandle(tabState, layerIndex, h));
  if (target) add(discOnHandle(tabState, target.layer, target.h));
  else        add(discOnScaffold(tabState, onScaffold));
  let corner = false;
  for (const d of [...discs]) {
    if (instances[d.layer]?.scaffold) continue;
    for (const c of cornerPartners(tabState, d)) {
      if (!discs.includes(c)) corner = true;
      add(c);
    }
  }
  // A disc made here for an attachment goes again when the attachment is undone.
  if (onScaffold && !target) for (const d of discs) if (d.n >= firstNew) d.auto = true;

  if (discs.length < 2) {
    redrawFigure(tabId);
    return { message: "Snapped. Nothing to weld here." };
  }

  const group = weldOf(figure, discs[0].n);
  if (group && discs.every((d) => weldOf(figure, d.n) === group)) {
    redrawFigure(tabId);
    return null;                         // already welded: nothing new to say
  }

  for (const d of discs.slice(1)) createOrJoinWeld(figure, discs[0].n, d.n);
  redrawFigure(tabId);
  if (onScaffold && !target) return { message: onScaffold.slide ? "Attached (slides)." : "Attached." };
  return { message: corner ? "Welded (corner tied)." : "Welded." };

} // end weldHandleDrop


/* ============================================================
   detachHandle(tabId, layerIndex, h)
   ------------------------------------------------------------
   Phase A1: Alt-drag pulls a handle loose. Every disc of the layer
   that rides on handle h (a handle disc on it, or an anchored disc at
   its spot) leaves its weld, and discs an automatic weld made are
   deleted. Returns true if anything was pulled loose.
   ============================================================ */
export function detachHandle(tabId, layerIndex, h) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState?.figure;
  const hp       = tabState?.instances?.[layerIndex]?.params?.points?.[h];
  if (!figure || !hp) return false;
  const at = applyTransform(figure.layers[layerIndex]?.transform || null, hp);
  let loose = false;
  for (const p of figure.points) {
    if (p.layer !== layerIndex || !weldOf(figure, p.n)) continue;
    const onIt = (p.kind === "handle" && p.h === h) || Math.hypot(p.x - at.x, p.y - at.y) <= EPS;
    if (onIt) { removeFromWeld(figure, p.n); loose = true; }
  }
  if (loose) dropUnweldedAutoDiscs(figure);
  return loose;
} // end detachHandle


/* ============================================================
   removeWeldAtMark(tabState, x, y, radius)
   ------------------------------------------------------------
   Phase A1: right-clicking a weld mark in normal (lines) mode removes
   that whole weld, and the discs an automatic weld made for it.
   Returns { message } or null when no weld mark is within radius.
   ============================================================ */
export function removeWeldAtMark(tabState, x, y, radius) {
  const figure = tabState.figure;
  let found = null, bestD = radius;
  for (const weld of figure.welds || []) {
    for (const m of weld.members) {
      const p = figure.points.find((q) => q.n === m.n);
      if (!p) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d <= bestD) { bestD = d; found = weld; }
    }
  }
  if (!found) return null;
  for (const m of [...found.members]) removeFromWeld(figure, m.n);
  dropUnweldedAutoDiscs(figure);
  return { message: "Weld removed." };
} // end removeWeldAtMark

// end figureWelds.js
