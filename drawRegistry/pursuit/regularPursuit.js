/* drawRegistry/pursuit/regularPursuit.js

   Pursuit (temp): a stitched corner between each pair of neighboring
   sides of a regular polygon (drawRegularPolygon, as Regular Polygon).
   The one handle moves the center.
   Break apart (Figures): decompose() gives one Parabola per side pair.
*/
import { Line, Point }     from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { drawRegularPolygon, regularPolygonPieces, regularPolygonSides, armOfPoints } from "../../draw/drawRegular.js";
import { renameOldParams } from "../../draw/renameOldParams.js";

window.drawRegistry_regularPursuit = {
    name:         "Pursuit (temp)",
    id:           "regularPursuit",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
    handleNames:  ["center"],   // what each params.points entry is, by index (saved with handle discs)
    interactive:  true,
    firstOrder:   true,
    source:       "internal",
    tags:         ["Curve Stitch"],
    description:  "Regular Polygon draws from each node",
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
	lineWidth: 1,
	points:   []   // [0] the centre handle (v1-finish item 11; was a point picker)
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
    // The centre is dragged on the canvas (params.points[0]); the old
    // pointPicker control no longer exists and showed as a text box.
  },

  // ==========================================================
  // 1. init() – build the persistent CurveStitch
  // ==========================================================
  init() {
    renameOldParams(this.params, { numSteps: "steps" });   // saved before 9 December
    // Ensure midpoint is a Point object
    const p = this.params.midpoint;
    if (!(p instanceof Point)) this.params.midpoint = new Point(p.x, p.y);
    if (!this.params.points.length) this.params.points.push({ x: p.x, y: p.y });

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

      if (key === "points") {
        // The centre handle was dragged: it is the midpoint.
        const h = this.params.points[0];
        if (h) { this.params.midpoint = new Point(h.x, h.y); e.midpoint = new Point(h.x, h.y); }
      } else if (key === "midpoint") {
        if (value instanceof Point) e.midpoint = value;
        else e.midpoint = new Point(value.x, value.y);
      } else {
        e[key] = value;
      }
    }
  }, // end update

  // ==========================================================
  // decompose() – Figures, Break apart: one Parabola per side pair
  // ==========================================================
  decompose() {
    return regularPolygonPieces(this.elements.element);
  }, // end decompose

  // ==========================================================
  // 3. draw() – render using existing CurveStitch
  // ==========================================================
  /* infrastructure: the polygon's sides, the lines its stitching runs
     between (S42, 7 December). */
  infrastructure() {
    return regularPolygonSides(this.elements.element).map((arm, k) => armOfPoints("side" + k, arm));
  },

  draw() {
    const thing = this.elements.element;
    drawRegularPolygon(thing);
  } // end draw
};
