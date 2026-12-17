/* drawRegistry/shapes/quadrilateral.js
   ============================================================
   Quadrilateral (17 December, R2): a four-cornered outline with no rules on
   its corners. A rectangle with Rectangular unticked becomes one.
     points  the four corners, in order round the shape (each a handle)
     steps   points on each side, corner to corner
   A drag moves one corner alone; nothing else moves. The sides are drawn by
   drawRectangle in draw/drawRegular.js, which takes any four corners.
   ============================================================ */

import { StringThing }                 from "/classes/classes.js";
import { drawRectangle, rectanglePieces } from "/draw/drawRegular.js";

window.drawRegistry_quadrilateral = {
  name:        "Quadrilateral",
  id:          "quadrilateral",
  description: "A four-cornered outline with each corner free: a rectangle once its Rectangular box is unticked.",
  interactive: true,

  params: {
    points: [{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }],
    steps:  10,
    color:  "#0044cc"
  },

  controls: {
    steps:     { widget: "range", min: 1, max: 60, step: 1, label: "Steps" },
    color:     { widget: "color", label: "Color" },
    lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line width" }
  },

  init() {},

  // Each corner moves alone; nothing is worked out from the others.
  movesWhole() { return false; },

  update() {},

  draw() {
    drawRectangle(new StringThing(this.params));
  },

  /* decompose() (Figures, Break apart): the four sides as Lines that weld at the corners. */
  decompose() {
    return rectanglePieces(new StringThing(this.params));
  }
};

// end quadrilateral.js
