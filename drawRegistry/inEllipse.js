/* drawRegistry/inEllipse.js

   Chord patterns around an ellipse.

   Places numNodes points around an ellipse and draws chords between
   them. chordLength, startSkip and endSkip control the chord length and
   the ends that are skipped. Mode chooses how the chords are spread:
   Start-End, Full, Taper (Both), Start Taper or End Taper. Spacing and
   Closest at (S15, 2026-12-04) crowd the nodes toward one place round
   the ellipse, growing smoothly apart away from it, which smooths the
   inner envelope. Taper smooth (S32, 2026-12-06) eases the chord span
   in and out of a taper along an S-curve instead of straight ramps, so
   the taper hands over without a corner; 0 draws as before.
   Drawing is done by drawInEllipse() in draw/drawEllipse.js.
*/
import { Ellipse, START_END, FULL, TAPER, START_TAPER, END_TAPER }
                                  from "../classes/ellipseClass.js";
import { Point }                  from "../classes/classes.js";
import { drawInEllipse }          from "../draw/drawEllipse.js";
import { createNodes }            from "../draw/createNodes.js";
import { armOfPoints }            from "../draw/drawRegular.js";

window.drawRegistry_inEllipse = {
  name: "Chords in Ellipse",
  id: "inEllipse",
  version: 1,   // whole numbers; raise when params change meaning (saved figures record it)
  handleNames: ["center"],   // what each params.points entry is, by index (saved with handle discs)
  category: "circles",
  firstOrder: true,
  source: "internal",
  tags: ["Ellipse", "Curve Stitch"],
  description: "Draws chord patterns with adjustable center tapering.",
  status:       "",
  hover:        "",

  background: null,
  overlays: [],
  transforms: [],
  elements: null,

  interactive: true,
  params: {
    midpoint: { x: 300, y: 150 },
    color: "blue",
    lineWidth: 1,
    ellipse: { a: 500, b: 250 },
    numNodes: 120,
    chordLength: 20,
    startSkip: 0,
    endSkip: 0,
    withinCirc: TAPER,
    rotate: 0,
    spacingStrength: 0,      // S15: 0 lays the nodes evenly
    spacingCentre: 180,      // degrees round from the start where they are closest
    taperSmooth: 0,          // S32: 0 straight taper ramps (as before), 1 an S-curve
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
      label: "Mode:",
    },
    ellipse_a: { widget: "range", min: 50, max: 600, step: 10, label: "Width:" },
    ellipse_b: { widget: "range", min: 50, max: 600, step: 10, label: "Height:" },
    chordLength: { widget: "range", min: 10, max: 50, step: 1, label: "Chord len:" },
    numNodes: { widget: "range", min: 50, max: 400, step: 5, label: "# Nodes:" },
    rotate: { widget: "range", min: 0, max: 360, step: 5, label: "Rotation:" },
    startSkip: { widget: "range", min: -30, max: 30, step: 1, label: "Start Skip:" },
    endSkip:   { widget: "range", min: -30, max: 30, step: 1, label: "End Skip:" },
    taperSmooth: { widget: "range", min: 0, max: 1, step: 0.1, label: "Taper smooth:" },
    spacing:   "group",      // Spacing and Closest at, from conventions.js (S15)
    color: { widget: "colorPicker", label: "Color:" },
    lineWidth: { widget: "range", min: 1, max: 5, step: 1, label: "Line wid.:" },
  },

  init() {
    if (this.params.points.length === 0) {
        this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
    }

    const p = this.params.points[0];
    this.elements = {
        ellipse: new Ellipse({
            ...this.params,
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
      } else if (Object.hasOwn(e, key)) {
        e[key] = val;
      }
    }
  },

  /* infrastructure: the ring of nodes the chords run between (S42,
     7 December), made the same way the drawing makes it (createNodes),
     so Figures can put points and welds on it. */
  infrastructure() {
    return [armOfPoints("ring", createNodes(this.elements.ellipse), true)];
  },

  draw() {
    const e = this.elements.ellipse;
    drawInEllipse(e);
  },
};
