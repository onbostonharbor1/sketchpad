/* drawRegistry/circles/inEllipse.js

   Chord patterns around an ellipse.

   Places Steps points around an ellipse and draws chords between
   them. chordLength, startSkip and endSkip control the chord length and
   the ends that are skipped. Mode chooses how the chords are spread:
   Start-End, Full, Taper (Both), Start Taper or End Taper. (Spacing,
   Closest at and Taper smooth were removed on 21 December 2026.)
   Drawing is done by drawInEllipse() in draw/drawEllipse.js.
*/
import { Ellipse, START_END, FULL, TAPER, START_TAPER, END_TAPER }
                                  from "../../classes/ellipseClass.js";
import { Point }                  from "../../classes/classes.js";
import { drawInEllipse }          from "../../draw/drawEllipse.js";
import { createNodes }            from "../../draw/createNodes.js";
import { armOfPoints }            from "../../draw/drawRegular.js";
import { noteArm }                from "../../draw/infrastructure.js";

window.drawRegistry_inEllipse = {
  name: "Chords in Ellipse",
  id: "inEllipse",
  version: 2,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder: true,
  source: "internal",
  tags: ["Ellipse", "Curve Stitch"],
  description: "Draws chord patterns with adjustable center tapering.",
  hover:        "",

  background: null,
  overlays: [],
  transforms: [],
  elements: null,

  interactive: true,
  params: {
    midpoint: { x: 300, y: 150 },
    color: "blue",
    ellipse: { a: 500, b: 250 },
    steps: 120,
    chordLength: 20,
    startSkip: 0,
    endSkip: 0,
    withinCirc: TAPER,
    points: []
  },

  controls: {
    withinCirc: {
      widget: "select",
      options: [
        { value: START_END,   label: "Start–End" },
        { value: FULL,         label: "Full" },
        { value: TAPER,       label: "Taper (Both)" },
        { value: START_TAPER, label: "Start Taper" },
        { value: END_TAPER,   label: "End Taper" },
      ],
      label: "Mode",
    },
    ellipse_a: { widget: "range", min: 50, max: 600, step: 10, label: "Width" },
    ellipse_b: { widget: "range", min: 50, max: 600, step: 10, label: "Height" },
    chordLength: { widget: "range", min: 10, max: 50, step: 1, label: "Chord len" },
    steps: { widget: "range", min: 50, max: 400, step: 5, label: "Steps" },
    rotate: { widget: "macro", type: "rotate", min: 0, max: 360, step: 5, label: "Rotation (°)" },
    startSkip: { widget: "range", min: -30, max: 30, step: 1, label: "Start Skip" },
    endSkip:   { widget: "range", min: -30, max: 30, step: 1, label: "End Skip" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" },
  },

  init() {
    if (this.params.points.length === 0) {
        this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
    }

    const p = this.params.points[0];
    this.elements = {
        ellipse: new Ellipse({
            ...this.params,
            numNodes: this.params.steps,   // the Ellipse class calls its count of points numNodes
            midpoint: new Point(p.x, p.y)
        })
    };
  },

  update(incoming) {
    const e = this.elements.ellipse;
    for (const key in incoming) {
      const val = incoming[key];
      if (val === undefined) continue;

      if (key === "points") {
        const p = this.params.points[0];
        e.midpoint.x = p.x;
        e.midpoint.y = p.y;
      } else if (key === "ellipse_a") {
        e.ellipse.a = val;
      } else if (key === "ellipse_b") {
        e.ellipse.b = val;
      } else if (key === "steps") {
        e.numNodes = val;
      } else if (Object.hasOwn(e, key)) {
        e[key] = val;
      }
    }
  },

  draw() {
    const e = this.elements.ellipse;
    noteArm(armOfPoints("ring", createNodes(e), true));   // Figures: the ring of nodes (draw/infrastructure.js)
    drawInEllipse(e);
  },
};
