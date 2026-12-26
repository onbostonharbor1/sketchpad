/* drawRegistry/curve_stitch/inverseStar.js */
import { Point }           from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { drawInverseStar } from "../../draw/drawRegular.js";
import { keepWedgeHandles, drawWithWedges } from "../../draw/drawWedges.js";

window.drawRegistry_inverseStar = {
    name:         "Inverse Star",
    id:           "inverseStar",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
    firstOrder:   true,
    source:       "internal",
    tags:         ["Curve Stitch"],
    description:  "An inverse star goes from the center outward",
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
        numNodes:  5,
        color:     "blue",
        guide:     false,   // Bisector guide (13 December, item 1): on or off
        apart:     false,   // Break apart (13 December): the wedges are drawn apart and slide along their bisectors
        rigid:     true,    // Rigid slide: a slide moves every wedge by the same amount (the object as one)
        slide:     [],      // each wedge's slide along its bisector (apart only)
        apartCentre: null,  // the centre the slides were last worked out from (apart only)
        points:    [] // For canvas overlay system interaction
    },

    controls: {
        radius:    { widget: "macro", type: "radius" },
        numNodes:  { widget: "macro", type: "nodes" },
        steps: { widget: "macro", type: "steps" },
        rotate:    { widget: "macro", type: "rotate", max: 360, step: 5 },
        xScale:    { widget: "macro", type: "xScale" },
        yScale:    { widget: "macro", type: "yScale" },
        shorten: { widget: "macro", type: "shorten", max: 10 },
        color: { widget: "macro", type: "color" },
        lineWidth: { widget: "macro", type: "lineWidth" },
        guide:     { widget: "macro", type: "guide", kind: "bisector", label: "Bisector guide" },
        rigid:     { widget: "macro", type: "rigid", label: "Rigid slide" }
    },

    init() {
        // Initialize interactive points from params.midpoint
        if (this.params.points.length === 0) {
            this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
        }
        const p = this.params.points[0];
        this.params.midpoint = { x: p.x, y: p.y };   // the centre handle, kept as midpoint (19 December)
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
            if (key === "midpoint") continue;   // kept from the centre handle below, never copied
            if (key === "points") {
                // Sync midpoint from the draggable point handle
                const p = this.params.points[0];
                s.midpoint.x = p.x;
                s.midpoint.y = p.y;
                this.params.midpoint = { x: p.x, y: p.y };
            } else if (Object.hasOwn(s, key)) {
                s[key] = value;
            }
        }
        keepWedgeHandles(this);
    },

    draw() {
        drawWithWedges(this, (sector) => drawInverseStar(this.elements.thing, sector));
    },
};
