/* draw/ringObject.js
   ============================================================
   The maker for the curve library and shape palette objects
   ============================================================
   Every curve (rose, Lissajous, epicycloid ...) and every shape
   (rectangle, polygon, ellipse) is the same kind of object: a list of
   points on the curve, stitched one of a few ways. Rather than copy the
   same hundred lines into each registry file, each file in drawRegistry/
   describes only what is its own (name, id, the function giving its
   points from draw/curves.js, any extra settings) and calls
   makeRingObject(spec), which builds the registry object around it.

   What every such object has:
     Handles (params.points): [0] the centre, which moves the whole
       object; [1] the size handle, whose distance from the centre is the
       size. Dragging the size handle resizes; moving the size slider
       moves the size handle.
     Settings: steps (how many points on the curve), Spacing and
       Closest at (S28, 2026-12-06: the points crowd toward one place
       round the curve; 0 lays them as before), outline (a tick
       box), stitch (none, chords, times table or all pairs), skip (shown
       only for chords), factor (shown only for the times table), colour
       and line width, plus the object's own. Skip and factor are hidden
       by the control groups (showsGroup on stitch, belongsToGroup on
       each; ui/controls/builders/groupFilter.js).
     Drawing: the outline is the shape itself, the infrastructure line;
       the stitch lines are drawn over it by the connector the stitch
       setting names (draw/connectors.js). Either, both or neither can
       be on. Every line goes through drawLine (drawPairs).
     Old files: before 2026-12-02 Outline was one of the stitch choices.
       A saved object with stitch "outline" is read as stitch "none"
       with the outline ticked (upgradeOldStitch), so it draws as it did.
     Infrastructure (Figures points mode): the curve's points are one arm,
       so a disc can sit on any of them.

   The spec:
     { name, id, category, description, tags,
       points(c, r, n, params),      the curve's points (draw/curves.js)
       closed: true,                 false for an open curve (the spiral)
       params:   { ... },            the object's own settings and defaults
       controls: { ... },            sliders for them (in full, or by name)
       steps: 120, size: 150 }       defaults for those two

   Exports: makeRingObject(spec)
   ============================================================ */

import { polyline, chords, timesTable, allPairs } from "./connectors.js";
import { drawPairs } from "./drawUtilities.js";
import { spacingFractions } from "./shapers.js";

const FINE = 32;   // Spacing reads its points off the curve drawn this many times finer

const STITCHES = [
  { value: "none",       label: "None" },
  { value: "chords",     label: "Chords" },
  { value: "timesTable", label: "Times table" },
  { value: "allPairs",   label: "All pairs" }
];


/* upgradeOldStitch: an object saved when Outline was a stitch choice
   (stitch "outline") becomes stitch "none" with the outline ticked. */
function upgradeOldStitch(p) {
  if (p.stitch === "outline") {
    p.stitch  = "none";
    p.outline = true;
  }
} // end upgradeOldStitch


/* stitchPairs: the stitch lines for a list of points, by the stitch
   setting; none for "none". */
function stitchPairs(pts, p, closed) {
  if (p.stitch === "chords")     return chords(pts, { skip: p.skip, wrap: closed });
  if (p.stitch === "timesTable") return timesTable(pts, { factor: p.factor });
  if (p.stitch === "allPairs")   return allPairs(pts);
  return [];
} // end stitchPairs


/* makeRingObject: a complete registry object from a spec (see the header). */
export function makeRingObject(spec) {
  const size = spec.size ?? 150;
  return {
    name:        spec.name,
    id:          spec.id,
    version:     1,                        // whole numbers; raise when params change meaning
    handleNames: ["center", "size"],
    category:    spec.category,
    firstOrder:  true,
    source:      "internal",
    tags:        spec.tags || [],
    description: spec.description,
    status:      "",
    hover:       "",
    background:  null,
    overlays:    [],
    transforms:  [],
    elements:    null,
    interactive: true,

    params: {
      midpoint:  { x: 300, y: 300 },
      size,
      steps:     spec.steps ?? 120,
      outline:   true,
      stitch:    "none",
      skip:      10,
      factor:    2,
      spacingStrength: 0,                  // S28: 0 lays the points as before
      spacingCentre:   180,                // degrees round from the first point where they are closest
      color:     "#0044cc",
      lineWidth: 1,
      ...(spec.params || {}),
      points:    []
    },

    controls: {
      size:      { widget: "range", min: 20, max: 400, step: 5, label: "Size:" },
      steps:     { widget: "range", min: 3, max: 400, step: 1, label: "Points:" },
      spacing:   "group",                  // Spacing and Closest at (ui/controls/builders/conventions.js)
      outline:   { widget: "checkbox", label: "Outline" },
      stitch:    { widget: "select", options: STITCHES, label: "Stitch:", showsGroup: true },
      skip:      { widget: "range", min: 1, max: 100, step: 1, label: "Skip:", belongsToGroup: "chords" },
      factor:    { widget: "range", min: -10, max: 10, step: 0.1, label: "Factor:", belongsToGroup: "timesTable" },
      ...(spec.controls || {}),
      color:     { widget: "colorPicker", label: "Color:" },
      lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line wid.:" }
    },

    /* init: the two handles, from the midpoint and the size, if not set yet. */
    init() {
      const p = this.params;
      upgradeOldStitch(p);
      // Saved before Spacing came (S28): the points lie as they did.
      if (p.spacingStrength === undefined) p.spacingStrength = 0;
      if (p.spacingCentre === undefined)   p.spacingCentre   = 180;
      if (p.points.length === 0) {
        p.points.push({ x: p.midpoint.x, y: p.midpoint.y });
        p.points.push({ x: p.midpoint.x + p.size, y: p.midpoint.y });
      }
      this.elements = { c: { ...p.points[0] }, h: { ...p.points[1] }, size: p.size };
    },

    /* update: keeps the handles and the size in step. Whatever changed since
       the last update wins: the centre moved (the size handle moves with
       it), the size handle moved (the size follows its distance), or the
       size slider moved (the size handle is put that far to the right). */
    update() {
      const p = this.params, e = this.elements;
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
      this.elements = { c: { ...c }, h: { ...h }, size: p.size };
    },

    /* curvePoints: the object's points now. With Spacing above 0 (S28)
       the same number of points is moved along the curve so they lie
       closest together at Closest at (degrees round from the first point)
       and spread smoothly apart opposite it (spacingFractions,
       draw/shapers.js). To keep them on the curve, the curve is worked
       out FINE times finer and each point is read off that, between its
       two nearest fine points. Spacing 0 gives the points exactly as
       before. */
    curvePoints() {
      const p        = this.params;
      const plain    = spec.points(p.points[0], p.size, p.steps, p);
      const strength = Number(p.spacingStrength) || 0;
      if (strength <= 0 || plain.length < 3) return plain;

      const closed    = spec.closed !== false;
      const fineCount = closed ? plain.length * FINE : (plain.length - 1) * FINE + 1;
      const fine      = spec.points(p.points[0], p.size, fineCount, p);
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
    },

    /* draw: the outline if ticked, then the stitch lines. An old file is
       upgraded here too, in case it is drawn before init runs. */
    draw() {
      const p = this.params;
      upgradeOldStitch(p);
      const pts    = this.curvePoints();
      const closed = spec.closed !== false;
      if (p.outline) drawPairs(polyline(pts, { close: closed }), p.color, p.lineWidth);
      drawPairs(stitchPairs(pts, p, closed), p.color, p.lineWidth);
    },

    /* infrastructure: the curve's points as one arm, for discs in Figures. */
    infrastructure() {
      const pts = this.curvePoints();
      return [{ id: "ring", points: pts, steps: pts.length - 1, from: 0, to: pts.length - 1 }];
    }
  };
} // end makeRingObject

// end ringObject.js
