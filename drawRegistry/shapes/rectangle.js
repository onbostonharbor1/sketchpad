/* drawRegistry/shapes/rectangle.js
   ============================================================
   Rectangle (9 December, Barry: two points and a rotation; 10 December:
   all four corners are handles, so every corner can be welded)
   ============================================================
   A declaration: drawRectangle (draw/drawRegular.js) draws its four corners
   as a polygon (drawPolygon), Steps points on each side, the corners always
   among them. drawRegistry.js gives it the rest, its sides ("side0"...)
   included as the lines Figures puts nails and welds on.
     points  the four corners, in order round the rectangle; each is a handle
     rotate  the angle of its sides, in degrees
     square  ticked: the sides are kept equal
   update() is the one thing that is its own: it keeps the corners a
   rectangle. A drag moves one corner; the corner opposite it stays put and
   the other two are worked out (fitRectangle). The Rotation slider turns all
   four about the middle, and the Square box squares the corner opposite
   corner 0 (corner 2), as the old two-corner version did.
   ============================================================ */

import { drawRectangle, rectanglePieces, movedCorner, fitRectangle } from "/draw/drawRegular.js";
import { rotated }                                   from "/draw/shapers.js";
import { midpoint }                                  from "/draw/drawUtilities.js";

window.drawRegistry_rectangle = {
  name:        "Rectangle",
  id:          "rectangle",
  description: "A rectangle with a handle on each corner and a rotation; Square keeps the sides equal.",
  drawWith:    drawRectangle,
  breakApartWith: rectanglePieces,   // Break apart: its four sides as Lines (10 December)

  params: {
    points: [{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }],
    steps:  10,
    color:  "#0044cc"
  },

  controls: {
    steps:     { max: 60 },
    rotate:    { min: -180, max: 180, step: 1 },
    square:    { widget: "checkbox", label: "Square" },
    color:     true,
    lineWidth: { min: 0.25, max: 3, step: 0.25 }
  },

  // this.turnedTo: the angle the corners are drawn at, so a move of the
  // Rotation slider becomes a turn about the middle. this.seen: where the
  // corners were at the last update, so a drag shows which corner moved.
  // Both are set from the saved object whenever it is made (opening, undo);
  // never saved.
  init() {
    this.turnedTo = Number(this.params.rotate) || 0;
    this.seen = this.params.points.map((q) => ({ x: q.x, y: q.y }));
  },

  update() {
    const p = this.params;
    const angle = Number(p.rotate) || 0;
    const moved = movedCorner(p.points, this.seen);     // the corner dragged since the last update, or -1
    if (angle !== this.turnedTo) {
      const turned = rotated(p.points, midpoint(p.points[0], p.points[2]), angle - this.turnedTo);
      turned.forEach((q, i) => { p.points[i].x = q.x; p.points[i].y = q.y; });
      this.turnedTo = angle;
    }
    if (moved >= 0 || p.square) fitRectangle(p.points, moved >= 0 ? moved : 2, angle, p.square);
    this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
  }
};

// end rectangle.js
