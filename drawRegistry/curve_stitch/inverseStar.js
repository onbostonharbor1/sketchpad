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
        lineWidth: { widget: "range", min: .5,  max: 3,   step: .5,  label: "Line width" }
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
       decompose()  (Figures, Break apart; v1-finish item 7)
       ----------------------------------------------------------
       The star as separate Parabolas, two per node (each spoke with
       the outer edge on either side), with the same stitches, color
       and line width. Shorten is already built into the points and
       step count, so the pieces start with none.
       ========================================================== */
    decompose() {
        const t = this.elements.thing;
        // One Wedge per node (13 December: break apart along radial lines). Wedge k is the triangle of the
        // centre, node k and node k+1. It holds the two Parabolas that the parts of inverseStarParabolas
        // give: part k (spoke k with edge k, corner at node k) and the part from spoke k+1 with the edge
        // back (corner at node k+1). The Wedges are welded where they share a radial (weldAcross).
        const parts = inverseStarParabolas(t);
        const n = parts.length / 2;
        return Array.from({ length: n }, (_, k) => {
            const first  = parts[k];
            const second = parts[n + ((k + 1) % n)];
            // Each spoke runs from the centre (its first point) to its node (its last point).
            const centre = first.line1[0], node = first.line1[1], nextNode = second.line1[1];
            return {
                key: "wedge",
                unit: k,
                weldAcross: true,
                params: {
                    points:    [{ x: centre.x, y: centre.y }, { x: node.x, y: node.y }, { x: nextNode.x, y: nextNode.y }],
                    steps:     first.steps,
                    color:     t.color,
                    lineWidth: t.lineWidth
                }
            };
        });
    }
};
