/* figureMagic.js
   ============================================================
   Figures Tab -- Crossing Marks (Phase 8b; cut down in Phase A4)
   ============================================================
   Role:
     Marks where the chosen layer's lines cross the lines of the other
     visible layers: the places a right-click can weld (figureWelds.js
     weldAtClick). Only the chosen layer's crossings are marked, so a
     dense figure is not buried in marks (Barry, 2026-12-06).

   Curve points (Barry's W1, W3 and W7; shown only while Show > Curve
   points is ticked, 20 December): where two neighbouring stitches of the
   chosen layer's fan cross, on the curve the stitching makes. They are
   drawn as small hollow diamonds, so a cross still means only "a
   right-click welds here". Clicking one keeps it as a curve point
   (figureWelds.js), stored in the layer's own coordinates, so it stays
   put when Steps changes. Crossings inside the fan are not marked.

   Marks for crossings between layers:
     - a purple ring with a cross shows the trial weld position. Fractional
       arm anchors can land exactly on the crossing. A nail-based fallback
       may land slightly away from it.
     - a hollow purple ring, no cross: the lines cross but a
       right-click would be refused. Right-clicking it says why (no
       point near enough, a weld in the way, a ring that cannot bend).
     - a hollow grey ring: not tried. The tries stop after a quarter
       of a second (TRY_BUDGET_MS()), so a figure whose layers cross
       hundreds of times stays quick; a right-click there still tries.
   The tries are made only once the figure has settled: while a mouse
   button is held (a drag, a slider) every crossing is drawn where it is
   now as a grey ring, nothing tried (8 December), and the tries are made
   again on the release (figurePointer.js) and kept until
   the figure changes (tabState.crossingMarks), so a plain redraw does
   not repeat them. A crossing already holding a weld disc gets no mark.
   Only infrastructure lines count -- the lines a
   layer's points sit on -- never the stitching, so two curves that
   visibly cross but whose lines do not get no mark (welding where
   stitching crosses is an After release item). Lines that merely
   meet at their ends (a corner, a weld) are not crossings, and nor
   are lines lying on top of each other. Guides and the alignment
   grid are left out. Worked out afresh on every redraw.

   History: Phase 8b's magic points (middles, crossings, lobe tips and
   cusps as named places to put a disc) were removed in Phase A4,
   since points now sit only on nails. "Creation of magic points" is
   on the To Do list for after release; git has the old code.

   Exports:
     chosenLayerCrossings(tabState)
     crossingMarksStale(tabState)
     drawCrossingMarks(tabId)
     envelopeMarks(tabState)      the chosen layer's curve points
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { armsOf, armPoint, nearestOnArm } from "./figurePoints.js";
import { layersTopFirst, linesNear } from "./figureNails.js";
import { findIntersections } from "/draw/intersections.js";
import { weldAt, weldAtClick, WELD_REACH } from "./figureWelds.js";
import { setting } from "/ui/settings.js";

const MARK_SIZE = () => setting("crossingMarkSize");                      // radius of the crossing mark  // Utilities > Settings (S11); default 5
const INTERSECTION_COLOUR = "#a000c8";    // purple
const UNTRIED_COLOUR = "#a0a0a0";         // grey: a crossing there was no time to try
const TRY_BUDGET_MS  = () => setting("markTryTime");               // tries stop after this long; the rest are marked untried  // Utilities > Settings (S11); default 250
const MARK_REACH = 8;                     // how near a line a mark's try looks (as a right-click on the mark)


// The arm as a list of canvas points. A straight arm is just its two
// ends; a list arm is its points from..to.
function polyline(arm, xform) {
  if (!arm.points) return [armPoint(arm, 0, xform), armPoint(arm, 1, xform)];
  const out = [];
  for (let i = arm.from; i <= arm.to; i++) out.push(armPoint(arm, i / arm.steps, xform));
  return out;
} // end polyline


/* ============================================================
   chosenLayerCrossings(tabState)
   ------------------------------------------------------------
   Every place where a line of the chosen layer crosses a line of
   another usable layer (figureNails.js layersTopFirst), guides left
   out: [{ x, y }]. Uses the grid search of draw/intersections.js,
   one pair of lines at a time; ends that only touch are dropped.
   ============================================================ */
export function chosenLayerCrossings(tabState) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const chosen    = figure.activeLayer;
  const layers    = layersTopFirst(tabState);
  if (!layers.includes(chosen)) return [];

  // Two templates are never welded (TP2), so a crossing of two templates gets no mark (17 December).
  const chosenIsTemplate = figure.layers[chosen].role === "template";
  const others = layers.filter((li) => {
    if (li === chosen || figure.layers[li].role === "guide") return false;
    return !(chosenIsTemplate && figure.layers[li].role === "template");
  });
  const found  = [];
  for (const arm of armsOf(instances[chosen])) {
    const pts = polyline(arm, figure.layers[chosen].transform || null);
    for (const li of others) {
      for (const other of armsOf(instances[li])) {
        const qts    = polyline(other, figure.layers[li].transform || null);
        const result = findIntersections([pts, qts], { mode: "between", countEnds: true, mergeDistance: 0 });
        for (const h of result.points) {
          // An end of either line touching the other is a meeting, not a crossing.
          const ends = [pts[0], pts[pts.length - 1], qts[0], qts[qts.length - 1]];
          if (ends.some((e) => Math.hypot(e.x - h.x, e.y - h.y) < 1e-6)) continue;
          if (!found.some((f) => Math.hypot(f.x - h.x, f.y - h.y) < 0.5)) found.push({ x: h.x, y: h.y });
        }
      }
    }
  }
  return found;
} // end chosenLayerCrossings


/* ------------------------------------------------------------
   figureKey(tabState)
   A text that changes whenever anything a weld try depends on changes:
   each layer's params, transform, role and visibility, the points, the
   welds and the chosen layer. Two equal keys mean the marks worked out
   for one are still right for the other.
   ------------------------------------------------------------ */
function figureKey(tabState) {
  const figure = tabState.figure;
  return JSON.stringify([
    figure.activeLayer, figure.drawOrder, figure.welds, figure.points, !!tabState.showCurvePoints,
    figure.layers.map((l) => [l.params, l.transform, l.role, l.visible, l.deleted])
  ]);
} // end figureKey


/* ============================================================
   crossingMarksStale(tabState)
   ------------------------------------------------------------
   True when the marks kept for this figure no longer match it, so a
   redraw on the mouse's release has something to show.
   ============================================================ */
export function crossingMarksStale(tabState) {
  return !tabState?.crossingMarks || tabState.crossingMarks.key !== figureKey(tabState);
} // end crossingMarksStale


/* ------------------------------------------------------------
   crossingPair(tabState, crossing)
   The two lines that cross at this crossing, as the arm and the fraction
   along it where each meets it: [{ layer, arm, f, x, y }, ...]. A weld
   made from these lands exactly on the crossing, with nothing moved.
   null when that is not so: more or fewer than two lines there, none of
   them on the chosen layer, two templates (never welded, TP2), or a
   fraction that does not land back on the crossing.
   ------------------------------------------------------------ */
function crossingPair(tabState, crossing) {
  const figure = tabState.figure;
  const lines  = linesNear(tabState, crossing.x, crossing.y, 1e-5);
  if (lines.length !== 2 || !lines.some(line => line.layer === figure.activeLayer)) return null;
  if (lines.every(line => figure.layers[line.layer].role === "template")) return null;

  const pair = [];
  for (const { layer, arm } of lines) {
    const transform = figure.layers[layer].transform;
    const { t } = nearestOnArm(arm, crossing.x, crossing.y, transform);
    if (!(t > 0 && t < 1)) return null;                       // at an end: a meeting, not a crossing
    const onArm = armPoint(arm, t, transform);
    if (Math.hypot(onArm.x - crossing.x, onArm.y - crossing.y) > 1e-5) return null;
    pair.push({ layer, arm: arm.id, f: t, x: crossing.x, y: crossing.y });
  }
  return pair;
} // end crossingPair


/* ============================================================
   envelopeMarks(tabState)
   ------------------------------------------------------------
   The curve points of the chosen layer: where each stitch crosses the
   next stitch of the same fan, strictly inside both (ends that only touch
   and parallel stitches give none). [{ x, y, envelope: layer, ok: true }].
   The stitches are the layer's stitch ends from its last draw
   (inst.stitchEnds, two ends per stitch, grouped into fans).
   ============================================================ */
export function envelopeMarks(tabState) {
  const layer  = tabState.figure.activeLayer;
  const source = tabState.figure.layers[layer];
  if (!source?.visible || source.role !== "stitch" || source.kind === "container") return [];

  const ends  = tabState.instances[layer]?.stitchEnds;
  const marks = [];
  const INSIDE = 1e-7;                 // strictly inside a stitch, not at its end
  for (const [first, last] of ends?.fans || []) {
    // Stitch one runs from a to b, the next from c to d.
    for (let j = first; j + 3 < last; j += 2) {
      const a = ends[j], b = ends[j + 1], c = ends[j + 2], d = ends[j + 3];
      const alongX = b.x - a.x, alongY = b.y - a.y;            // the first stitch
      const nextX  = d.x - c.x, nextY  = d.y - c.y;            // the next stitch
      const cross  = alongX * nextY - alongY * nextX;
      if (Math.abs(cross) < 1e-9) continue;                    // parallel: no crossing
      const onFirst = ((c.x - a.x) * nextY - (c.y - a.y) * nextX) / cross;
      const onNext  = ((c.x - a.x) * alongY - (c.y - a.y) * alongX) / cross;
      if (onFirst > INSIDE && onFirst < 1 - INSIDE && onNext > INSIDE && onNext < 1 - INSIDE) {
        marks.push({ x: a.x + onFirst * alongX, y: a.y + onFirst * alongY, envelope: layer, ok: true });
      }
    }
  }
  return marks;
} // end envelopeMarks


/* ------------------------------------------------------------
   workOutMarks(tabId)
   One mark for each crossing of the chosen layer: { x, y, ok }. ok
   true when a right-click there would weld, and then x, y is where the
   weld point would be; false when it would be refused; null when it
   was not tried, because the tries had already taken TRY_BUDGET_MS (a
   dense figure can cross itself hundreds of times). tabState.tryingMarks tells redrawFigure not to
   paint while the tries move layers about and put them back; the
   try/finally only makes sure that flag is cleared.
   ------------------------------------------------------------ */
function workOutMarks(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const marks = [];
  tabState.tryingMarks = true;
  try {
    const started = performance.now();
    for (const c of chosenLayerCrossings(tabState)) {
      if (weldAt(tabState, c.x, c.y, WELD_REACH)) continue;   // already welded here
      if (performance.now() - started > TRY_BUDGET_MS()) { marks.push({ x: c.x, y: c.y, ok: null }); continue; }
      // Where both lines can name the crossing exactly (each a fraction along it), the mark carries
      // them (pair) and needs no trial: a right-click welds exactly there (weldAtClick).
      const pair = crossingPair(tabState, c);
      if (pair) {
        marks.push({ ...c, ok: true, pair });
        continue;
      }
      const result = weldAtClick(tabId, c.x, c.y, MARK_REACH, { trial: true });
      marks.push(result.ok && result.at ? { x: result.at.x, y: result.at.y, ok: true } : { x: c.x, y: c.y, ok: false });
    }
  } finally {
    tabState.tryingMarks = false;
  }
  // Curve points (20 December): only while Show > Curve points is ticked; a place already kept is not marked again.
  if (tabState.showCurvePoints) {
    for (const curvePoint of envelopeMarks(tabState)) {
      const alreadyKept = tabState.figure.points.some(point =>
        point.layer === curvePoint.envelope && Math.hypot(point.x - curvePoint.x, point.y - curvePoint.y) < 1e-5);
      if (!alreadyKept) marks.push(curvePoint);
    }
  }
  return marks;
} // end workOutMarks


/* ============================================================
   drawCrossingMarks(tabId)
   ------------------------------------------------------------
   The crossing marks of the chosen layer, on the main canvas: a ring
   with a cross where a right-click welds, a hollow ring where it would
   not. While a mouse button is held, grey rings at the crossings as
   they are now, nothing tried; otherwise worked out afresh only when the
   figure has changed since they were last worked out.
   ============================================================ */
export function drawCrossingMarks(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  let marks;
  if (tabState.mouseHeld) {
    // While a button is held (a drag, a slider): every crossing where it is
    // now, as a grey ring, with no weld tried (Barry, 8 December). The tries
    // run on the release, below.
    marks = chosenLayerCrossings(tabState)
      .filter((c) => !weldAt(tabState, c.x, c.y, WELD_REACH))
      .map((c) => ({ x: c.x, y: c.y, ok: null }));
  } else {
    if (crossingMarksStale(tabState)) {
      const tried = workOutMarks(tabId);
      tabState.crossingMarks = { key: figureKey(tabState), marks: tried };
    }
    marks = tabState.crossingMarks.marks;
  }
  if (!marks.length) return;

  ctx.save();
  ctx.lineWidth   = 1.3;
  ctx.strokeStyle = INTERSECTION_COLOUR;
  ctx.fillStyle   = "#ffffff";
  const d = MARK_SIZE() * 0.7;
  for (const c of marks) {
    // A curve point: a small hollow diamond, so it is not taken for a weld mark.
    if (c.envelope !== undefined) {
      const half = MARK_SIZE() * 0.6;
      ctx.beginPath();
      ctx.strokeStyle = INTERSECTION_COLOUR;
      ctx.moveTo(c.x, c.y - half);
      ctx.lineTo(c.x + half, c.y);
      ctx.lineTo(c.x, c.y + half);
      ctx.lineTo(c.x - half, c.y);
      ctx.closePath();
      ctx.stroke();
      continue;
    }
    ctx.beginPath();
    ctx.arc(c.x, c.y, MARK_SIZE(), 0, 2 * Math.PI);
    ctx.strokeStyle = c.ok === null ? UNTRIED_COLOUR : INTERSECTION_COLOUR;
    if (c.ok) {
      ctx.fill();
      ctx.moveTo(c.x - d, c.y - d); ctx.lineTo(c.x + d, c.y + d);
      ctx.moveTo(c.x + d, c.y - d); ctx.lineTo(c.x - d, c.y + d);
    }
    ctx.stroke();
  }
  ctx.restore();
} // end drawCrossingMarks

// end figureMagic.js
