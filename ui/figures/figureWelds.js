/* figureWelds.js
   ============================================================
   Figures Tab -- Making Welds (Phase 8; redone in Phase A4)
   ============================================================
   Role:
     A weld ties together points on the lines of different layers (or,
     for a corner, two handles of one layer) so that they stay one
     point. Moving any of it moves the rest (figureWeldMove.js). This
     file makes welds and finds what is under the mouse.

   Right-click (weldAtClick, Phase A4, Barry 2026-12-05):
     Right-click where lines of two or more layers come within the hit
     radius (at least 8 px) of the click.
       - The layer that stays: a template (template) if one is there,
         otherwise the top layer (the chosen layer if it is one of
         them). The weld point is its nail nearest the click, which
         may be a little off from where you clicked.
       - Every other layer comes to it: its nail nearest the weld point
         is moved onto it by the follow rule (figureWeldMove.js): if
         that nail is one of its handles, just that handle moves;
         otherwise the whole layer shifts. At a plain crossing both
         nails are mid-line, so the second object shifts.
       - Right-click a weld point, or a green point, where another
         layer's line passes: the point clicked stays and the other
         layer comes to it, joining the weld (a weld holds any number
         of layers).
       - Guides are never welded to; nor are two lines of one layer. A
         point at a Parabola's corner takes the corner's other handle
         into the weld too (cornerPartners), so the corner stays whole.
       - A line counts only if one of its nails is within NAIL_REACH()
         (40 px) of the weld point: a plain Line's only nails are its
         ends, so where two Lines cross there is nothing to weld.
       - Where only one layer's lines are (S39): two points of that one
         object are joined instead, if two of its handles or two of its
         lines meet there (joinWithinObject).
       - If shifting a layer would pull another weld apart (a layer
         already welded elsewhere), it bends instead (S37, Barry
         2026-12-06): it is tried plainly first, and if a weld comes
         apart, everything is put back and tried again with that layer's
         arm bending about its held end (figureWeldMove.js bendArm). For
         a bending layer the nail chosen is the one near the weld point
         that moves the free end least. Only if that fails too (both
         ends held, or a ring or curve) nothing changes and a message
         says why. Right-click never deletes anything.

   Dropping a handle on a handle (weldHandleDrop(), Phase 8 next pass):
     When a drag of one of the active layer's handles ends (interactor.js
     onRelease) within uiState.figures.snapRadius (10 px; Figures
     Commands > Weld snap radius) of another handle -- any handle of
     any visible layer, the same layer included -- the dropped handle
     snaps exactly onto that one and the two weld: ends are weld points.
     Shift turns off snapping during the drag, but a handle released
     within the snap radius of another still welds. (Alt on release
     once dropped without welding; Barry removed that on 20 December.)
     A weld is made of points, so each side gets one if it has none: an
     anchored point where a nail sits under the handle, otherwise a
     handle point (figurePoints.js, kind "handle") that rides on the
     handle itself. cornerPartners() ties both corner handles of a
     Parabola corner dropped on. Only on release: dragging across a
     handle on the way somewhere else does nothing.

   Deleting a weld: click it and press Delete (figurePointer.js). Pulling
   loose is gone (12 December); Alt-drag on a weld slides it instead.

   Split (2026-11-01): the weld data, the follow-on moves and the marks
   live in their own files:
     figureWeldModel.js  the weld groups: find, join, remove, met
     figureWeldMove.js   moving a weld: follow, slide, try and take back
     figureWeldMarks.js  the weld discs and the small plus

   Exports:
     weldAt(tabState, x, y, reach)
     greenAt(tabState, x, y, reach)
     weldAtClick(tabId, x, y, radius)
     weldHandleDrop(tabId, layerIndex, h, how)
     weldTargetSpot(tabId, layerIndex, h, at)
     hasWeldTargetNear(tabId, layerIndex, h, at)
     WELD_REACH, GREEN_REACH
   ============================================================ */

import { debugLog } from "/ui/debugLog.js";
import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform } from "/draw/drawTransform.js";
import { addAnchoredPoint, addHandlePoint, addBoxPoint, addEndPoint, wedgeEndAt, armsOf, armPoint, refreshPoints, deletePoint, nearestOnArm } from "./figurePoints.js";
import { containerBoxPoints } from "./figureContainers.js";
import { EPS, weldOf, pointByN, createOrJoinWeld, weldPlace, weldIsMet, apartPoints, newlyApart } from "./figureWeldModel.js";
import { snapshotWeldMembers, propagateAfterChange, moveDiscOnto, trialState, restoreTrial,
         bendCost, heldElsewhere, bringWithinLayer, memberHandle, whyNoBend } from "./figureWeldMove.js";
import { linesNear, nearestNailOnArm, layersTopFirst } from "./figureNails.js";
import { layerLabel } from "./figureModel.js";
import { rememberCopy } from "./figureUndo.js";
// figureDraw.js imports figureWeldMarks.js, not this file, so this is
// not a circular import.
import { redrawFigure } from "./figureDraw.js";
import { setting } from "/ui/settings.js";

// What a refused weld says (createOrJoinWeld refuses one that would join two wedges, Barry's BA2).
// It starts "Not", so the note keeps its Tick (figurePointer.js, showWeldNotice).
const NOT_WELDED = "Not welded: two wedges are never welded to each other.";

export const WELD_REACH  = 11;   // a weld disc (radius 9) and a little more
export const GREEN_REACH = 8;    // a green point (radius 5) and a little more
// A line counts for a right-click weld only if it has a nail this close to
// the weld point. A Line left at 2 points has only its two ends as nails, so without
// this a right-click where two Lines cross would drag an end across the
// canvas to weld it.
const SAME_LINE_TURN = 0.02;     // two lines run the same way if the sine of the angle between them is under this (tieSpokeStarts)
const NAIL_REACH = () => setting("weldReach");  // Utilities > Settings (S11); default 40

const NO_LINES = "Nothing to weld here. Right-click where lines of two layers cross. " +
                 "The stitching (the curves you see) can't be welded, only the lines its points sit on.";
const ONE_LINE = "Only one layer has a line with a point near here. A weld joins the lines of two or more layers " +
                 "at their points; the stitching (the curves you see) can't be welded.";
const SAME_FIXED   = "Not joined: this line belongs to a curve or shape made from a formula, so its points are fixed; " +
                     "two of them meet only where the formula puts them.";
const SAME_REFUSED = "Not joined: one point cannot reach the other without pulling a weld apart, or the first point " +
                     "would move with it (both on one straight line, or both ends held).";
const REFUSED  = "Not welded: every way of bringing the lines together would pull another weld apart.";


/* ============================================================
   weldAt(tabState, x, y, reach) / greenAt(tabState, x, y, reach)
   ------------------------------------------------------------
   The weld whose disc is nearest (x, y) within reach (a weld with a
   member on a visible layer), or null. The green point (a point in
   no weld) nearest within reach, on a visible layer, or null.
   ============================================================ */
export function weldAt(tabState, x, y, reach) {
  const figure = tabState.figure;
  let best = null, bestD = reach;
  for (const weld of figure.welds || []) {
    if (!weld.members.some((m) => figure.layers[m.layer]?.visible && !figure.layers[m.layer]?.deleted)) continue;
    const at = weldPlace(figure, weld);
    if (!at) continue;
    const d = Math.hypot(at.x - x, at.y - y);
    if (d <= bestD) { bestD = d; best = weld; }
  }
  return best;
} // end weldAt

/* greenAt: the nearest green point within reach of (x, y) that is not welded yet, on a shown layer, or null.
   Green points are anchored points, curve points, box points and magic points. */
export function greenAt(tabState, x, y, reach) {
  const figure = tabState.figure;
  let best = null, bestD = reach;
  for (const p of figure.points) {
    const green = p.kind === "anchored" || p.kind === "envelope" || p.kind === "box" || p.kind === "end" || p.kind === "magic";   // C-weld: box points; magic points (19 December); curve points (20 December)
    if (!green || weldOf(figure, p.n)) continue;
    const layer = figure.layers[p.layer];
    if (!layer || layer.deleted || !layer.visible) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bestD) { bestD = d; best = p; }
  }
  return best;
} // end greenAt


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
   spot, numbering one there (figurePoints.js already has a point there
   only by coincidence, never by sharing a number) if none exists yet.
   Returns the points found, so weldHandleDrop can weld them in too:
   dropping a handle on a Parabola's corner ties both of its corner
   handles.
   ------------------------------------------------------------ */
function cornerPartners(tabState, point) {

  // Only an anchored point sits on an arm of its object, so only it can be
  // at a corner.
  if (point.kind !== "anchored") return [];

  const figure   = tabState.figure;
  const instance = tabState.instances?.[point.layer];
  if (!instance) return [];

  const xform = figure.layers[point.layer]?.transform || null;
  const found = [];

  for (const arm of armsOf(instance)) {
    if (arm.id === point.arm) continue;

    for (let i = arm.from; i <= arm.to; i++) {
      const pt = armPoint(arm, i / arm.steps, xform);
      if (Math.hypot(pt.x - point.x, pt.y - point.y) > EPS) continue;

      let disc = figure.points.find((p) =>
        p.layer === point.layer && p.arm === arm.id && Math.abs(p.f - i / arm.steps) < 1e-9);
      if (!disc) disc = addAnchoredPoint(figure, { layer: point.layer, arm: arm.id, f: i / arm.steps, x: pt.x, y: pt.y });
      found.push(disc);
      break;   // one candidate on this arm is enough
    }
  }

  return found;
} // end cornerPartners


/* pointOnNail: the layer's point on that spot (any kind), or a new one on
   nail i of the arm. */
function pointOnNail(figure, layerIndex, arm, i, at) {
  const there = figure.points.find((p) => p.layer === layerIndex && Math.hypot(p.x - at.x, p.y - at.y) <= EPS);
  if (there) return there;
  return addAnchoredPoint(figure, { layer: layerIndex, arm: arm.id, f: i / arm.steps, x: at.x, y: at.y });
} // end pointOnNail


/* bendingNail: for a joining line whose layer is welded elsewhere (so it
   will bend, S37), the nail within NAIL_REACH() of the weld point that
   moves the arm's free end least, as { i, x, y }; null if the layer is
   not welded elsewhere or its arm cannot bend, and the nearest nail is
   used as usual. */
function bendingNail(tabState, line, at) {
  const figure = tabState.figure;
  if (!heldElsewhere(tabState, { layer: line.layer, n: null })) return null;
  const xform = figure.layers[line.layer].transform || null;
  let best = null;
  for (let i = line.arm.from; i <= line.arm.to; i++) {
    const pt = armPoint(line.arm, i / line.arm.steps, xform);
    if (Math.hypot(pt.x - at.x, pt.y - at.y) > NAIL_REACH()) continue;
    // A nail already in a weld cannot come: moving it would pull that weld apart.
    const there = figure.points.find((p) => p.layer === line.layer && Math.hypot(p.x - pt.x, p.y - pt.y) <= EPS);
    if (there && weldOf(figure, there.n)) continue;
    const cost = bendCost(tabState, line.layer, line.arm, i, at);
    if (cost < Infinity && (!best || cost < best.cost)) best = { i, x: pt.x, y: pt.y, cost };
  }
  return best;
} // end bendingNail


/* ============================================================
   joinWithinObject(tabId, near, radius)
   ------------------------------------------------------------
   S39 (Barry, 6 December: joining two points of the same object is
   true for all objects). A right-click where only one layer has lines
   tries, on the topmost such layer:
     A. two of its own handles on the same spot (a Parabola's corner
        left loose): they are welded, as a handle dropped on its
        partner is. "Corner joined: layer N."
     B. two of its own lines passing the click: the nearest point of
        the nearer line stays; the nearest point of the other comes to
        it by its handle, else its line bends about its held end
        (bringWithinLayer). The layer never shifts to meet itself.
        Refused when the coming point is on a curve or shape made from
        a formula (its points are fixed), or when the move would pull
        another weld apart or the first point along with it.
   Returns { message } when it did or refused something, or null to
   let the usual message stand.
   ============================================================ */
function joinWithinObject(tabId, near, radius) {

  const tabState  = uiState.figures.tabs[tabId];
  const figure    = tabState.figure;
  const instances = tabState.instances || [];

  for (const li of layersTopFirst(tabState)) {
    if (figure.layers[li].role === "guide") continue;
    const inst  = instances[li];
    const xform = figure.layers[li].transform || null;

    // A. Two of its handles on one spot near the click.
    const handles = (inst?.params?.points || []).map((q, h) => ({ h, at: applyTransform(xform, q) }))
      .filter((q) => Math.hypot(q.at.x - near.x, q.at.y - near.y) <= WELD_REACH);
    for (const a of handles) {
      const partner = handles.find((b) => b.h !== a.h && Math.hypot(b.at.x - a.at.x, b.at.y - a.at.y) <= 0.5);
      if (!partner) continue;
      const before = (figure.welds || []).length;
      const unjoined = structuredClone(figure);
      weldHandleDrop(tabId, li, a.h, "right-click");
      if ((figure.welds || []).length > before) {
        rememberCopy(tabId, unjoined);        // a drag records its own step; a right-click records this one
        return { message: "Corner joined: layer " + layerLabel(figure, li) + "." };
      }
    }

    // B. Two of its own lines passing the click.
    const passing = armsOf(inst).map((arm) => ({ arm, d: nearestOnArm(arm, near.x, near.y, xform)?.d ?? Infinity }))
      .filter((c) => c.d <= radius).sort((a, b) => a.d - b.d);
    if (passing.length < 2) {
      if (passing.length || handles.length) return null;   // this layer is the one here: the usual message
      continue;
    }
    const stayArm = passing[0].arm, comeArm = passing[1].arm;
    const stayNail = nearestNailOnArm(stayArm, near.x, near.y, xform);
    const at = { x: stayNail.x, y: stayNail.y };
    const comeNail = nearestNailOnArm(comeArm, at.x, at.y, xform);
    if (!comeNail || comeNail.d > NAIL_REACH()) return null;

    const undoCopy    = structuredClone(figure);
    const trial       = trialState(figure);
    const apartBefore = apartPoints(figure, setting("solverTolerance"));
    const stayN = pointOnNail(figure, li, stayArm, stayNail.i, stayNail).n;
    const come  = pointOnNail(figure, li, comeArm, comeNail.i, comeNail);
    const stayPoint = pointByN(figure, stayN);
    const held = [memberHandle(tabState, stayPoint)].filter((h) => h >= 0);
    const moved = comeNail.d <= EPS || bringWithinLayer(tabState, come, at.x, at.y, held);
    refreshPoints(tabState);
    const stayNow = pointByN(figure, stayN), comeNow = pointByN(figure, come.n);
    // Two lines that share the nail are already one point there: nothing to weld.
    const together = moved && stayN !== come.n && stayNow && comeNow &&
                     Math.hypot(stayNow.x - at.x, stayNow.y - at.y) <= 0.5 &&
                     Math.hypot(comeNow.x - at.x, comeNow.y - at.y) <= 0.5;
    if (together) createOrJoinWeld(figure, stayN, come.n, "same object");
    const apart = newlyApart(figure, apartBefore, setting("solverTolerance"));
    if (!together || apart) {
      restoreTrial(tabState, trial);
      redrawFigure(tabId);
      return { message: comeArm.points ? SAME_FIXED : SAME_REFUSED };
    }
    rememberCopy(tabId, undoCopy);
    tabState.selectedPoint = stayN;
    redrawFigure(tabId);
    return { message: "Joined: two points of layer " + layerLabel(figure, li) + "." };
  }
  return null;

} // end joinWithinObject


/* nearestMark: the crossing mark nearest (x, y) within the mark size that passes the test, or null. */
function nearestMark(tabState, x, y, test) {
  let best = null;
  let bestDistance = setting("crossingMarkSize");
  for (const mark of tabState.crossingMarks?.marks || []) {
    if (!test(mark)) continue;
    const distance = Math.hypot(mark.x - x, mark.y - y);
    if (distance <= bestDistance) { best = mark; bestDistance = distance; }
  }
  return best;
} // end nearestMark


/* placeIsAt: true when the place on a line (layer, arm, fraction f) is still where the mark is drawn. */
function placeIsAt(tabState, place, mark) {
  const arm = armsOf(tabState.instances[place.layer]).find((a) => a.id === place.arm);
  if (!arm) return false;
  const at = armPoint(arm, place.f, tabState.figure.layers[place.layer].transform || null);
  return Math.hypot(at.x - mark.x, at.y - mark.y) < 1e-5;
} // end placeIsAt


/* ============================================================
   weldAtClick(tabId, x, y, radius, { trial })
   ------------------------------------------------------------
   The right-click action (see the header). Returns { message, ok };
   the figure is changed only when ok is true (the message says
   "Welded"). With trial true nothing is kept either way: the weld is
   tried and put back, and ok says whether a right-click there would
   weld. The crossing marks ask this (figureMagic.js), so a mark with a
   cross means a right-click will weld, and a hollow mark's reason is
   the message the right-click would give.
   At bare crossing lines, each layer is tried in turn as the one that
   stays (a template first, then top down): a Line welded once can
   only come to a ring by turning about its weld, not the ring to it.
   ============================================================ */
export function weldAtClick(tabId, x, y, radius, { trial = false, silent = false } = {}) {
  if (!trial) debugLog(() => `weld click at (${Math.round(x)},${Math.round(y)})`);

  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const xformOf  = (li) => figure.layers[li].transform || null;

  // A right-click on a crossing mark (Build 506) welds exactly where the mark is drawn: the mark
  // remembers where the crossing lies on each line (pair: layer, arm and fraction), so the weld
  // goes there and not to the nearest nail. Only when both places still sit under the mark.
  if (!trial && !tabState.preview && !weldAt(tabState, x, y, WELD_REACH)) {
    const mark = nearestMark(tabState, x, y, (m) => !!m.pair);
    if (mark && mark.pair.every((place) => placeIsAt(tabState, place, mark))) {
      const before = structuredClone(figure);
      const [first, second] = mark.pair.map((place) => addAnchoredPoint(figure, place));
      // The weld can be refused (two wedges are never welded): then the two points go again, and no undo step is left.
      if (!createOrJoinWeld(figure, first.n, second.n, "right-click")) {
        deletePoint(figure, first.n);
        deletePoint(figure, second.n);
        return { ok: false, message: NOT_WELDED, at: { x: mark.x, y: mark.y } };
      }
      rememberCopy(tabId, before);
      tabState.selectedPoint = first.n;
      redrawFigure(tabId);
      return { ok: true, message: "Welded at the crossing.", at: { x: mark.x, y: mark.y } };
    }
  }

  // A right-click on a curve point of the chosen layer (shown with Show > Curve points) keeps it as a
  // point of the figure. It is kept by its place on the layer (local), so it stays on the curve when
  // the object's Steps change.
  if (!trial && !tabState.preview && !greenAt(tabState, x, y, GREEN_REACH) && !weldAt(tabState, x, y, WELD_REACH)) {
    const curveMark = nearestMark(tabState, x, y, (m) => m.envelope === figure.activeLayer);
    if (curveMark) {
      rememberCopy(tabId, structuredClone(figure));
      const local = inverseTransform(xformOf(curveMark.envelope), curveMark.x, curveMark.y);
      const point = { n: figure.nextPoint++, kind: "envelope", layer: curveMark.envelope, local, x: curveMark.x, y: curveMark.y };
      figure.points.push(point);
      debugLog(() => `kept curve point ${point.n} on layer ${curveMark.envelope}`);
      tabState.selectedPoint = point.n;
      redrawFigure(tabId);
      return { ok: true, message: "Curve point kept. Right-click it with a Line end nearby to join them.", at: curveMark };
    }
  }

  // C-weld (17 December): a right-click on a container's box makes a box point there, which then acts as a green point.
  // A point made here is its own undo step, whether or not a weld follows.
  let boxPointMade = false;
  if (!trial && !weldAt(tabState, x, y, WELD_REACH) && !greenAt(tabState, x, y, GREEN_REACH)) {
    const unmade = structuredClone(figure);
    const count  = figure.points.length;
    makeBoxPointNear(tabState, x, y, WELD_REACH);
    boxPointMade = figure.points.length > count;
    if (boxPointMade) rememberCopy(tabId, unmade);
  }

  // 1. What was right-clicked: a weld point, a green point, or bare lines.
  const weld  = weldAt(tabState, x, y, WELD_REACH);
  const green = weld ? null : greenAt(tabState, x, y, GREEN_REACH);
  const near  = weld ? weldPlace(figure, weld) : green ? { x: green.x, y: green.y } : { x, y };
  const nailNear = (line, place) => nearestNailOnArm(line.arm, place.x, place.y, xformOf(line.layer));
  // A guide is never welded to (TP3): its lines are left out here.
  const nearLines = linesNear(tabState, near.x, near.y, radius).filter((l) => figure.layers[l.layer].role !== "guide");
  const lines = nearLines.filter((l) => nailNear(l, near).d <= NAIL_REACH());
  // Two templates are never welded together (TP2): a frame does not follow
  // anything, so such a weld would have nothing to keep it met.
  const isTemplate = (li) => figure.layers[li].role === "template";
  const templatesOnly = "Two templates cannot be welded together.";

  // 2. The ways to make the weld: what stays put, where the weld point is,
  //    and which layers come to it. A weld or green point clicked stays;
  //    at bare lines each layer is a candidate to stay.
  const plans = [];
  if (weld || green) {
    const stays = new Set(weld ? weld.members.map((m) => m.layer) : [green.layer]);
    const stayIsTemplate = [...stays].some(isTemplate);
    const reaching = lines.filter((l) => !stays.has(l.layer) && nailNear(l, near).d <= NAIL_REACH());
    const comers = reaching.filter((l) => !(stayIsTemplate && isTemplate(l.layer)));
    if (!comers.length) return { ok: false, message: reaching.length ? templatesOnly : "No other layer's line passes here." };
    plans.push({ anchorN: weld ? weld.members[0].n : green.n, anchor: null, at: near, comers });
  } else {
    // Spokes of one generator (Inner Star in a Circular Parabola): weld their starts first, then the tips, as one undo step.
    const startTie = (!trial && !silent) ? startToTie(tabState, lines, xformOf) : null;
    if (startTie) {
      const before = structuredClone(figure);
      const mark   = trialState(figure);
      if (weldStarts(tabId, startTie, radius)) {
        const tips = weldAtClick(tabId, x, y, radius, { silent: true });
        if (tips.ok) {
          rememberCopy(tabId, before);
          return { ...tips, message: tips.message + " Their centres are welded too." };
        }
      }
      restoreTrial(tabState, mark);
      refreshPoints(tabState);
    }
    if (lines.length < 2) {
      if (trial) return { ok: false, message: shortOfNails(tabState, nearLines, near, nailNear) };
      // Two points of one object (S39): two of its handles together (a loose
      // Parabola corner), or two of its own lines meeting here.
      const own = joinWithinObject(tabId, near, radius);
      if (own) return own;
      return { ok: false, message: shortOfNails(tabState, nearLines, near, nailNear) };
    }
    const order = [...lines.filter((l) => figure.layers[l.layer].role === "template"),
                   ...lines.filter((l) => figure.layers[l.layer].role !== "template")];
    for (const stay of order) {
      const nail = nailNear(stay, near);
      const at = { x: nail.x, y: nail.y };
      const comers = lines.filter((l) => l.layer !== stay.layer && nailNear(l, at).d <= NAIL_REACH() &&
                                         !(isTemplate(stay.layer) && isTemplate(l.layer)));
      if (comers.length) plans.push({ anchorN: null, anchor: { layer: stay.layer, arm: stay.arm, i: nail.i }, at, comers });
      if (figure.layers[stay.layer].role === "template") break;   // a template always stays
    }
    if (!plans.length) {
      const onlyTemplates = lines.length >= 2 && lines.every((l) => isTemplate(l.layer));
      return { ok: false, message: onlyTemplates ? templatesOnly : shortOfNails(tabState, nearLines, near, nailNear) };
    }
  }

  // 3. Try each way: bring each joining layer's nearest nail onto the weld
  //    point and weld. Keep it only if no weld that was whole has come
  //    apart. If one has, put everything back and try again letting the
  //    layers welded elsewhere bend (S37) or turn about a weld (pivot-
  //    stretch); then the next way; if every one fails, refuse.
  const undoCopy    = trial ? null : structuredClone(figure);
  const start       = trialState(figure);
  const apartBefore = apartPoints(figure, setting("solverTolerance"));

  // allowApart (28 December): keep the weld whatever it pulls apart, or even if it cannot be met itself; the broken one is then shown red.
  const tryJoin = (plan, bend, allowApart = false) => {
    const at = plan.at;
    const anchorN = plan.anchorN ?? pointOnNail(figure, plan.anchor.layer, plan.anchor.arm, plan.anchor.i, at).n;
    for (const c of plan.comers) {
      const q     = (bend && bendingNail(tabState, c, at)) || nailNear(c, at);
      const point = pointOnNail(figure, c.layer, c.arm, q.i, q);
      moveDiscOnto(tabId, point, at.x, at.y, { bend });
      refreshPoints(tabState);
      if (!createOrJoinWeld(figure, anchorN, point.n, "right-click")) return null;
    }
    // A point at a Parabola's corner takes the corner's other handle in too, or
    // the weld would pull the object's own corner apart (cornerPartners).
    for (const m of [...weldOf(figure, anchorN).members]) {
      const p = pointByN(figure, m.n);
      if (!p || tabState.instances?.[p.layer]?.template) continue;
      for (const c of cornerPartners(tabState, p)) createOrJoinWeld(figure, anchorN, c.n, "right-click");
    }
    refreshPoints(tabState);
    const together = weldIsMet(figure, weldOf(figure, anchorN), setting("solverTolerance"));
    if (allowApart) return anchorN;                 // kept whatever came apart, this weld too; the discs show which are broken
    return together && !newlyApart(figure, apartBefore, setting("solverTolerance")) ? anchorN : null;
  };

  let anchorN  = null;
  let weldSpot = null;
  for (const plan of plans) {
    for (const bend of [false, true]) {
      anchorN = tryJoin(plan, bend);
      if (anchorN !== null) { weldSpot = plan.at; break; }
      restoreTrial(tabState, start);
    }
    if (anchorN !== null) break;
  }

  // No way kept every weld whole. A weld is never refused because of where things would go (14 December): make it the
  // first way, plain, and let the weld it pulled apart show broken (28 December; before this the right-click refused).
  let brokeOthers = false;
  if (anchorN === null) {
    anchorN = tryJoin(plans[0], false, true);
    if (anchorN !== null) { weldSpot = plans[0].at; brokeOthers = true; refreshPoints(tabState); }
    else restoreTrial(tabState, start);
  }

  if (anchorN === null || trial) {
    if (anchorN !== null) restoreTrial(tabState, start);
    if (!trial) redrawFigure(tabId);
    return { ok: anchorN !== null, at: weldSpot, message: anchorN !== null ? "A right-click here welds." : refusalFor(tabState, plans) };
  }
  if (!boxPointMade && !silent) rememberCopy(tabId, undoCopy);
  tabState.selectedPoint = anchorN;
  redrawFigure(tabId);
  const members = weldOf(figure, anchorN).members.map((m) => m.layer);
  const names   = [...new Set(members)].map((li) => layerLabel(figure, li));
  return { ok: true, message: "Welded: layers " + names.join(", ") + "." +
           (brokeOthers ? " A weld could not be kept, so it is broken: an open padlock marks it." : "") };

} // end weldAtClick


/* startToTie(lines, xformOf): two lines of different layers, near a right-click, that are spokes of one generator (they run
   the same way: parallel, same direction) and whose starts are within NAIL_REACH of each other and not welded: the spot
   of the second one's start, as { x, y }, or null. weldAtClick welds that start first, then the tips, so the two objects
   share their centre (27 December, Barry: "they should be coming from a common generator"). The other order
   fails: with a nail near the tip welded, moving a centre pulls that weld apart. */
function startToTie(tabState, lines, xformOf) {
  const straight = lines.filter((l) => l.arm && !l.arm.points && l.arm.a && l.arm.b);
  for (const first of straight) {
    for (const second of straight) {
      if (second.layer <= first.layer) continue;
      const a1 = applyTransform(xformOf(first.layer),  first.arm.a);
      const b1 = applyTransform(xformOf(first.layer),  first.arm.b);
      const a2 = applyTransform(xformOf(second.layer), second.arm.a);
      const b2 = applyTransform(xformOf(second.layer), second.arm.b);
      const u = { x: b1.x - a1.x, y: b1.y - a1.y };
      const v = { x: b2.x - a2.x, y: b2.y - a2.y };
      const lengths = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y);
      if (lengths < 1e-9) continue;
      const sameWay = (u.x * v.x + u.y * v.y) / lengths > 0 && Math.abs(u.x * v.y - u.y * v.x) / lengths < SAME_LINE_TURN;
      if (!sameWay) continue;
      if (Math.hypot(a1.x - a2.x, a1.y - a2.y) > NAIL_REACH() || weldAt(tabState, a2.x, a2.y, WELD_REACH)) continue;
      return { x: a2.x, y: a2.y, first: first.layer, second: second.layer, firstStart: a1, secondStart: a2 };
    }
  }
  return null;
} // end startToTie


/* handleAt(tabState, layerIndex, spot): the index of the handle of that layer that sits at the canvas spot, or -1. */
function handleAt(tabState, layerIndex, spot) {
  const xform  = tabState.figure.layers[layerIndex]?.transform || null;
  const points = tabState.instances?.[layerIndex]?.params?.points || [];
  return points.findIndex((pt) => { const c = applyTransform(xform, pt); return Math.hypot(c.x - spot.x, c.y - spot.y) < 1e-6; });
} // end handleAt


/* weldStarts(tabId, tie): welds the two starts found by startToTie. When both starts are handles (the centres), the
   second layer's handle is put on the first's and the two are welded as a handle drop is; otherwise the ordinary
   weld at the start. True if they are welded. */
function weldStarts(tabId, tie, radius) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const h1 = handleAt(tabState, tie.first,  tie.firstStart);
  const h2 = handleAt(tabState, tie.second, tie.secondStart);
  if (h1 < 0 || h2 < 0) return weldAtClick(tabId, tie.x, tie.y, Math.max(radius, NAIL_REACH()), { silent: true }).ok;
  const instance = tabState.instances[tie.second];
  const own      = instance.params.points[h2];
  const snapshot = snapshotWeldMembers(figure, tie.second);
  const o = inverseTransform(figure.layers[tie.second].transform || null, tie.firstStart.x, tie.firstStart.y);
  own.x = o.x;
  own.y = o.y;
  if (typeof instance.update === "function") instance.update(instance.params);
  propagateAfterChange(tabId, tie.second, snapshot, h2);
  return !!weldHandleDrop(tabId, tie.second, h2, "tied starts")?.message?.startsWith("Welded");
} // end weldStarts


/* shortOfNails: the message for a place where lines cross but a layer has no
   nail near enough (NAIL_REACH()): which layer, and what to do about it. */
function shortOfNails(tabState, nearLines, at, nailNear) {
  const figure = tabState.figure;
  if (nearLines.length < 2) return nearLines.length ? ONE_LINE : NO_LINES;
  const short  = nearLines.filter((l) => nailNear(l, at).d > NAIL_REACH());
  if (!short.length) return ONE_LINE;
  const names = short.map((l) => layerLabel(figure, l.layer)).join(", ");
  return "Not welded: layer " + names + " has no point near here (its points are where stitching ends). " +
         "Raise its Points, or drag an end onto the other line.";
} // end shortOfNails


/* refusalFor: why every way of making the weld failed. For each layer that
   would have had to move and whose line cannot bend, which layer and why
   (whyNoBend); the generic REFUSED if none says. */
function refusalFor(tabState, plans) {
  const figure  = tabState.figure;
  const reasons = [];
  const seen    = new Set();
  for (const plan of plans) {
    for (const c of plan.comers) {
      if (seen.has(c.layer)) continue;
      seen.add(c.layer);
      const nail = nearestNailOnArm(c.arm, plan.at.x, plan.at.y, figure.layers[c.layer].transform || null);
      const why  = whyNoBend(tabState, c.layer, c.arm.id, nail.i);
      if (why) reasons.push("layer " + layerLabel(figure, c.layer) + " cannot move without pulling another weld apart: " + why);
    }
  }
  return reasons.length ? "Not welded: " + reasons.join("; and ") + "." : REFUSED;
} // end refusalFor


/* ------------------------------------------------------------
   discOnHandle(tabState, layerIndex, h)
   ------------------------------------------------------------
   A point on handle h of the layer, found or made. Prefers, in turn:
   an existing handle point on that same handle; an existing anchored
   disc at the handle's spot; a new anchored point on an infrastructure
   point at the spot; a new handle point. Never a free point, since a free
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
      const pt = armPoint(arm, i / arm.steps, xform);
      if (Math.hypot(pt.x - at.x, pt.y - at.y) <= EPS) {
        return addAnchoredPoint(figure, { layer: layerIndex, arm: arm.id, f: i / arm.steps, x: pt.x, y: pt.y });
      }
    }
  }

  return addHandlePoint(figure, layerIndex, h, at.x, at.y);

} // end discOnHandle


/* ------------------------------------------------------------
   findDropTarget(tabState, layerIndex, h, at, skip)
   ------------------------------------------------------------
   The handle that handle h of layer layerIndex would weld to if dropped
   at `at` (canvas space): the nearest other handle on a visible layer
   within the snap radius, as { layer, h, x, y }, or null. skip is a Set
   of "layer:handle" strings to pass over. The alignment grid's origin is
   never a target.
------------------------------------------------------------ */
function findDropTarget(tabState, layerIndex, h, at, skip = null) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];

  let target = null;
  let best   = uiState.figures.snapRadius;
  figure.layers.forEach((layer, li) => {
    if (!layer || !layer.visible || layer.deleted || instances[li]?.alignmentGrid) return;
    const pts = instances[li]?.params?.points || [];
    pts.forEach((pt, hi) => {
      if (li === layerIndex && hi === h) return;
      if (skip && skip.has(li + ":" + hi)) return;
      const c = applyTransform(layer.transform || null, pt);
      const d = Math.hypot(c.x - at.x, c.y - at.y);
      if (d <= best) { best = d; target = { layer: li, h: hi, x: c.x, y: c.y }; }
    });
  });
  return target;
} // end findDropTarget


/* handleLandingTarget(tabId, layers): when whole layers have been moved (by the centroid), the handle of one of them that
   now lies within the snap radius of another layer's handle, nearest first, as { layer, h, target, dx, dy }: dx and dy
   are what the moved layers must still move for the handle to sit exactly on the target. Null when none is near. The
   same rules as weldHandleDrop: two templates never weld, nor does a guide, nor the alignment grid; a handle already
   welded to the target is passed over. (27 December, Barry: drop one centre on the other and they weld.) */
export function handleLandingTarget(tabId, layers) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;
  const figure = tabState.figure;
  const moved  = new Set(layers);
  const roleOf = (li) => figure.layers[li]?.role;
  let best = null;
  for (const li of layers) {
    const instance = tabState.instances?.[li];
    if (!instance || instance.alignmentGrid || roleOf(li) === "guide") continue;
    const xform = figure.layers[li]?.transform || null;
    (instance.params?.points || []).forEach((pt, h) => {
      const at     = applyTransform(xform, pt);
      const target = findDropTarget(tabState, li, h, at, weldedHandles(tabState, li, h));
      if (!target || moved.has(target.layer) || roleOf(target.layer) === "guide") return;
      if (roleOf(li) === "template" && roleOf(target.layer) === "template") return;
      const d = Math.hypot(target.x - at.x, target.y - at.y);
      if (!best || d < best.d) best = { layer: li, h, target, dx: target.x - at.x, dy: target.y - at.y, d };
    });
  }
  return best;
} // end handleLandingTarget


/* weldTargetSpot(tabId, layerIndex, h, at): where handle h of layer layerIndex would weld if it were
   released at `at` (canvas space): the spot of the handle it would land on, as { x, y }, or null. The
   same rules as weldHandleDrop: two templates never weld, nor does a guide, nor the alignment grid;
   handles already welded to it travel with it and are not targets. For the ring shown during a drag
   (20 December, worklist item 16). */
export function weldTargetSpot(tabId, layerIndex, h, at) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;
  if (tabState.instances?.[layerIndex]?.alignmentGrid) return null;
  const target = findDropTarget(tabState, layerIndex, h, at, weldedHandles(tabState, layerIndex, h));
  if (!target) return null;
  const roleOf = (li) => tabState.figure.layers[li]?.role;
  if (roleOf(layerIndex) === "template" && roleOf(target.layer) === "template") return null;
  if (roleOf(layerIndex) === "guide" || roleOf(target.layer) === "guide") return null;
  return { x: target.x, y: target.y };
} // end weldTargetSpot


/* hasWeldTargetNear: true when handle h of layer layerIndex, dropped at
   `at` (canvas space), would weld to something. The alignment grid gives
   way to such a target (alignmentGrid.js). */
export function hasWeldTargetNear(tabId, layerIndex, h, at) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return false;
  return !!weldTargetSpot(tabId, layerIndex, h, at);     // the same rules as the drop and the ring
} // end hasWeldTargetNear


/* weldedHandles: the handles welded to handle h of layer layerIndex, as a
   Set of "layer:handle" strings. They sit together and travel together (a
   joined Parabola corner's other handle, for one), so they are not something
   new to weld to. A handle that only happens to lie on the same spot, as one
   just dropped there does, is not among them. */
function weldedHandles(tabState, layerIndex, h) {
  const out = new Set();
  const { figure, instances = [] } = tabState;
  const own = instances[layerIndex]?.params?.points?.[h];
  if (!own) return out;
  const here = applyTransform(figure.layers[layerIndex]?.transform || null, own);
  const at   = (p) => Math.hypot(p.x - here.x, p.y - here.y) <= EPS;
  const joined = new Set();        // the layers welded to this layer at this spot
  for (const weld of figure.welds || []) {
    const members = weld.members.map((m) => pointByN(figure, m.n)).filter(Boolean);
    if (members.some((p) => p.layer === layerIndex && at(p))) members.forEach((p) => joined.add(p.layer));
  }
  for (const li of joined) {
    (instances[li]?.params?.points || []).forEach((pt, hi) => {
      if (at(applyTransform(figure.layers[li].transform || null, pt))) out.add(li + ":" + hi);
    });
  }
  return out;
} // end weldedHandles


/* ============================================================
   weldHandleDrop(tabId, layerIndex, h, how)
   ------------------------------------------------------------
   Called when a drag of handle h of layer layerIndex ends (see the
   header). Returns null for an ordinary drag that ended nowhere near
   another handle (nothing to say), otherwise { message }. A handle
   dropped back next to the partner it is already welded to says
   nothing. how is the code kept on a weld this call makes (28 December, worklist
   item 232): the default is a handle dropped on a handle; callers that weld the
   same way for another reason say so (the Parabola button, a dragged insert, a
   centroid move, tied starts, a right-click on a corner). (Until Phase A4 a handle dropped on a
   template's outline or attach point welded too; templates attach by
   right-click now, like everything else.)
   ============================================================ */
export function weldHandleDrop(tabId, layerIndex, h, how = "handle drop") {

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

  // 1. What it was dropped on: another handle, passing over those the dashed ring passed over.
  const target = findDropTarget(tabState, layerIndex, h, dropped, weldedHandles(tabState, layerIndex, h));
  if (!target) return null;
  // Two templates are never welded together (TP2), and a guide never (TP3).
  const roleOf = (li) => figure.layers[li]?.role;
  if ((roleOf(layerIndex) === "template" && roleOf(target.layer) === "template") ||
      roleOf(layerIndex) === "guide" || roleOf(target.layer) === "guide") return null;
  const spot = target;

  // 2. Snap the dropped handle exactly onto the spot. This is a move
  //    like any other, so anything already welded to the dropped handle
  //    follows it the last few pixels.
  const snapshot = snapshotWeldMembers(figure, layerIndex);
  const o = inverseTransform(xform, spot.x, spot.y);
  own.x = o.x;
  own.y = o.y;
  if (typeof instance.update === "function") instance.update(instance.params);
  redrawFigure(tabId);
  propagateAfterChange(tabId, layerIndex, snapshot, h);

  // 3. A point on each side, plus the other corner handle of any corner
  //    either one sits on (not on a template: its corners are single handles).
  const discs = [];
  const add = (d) => { if (d && !discs.includes(d)) discs.push(d); };
  add(discOnHandle(tabState, layerIndex, h));
  add(discOnHandle(tabState, target.layer, target.h));
  let corner = false;
  for (const d of [...discs]) {
    if (instances[d.layer]?.template) continue;
    for (const c of cornerPartners(tabState, d)) {
      if (!discs.includes(c)) corner = true;
      add(c);
    }
  }

  if (discs.length < 2) {
    redrawFigure(tabId);
    return { message: "Snapped. Nothing to weld here." };
  }

  const group = weldOf(figure, discs[0].n);
  if (group && discs.every((d) => weldOf(figure, d.n) === group)) {
    redrawFigure(tabId);
    return null;                         // already welded: nothing new to say
  }

  // Each join can be refused (two wedges are never welded); the note says so rather than "Welded."
  let refused = 0;
  for (const d of discs.slice(1)) {
    if (!createOrJoinWeld(figure, discs[0].n, d.n, how)) refused++;
  }
  redrawFigure(tabId);
  if (refused === discs.length - 1) return { message: NOT_WELDED + " The handle was snapped into place." };
  if (refused) return { message: "Welded, but not to every point there: two wedges are never welded to each other." };
  return { message: corner ? "Welded (corner tied)." : "Welded." };

} // end weldHandleDrop


// end figureWelds.js

/* makeBoxPointNear(tabState, x, y, reach)  (C-weld, 17 December)
   If (x, y) is within reach of a visible container's box, adds a box point at
   the nearest point of the box (addBoxPoint). Returns the point, or null. */
function makeBoxPointNear(tabState, x, y, reach) {
  const figure = tabState.figure;
  // A wedge's own ends come first (item 38): near one, the point is made on it, not on the box.
  for (const [li, layer] of figure.layers.entries()) {
    if (!layer.wedge || layer.deleted || !layer.visible) continue;
    for (let e = 0; e < layer.wedge.ends.length; e++) {
      const at = wedgeEndAt(layer, e);
      if (Math.hypot(at.x - x, at.y - y) <= reach) return addEndPoint(figure, li, e);
    }
  }
  let best = null, bestD = reach;
  figure.layers.forEach((layer, li) => {
    if (layer.kind !== "container" || !layer.visible || !layer.extent) return;
    const sides = containerBoxPoints(layer, layer.extent) || [];
    sides.forEach((side, si) => side.forEach((q, k) => {
      const d = Math.hypot(q.x - x, q.y - y);
      if (d <= bestD) { bestD = d; best = { li, si, k }; }
    }));
  });
  if (!best) return null;
  return addBoxPoint(figure, best.li, best.si, best.k);
} // end makeBoxPointNear
