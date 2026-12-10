/* drawRegistry/fundamental/parabola.js
   Parabola: the stitches between two arms that meet at a corner, whose envelope is a parabola. A
   declaration (9 December, Barry: defined by its points): three points, start, corner and end, which are
   also its three handles. drawParabola (draw/drawRegular.js) draws it, trimming both arms the way the
   corners of a Regular Polygon or an Inverse Star are trimmed, so Break apart's pieces are Parabolas that
   draw the same. Trim Bottom and Shorten Top cut each arm short. Its arms ("arm1", "arm2") are the lines
   Figures puts nails and welds on; drawRegistry.js gives it the rest. */
import { drawParabola } from "../../draw/drawRegular.js";

window.drawRegistry_parabola = {
  name:        "Parabola",
  id:          "parabola",
  description: "Stitched parabola between two arms that meet at a corner.",
  drawWith:    drawParabola,

  params: {
    points: [{ x: 50, y: 50 }, { x: 50, y: 350 }, { x: 350, y: 350 }],
    color:  "#008800"
  },

  controls: {
    truncate:  { max: 20, label: "Trim Bottom" },
    shorten:   { max: 20, label: "Shorten Top" },
    color:     true,
    steps:     { min: 10, max: 30 },
    lineWidth: { max: 3 }
  }
};
