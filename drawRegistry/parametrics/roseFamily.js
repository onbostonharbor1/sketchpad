/* drawRegistry/parametrics/roseFamily.js

   Rose Family: the polar curve  r = a cos(k t) + b cos(m t + phase) + c,  with  k = p / q  and  m = p2 / q2.

   One object for the twelve rose patterns of Patterns > polar (polar2 to polar13), which differed only in k,
   and for the limacon (polar14) and the rose with its crossings marked (polar1). Each of those is a saved
   setting of this object (p, q, a, c, rotate).

   THE CURVE
   p and q are whole numbers; k is p / q, and the readout gives it in lowest terms (6 / 15 shows 2 / 5). With
   b = 0 and no offset (c = 0) the curve has 2p loops when p times q is even, and p loops when it is odd. The
   curve is drawn over exactly one closure, so it is never unfinished and no point is drawn twice:
       t from 0 to 2 * pi * q    (with c = 0 and p times q odd: pi * q, as the curve then retraces itself)
   Second harmonic (b not 0): m is also a fraction in lowest terms. If k = N1 / L and m = N2 / L over their
   common denominator L, the radius repeats after 2 * pi * L / g, where g is the greatest common divisor of N1
   and N2, so the curve closes at t = 2 * pi * L / gcd(g, L). At b = 0 nothing changes.
   Width and Height stretch the curve along its own axes before Rotate turns it. Copies draws that many copies,
   each turned 360 / copies degrees about the curve's centre (its polar origin).
   The size of the picture is set by the size handle, not by a: all the copies are fitted to the canvas as one
   picture, so a only matters against c and b (a = 3, c = 2, p = q = 1 is the limacon).

   NAILS AND STITCHING
   Steps is the number of nails on each copy, placed evenly by distance along the curve (biased in
   draw/shapers.js, with its count). The Vary tab's Spacing bias and Jitter move the nails (varied in
   draw/ringShared.js); they do not change the curve drawn by Outline. Skip joins nail i to nail i + Skip, so
   a rose can be stitched; Skip 0 draws no stitch lines. In Figures each copy is one ring of nails.

   Handles: points[0] the centre the picture sits on, points[1] a size handle SIZE_ARM px from it at zoom 1, as
   Parametrics has.

   Every line goes through drawPairs (drawLine). Intersections are found by findIntersections.
*/

import { noteArm }          from "/draw/infrastructure.js";
import { drawState }        from "/draw/drawState.js";
import { polyline, chords } from "/draw/connectors.js";
import { biased }           from "/draw/shapers.js";
import { varied }           from "/draw/ringShared.js";
import { drawPairs, displayPoint } from "/draw/drawUtilities.js";
import { findIntersections } from "/draw/intersections.js";

// Distance in pixels from the centre handle to the size handle at zoom 1.
const SIZE_ARM = 150;

// The margin round the fitted picture, in pixels (the same as the old drawParametric fit).
const MARGIN = 40;

// The settings with their starting values: a saved object that lacks one is read with these.
const DEFAULTS = {
    p: 5, q: 6, a: 1, c: 0,
    b: 0, p2: 3, q2: 1, phase2: 0,
    xScale: 1, yScale: 1, copies: 1,
    rotate: 0, outline: true, steps: 120, skip: 0,
    color: "#0000ff", lineWidth: 2, showIntersections: false,
    spacingBias: 0, jitter: 0, jitterMode: "xy", jitterSeed: 1, jitterDetail: 4, jitterDistribution: "uniform",
    zoom: 1
};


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


/* settingsOf: the object's settings with the starting values under them, as numbers where a number is meant. */
function settingsOf(params) {
    const s = { ...DEFAULTS, ...params };
    for (const key of ["p", "q", "a", "c", "b", "p2", "q2", "phase2", "xScale", "yScale", "copies", "rotate", "steps", "skip", "lineWidth", "zoom"]) {
        s[key] = Number(s[key]);
    }
    return s;
} // end settingsOf


/* roseShape: what the settings come to: both fractions in lowest terms, how far t runs, how many turns of the
   angle that is, and the loop count (null when there is an offset or a second harmonic). */
function roseShape(s) {
    const g1 = gcd(s.p, s.q);
    const num = s.p / g1;
    const den = s.q / g1;
    const second = s.b !== 0;
    const g2 = gcd(s.p2, s.q2);
    const num2 = s.p2 / g2;
    const den2 = s.q2 / g2;
    const offset = s.c !== 0;
    if (second) {
        const common = (den * den2) / gcd(den, den2);            // L, the common denominator
        const n1 = num * (common / den);
        const n2 = num2 * (common / den2);
        const g = gcd(n1, n2);
        const turns = common / gcd(g, common);
        return { num, den, num2, den2, second, tMax: 2 * Math.PI * turns, turns, loops: null };
    }
    const odd = (num * den) % 2 === 1;
    const halfTurns = (!offset && odd) ? 1 : 2;               // t runs over halfTurns * pi * den
    return {
        num, den, num2, den2, second,
        tMax: halfTurns * Math.PI * den,
        turns: halfTurns * den / 2,
        loops: offset ? null : (odd ? num : 2 * num)
    };
} // end roseShape


/* roseWords: the readout under the sliders: the fraction in lowest terms and the loops. */
function roseWords(info) {
    const s = settingsOf(info.parameters);
    const shape = roseShape(s);
    const fraction = (shape.num !== s.p || shape.den !== s.q) ? "k = " + s.p + " / " + s.q + " = " + shape.num + " / " + shape.den : "k = " + shape.num + " / " + shape.den;
    if (shape.second) {
        const turns = shape.turns;
        return fraction + " and m = " + shape.num2 + " / " + shape.den2 + " · closes after " + turns + (turns === 1 ? " turn" : " turns");
    }
    if (shape.loops === null) return fraction + " · closes after " + shape.den + (shape.den === 1 ? " turn" : " turns");
    return fraction + " · " + shape.loops + (shape.loops === 1 ? " loop" : " loops");
} // end roseWords


/* roseSpec: the curve the settings describe, in its own units: how far t runs, how many samples, and at(t),
   the point at t (stretched by Width and Height, then turned by Rotate). */
function roseSpec(params) {
    const s = settingsOf(params);
    const shape = roseShape(s);
    const k = shape.num / shape.den;
    const m = shape.num2 / shape.den2;
    const phase2 = s.phase2 * Math.PI / 180;
    const turn = s.rotate * Math.PI / 180;
    const cosT = Math.cos(turn);
    const sinT = Math.sin(turn);
    const copies = Math.max(1, Math.round(s.copies));
    const perTurn = shape.loops === null ? 200 : 0;
    const base = shape.loops === null ? 400 + perTurn * shape.turns : 300 + 90 * shape.loops;
    const samples = Math.max(60, Math.min(base, Math.floor(12000 / copies), 6000));
    const radius = (t) => s.a * Math.cos(k * t) + (shape.second ? s.b * Math.cos(m * t + phase2) : 0) + s.c;
    const at = (t) => {
        const r = radius(t);
        const x = s.xScale * r * Math.cos(t);
        const y = s.yScale * r * Math.sin(t);
        return { x: x * cosT - y * sinT, y: x * sinT + y * cosT };
    };
    return { settings: s, shape, copies, samples, tMax: shape.tMax, at };
} // end roseSpec


/* turnedAbout: a point turned degrees about the origin. */
function turnedAbout(pt, degrees) {
    const rad = degrees * Math.PI / 180;
    return { x: pt.x * Math.cos(rad) - pt.y * Math.sin(rad), y: pt.x * Math.sin(rad) + pt.y * Math.cos(rad) };
} // end turnedAbout


/* roseCurves: the curve's copies as lists of points on the canvas, each ending where it began: all the copies
   are fitted together (margin, zoom, centred on the centre handle). Empty when the curve has no extent. */
function roseCurves(spec, center, canvas) {
    const s = spec.settings;
    const one = [];
    for (let i = 0; i <= spec.samples; i++) one.push(spec.at(spec.tMax * i / spec.samples));
    one[one.length - 1] = { ...one[0] };                      // the closing point is exactly the first
    const sets = [];
    for (let c = 0; c < spec.copies; c++) {
        const degrees = 360 * c / spec.copies;
        sets.push(c === 0 ? one : one.map((q) => turnedAbout(q, degrees)));
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const set of sets) {
        for (const q of set) {
            if (q.x < minX) minX = q.x;
            if (q.x > maxX) maxX = q.x;
            if (q.y < minY) minY = q.y;
            if (q.y > maxY) maxY = q.y;
        }
    }
    const width = maxX - minX;
    const height = maxY - minY;
    if (!(width > 0) || !(height > 0)) return [];
    const scaleX = (canvas.width - 2 * MARGIN) / width;
    const scaleY = (canvas.height - 2 * MARGIN) / height;
    const scale = Math.min(scaleX, scaleY) * (s.zoom || 1);
    const cx = center ? center.x : canvas.width / 2;
    const cy = center ? center.y : canvas.height / 2;
    const midX = cx - scale * (minX + maxX) / 2;
    const midY = cy - scale * (minY + maxY) / 2;
    return sets.map((set) => set.map((q) => ({ x: scale * q.x + midX, y: scale * q.y + midY })));
} // end roseCurves


/* nailsOf: the nails on one copy: Steps points evenly by distance along it, then moved by the Vary tab. They
   are returned as a ring that ends where it began. */
function nailsOf(curve, s) {
    const open = curve.slice(0, -1);
    const count = Math.max(3, Math.round(s.steps));
    const even = biased(open, 0, true, count);
    const moved = varied(s, even, true);
    return [...moved, moved[0]];
} // end nailsOf


/* stitchOf: the stitch lines on one ring of nails: each nail joined to the one Skip places on; none when Skip is 0. */
function stitchOf(ring, s) {
    if (!(s.skip >= 1)) return [];
    return chords(ring.slice(0, -1), { skip: s.skip, wrap: true });
} // end stitchOf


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
        ...DEFAULTS,
        // Handles: points[0] the centre, points[1] a size handle. Filled in by init().
        center:    null,
        points:    []
    },

    controls: {
        p: { widget: "range", min: 1, max: 12, step: 1, label: "Numerator (p)", rebuildControls: true, help: "How fast the curve turns: the top of the fraction k = p / q. With no offset and no second harmonic the curve has 2p loops when p times q is even, and p loops when it is odd." },
        q: { widget: "range", min: 1, max: 9,  step: 1, label: "Denominator (q)", rebuildControls: true, help: "The bottom of the fraction k = p / q. The curve runs for q turns before it closes." },
        roseReadout: { widget: "staticText", getText: roseWords, help: "The fraction k = p / q in lowest terms, and how many loops the curve has." },
        a: { widget: "range", min: 0.1, max: 5,  step: 0.1, label: "Amplitude (a)", help: "The size of the cosine swing. The picture is fitted to its box, so this matters only against the Offset and the second harmonic." },
        c: { widget: "range", min: -5,  max: 5,  step: 0.1, label: "Offset (c)", rebuildControls: true, help: "Added to the radius. 0 gives the roses. With p = q = 1, Amplitude 3 and Offset 2 it gives the limacon with its small inner loop." },
        b: { widget: "range", min: 0, max: 5, step: 0.1, label: "Second amplitude (b)", rebuildControls: true, help: "Adds a second cosine, b cos(m t + phase), to the radius. 0 leaves the curve as it was. Small values ripple the petals; large ones make a new flower." },
        p2: { widget: "range", min: 1, max: 12, step: 1, label: "Second multiplier, top", rebuildControls: true, help: "The top of the second fraction m = top / bottom. It does nothing while the Second amplitude is 0." },
        q2: { widget: "range", min: 1, max: 9, step: 1, label: "Second multiplier, bottom", rebuildControls: true, help: "The bottom of the second fraction m = top / bottom. It does nothing while the Second amplitude is 0." },
        phase2: { widget: "range", min: 0, max: 360, step: 5, label: "Second phase (°)", help: "Slides the second cosine against the first. It does nothing while the Second amplitude is 0." },
        xScale: { widget: "macro", type: "xScale" },
        yScale: { widget: "macro", type: "yScale" },
        copies: { widget: "range", min: 1, max: 12, step: 1, label: "Copies", help: "How many copies of the curve are drawn, each turned the same amount about the curve's centre. 1 is the single curve." },
        outline: { widget: "macro", type: "outline", help: "Draws the curve itself. Untick it to see only the stitch lines." },
        skip: { widget: "range", min: 0, max: 100, step: 1, label: "Skip", help: "Joins each nail to the nail this many places along. 0 draws no stitch lines." },
        steps: { widget: "macro", type: "steps", label: "Nails", min: 3, max: 400, help: "How many nails are placed on each copy of the curve, evenly spaced by distance. They are the points that Skip joins and the points Figures welds to." },
        rotate: { widget: "macro", type: "rotate" },
        color: { widget: "macro", type: "color" },
        lineWidth: { widget: "macro", type: "lineWidth" },
        showIntersections: { widget: "macro", type: "showIntersections" },
        spacingBias: { widget: "macro", type: "spacingBias" },
        jitter: { widget: "macro", type: "jitter" },
        jitterMode: { widget: "macro", type: "jitterMode" },
        jitterSeed: { widget: "macro", type: "jitterSeed" },
        jitterDetail: { widget: "macro", type: "jitterDetail" },
        jitterDistribution: { widget: "macro", type: "jitterDistribution" }
    },

    /* init: the two handles, from the centre and the size, if not set yet, and the curve the settings describe. */
    init() {
        const p = this.params;
        if (!p.center) p.center = { x: (window.drawCanvas?.width || 800) / 2, y: (window.drawCanvas?.height || 800) / 2 };
        if (!p.points.length) p.points.push({ x: p.center.x, y: p.center.y }, { x: p.center.x + SIZE_ARM * (p.zoom || 1), y: p.center.y });
        this.elements = { rose: roseSpec(p) };
    },

    /* update: the settings given; a dragged centre moves the picture and takes the size handle with it, and the
       size handle's distance from the centre is the zoom. */
    update(params) {
        if (!params) return;
        Object.assign(this.params, params);
        const p = this.params;
        if (p.points && p.points.length >= 2 && p.center) {
            const dx = p.points[0].x - p.center.x;
            const dy = p.points[0].y - p.center.y;
            if (dx || dy) {
                p.points[1] = { x: p.points[1].x + dx, y: p.points[1].y + dy };
                p.center = { x: p.points[0].x, y: p.points[0].y };
            }
            p.zoom = Math.max(0.05, Math.hypot(p.points[1].x - p.center.x, p.points[1].y - p.center.y) / SIZE_ARM);
        }
        this.elements = { rose: roseSpec(p) };
    },

    /* draw: the nails first, noted for Figures when it is collecting them, then the outline, the stitch lines and
       the crossings. */
    draw() {
        const p = this.params;
        if (!this.elements || !this.elements.rose) this.elements = { rose: roseSpec(p) };
        const spec = this.elements.rose;
        const s = spec.settings;
        const canvas = document.getElementById("sharedCanvas") || window.drawCanvas;
        if (!canvas) throw new Error("Rose Family: the shared canvas is not available");
        const curves = roseCurves(spec, p.center, canvas);
        const rings = curves.map((curve) => nailsOf(curve, s));

        if (drawState.arms) {                          // Figures: each copy's nails as one ring (draw/infrastructure.js)
            rings.forEach((ring, i) => {
                noteArm({ id: i === 0 ? "curve" : "curve" + (i + 1), points: ring.map((q) => ({ x: q.x, y: q.y })), steps: ring.length - 1, from: 0, to: ring.length - 1 });
            });
        }

        if (s.outline) {
            for (const curve of curves) drawPairs(polyline(curve), s.color, s.lineWidth);
        }
        for (const ring of rings) drawPairs(stitchOf(ring, s), s.color, s.lineWidth);

        if (s.showIntersections && curves.length) {
            const found = findIntersections(curves, { neighbourSkip: 2, endMargin: 0.01, mergeDistance: 0 });
            for (const hit of found.points) displayPoint(hit, "#ff0000", 4);
        }
    }

};
