/* draw/ringShared.js
   ============================================================
   Shared behaviour for the curve library and shape palette objects
   ============================================================
   Every curve (rose, Lissajous, epicycloid ...) is built by makeCurveObject
   (draw/factory.js) from its equations; the Ellipse and Polygon shapes are
   written out in their own files. The behaviour they all share is here, as
   plain functions: each method hands itself (this) or its params to one of them.

   What every such object has:
     Handles (params.points): [0] the centre, which moves the whole
       object; [1] the size handle, whose distance from the centre is the
       size. Dragging the size handle resizes; moving the size slider
       moves the size handle (ringUpdate).
     Settings: steps (how many points on the curve), outline (a tick box),
       stitch (none, chords, growing chords, times table or all pairs), skip
       (the two kinds of chords), grow (growing chords only), factor (shown only for the times table), gapLeast and
       gapMost (shown only for All pairs: the least and greatest number of places apart along the list that two
       points may be and still be joined; most 0 means no limit; saved objects without them draw every pair as before),
       colour and line width, plus the object's own. Range from and to (percent along the nails, default 0 and 100)
       limit the stitch to a run of the nails (draw/ranges.js); the outline stays whole. Skip and factor are hidden by
       the control groups (showsGroup on stitch, belongsToGroup on each;
       ui/controls/builders/groupFilter.js).
     Drawing: the outline is the shape itself, the infrastructure line;
       the stitch lines are drawn over it by the connector the stitch
       setting names (draw/connectors.js). Either, both or neither can
       be on. Every line goes through drawLine (drawPairs).
     Old files: before 2026-12-02 Outline was one of the stitch choices.
       A saved object with stitch "outline" is read as stitch "none"
       with the outline ticked (upgradeOldStitch), so it draws as it did.
     Infrastructure (Figures points mode): the curve's points are one arm,
       so a disc can sit on any of them (ringDraw, noteArm).

   Exports: STITCHES, upgradeOldStitch, stitchPairs, varied,
            ringInit, ringUpdate, ringCurvePoints, ringDraw
   ============================================================ */

import { polyline, chords, growingChords, timesTable, allPairs } from "./connectors.js";
import { biased, jittered, wavedRadial } from "./shapers.js";
import { drawPairs } from "./drawUtilities.js";
import { isWholeRange, rangeOfPoints } from "./ranges.js";
import { noteArm } from "./infrastructure.js";
import { drawState } from "./drawState.js";
import * as curves from "./curves.js";


// The stitch choices every ring object's control offers.
export const STITCHES = [
  { value: "none",       label: "None" },
  { value: "chords",     label: "Chords" },
  { value: "growing",    label: "Growing chords" },
  { value: "timesTable", label: "Times table" },
  { value: "allPairs",   label: "All pairs" }
];


/* upgradeOldStitch: an object saved when Outline was a stitch choice
   (stitch "outline") becomes stitch "none" with the outline ticked. */
export function upgradeOldStitch(p) {
  if (p.stitch === "outline") {
    p.stitch  = "none";
    p.outline = true;
  }
} // end upgradeOldStitch


/* stitchPairs: the stitch lines for a list of points, by the stitch
   setting; none for "none". */
export function stitchPairs(pts, p, closed) {
  if (p.stitch === "chords")     return chords(pts, { skip: p.skip, wrap: closed });
  if (p.stitch === "growing")    return growingChords(pts, { skip0: p.skip, grow: p.grow, wrap: closed });
  if (p.stitch === "timesTable") return timesTable(pts, { factor: p.factor });
  if (p.stitch === "allPairs")   return allPairs(pts, { least: Number(p.gapLeast ?? 1), greatest: Number(p.gapMost ?? 0), closed });
  return [];
} // end stitchPairs


/* ringInit(obj): the two handles, from the midpoint and the size, if not set yet. Called by init(). */
export function ringInit(obj) {
  const p = obj.params;
  upgradeOldStitch(p);
  if (p.points.length === 0) {
    p.points.push({ x: p.midpoint.x, y: p.midpoint.y });
    p.points.push({ x: p.midpoint.x + p.size, y: p.midpoint.y });
  }
  obj.elements = { c: { ...p.points[0] }, h: { ...p.points[1] }, size: p.size };
} // end ringInit


/* ringUpdate(obj): keeps the handles and the size in step. Whatever changed since
   the last update wins: the centre moved (the size handle moves with
   it), the size handle moved (the size follows its distance), or the
   size slider moved (the size handle is put that far to the right). Called by update(). */
export function ringUpdate(obj) {
  const p = obj.params, e = obj.elements;
  const c = p.points[0], h = p.points[1];
  if (c.x !== e.c.x || c.y !== e.c.y) {
    h.x += c.x - e.c.x;
    h.y += c.y - e.c.y;
  } else if (h.x !== e.h.x || h.y !== e.h.y) {
    p.size = Math.round(Math.hypot(h.x - c.x, h.y - c.y));
  } else if (p.size !== e.size) {
    h.x = c.x + p.size;
    h.y = c.y;
  }
  p.midpoint = { x: c.x, y: c.y };
  obj.elements = { c: { ...c }, h: { ...h }, size: p.size };
} // end ringUpdate


/* ringCurvePoints(entry): the object's points now. The curve's own function is found from the
   object's id: curves[id + "Points"] in draw/curves.js (for example polygonPoints for id "polygon"), so no
   registry file names it (13 December). Called by each object's draw(). */
export function ringCurvePoints(entry) {
  const p      = entry.params;
  const points = curves[entry.id + "Points"];
  return points(p.points[0], p.size, p.steps, p);
} // end ringCurvePoints


/* varied: the points with the Vary tab's Spacing bias, Jitter and Wave applied, in that order (Even spacing was
   applied when the points were made); the same points when all three are 0. A ring that ends where it began still
   does. */
export function varied(p, pts, closed) {
  const bias = Number(p.spacingBias) || 0, jitter = Number(p.jitter) || 0, wave = Number(p.wave) || 0;
  if (!bias && !jitter && !wave) return pts;
  const first = pts[0], last = pts[pts.length - 1];
  const repeats = closed && Math.hypot(first.x - last.x, first.y - last.y) < 0.01;
  let out = repeats ? pts.slice(0, -1) : pts;
  if (bias) out = biased(out, bias, closed);
  if (jitter) out = jittered(out, jitter, p.jitterMode || "xy", Number(p.jitterSeed) || 1, closed, Number(p.jitterDetail) || 4, p.jitterDistribution || "uniform");
  if (wave) {
    const middle = { x: out.reduce((sum, q) => sum + q.x, 0) / out.length, y: out.reduce((sum, q) => sum + q.y, 0) / out.length };
    out = wavedRadial(out, middle, wave, Number(p.waveCount) || 8);
  }
  return repeats ? [...out, out[0]] : out;
} // end varied


/* ringDraw(p, pts, closed): the outline if ticked, then the stitch lines. An old file is
   upgraded here too, in case it is drawn before init runs. Called by draw(). */
export function ringDraw(p, pts, closed) {
  upgradeOldStitch(p);
  pts = varied(p, pts, closed);
  if (drawState.arms) {                      // Figures: the curve's points as one ring (draw/infrastructure.js)
    noteArm({ id: "ring", points: pts.map((q) => ({ x: q.x, y: q.y })), steps: pts.length - 1, from: 0, to: pts.length - 1 });
  }
  if (p.outline) drawPairs(polyline(pts, { close: closed }), p.color, p.lineWidth);
  // A range (worklist item 281): the stitch works on that run of the nails only; the outline above is the whole curve.
  if (isWholeRange(p.rangeFrom, p.rangeTo)) {
    drawPairs(stitchPairs(pts, p, closed), p.color, p.lineWidth);
  } else {
    drawPairs(stitchPairs(rangeOfPoints(pts, p.rangeFrom, p.rangeTo, closed), p, false), p.color, p.lineWidth);
  }
} // end ringDraw

// end ringShared.js
