/* drawRegistry/curve_stitch/circularParabola.js
   Circular Parabola: spokes from a centre to points on a circle, each stitched to the arc of the circle
   beside it. A declaration (9 December): drawCircularParabola (draw/drawRegular.js) draws it, and
   drawRegistry.js gives it the rest. Its one handle is its centre. Its spokes ("spoke0"...) and its rim
   ("rim") are the lines Figures puts nails and welds on. */
import { drawCircularParabola } from "/draw/drawRegular.js";

window.drawRegistry_circularParabola = {
  name:        "Circular Parabola",
  id:          "circularParabola",
  description: "Parabola with arm on defining circle",
  drawWith:    drawCircularParabola,

  params: {
    points:   [{ x: 300, y: 300 }],
    radius:   150,
    numNodes: 5,
    color:    "blue"
  },

  controls: {
    radius:    { min: 10, max: 400, step: 5 },
    numNodes:  { max: 16 },
    steps:     { min: 10, max: 64 },
    rotate:    true,
    xScale:    true,
    yScale:    true,
    shorten:   true,
    color:     true,
    lineWidth: { max: 3 }
  }
};
