/* drawRegistry/pursuit/regularPursuit.js

   Pursuit (temp): a stitched corner between each pair of neighboring
   sides of a regular polygon (drawRegularPolygon, as Regular Polygon).
   The one handle moves the center.
   Break apart (Figures): breakApartPieces (draw/breakApart.js) gives one Parabola per side pair.
*/
import { Point } from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { drawRegularPolygon } from "../../draw/drawRegular.js";

window.drawRegistry_regularPursuit = {
    name:         "Pursuit (temp)",
    id:           "regularPursuit",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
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
	color:    "blue",
	points:   []   // [0] the centre handle (v1-finish item 11; was a point picker)
    },

  // --- UI metadata (controls) ---
  controls: {
    radius:    { widget: "macro", type: "radius" },
    lineWidth: { widget: "macro", type: "lineWidth" },
    numNodes:  { widget: "macro", type: "nodes" },
    steps: { widget: "macro", type: "steps" },
    rotate:    { widget: "macro", type: "rotate", max: 360, step: 5 },
    xScale:    { widget: "macro", type: "xScale" },
    yScale:    { widget: "macro", type: "yScale" },
    color: { widget: "macro", type: "color" }
    // The centre is dragged on the canvas (params.points[0]); the old
    // pointPicker control no longer exists and showed as a text box.
  },

  // ==========================================================
  // 1. init() – build the persistent CurveStitch
  // ==========================================================
  init() {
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
  // 3. draw() – render using existing CurveStitch
  // ==========================================================
  draw() {
    const thing = this.elements.element;
    drawRegularPolygon(thing);
  } // end draw
};
