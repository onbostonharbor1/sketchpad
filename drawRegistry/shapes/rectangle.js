/* drawRegistry/shapes/rectangle.js
   ============================================================
   Rectangle (12 December: the figures-redo layout, on punch-list)
   ============================================================
   Four corners, each a handle, so every corner can be welded.
     points  the four corners, in order round the rectangle
     rotate  the angle of its sides, in degrees
     rectangular  ticked (the default): the corners stay at right angles.
                  unticked: a dragged corner moves alone; the others stay put
     square  ticked: the sides are kept equal (this keeps the corners square too)
     steps   points on each side, corner to corner
   A drag moves one corner. Ticked, the corner opposite stays put and the other
   two are worked out (fitRectangle); unticked, only the dragged corner moves. The Rotation slider turns all four about the
   middle, and the Square box squares the corner opposite corner 0 (corner 2).
   The geometry is in draw/drawRegular.js (drawRectangle, fitRectangle,
   movedCorner); this file keeps the handles and the update.
   ============================================================ */

import { StringThing }                 from "/classes/classes.js";
import { drawRectangle, fitRectangle, movedCorner, rectanglePieces } from "/draw/drawRegular.js";
import { rotated }                     from "/draw/shapers.js";
import { midpoint }                    from "/draw/drawUtilities.js";


// The four corners of a rectangle from two opposite corners a and b and the angle of its sides (degrees).
// The sides run at the angle; a and b are split into the two side vectors, then the corners are set out in order.
function rectangleCornersFromPair(a, b, angle) {
  const rad = (angle * Math.PI) / 180;
  const u = { x: Math.cos(rad), y: Math.sin(rad) };    // along one side
  const w = { x: -Math.sin(rad), y: Math.cos(rad) };   // along the other
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const half = { x: (b.x - a.x) / 2, y: (b.y - a.y) / 2 };
  const hu = half.x * u.x + half.y * u.y;
  const hw = half.x * w.x + half.y * w.y;
  const at = (su, sw) => ({ x: mid.x + su * hu * u.x + sw * hw * w.x, y: mid.y + su * hu * u.y + sw * hw * w.y });
  return [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
}

window.drawRegistry_rectangle = {
  name:        "Rectangle",
  id:          "rectangle",
  description: "A rectangle with a handle on each corner and a rotation; Square keeps the sides equal.",
  interactive: true,

  params: {
    points: [{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }],
    rotate: 0,
    rectangular: true,
    square: false,
    steps:  10,
    color:  "#0044cc"
  },

  controls: {
    steps:     { widget: "range", min: 1, max: 60, step: 1, label: "Steps" },
    rotate:    { widget: "range", min: -180, max: 180, step: 1, label: "Rotation (°)" },
    rectangular: { widget: "checkbox", label: "Rectangular" },
    square:    { widget: "checkbox", label: "Square" },
    color:     { widget: "color", label: "Color" },
    lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line width" }
  },

  // this.turnedTo: the angle the corners are drawn at, so a move of the Rotation
  // slider becomes a turn about the middle. this.seen: where the corners were at
  // the last update, so a drag shows which corner moved. Both are set from the
  // saved object whenever it is made (opening, undo); never saved.
  init() {
    // R1 (17 December): the rectangle is stored as two opposite corners, a (corner 0) and b (corner 2).
    // Older saves have only the four corners; their corners 0 and 2 become a and b.
    const p = this.params;
    if (!p.points || p.points.length !== 4) {
      // Saved with two corners only: rebuild the four from a, b and the rotation.
      p.points = rectangleCornersFromPair(p.a, p.b, Number(p.rotate) || 0);
    }
    if (!p.a || !p.b) {
      p.a = { x: p.points[0].x, y: p.points[0].y };
      p.b = { x: p.points[2].x, y: p.points[2].y };
    }
    this.turnedTo = Number(p.rotate) || 0;
    this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
  },

  // A weld drag on a corner moves the whole rectangle when Rectangular is ticked (the object's rule).
  movesWhole(p) { return p.rectangular !== false; },

  update() {
    const p = this.params;
    const angle = Number(p.rotate) || 0;
    const moved = movedCorner(p.points, this.seen);     // the corner dragged since the last update, or -1
    if (angle !== this.turnedTo) {
      const turned = rotated(p.points, midpoint(p.points[0], p.points[2]), angle - this.turnedTo);
      turned.forEach((q, i) => { p.points[i].x = q.x; p.points[i].y = q.y; });
      this.turnedTo = angle;
    }
    const keepRight = p.rectangular !== false || p.square;   // unset (older saves) counts as ticked; square implies right angles
    // R2 (17 December): unticked, the shape is no longer a rectangle; the figure swaps it for a quadrilateral.
    if (!keepRight) this.justBecameFree = true;
    if (keepRight && (moved >= 0 || p.square)) fitRectangle(p.points, moved >= 0 ? moved : 2, angle, p.square);
    // The stored pair follows the corners: corner 0 and corner 2 are always opposite.
    p.a = { x: p.points[0].x, y: p.points[0].y };
    p.b = { x: p.points[2].x, y: p.points[2].y };
    this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
  },

  draw() {
    drawRectangle(new StringThing(this.params));
  },

  /* decompose() (Figures, Break apart): the four sides as Lines that weld at the corners. */
  decompose() {
    return rectanglePieces(new StringThing(this.params));
  }
};

// end rectangle.js
