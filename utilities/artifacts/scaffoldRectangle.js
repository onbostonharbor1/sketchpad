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
   dropped on a side slides along it). Each side has its own number of
   points (Side 1 points ... Side 4 points; TP3), shown as small dots. It is a scaffold: shown while
   working and in Show All, never in Final or the nail image.

   Handles (params.points): corner 1 to corner 4, clockwise from the
   top left. Sides: side1 runs corner 1 to corner 2, and so on.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, scaleAboutCentre, spanCount, spanControls, withSpanDefaults,
         drawSpanPoints } from "./artifactShared.js";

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
    // TP3: each side has its own number of points, on its own slider.
    withSpanDefaults(p, 4);
    this.controls = { ...scaffoldRectangle.controls, ...spanControls(4, "Side") };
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
      if (moved.length === 1) keepParallelogram(c, last, moved[0]);
    }
    this.lastCorners = c.map((q) => ({ x: q.x, y: q.y }));
  },

  infrastructure() {
    const c = this.params.points;
    return [0, 1, 2, 3].map((i) => ({
      id: "side" + (i + 1), a: c[i], b: c[(i + 1) % 4], steps: spanCount(this.params, i + 1),
      from: 0, to: spanCount(this.params, i + 1), outline: true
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

/* keepParallelogram(corners, last, k): corner k has been dragged. The new
   corner, seen from the opposite corner o, is written as amounts of the two
   old sides from o: drag - o = s * (n1 - o) + u * (n2 - o), where n1 and n2
   are the corners beside k (two equations, two unknowns). Each side is then
   stretched by its own amount: n1 = o + s * (n1 - o), n2 = o + u * (n2 - o),
   and k itself lands on o + (n1 - o) + (n2 - o), exactly where it was dragged
   when the old shape was a parallelogram. Changes the corner objects in place
   (the handle dragger holds this very array and its points). */
function keepParallelogram(c, last, k) {
  const o  = last[(k + 2) % 4];
  const n1 = last[(k + 1) % 4], n2 = last[(k + 3) % 4];
  const e1 = { x: n1.x - o.x, y: n1.y - o.y }, e2 = { x: n2.x - o.x, y: n2.y - o.y };
  const det = e1.x * e2.y - e1.y * e2.x;
  if (Math.abs(det) < 1e-9) return;                 // flattened to a line: leave it
  const dx = c[k].x - o.x, dy = c[k].y - o.y;
  const s = (dx * e2.y - dy * e2.x) / det;
  const u = (e1.x * dy - e1.y * dx) / det;
  Object.assign(c[(k + 2) % 4], { x: o.x, y: o.y });
  Object.assign(c[(k + 1) % 4], { x: o.x + s * e1.x, y: o.y + s * e1.y });
  Object.assign(c[(k + 3) % 4], { x: o.x + u * e2.x, y: o.y + u * e2.y });
  Object.assign(c[k],           { x: o.x + s * e1.x + u * e2.x, y: o.y + s * e1.y + u * e2.y });
} // end keepParallelogram

// end scaffoldRectangle.js
