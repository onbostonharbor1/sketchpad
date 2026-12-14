/* drawRegistry/curve_stitch/wedge.js
   ============================================================
   Wedge (13 December, Barry's worklist item "Break apart along radial lines")
   ============================================================
   One radial wedge: the triangle of the centre, a node and the next node,
   and the two Parabolas that fill it. Inverse Star's Break apart makes one
   Wedge per node, so n Wedges for n nodes; adjacent Wedges are welded where
   they share a radial (figureBreakApart.js, weldAcross).
     points  three handles: 0 the centre, 1 the node, 2 the next node
     steps   the number of stitches on each arm
   The two Parabolas are worked out from the three handles at each draw:
     the first has its corner at the node (arms: centre to node, node to next node);
     the second has its corner at the next node (arms: centre to next node, next node to node).
   Figures puts nails and welds on the three sides (radial1, radial2, side).
   ============================================================ */

import { Line, Point, StringThing } from "../../classes/classes.js";
import { drawAParab } from "../../draw/drawRegular.js";

window.drawRegistry_wedge = {
  name:         "Wedge",
  id:           "wedge",
  version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder:   true,
  source:       "internal",
  tags:         ["Curve Stitch"],
  description:  "One radial wedge: the centre, a node and the next node, filled with two Parabolas.",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    points: [{ x: 300, y: 300 }, { x: 300, y: 150 }, { x: 370, y: 180 }],   // centre, node, next node
    steps:     10,
    color:     "blue",
    lineWidth: 1
  },

  controls: {
    steps:     { widget: "range", min: 1,  max: 64, step: 1,   label: "Steps" },
    color:     { widget: "color",                       label: "Color" },
    lineWidth: { widget: "range", min: 0.5, max: 3, step: 0.5, label: "Line width" }
  },

  // Nothing is set up: the pictures are worked out from the handles at each draw.
  init() {},

  update() {},

  draw() {
    const p = this.params;
    const thing = new StringThing({ steps: p.steps, color: p.color, lineWidth: p.lineWidth, truncate: 0, shorten: 0 });
    for (const part of wedgeParts(p.points)) {
      drawAParab(thing, part.line1, part.line2);
    }
  },

  /* infrastructure(): the three sides of the wedge, the lines Figures finds nails on. */
  infrastructure() {
    const [centre, node, nextNode] = this.params.points;
    const steps = this.params.steps;
    return [
      { id: "radial1", a: centre,   b: node,     steps, from: 0, to: steps },
      { id: "radial2", a: centre,   b: nextNode, steps, from: 0, to: steps },
      { id: "side",    a: node,     b: nextNode, steps, from: 0, to: steps }
    ];
  }
};

/* wedgeParts(points): the two Parabolas of a wedge, as two Lines each. points: [centre, node, next node].
   Each part is { line1, line2 }: the corner is the end of line1 and the start of line2, the same as the
   Inverse Star pieces passed to the Parabola object (drawRegistry/curve_stitch/inverseStar.js decompose). */
export function wedgeParts(points) {
  const [centre, node, nextNode] = points;
  // Parabola convention: the corner is the end of line1 and the start of line2.
  return [
    { line1: new Line(new Point(centre.x, centre.y), new Point(node.x, node.y)),
      line2: new Line(new Point(node.x, node.y), new Point(nextNode.x, nextNode.y)) },
    { line1: new Line(new Point(centre.x, centre.y), new Point(nextNode.x, nextNode.y)),
      line2: new Line(new Point(nextNode.x, nextNode.y), new Point(node.x, node.y)) }
  ];
} // end wedgeParts

// end wedge.js
