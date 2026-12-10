/* drawRegistry/shapes/rectangle.js
   ============================================================
   Rectangle (9 December, Barry: two points and a rotation)
   ============================================================
   A declaration: drawRectangle (draw/drawRegular.js) turns two opposite
   corners and the angle of the sides into four corners and draws them as a
   polygon (drawPolygon), Steps points on each side, the corners always
   among them. drawRegistry.js gives it the rest, its sides ("side0"...)
   included as the lines Figures puts nails and welds on.
     points  two opposite corners, which are also its two handles
     rotate  the angle of its sides, in degrees
     square  ticked: the sides are kept equal
   update() is the one thing that is its own: the Rotation slider and the
   Square box move the corners (the handles have to stay on the drawn
   corners), which drawing alone cannot do.
   ============================================================ */

import { drawRectangle, squareCorner } from "/draw/drawRegular.js";
import { rotated }                     from "/draw/shapers.js";
import { midpoint }                    from "/draw/drawUtilities.js";

window.drawRegistry_rectangle = {
  name:        "Rectangle",
  id:          "rectangle",
  description: "A rectangle from two opposite corners and a rotation; Square keeps the sides equal.",
  drawWith:    drawRectangle,

  params: {
    points: [{ x: 250, y: 250 }, { x: 550, y: 430 }],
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
  // Rotation slider becomes a turn about the middle. Set from the saved
  // rotate whenever the object is made (opening, undo); never saved.
  init() {
    this.turnedTo = Number(this.params.rotate) || 0;
  },

  update() {
    const p = this.params;
    const angle = Number(p.rotate) || 0;
    if (angle !== this.turnedTo) {
      const turned = rotated(p.points, midpoint(p.points[0], p.points[1]), angle - this.turnedTo);
      turned.forEach((q, i) => { p.points[i].x = q.x; p.points[i].y = q.y; });
      this.turnedTo = angle;
    }
    if (p.square) Object.assign(p.points[1], squareCorner(p.points[0], p.points[1], angle));
  }
};

// end rectangle.js
