/* utilities/artifacts/scaffoldRectangle.js
   ============================================================
   Scaffold artifact: Rectangle (registry name scaffoldRectangle)
   ============================================================
   A rectangle to hang other layers on. Each of its four corners is
   its own handle and moves freely, so it can be pulled into any
   four-sided shape (Barry, 2026-12-03). The Size slider grows or
   shrinks it about its centre, keeping its shape.

   Attach points: the four corners. Outline: the four sides (a handle
   dropped on a side slides along it). It is a scaffold: shown while
   working and in Show All, never in Final or the nail image.

   Handles (params.points): corner 1 to corner 4, clockwise from the
   top left. Sides: side1 runs corner 1 to corner 2, and so on.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, scaleAboutCentre } from "./artifactShared.js";

export const scaffoldRectangle = {
  name:        "Rectangle",
  id:          "scaffoldRectangle",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Four free corners. Drop a handle on a corner to hold it there, or on a side to slide along it.",
  handleNames: ["corner 1", "corner 2", "corner 3", "corner 4"],
  interactive: true,
  elements:    null,

  params: {
    size: 100, appliedSize: 100,           // percent; appliedSize is what the corners already reflect
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    size:  { widget: "range", min: 20, max: 300, step: 5, label: "Size (%):" },
    color: { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) {
      p.points.push({ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 450 }, { x: 250, y: 450 });
    }
  },

  // The Size slider: scale by the change since the last time it was applied.
  update() {
    const p = this.params;
    if (p.size !== p.appliedSize) {
      scaleAboutCentre(p.points, p.size / p.appliedSize);
      p.appliedSize = p.size;
    }
  },

  infrastructure() {
    const c = this.params.points;
    return [0, 1, 2, 3].map((i) => ({
      id: "side" + (i + 1), a: c[i], b: c[(i + 1) % 4], steps: 10, from: 0, to: 10, outline: true
    }));
  },

  // Where a dropped handle snaps and holds: each corner, as the start of its side.
  attachPoints() {
    return [0, 1, 2, 3].map((i) => ({ arm: "side" + (i + 1), t: 0 }));
  },

  draw() {
    const c = this.params.points, color = this.params.color;
    for (let i = 0; i < 4; i++) drawLine(c[i], c[(i + 1) % 4], color, 1.5);
    for (const corner of c) drawAttachMarker(corner, color);
  }
};

// end scaffoldRectangle.js
