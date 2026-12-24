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
import { noteArm }                  from '../../draw/infrastructure.js';
import { drawState }                 from '../../draw/drawState.js';
import { armOfPoints }               from '../../draw/drawRegular.js';

window.drawRegistry_mysticRose = {
    name:         "Mystic Rose (circle)",
    id:           "mysticRose",
    version:      1,   // whole numbers; raise when params change meaning (saved figures record it)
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
      numNodes:  20,
      color:     "blue",
      points:    []
    },

    controls: {
        radius:    { widget: "macro", type: "radius" },
        numNodes:  { widget: "macro", type: "nodes", max: 30 },
        xScale:    { widget: "macro", type: "xScale" },
        yScale:    { widget: "macro", type: "yScale" },
        color: { widget: "macro", type: "color" },
        lineWidth: { widget: "macro", type: "lineWidth" }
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
    if (drawState.arms) noteArm(armOfPoints("ring", createNodes(thing)));   // Figures: the node ring (draw/infrastructure.js)
        drawMysticRose(thing);
    },

};
