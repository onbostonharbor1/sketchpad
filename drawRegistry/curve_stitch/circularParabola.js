/* drawRegistry/curve_stitch/circularParabola.js
   Circular Parabola: spokes from a centre to points on a circle, each
   stitched to the arc of the circle beside it. In Figures its spokes and
   its rim carry points (infrastructure(), S42, 7 December), so green
   points, the plus and right-click welds work on them. */
import { Point }                from "/classes/classes.js";
import { CurveStitch }          from "/classes/curveStitchClass.js";
import { drawCircularParabola } from "/draw/drawRegular.js";
import { keepWedgeHandles, drawWithWedges } from "/draw/drawWedges.js";

window.drawRegistry_circularParabola = {
    name:         "Circular Parabola",
    id:           "circularParabola",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
    firstOrder:   true,
    source:       "internal",
    tags:         ["Curve Stitch"],
    description:  "Parabola with arm on defining circle",
    hover:        "",

    // -- visual styling ---
    background: null,
    overlays:   [],
    transforms: [],

    // Placeholder for all elements drawn
    elements:   null,

    interactive: true,
    params: {
        midpoint:  { x: 300, y: 300 },
        radius:    150,
        numNodes:  5,
        color:     "blue",
        apart:     false,   // Break apart (draw/drawWedges.js)
        rigid:     true,
        slide:     [],
        apartCentre: null,
        points:    [] // For canvas interaction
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

    init() {
        // Initialize points array for the overlay system
        if (this.params.points.length === 0) {
            this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
        }

        const p = this.params.points[0];
        this.elements = {
            thing: new CurveStitch({
                ...this.params,
                midpoint: new Point(p.x, p.y)
            })
        };
    },

    update(incoming) {
        const s = this.elements.thing;

        for (const key in incoming) {
            const value = incoming[key];
            if (value === undefined) continue;
            if (key === "radius") {
                s.ellipse.a = incoming[key]*2;
                s.ellipse.b = incoming[key]*2;
            }
            if (key === "points") {
                const p = this.params.points[0];
                s.midpoint.x = p.x;
                s.midpoint.y = p.y;
            } else if (Object.hasOwn(s, key)) {
                s[key] = value;
            }
        }
        keepWedgeHandles(this);
    },

    draw() {
        drawWithWedges(this, (sector) => drawCircularParabola(this.elements.thing, "", sector));
    },

};
