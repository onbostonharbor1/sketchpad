/* utilities/artifacts/scaffoldPolygon.js
   ============================================================
   Scaffold artifact: Polygon (registry name scaffoldPolygon)
   ============================================================
   A regular polygon to hang other layers on. Every corner is its own
   handle and moves freely (Barry, 2026-12-03). The Size slider grows
   or shrinks it about its centre.

   Number of sides: changing it re-forms the polygon as a regular one
   round the same centre and size, so dragged corners are lost, and a
   weld on a corner that no longer exists is dropped. For now only a
   warning says so (the layer panel shows it when justReformed is set).

   Attach points: the corners. Outline: the sides.
   Handles (params.points): corner 1, corner 2 ... Sides: side1 runs
   corner 1 to corner 2, and so on, the last back to corner 1.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, scaleAboutCentre, centreOf, spanCount, spanControls, withSpanDefaults,
         drawSpanPoints } from "./artifactShared.js";

// The corners of a regular polygon, the first at the top.
function regularCorners(centre, radius, sides) {
  const out = [];
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + 2 * Math.PI * i / sides;
    out.push({ x: centre.x + radius * Math.cos(a), y: centre.y + radius * Math.sin(a) });
  }
  return out;
} // end regularCorners

export const scaffoldPolygon = {
  name:        "Polygon",
  id:          "scaffoldPolygon",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Free corners. Drop a handle on a corner to hold it there, or on a side to slide along it.",
  handleNames: "corner ",                  // corner 1, corner 2 ... (handleNameOf adds the number)
  interactive: true,
  elements:    null,

  params: {
    sides: 5, formedSides: 5,               // formedSides: how many corners the handles really have
    size: 100, appliedSize: 100,
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    sides: { widget: "range", min: 3, max: 12, step: 1, label: "Sides:" },
    size:  { widget: "range", min: 20, max: 300, step: 5, label: "Size (%):" },
    color: { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) p.points.push(...regularCorners({ x: 400, y: 380 }, 160, p.sides));
    p.formedSides = p.points.length;
    this.spanSliders();
  },

  // TP3: one "Side k points" slider per side; made again when the number of
  // sides changes (the layer panel shows them afresh after a re-form).
  spanSliders() {
    withSpanDefaults(this.params, this.params.points.length);
    this.controls = { ...scaffoldPolygon.controls, ...spanControls(this.params.points.length, "Side") };
  },

  update() {
    const p = this.params;
    // Number of sides changed: a regular polygon again, same centre and average size.
    // The array is refilled in place, because the handle dragger holds on to it.
    if (p.sides !== p.formedSides) {
      const centre = centreOf(p.points);
      const radius = p.points.reduce((s, c) => s + Math.hypot(c.x - centre.x, c.y - centre.y), 0) / p.points.length;
      const fresh  = regularCorners(centre, radius, p.sides);
      p.points.length = 0;
      p.points.push(...fresh);
      p.formedSides = p.sides;
      this.justReformed = true;            // read (and cleared) by the layer panel, which shows the warning
      this.spanSliders();
    }
    if (p.size !== p.appliedSize) {
      scaleAboutCentre(p.points, p.size / p.appliedSize);
      p.appliedSize = p.size;
    }
  },

  infrastructure() {
    const c = this.params.points, n = c.length;
    return c.map((corner, i) => ({ id: "side" + (i + 1), a: corner, b: c[(i + 1) % n],
      steps: spanCount(this.params, i + 1), from: 0, to: spanCount(this.params, i + 1), outline: true }));
  },

  attachPoints() {
    return this.params.points.map((corner, i) => ({ arm: "side" + (i + 1), t: 0 }));
  },

  draw() {
    const c = this.params.points, color = this.params.color, n = c.length;
    for (let i = 0; i < n; i++) drawLine(c[i], c[(i + 1) % n], color, 1.5);
    for (const corner of c) drawAttachMarker(corner, color);
    drawSpanPoints(this.infrastructure(), color);
  }
};

// end scaffoldPolygon.js
