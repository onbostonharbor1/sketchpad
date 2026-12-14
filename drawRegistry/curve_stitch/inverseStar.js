/* drawRegistry/curve_stitch/inverseStar.js */
import { Point }          from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { createNodes }     from "../../draw/createNodes.js";
import { drawInverseStar, inverseStarParabolas, createLinesFromNodesMiddle,
         createLinesFromNodesOuter, trimmedRange } from "../../draw/drawRegular.js";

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
        points:    [] // For canvas overlay system interaction
    },

    controls: {
        radius:    { widget: "range", min: 10,  max: 400, step: 5,   label: "Radius" },
        numNodes:  { widget: "range", min: 3,   max: 16,  step: 1,   label: "Nodes" },
        steps:     { widget: "range", min: 10,  max: 64,  step: 1,   label: "Steps" },
        rotate:    { widget: "range", min: 0,   max: 360, step: 5,   label: "Rotation (°)" },
        xScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "Width" },
        yScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "Height" },
        shorten:   { widget: "range", min: 0,   max: 10,  step: 1,   label: "Shorten" },
        color:     { widget: "color",                          label: "Color" },
        lineWidth: { widget: "range", min: .5,  max: 3,   step: .5,  label: "Line width" },
        guide:     { widget: "macro", type: "guide", kind: "bisector", label: "Bisector guide" }
    },

    init() {
        // Initialize interactive points from params.midpoint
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
                // Sync midpoint from the draggable point handle
                const p = this.params.points[0];
                s.midpoint.x = p.x;
                s.midpoint.y = p.y;
            } else if (Object.hasOwn(s, key)) {
                s[key] = value;
            }
        }
    },

    draw() {
        const thing = this.elements.thing;
        drawInverseStar(thing);
    },

    /* ==========================================================
       center()  (Phase 7d)
       ----------------------------------------------------------
       The handle the user drags; same reasoning as Regular Polygon.
       ========================================================== */
    center() {
        const m = this.elements.thing.midpoint;
        return { x: m.x, y: m.y };
    },
    /* ==========================================================
       wedgeObjects()  (Draw, Break apart; 13 December)
       ----------------------------------------------------------
       One Wedge per node, as parameters: [centre, node k, node k+1]
       with k+1 wrapping round. Draw opens each as its own object.
       ========================================================== */
    wedgeObjects() {
        const c = this.center();
        const nodes = createNodes(this.elements.thing);
        const n = nodes.length;
        return nodes.map((node, k) => ({
            points: [
                { x: c.x, y: c.y },
                { x: node.x, y: node.y },
                { x: nodes[(k + 1) % n].x, y: nodes[(k + 1) % n].y }
            ]
        }));
    },
    /* ==========================================================
       decompose()  (Figures, Break apart; v1-finish item 7)
       ----------------------------------------------------------
       The star as separate Parabolas, two per node (each spoke with
       the outer edge on either side), with the same stitches, color
       and line width. Shorten is already built into the points and
       step count, so the pieces start with none.
       ========================================================== */
    decompose() {
        const t = this.elements.thing;
        // Two Parabolas per node, in pairs: pieces k and n+k+1 are the radial wedge at node k (13 December,
        // item 12: no wedge object; the wedge is the pair of existing Parabolas). The pieces share the centre
        // and the radials, so each is flagged weldAcross and break apart welds the ends that coincide.
        const parts = inverseStarParabolas(t);
        const n = parts.length / 2;
        const pieces = parts.map((part, k) => ({
            key: "parabola",
            unit: k < n ? k : (k - 1) % n,
            weldAcross: true,
            params: {
                line1_pt1: { x: part.line1[0].x, y: part.line1[0].y },
                line1_pt2: { x: part.line1[1].x, y: part.line1[1].y },
                line2_pt1: { x: part.line2[0].x, y: part.line2[0].y },
                line2_pt2: { x: part.line2[1].x, y: part.line2[1].y },
                steps:     part.steps,
                truncate:  0,
                shorten:   0,
                color:     t.color,
                lineWidth: t.lineWidth
            }
        }));
        return pieces;
    }
};
