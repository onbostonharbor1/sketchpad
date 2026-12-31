/* drawRegistry/parametrics/roseFamily.js

   Rose Family: the polar curve  r = a * cos(k * t) + c,  with  k = p / q.

   One object for the twelve rose patterns of Patterns > polar (polar2 to polar13), which differed only in k,
   and for the limacon (polar14) and the rose with its crossings marked (polar1). Each of those is a saved
   setting of this object (p, q, a, c, rotation).

   Numerator p and Denominator q are whole numbers; k is p / q, and the readout gives it in lowest terms
   (6 / 15 shows 2 / 5). With no offset (c = 0) the curve has 2p loops when p times q is even, and p loops when it is odd. The
   curve is drawn over exactly one closure, so it is never unfinished and no point is drawn twice:
       t from 0 to 2 * pi * q    (with c = 0 and p times q odd: pi * q, as the curve then retraces itself)
   The size of the picture is set by the size handle, not by a: a curve is fitted to its box, so a only matters
   against c (a = 3, c = 2, p = q = 1 is the limacon).

   Handles: points[0] the centre the curve sits on, points[1] a size handle SIZE_ARM px from it at zoom 1, as
   Parametrics has. In Figures the curve is one ring of up to 720 points, for nails.

   The drawing is the drawParametric of draw/drawParametrics.js, the same as drawPolar uses.
*/

import { Parametric }     from "/classes/parametric.js";
import { drawParametric, autoFitParametricToCanvas } from "/draw/drawParametrics.js";
import { noteArm }        from "/draw/infrastructure.js";
import { drawState }      from "/draw/drawState.js";

// Distance in pixels from the centre handle to the size handle at zoom 1.
const SIZE_ARM = 150;


/* gcd: the greatest common divisor of two whole numbers. */
function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y) {
        const t = y;
        y = x % y;
        x = t;
    }
    return x || 1;
} // end gcd


/* roseShape: what the settings come to: the fraction in lowest terms, how far t runs, and the loop count (null when there is an offset). */
function roseShape(p) {
    const g = gcd(p.p, p.q);
    const num = p.p / g;
    const den = p.q / g;
    const offset = Number(p.c) !== 0;
    const odd = (num * den) % 2 === 1;
    const halfTurns = (!offset && odd) ? 1 : 2;          // t runs over halfTurns * pi * den
    return {
        num, den,
        tMax: halfTurns * Math.PI * den,
        loops: offset ? null : (odd ? num : 2 * num)
    };
} // end roseShape


/* roseWords: the readout under the sliders: the fraction in lowest terms and the loops. */
function roseWords(info) {
    const p = info.parameters;
    const shape = roseShape(p);
    const fraction = (shape.num !== p.p || shape.den !== p.q) ? "k = " + p.p + " / " + p.q + " = " + shape.num + " / " + shape.den : "k = " + shape.num + " / " + shape.den;
    if (shape.loops === null) return fraction + " · the curve closes after " + shape.den + (shape.den === 1 ? " turn" : " turns");
    return fraction + " · " + shape.loops + (shape.loops === 1 ? " loop" : " loops");
} // end roseWords


/* buildRose: the Parametric the drawing code needs, from the object's settings. */
function buildRose(p) {
    const shape = roseShape(p);
    const k = shape.num / shape.den;
    const a = Number(p.a);
    const c = Number(p.c);
    const turn = (Number(p.phase) || 0) * Math.PI / 180;
    const loopsDrawn = shape.loops === null ? shape.den * 2 : shape.loops;
    const numPoints = Math.min(6000, 90 * loopsDrawn + 300);
    return new Parametric({
        centerAt: p.center,
        zoom: p.zoom || 1,
        color: p.color,
        lineWidth: p.lineWidth,
        showIntersections: p.showIntersections,
        intersectionSize: 4,
        intersectionColor: "#ff0000",
        printEquations: false,
        margin: 40,
        domain: { tMin: 0, tMax: shape.tMax, numPoints, maxFreq: 0, samplesPerCycle: 60 },
        funcX: (t) => (a * Math.cos(k * t) + c) * Math.cos(t + turn),
        funcY: (t) => (a * Math.cos(k * t) + c) * Math.sin(t + turn)
    });
} // end buildRose


/* roseRingArm: the curve's points as one ring for Figures, at most 720 of the samples evenly spaced. Null when the curve has no points or cannot be fitted. Only called while collecting. */
function roseRingArm(curve) {
    if (!curve || !curve.pts || curve.pts.length < 2) return null;
    try { autoFitParametricToCanvas(curve); }
    catch (err) { return null; }
    const every = Math.max(1, Math.ceil(curve.pts.length / 720));
    const points = [];
    for (let i = 0; i < curve.pts.length; i += every) {
        const t = curve.pts[i];
        points.push({ x: curve.scale * curve.funcX(t) + curve.mid.x, y: curve.scale * curve.funcY(t) + curve.mid.y });
    }
    return { id: "curve", points, steps: points.length - 1, from: 0, to: points.length - 1 };
} // end roseRingArm


window.drawRegistry_roseFamily = {

    name:        "Rose Family",
    id:          "roseFamily",
    version:     1,   // whole numbers; raise when params change meaning (saved figures record it)
    interactive: true,
    firstOrder:  true,
    source:      "internal",
    tags:        ["Parametric", "Polar", "CurveStitch"],
    description: "The polar curve r = a cos(p/q t) + c: roses, and with an offset the limacon",
    hover:       "Roses by numerator and denominator",

    background:  null,
    overlays:    [],
    transforms:  [],

    elements:    null,

    params: {
        p:         5,
        q:         6,
        a:         1,
        c:         0,
        phase:     0,
        color:     "#0000ff",
        lineWidth: 2,
        showIntersections: false,
        // Handles: points[0] the centre, points[1] a size handle. Filled in by init().
        center:    null,
        zoom:      1,
        points:    []
    },

    controls: {
        p: { widget: "range", min: 1, max: 12, step: 1, label: "Numerator (p)", rebuildControls: true },
        q: { widget: "range", min: 1, max: 9,  step: 1, label: "Denominator (q)", rebuildControls: true },
        roseReadout: { widget: "staticText", getText: roseWords },
        a: { widget: "range", min: 0.1, max: 5,  step: 0.1, label: "Amplitude (a)" },
        c: { widget: "range", min: -5,  max: 5,  step: 0.1, label: "Offset (c)", rebuildControls: true },
        phase: { widget: "range", min: 0, max: 360, step: 1, label: "Rotation (°)" },
        color: { widget: "macro", type: "color" },
        lineWidth: { widget: "macro", type: "lineWidth" },
        showIntersections: { widget: "macro", type: "showIntersections" }
    },

    help: {
        p: "How fast the curve turns: the top of the fraction k = p / q. With no offset the curve has 2p loops when p times q is even, and p loops when it is odd.",
        q: "The bottom of the fraction k = p / q. The curve runs for q turns before it closes.",
        a: "The size of the cosine swing. The picture is fitted to its box, so this matters only against the Offset.",
        c: "Added to the radius. 0 gives the roses. With p = q = 1, Amplitude 3 and Offset 2 it gives the limacon with its small inner loop.",
        phase: "Turns the whole curve, in degrees.",
        showIntersections: "Marks the places where the curve crosses itself."
    },

    init() {
        const p = this.params;
        if (!p.center) p.center = { x: (window.drawCanvas?.width || 800) / 2, y: (window.drawCanvas?.height || 800) / 2 };
        if (!p.points.length) p.points.push({ x: p.center.x, y: p.center.y }, { x: p.center.x + SIZE_ARM * p.zoom, y: p.center.y });
        this.elements = { curve: buildRose(p) };
    },

    update(params) {
        if (!params) return;
        Object.assign(this.params, params);
        const p = this.params;
        // A dragged centre moves the curve and takes the size handle with it; the size handle's distance from the centre is the zoom.
        if (p.points && p.points.length >= 2 && p.center) {
            const dx = p.points[0].x - p.center.x;
            const dy = p.points[0].y - p.center.y;
            if (dx || dy) {
                p.points[1] = { x: p.points[1].x + dx, y: p.points[1].y + dy };
                p.center = { x: p.points[0].x, y: p.points[0].y };
            }
            p.zoom = Math.max(0.05, Math.hypot(p.points[1].x - p.center.x, p.points[1].y - p.center.y) / SIZE_ARM);
        }
        this.elements.curve = buildRose(p);
    },

    draw() {
        if (!this.elements || !this.elements.curve) return;
        const curve = this.elements.curve;
        if (drawState.arms) {                      // Figures: the curve as one ring of points (draw/infrastructure.js)
            const arm = roseRingArm(curve);
            if (arm) noteArm(arm);
        }
        drawParametric(curve);
    }

};
