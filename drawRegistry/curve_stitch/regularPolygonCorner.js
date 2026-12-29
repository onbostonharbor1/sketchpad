/* drawRegistry/curve_stitch/regularPolygonCorner.js

   Regular polygon, corner version (drawRegularPolygonCorner in draw/drawRegular.js).

   From each node a curve-stitch parabola is drawn; its arms begin at the node and
   go halfway along the next and the previous side. Steps, rotate, Shorten, Width
   and Height work as in Regular Polygon. The one handle moves the center. There is
   no Break apart: the drawing function takes no wedge.
*/
import { Point }                from "../../classes/classes.js";
import { CurveStitch }           from "../../classes/curveStitchClass.js";
import { drawRegularPolygonCorner } from "../../draw/drawRegular.js";

window.drawRegistry_regularPolygonCorner = {
  name:         "Regular Polygon Corner",
  id:           "regularPolygonCorner",
  version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder:   true,
  source:       "internal",
  tags:         ["Curve Stitch"],
  description:  "A regular polygon whose stitched parabolas start at each corner and run halfway along the two sides that meet there.",
  hover:        "",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    radius:    300,
    numNodes:  5,
    divisions: 2,       // magic points per side: 2 is the midpoint (Barry, 29 December; see ui/figures/figurePoints.js)
    color:     "blue",
    // [0]: midpoint handle
    rigid:     true,
    slide:     [],
    points:    []
  },

  controls: {
    radius:    { widget: "macro", type: "radius" },
    numNodes:  { widget: "macro", type: "nodes" },
    divisions: { widget: "range", min: 1, max: 5, step: 1, label: "Magic points" },
    steps: { widget: "macro", type: "steps" },
    rotate:    { widget: "macro", type: "rotate", max: 360, step: 5 },
    xScale:    { widget: "macro", type: "xScale" },
    yScale:    { widget: "macro", type: "yScale" },
    shorten: { widget: "macro", type: "shorten" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" },
    rigid:     { widget: "macro", type: "rigid", label: "Rigid slide" }
  },

  /* ==========================================================
     1. init()
     ========================================================== */
  init() {
    const p = this.params;

    // Hard-reset handles to prevent ghosting from previous drawings
    p.points.length = 0;

    // Establish default midpoint — read from params if present, else use canvas centre
    const initialMid = p.midpoint || { x: 300, y: 300 };
    p.points.push({ x: initialMid.x, y: initialMid.y });
    p.midpoint = { x: p.points[0].x, y: p.points[0].y };   // the centre handle, kept as midpoint (19 December)

    // The CurveStitch class expects a Point object for its midpoint
    const stitchParams = {
      ...p,
      midpoint: new Point(p.points[0].x, p.points[0].y)
    };

    this.elements = { element: new CurveStitch(stitchParams) };
  },

  /* ==========================================================
     2. update(incoming)
     ========================================================== */
  update(incoming) {
    const p = this.params;
    const e = this.elements.element;

    // Handle center-point drag from canvas
    if (incoming.points && incoming.points[0]) {
      const pt = incoming.points[0];
      e.midpoint = new Point(pt.x, pt.y);
      p.midpoint = { x: pt.x, y: pt.y };
    }

    // Handle standard UI control updates
    for (const key in incoming) {
      if (key === "points" || key === "midpoint" || incoming[key] === undefined) continue;
      if (key === "divisions") p.divisions = Math.round(Number(incoming[key]));   // magic points per side (figurePoints.js)
      if (key === "radius") {
        e.ellipse.a = incoming[key]*2;
        e.ellipse.b = incoming[key]*2;
      }
      // Sync style/geometry to the CurveStitch instance
      if (Object.hasOwn(e, key)) {
        e[key] = (key === "color") ? incoming[key] : Number(incoming[key]);
        // Keep registry params in sync
        p[key] = e[key];
      }
    }
  },



  /* ==========================================================
     3. draw()
     ========================================================== */
  draw() {
    drawRegularPolygonCorner(this.elements.element);
  }
};
