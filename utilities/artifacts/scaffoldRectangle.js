/* utilities/artifacts/scaffoldRectangle.js
   ============================================================
   Scaffold artifact: Rectangle (registry name scaffoldRectangle)
   ============================================================
   A rectangle to hang other layers on. Each of its four corners is
   its own handle. A frame deforms by one map of the canvas (TP2, Barry
   9 December), so dragging a corner stretches the rectangle along its
   two sides, the opposite corner staying put: it stays a parallelogram,
   and what is attached rides it. (Until 9 December the corners were free,
   any four-sided shape; a Polygon with four sides still is.) The Size
   slider grows or shrinks it about its centre, keeping its shape.

   Attach points: the four corners. Outline: the four sides (a handle
   dropped on a side slides along it). All four sides share one Steps
   count (Barry, 13 December: one Steps control), shown as small dots. It is a scaffold: shown while
   working and in Show All, never in Final or the nail image.
   Two boxes: Rectangular (ticked, the default: the corners stay at right
   angles) and Square (the sides are kept equal; square implies right angles).
   Unticked, a dragged corner moves alone and the others stay put.

   Handles (params.points): corner 1 to corner 4, clockwise from the
   top left. Sides: side1 runs corner 1 to corner 2, and so on.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, scaleAboutCentre, drawSpanPoints } from "./artifactShared.js";
import { fitRectangle } from "/draw/drawRegular.js";

export const scaffoldRectangle = {
  name:        "Rectangle",
  id:          "scaffoldRectangle",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Four free corners. Drop a handle on a corner to hold it there, or on a side to slide along it.",
  interactive: true,
  elements:    null,

  params: {
    size: 100, appliedSize: 100,           // percent; appliedSize is what the corners already reflect
    steps: 10,                              // points on each side (one count for all four)
    rectangular: true,
    square: false,
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    size:        { widget: "range", min: 20, max: 300, step: 5, label: "Size (%):" },
    steps:       { widget: "range", min: 1, max: 120, step: 1, label: "Steps:" },
    rectangular: { widget: "checkbox", label: "Rectangular:" },
    square:      { widget: "checkbox", label: "Square:" },
    color:       { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) {
      p.points.push({ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 450 }, { x: 250, y: 450 });
    }
  },

  // The Steps count, the same for every side (at least 1).
  stepCount() {
    return Math.max(1, Math.round(Number(this.params.steps) || 10));
  },

  // The Size slider: scale by the change since the last time it was applied.
  // A corner dragged on its own (TP2): the two corners beside it move along
  // their sides so the shape stays a parallelogram, the opposite corner
  // staying where it is. this.lastCorners is where the corners were at the
  // last update (on the object, not in params: it is not saved).
  update() {
    const p = this.params, c = p.points;
    if (p.size !== p.appliedSize) {
      scaleAboutCentre(c, p.size / p.appliedSize);
      p.appliedSize = p.size;
    }
    const last = this.lastCorners;
    if (last && last.length === 4) {
      const moved = [0, 1, 2, 3].filter((i) => Math.hypot(c[i].x - last[i].x, c[i].y - last[i].y) > 1e-9);
      // Rectangular (or Square, which implies it) keeps the right angles; unticked, the dragged corner moves alone.
      if (moved.length === 1 && (this.params.rectangular !== false || this.params.square)) {
        const angle = Math.atan2(c[1].y - c[0].y, c[1].x - c[0].x) * 180 / Math.PI;
        fitRectangle(c, moved[0], angle, !!this.params.square);
      }
    }
    this.lastCorners = c.map((q) => ({ x: q.x, y: q.y }));
  },

  // A weld drag on a corner moves the whole rectangle when Rectangular is ticked (the object's rule).
  movesWhole(p) { return p.rectangular !== false; },

  infrastructure() {
    const c = this.params.points;
    return [0, 1, 2, 3].map((i) => ({
      id: "side" + (i + 1), a: c[i], b: c[(i + 1) % 4], steps: this.stepCount(),
      from: 0, to: this.stepCount(), outline: true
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
    drawSpanPoints(this.infrastructure(), color);
  }
};

// end scaffoldRectangle.js
