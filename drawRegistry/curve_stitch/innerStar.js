/* drawRegistry/curve_stitch/innerStar.js

   Inner Star with curve stitching.

   numNodes nodes on a circle of the given radius, a line from the middle to
   each node (a spoke), and each spoke stitched to the next one, reversed, so
   the curves make a star of corners round the middle. rotate turns it,
   Shorten trims the stitches, and Width and Height scale it. The one handle
   moves the center. It draws through drawInnerStar (draw/drawRegular.js),
   the function the Inner Star patterns use.
   Exports: none (registers window.drawRegistry_innerStar).
*/

import { makeStitchObject } from "/draw/factory.js";
import { drawInnerStar }    from "/draw/drawRegular.js";

window.drawRegistry_innerStar = makeStitchObject({
  name:        "Inner Star",
  id:          "innerStar",
  tags:        ["Curve Stitch"],
  description: "Draws a star of curve stitching between neighbouring spokes from the middle to each node.",
  draw:        drawInnerStar,

  params: {
    radius: 300, numNodes: 6, steps: 20, rotate: 0, xScale: 1, yScale: 1, shorten: 0,
    color: "blue", lineWidth: 1
  },
  controls: {
    numNodes: { widget: "macro", type: "nodes" },
    rotate:   { widget: "macro", type: "rotate", max: 360, step: 5 }
  }
});

// end innerStar.js
