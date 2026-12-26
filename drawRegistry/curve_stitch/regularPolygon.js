/* drawRegistry/curve_stitch/regularPolygon.js

   Regular polygon with curve stitching.

   A regular polygon of numNodes sides on a circle of the given radius,
   with curve stitching from each node (steps stitches). rotate turns
   the polygon, Shorten trims the stitches, and Width and Height scale
   it. The one handle moves the center.
   Break apart: one wedge per corner (draw/drawWedges.js).
*/
import { Point }                from "../../classes/classes.js";
import { CurveStitch }           from "../../classes/curveStitchClass.js";
import { drawRegularPolygon } from "../../draw/drawRegular.js";
import { WEDGE_SETTINGS, keepWedgeHandles, drawWithWedges } from "../../draw/drawWedges.js";

window.drawRegistry_regularPolygon = {
  name:         "Regular Polygon",
  id:           "regularPolygon",
  version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder:   true,
  source:       "internal",
  tags:         ["Curve Stitch"],
  description:  "Draws a regular polygon with curve stitching from each node.",
  hover:        "",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    radius:    300,
    numNodes:  5,
    color:     "blue",
    // [0]: midpoint handle
    apart:     false,   // Break apart (draw/drawWedges.js)
    rigid:     true,
    slide:     [],
    apartCentre: null,
    points:    []
  },

  controls: {
    radius:    { widget: "macro", type: "radius" },
    numNodes:  { widget: "macro", type: "nodes" },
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
      if (WEDGE_SETTINGS.includes(key)) continue;   // not numbers for the shape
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
    keepWedgeHandles(this);
  },

  /* ==========================================================
     infrastructure()  (Figures points mode, Phase 7d)
     ----------------------------------------------------------
     One arm per side of the polygon, matching the outer edges
     regularPolygonParabolas() pairs up for Break apart. Shorten trims
     the start of every side the same way changeLine() does in
     draw/drawRegular.js; there is no separate truncate control here,
     but trimmedRange() reads it as 0 if it's ever added.
     ========================================================== */

  /* ==========================================================
     3. draw()
     ========================================================== */
  draw() {
    drawWithWedges(this, (sector) => drawRegularPolygon(this.elements.element, sector));
  }
};
