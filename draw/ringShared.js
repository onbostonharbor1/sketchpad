/* draw/ringShared.js
   ============================================================
   Shared behaviour for the curve library and shape palette objects
   ============================================================
   Every curve (rose, Lissajous, epicycloid ...) and every shape (rectangle,
   polygon, ellipse) is a registry object of its own, in its own file under
   drawRegistry/. Each file writes out its params, controls and the four
   methods (init, update, draw) in full, so the definition can
   be read in one place. The behaviour those methods share is here, as plain
   functions: each method hands itself (this) or its params to one of them.

   What every such object has:
     Handles (params.points): [0] the centre, which moves the whole
       object; [1] the size handle, whose distance from the centre is the
       size. Dragging the size handle resizes; moving the size slider
       moves the size handle (ringUpdate).
     Settings: steps (how many points on the curve), Spacing and
       Closest at (S28, 2026-12-06: the points crowd toward one place
       round the curve; 0 lays them as before), outline (a tick box),
       stitch (none, chords, times table or all pairs), skip (shown only
       for chords), factor (shown only for the times table), colour and
       line width, plus the object's own. Skip and factor are hidden by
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

   Exports: STITCHES, upgradeOldStitch, stitchPairs,
            ringInit, ringUpdate, ringCurvePoints, ringDraw
   ============================================================ */

import { polyline, chords, timesTable, allPairs } from "./connectors.js";
import { drawPairs } from "./drawUtilities.js";
import { spacingFractions } from "./shapers.js";
import { noteArm } from "./infrastructure.js";
import { drawState } from "./drawState.js";
import * as curves from "./curves.js";

const FINE = 32;   // Spacing reads its points off the curve drawn this many times finer

// The stitch choices every ring object's control offers.
export const STITCHES = [
  { value: "none",       label: "None" },
  { value: "chords",     label: "Chords" },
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
  if (p.stitch === "timesTable") return timesTable(pts, { factor: p.factor });
  if (p.stitch === "allPairs")   return allPairs(pts);
  return [];
} // end stitchPairs


/* ringInit(obj): the two handles, from the midpoint and the size, if not set yet. Called by init(). */
export function ringInit(obj) {
  const p = obj.params;
  upgradeOldStitch(p);
  // Saved before Spacing came (S28): the points lie as they did.
  if (p.spacingStrength === undefined) p.spacingStrength = 0;
  if (p.spacingCentre === undefined)   p.spacingCentre   = 180;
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
  // TEMPORARY LOG (17 December): changes to a ring object's handles or size, for the weld-broken investigation.
  if (e && (c.x !== e.c.x || c.y !== e.c.y || h.x !== e.h.x || h.y !== e.h.y || p.size !== e.size)) {
    console.log("[ringLog]", obj.id, "centre", JSON.stringify(c), "was", JSON.stringify(e.c),
      "rim", JSON.stringify(h), "was", JSON.stringify(e.h), "size", p.size, "was", e.size);
  }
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


/* ringCurvePoints(entry, closed): the object's points now. The curve's own function is found from the
   object's id: curves[id + "Points"] in draw/curves.js (for example polygonPoints for id "polygon"), so no
   registry file names it (13 December). With Spacing above 0 (S28)
   the same number of points is moved along the curve so they lie
   closest together at Closest at (degrees round from the first point)
   and spread smoothly apart opposite it (spacingFractions,
   draw/shapers.js). To keep them on the curve, the curve is worked
   out FINE times finer and each point is read off that, between its
   two nearest fine points. Spacing 0 gives the points exactly as
   before. Called by each object's draw(). */
export function ringCurvePoints(entry, closed) {
  const p       = entry.params;
  const points  = curves[entry.id + "Points"];
  const plain   = points(p.points[0], p.size, p.steps, p);
  const strength = Number(p.spacingStrength) || 0;
  if (strength <= 0 || plain.length < 3) return plain;

  const fineCount = closed ? plain.length * FINE : (plain.length - 1) * FINE + 1;
  const fine      = points(p.points[0], p.size, fineCount, p);
  const gaps      = closed ? fine.length : fine.length - 1;   // a closed curve wraps back to its first point
  const centre    = ((Number(p.spacingCentre ?? 180) % 360) + 360) % 360 / 360;
  return spacingFractions(plain.length, strength, centre, closed).map((f) => {
    const at = f * gaps;
    const i  = Math.floor(at);
    if (!closed && i >= fine.length - 1) return { ...fine[fine.length - 1] };
    const a = fine[i % fine.length], b = fine[(i + 1) % fine.length];
    const part = at - i;
    return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
  });
} // end ringCurvePoints


/* ringDraw(p, pts, closed): the outline if ticked, then the stitch lines. An old file is
   upgraded here too, in case it is drawn before init runs. Called by draw(). */
export function ringDraw(p, pts, closed) {
  upgradeOldStitch(p);
  if (drawState.arms) {                      // Figures: the curve's points as one ring (draw/infrastructure.js)
    noteArm({ id: "ring", points: pts.map((q) => ({ x: q.x, y: q.y })), steps: pts.length - 1, from: 0, to: pts.length - 1 });
  }
  if (p.outline) drawPairs(polyline(pts, { close: closed }), p.color, p.lineWidth);
  drawPairs(stitchPairs(pts, p, closed), p.color, p.lineWidth);
} // end ringDraw

// end ringShared.js
