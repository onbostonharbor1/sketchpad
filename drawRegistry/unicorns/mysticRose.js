/* drawRegistry/unicorns/mysticRose.js

   Mystic Rose on a circle.

   Places numNodes points around a circle and joins every pair of nodes
   with one line, so n nodes give n*(n-1)/2 lines. High node counts are
   slow because the line count grows with the square of the node count.
   Drawing is done by drawMysticRose() in draw/drawUnicorns.js.
*/
import { Point, StringThing }       from '../../classes/classes.js';
import { drawMysticRose }           from '../../draw/drawUnicorns.js';
import { createNodes }              from '../../draw/createNodes.js';

window.drawRegistry_mysticRose = {
    name:         "Mystic Rose (circle)",
    id:           "mysticRose",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
    handleNames: ["center"],   // what each params.points entry is, by index (saved with handle discs)
    firstOrder:   true,
    source:       "internal",
    tags:         ["circular"],
    description:  "Lines drawn to all nodes from each node in an ellipse",
    hover:        "",


    // -- visual styling ---
    background: null,
    overlays:   [],
    transforms: [],

        // Placeholder for all elements drawn
    elements:   null,

    interactive:  true,
    params: {
      midpoint:  { x: 300, y: 300 },
      radius:    200,
      numNodes:  20,
      xScale:    1,
      yScale:    1,
      color:     "blue",
      lineWidth: 1,
      points:    []
    },

    controls: {
        radius:    { widget: "range", min: 80,  max: 300, step: 5,   label: "Radius:" },
        numNodes:  { widget: "range", min: 12,  max: 30,  step: 1,   label: "Nodes:" },
        xScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "X Scale:" },
        yScale:    { widget: "range", min: 0.5, max: 2,   step: 0.1, label: "Y Scale:" },
        color:     { widget: "colorPicker",                          label: "Color:" },
        lineWidth: { widget: "range", min: .25,  max: 3, step: .25,  label: "Line wid.:" }
    },

    init() {
        if (this.params.points.length === 0) {
            this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
        }
        const p = this.params.points[0];
        this.elements = {
            thing: new StringThing({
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

            if (key === "points") {
                const p = this.params.points[0];
                s.midpoint.x = p.x;
                s.midpoint.y = p.y;
            } else if (key === "radius") {
                s.ellipse.a = value*2;
                s.ellipse.b = value*2;
            } else if (Object.hasOwn(s, key)) {
                s[key] = value;
            }
        }
    },

    draw() {
        const thing = this.elements.thing;
        drawMysticRose(thing);
    },

    /* ==========================================================
       infrastructure()  (Figures points mode, Phase 7d)
       ----------------------------------------------------------
       Every stitch here joins two single nodes directly -- there is no
       arm to subdivide, so the whole node ring is the one infrastructure
       arm and every node is a candidate.
       ========================================================== */
    infrastructure() {
        const nodes = createNodes(this.elements.thing);
        return [{ id: "ring", points: nodes, steps: nodes.length - 1, from: 0, to: nodes.length - 1 }];
    }
};
