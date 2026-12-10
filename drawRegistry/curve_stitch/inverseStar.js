/* drawRegistry/curve_stitch/inverseStar.js
   Inverse Star: spokes from the centre to points on a circle, each stitched to the sides of the polygon
   those points make, so the curves bow outward. A declaration (9 December): drawInverseStar
   (draw/drawRegular.js) draws it, inverseStarPieces breaks it apart (two Parabolas per node), and
   drawRegistry.js gives it the rest. Its one handle is its centre. Its spokes ("radial0"...) and sides
   ("outer0"...) are the lines Figures puts nails and welds on. */
import { drawInverseStar, inverseStarPieces } from "../../draw/drawRegular.js";

window.drawRegistry_inverseStar = {
  name:        "Inverse Star",
  id:          "inverseStar",
  description: "An inverse star goes from the center outward",
  drawWith:       drawInverseStar,
  breakApartWith: inverseStarPieces,

  params: {
    points:   [{ x: 300, y: 300 }],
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
    shorten:   { max: 10 },
    color:     true,
    lineWidth: { max: 3 }
  }
};
