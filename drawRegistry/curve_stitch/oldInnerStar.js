/* drawRegistry/curve_stitch/oldInnerStar.js

   Inner Star with curve stitching.

   numNodes nodes on a circle of the given radius, a line from the middle to
   each node (a spoke), and each spoke stitched to the next one, reversed, so
   the curves make a star of corners round the middle. rotate turns it,
   Shorten trims the stitches, and Width and Height scale it. The one handle
   moves the center. It draws through drawInnerStar (draw/drawRegular.js),
   the function the Inner Star patterns use.
   Exports: none (registers window.drawRegistry_oldInnerStar).
*/
/* The Inner Star as written out by hand, kept beside the one built by draw/factory.js (26 December). */

import { Point }          from "../../classes/classes.js";
import { CurveStitch }    from "../../classes/curveStitchClass.js";
import { drawInnerStar }  from "../../draw/drawRegular.js";

window.drawRegistry_oldInnerStar = {
  name:         "Old Inner Star",
  id:           "oldInnerStar",
  version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder:   true,
  source:       "internal",
  tags:         ["Curve Stitch"],
  description:  "Draws a star of curve stitching between neighbouring spokes from the middle to each node.",
  hover:        "",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    radius:    300,
    numNodes:  6,
    color:     "blue",
    // [0]: midpoint handle
    points:    []
  },

  controls: {
    radius:    { widget: "macro", type: "radius" },
    numNodes:  { widget: "macro", type: "nodes" },
    steps:     { widget: "macro", type: "steps" },
    rotate:    { widget: "macro", type: "rotate", max: 360, step: 5 },
    xScale:    { widget: "macro", type: "xScale" },
    yScale:    { widget: "macro", type: "yScale" },
    shorten:   { widget: "macro", type: "shorten" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init(): one handle, the middle, then the CurveStitch the draw function reads. */
  init() {
    const p = this.params;
    p.points.length = 0;
    const initialMid = p.midpoint || { x: 300, y: 300 };
    p.points.push({ x: initialMid.x, y: initialMid.y });
    p.midpoint = { x: p.points[0].x, y: p.points[0].y };   // the centre handle, kept as midpoint (19 December)
    this.elements = {
      element: new CurveStitch({ ...p, midpoint: new Point(p.points[0].x, p.points[0].y) })
    };
  }, // end init

  /* update(incoming): the middle handle, then each control's value, copied onto the CurveStitch. */
  update(incoming) {
    const p = this.params;
    const e = this.elements.element;
    if (incoming.points && incoming.points[0]) {
      const pt = incoming.points[0];
      e.midpoint = new Point(pt.x, pt.y);
      p.midpoint = { x: pt.x, y: pt.y };
    }
    for (const key in incoming) {
      if (key === "points" || key === "midpoint" || incoming[key] === undefined) continue;
      if (key === "radius") {
        e.ellipse.a = incoming[key] * 2;
        e.ellipse.b = incoming[key] * 2;
      }
      if (Object.hasOwn(e, key)) {
        e[key] = (key === "color") ? incoming[key] : Number(incoming[key]);
        p[key] = e[key];
      }
    }
  }, // end update

  /* draw(): the star, through drawInnerStar and so drawLine. */
  draw() {
    drawInnerStar(this.elements.element);
  } // end draw
};
