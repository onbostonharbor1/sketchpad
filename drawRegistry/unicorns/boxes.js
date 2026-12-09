import { Line, Point } from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { drawInverseStar }          from "../../draw/drawRegular.js";
import { renameOldParams } from "../../draw/renameOldParams.js";


window.drawRegistry_boxes= {
    name:         "Boxes (temp)",
    id:           "inverseStar",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
    firstOrder:   true,
    source:       "internal",
    tags:         ["Curve Stitch"],
    description:  "An inverse star goes from the center outward",
    hover:       "",

    // -- visual styling ---
    background: null,
    overlays:   [],
    transforms: [],

    // Placeholder for all elements drawn
    elements:   null,
    // --- Core defaults for drawing (JSON-safe) ---
    params: {
	midpoint: { x: 300, y: 300 },   // converted to Point in init()
	radius:   150,
	numNodes: 5,
	steps:    20,
	rotate:   0,
	xScale:   1,
	yScale:   1,
	color:    "blue",
	lineWidth: 1
    },

  // --- UI metadata (controls) ---
  controls: {
    radius:    { widget: "range", min: 10,  max: 400, step: 5,   label: "Radius" },
    lineWidth: { widget: "range", min: 1,   max: 5,   step: 1,   label: "Line width" },
    numNodes:  { widget: "range", min: 3,   max: 16,  step: 1,   label: "Nodes" },
    steps:     { widget: "range", min: 10,  max: 64,  step: 1,   label: "Steps" },
    rotate:    { widget: "range", min: 0,   max: 360, step: 5,   label: "Rotation (°)" },
    xScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "Width" },
    yScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "Height" },
    color:     { widget: "color",                          label: "Color" }
    // No midpoint control: the pointPicker widget no longer exists and
    // showed as a plain text box.
  },

  // ==========================================================
  // 1. init() – build the persistent CurveStitch
  // ==========================================================
  init() {
    renameOldParams(this.params, { numSteps: "steps" });   // saved before 9 December
    // Ensure midpoint is a Point object
    const p = this.params.midpoint;
    if (!(p instanceof Point)) this.params.midpoint = new Point(p.x, p.y);

    this.elements = { element: new CurveStitch(this.params) };
  }, // end init

  // ==========================================================
  // 2. update(params) – apply new values from controls
  // ==========================================================
  update(params) {
    const e = this.elements.element;
    for (const key in this.params) {
      const value = params[key];
      if (value === undefined) continue;

      if (key === "midpoint") {
        if (value instanceof Point) e.midpoint = value;
        else e.midpoint = new Point(value.x, value.y);
      } else {
        e[key] = value;
      }
    }
  }, // end update

  // ==========================================================
  // 3. draw() – render using existing CurveStitch
  // ==========================================================
  draw() {
    const e = this.elements.element;
    drawInverseStar(e);
  } // end draw
};
