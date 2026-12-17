/* drawRegistry/curve_stitch/inverseStar.js */
import { Line, Point, StringThing } from "../../classes/classes.js";
import { CurveStitch }     from "../../classes/curveStitchClass.js";
import { createNodes }     from "../../draw/createNodes.js";
import { slideWedge }      from "../../draw/wedgeSlide.js";
import { drawAParab }      from "../../draw/drawRegular.js";
import { drawInverseStar, createLinesFromNodesMiddle,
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
        apart:     false,   // Break apart (13 December): the wedges are drawn apart and slide along their bisectors
        rigid:     true,    // Rigid slide: a slide moves every wedge by the same amount (the object as one)
        slide:     [],      // each wedge's slide along its bisector (apart only)
        apartCentre: null,  // the centre the slides were last worked out from (apart only)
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
        guide:     { widget: "macro", type: "guide", kind: "bisector", label: "Bisector guide" },
        rigid:     { widget: "macro", type: "rigid", label: "Rigid slide" }
    },

    init() {
        // Initialize interactive points from params.midpoint
        if (this.params.points.length === 0) {
            this.params.points.push({ x: this.params.midpoint.x, y: this.params.midpoint.y });
        }
        // The interactor calls snapPoint without its object, so it is an arrow kept on the instance (apart only).
        this.snapPoint = (i, place) => this.projectHandle(i, place);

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
        if (this.params.apart) this.slideHandles();
    },

    draw() {
        const thing = this.elements.thing;
        if (this.params.apart) {
            drawApartWedges(this);
            return;
        }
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
       setApart(on)  (Draw, Break apart; 13 December)
       ----------------------------------------------------------
       On: the object is drawn as its wedges, each sliding along its
       bisector. Each wedge has one handle, on its outer side, and the
       handle is the only way to slide it. Off: the star again.
       ========================================================== */
    setApart(on) {
        const p = this.params;
        const c = this.center();
        p.apart = !!on;
        if (on) {
            const wedges = apartWedges(c, createNodes(this.elements.thing));
            p.slide = wedges.map(() => 0);
            p.apartCentre = { x: c.x, y: c.y };
            p.points = [{ x: c.x, y: c.y }, ...wedges.map((w) => ({ x: w.rest.x, y: w.rest.y }))];
        } else {
            p.slide = [];
            p.apartCentre = null;
            p.points = [{ x: c.x, y: c.y }];
        }
    },
    /* projectHandle(i, place): a wedge's handle (i is its points index, 1 and up) moves only along its bisector.
       Handle 0, the centre, is free. */
    projectHandle(i, place) {
        if (!this.params.apart || i === 0) return place;
        const w = apartWedges(this.center(), createNodes(this.elements.thing))[i - 1];
        if (!w) return place;
        const t = (place.x - w.rest.x) * w.dir.x + (place.y - w.rest.y) * w.dir.y;
        return { x: w.rest.x + t * w.dir.x, y: w.rest.y + t * w.dir.y };
    },
    /* slideHandles(): works out each wedge's slide from its handle, and puts the handles where their slides say.
       If the centre moved, the handles go with the centre and the slides stay. If a handle moved, its slide is taken
       from it; with Rigid slide ticked, every wedge takes that same slide. */
    slideHandles() {
        const p = this.params;
        const c = this.center();
        const wedges = apartWedges(c, createNodes(this.elements.thing));
        if (wedges.length !== p.slide.length) p.slide = wedges.map(() => 0);
        const moved = !p.apartCentre || p.apartCentre.x !== c.x || p.apartCentre.y !== c.y;
        if (!moved) {
            let biggest = 0, which = -1;
            wedges.forEach((w, k) => {
                const h = p.points[k + 1];
                if (!h) return;
                const s = (h.x - w.rest.x) * w.dir.x + (h.y - w.rest.y) * w.dir.y;
                const change = Math.abs(s - p.slide[k]);
                if (change > biggest) { biggest = change; which = k; }
                p.slide[k] = s;
            });
            if (which >= 0) p.slide = slideWedge(p.slide, which, p.slide[which], p.rigid);   // the shared rule (draw/wedgeSlide.js)
        }
        p.apartCentre = { x: c.x, y: c.y };
        // Changed in place: the interactor holds this array, so a new one would leave the handles behind.
        p.points.length = 0;
        p.points.push({ x: c.x, y: c.y });
        wedges.forEach((w, k) => p.points.push({
            x: w.rest.x + p.slide[k] * w.dir.x,
            y: w.rest.y + p.slide[k] * w.dir.y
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
        // The same wedges Draw draws (drawApartWedges with slide 0, the rest position), so Figures and Draw
        // show one picture. Each wedge is two Parabolas, unit k; the wedge's two pieces are welded at their
        // shared ends (same unit). Wedges are not welded to one another: break apart divides the object into wedges.
        const t = this.elements.thing;
        const c = this.center();
        const pieces = [];
        apartWedges(c, createNodes(t)).forEach((w, k) => {
            for (const part of wedgeParts(w, c, 0, 0)) {
                pieces.push({
                    key: "parabola",
                    unit: k,
                    // The wedge's bisector in object space (its centre and unit direction): a press on the wedge
                    // slides the whole wedge along it, as Draw's slide does (figurePointer.js, wedge mode).
                    bisector: { c: { x: c.x, y: c.y }, dir: { x: w.dir.x, y: w.dir.y }, rest: { x: w.rest.x, y: w.rest.y } },
                    params: {
                        line1_pt1: { x: part.line1.start.x, y: part.line1.start.y },
                        line1_pt2: { x: part.line1.end.x,   y: part.line1.end.y },
                        line2_pt1: { x: part.line2.start.x, y: part.line2.start.y },
                        line2_pt2: { x: part.line2.end.x,   y: part.line2.end.y },
                        steps:     t.steps,
                        truncate:  0,
                        shorten:   0,
                        color:     t.color,
                        lineWidth: t.lineWidth
                    }
                });
            }
        });
        return pieces;
    }
};


/* apartWedges(centre, nodes): each wedge's rest handle (the middle of its outer side between node k and node k+1)
   and its bisector direction (from the centre through that handle, as a unit vector). */
function apartWedges(centre, nodes) {
    const n = nodes.length;
    return nodes.map((a, k) => {
        const b = nodes[(k + 1) % n];
        const rest = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const dx = rest.x - centre.x, dy = rest.y - centre.y;
        const len = Math.hypot(dx, dy) || 1;
        return { a, b, rest, dir: { x: dx / len, y: dy / len } };
    });
}

/* drawApartWedges(entry): draws each wedge moved by its slide along its bisector. A wedge is two Parabolas: the
   first has its corner at the node (centre to node, then node to next node); the second has its corner at the
   next node. Both use drawAParab, the same primitive as the Parabola object. */
function drawApartWedges(entry) {
    const p = entry.params;
    const c = entry.center();
    const thing = new StringThing({ steps: p.steps, color: p.color, lineWidth: p.lineWidth, truncate: 0, shorten: 0 });
    apartWedges(c, createNodes(entry.elements.thing)).forEach((w, k) => {
        const s = p.slide[k] || 0;
        const dx = w.dir.x * s, dy = w.dir.y * s;
        for (const part of wedgeParts(w, c, dx, dy)) drawAParab(thing, part.line1, part.line2);
    });
}

/* wedgeParts(w, c, dx, dy): the two Parabolas of one wedge, as { line1, line2 } Lines, moved by (dx, dy) along the
   bisector. The first has its corner at node a (centre to a, then a to b); the second at node b. This is the one
   place the wedge's lines are made: Draw's drawing and Figures' break apart both use it. */
function wedgeParts(w, c, dx, dy) {
    const centre = { x: c.x + dx,   y: c.y + dy };
    const a      = { x: w.a.x + dx, y: w.a.y + dy };
    const b      = { x: w.b.x + dx, y: w.b.y + dy };
    return [
        { line1: new Line(centre, a), line2: new Line(a, b) },
        { line1: new Line(centre, b), line2: new Line(b, a) }
    ];
}

