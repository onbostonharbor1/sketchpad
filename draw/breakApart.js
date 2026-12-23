/* draw/breakApart.js
   ============================================================
   Break apart pieces (19 December: moved out of the draw registry)
   ============================================================
   breakApartPieces(instance): the pieces Figures' Break apart makes from a
   registry object, as [{ key, unit, params, ... }] (figureBreakApart.js), or
   [] when the object has no break apart. The rule for each kind is here, not
   in the object's file, so a registry object defines only what the user
   sets and how it draws.
     circularParabola        one Parabola per radial
     circularParabolaMulti   every copy's radials, units kept apart
     inverseStar             two Parabolas per wedge
     regularPolygon          one Parabola per pair of neighbouring sides
     regularPursuit          one Parabola per side pair
   hasBreakApart(instance): true when breakApartPieces makes pieces for it.
   apartWedges and wedgeParts are the Inverse Star wedge geometry, used by
   the Inverse Star object's drawing as well.
   ============================================================ */

import { Line }                              from "../classes/classes.js";
import { createNodes }                       from "./createNodes.js";
import { centreOf }                          from "./centre.js";
import { circularParabolaPieces, regularPolygonPieces, inverseStarParabolas } from "./drawRegular.js";

const KINDS = {
    circularParabola(instance) {
        return circularParabolaPieces(instance.elements.thing);
    },

    circularParabolaMulti(instance) {
        // A copy's units are numbered apart from the others', so only the ends that coincide are welded.
        return instance.elements.flatMap((stitch, c) =>
            circularParabolaPieces(stitch).map((piece) => ({ ...piece, unit: c * 1000 + piece.unit })));
    },

    inverseStar(instance) {
        // The same wedges Draw draws (the rest position), so Figures and Draw show one picture. Each wedge is two
        // Parabolas, unit k; the wedge's two pieces are welded at their shared ends (same unit).
        const t = instance.elements.thing;
        const c = centreOf(instance);   // the star's centre handle
        const pieces = [];
        const wedges = apartWedges(c, createNodes(t));
        // Both directions share one wedge. Use the trimmed arms the original
        // star stitches, pairing forward k with backward k+1.
        const parts = inverseStarParabolas(t);
        wedges.forEach((w, k) => {
            // Paint in the original two passes. Alternating directions changes
            // antialiasing at shared pixels. Unit k still pairs the two directions.
            for (const index of [k, wedges.length + (k+1)%wedges.length]) {
                const part = parts[index];
                pieces[index] = {
                    key: "parabola",
                    unit: k,
                    // The wedge's bisector in object space: a press on the wedge slides it along this (figurePointer.js).
                    bisector: { c: { x: c.x, y: c.y }, dir: { x: w.dir.x, y: w.dir.y }, rest: { x: w.rest.x, y: w.rest.y } },
                    params: {
                        line1_pt1: { x: part.line1[0].x, y: part.line1[0].y },
                        line1_pt2: { x: part.line1[1].x,   y: part.line1[1].y },
                        line2_pt1: { x: part.line2[0].x, y: part.line2[0].y },
                        line2_pt2: { x: part.line2[1].x,   y: part.line2[1].y },
                        steps:     part.steps,
                        truncate:  0,
                        shorten:   0,
                        color:     t.color,
                        lineWidth: t.lineWidth
                    }
                };
            }
        });
        return pieces;
    },

    regularPolygon(instance) {
        return regularPolygonPieces(instance.elements.element, { wedges: true });
    },

    regularPursuit(instance) {
        return regularPolygonPieces(instance.elements.element);
    }
};

/* hasBreakApart: check for a registered piece builder without computing any pieces. */
export function hasBreakApart(instance) {
    return !!instance && Object.prototype.hasOwnProperty.call(KINDS, instance.id);
} // end hasBreakApart

/* breakApartPieces: dispatch to the registered piece builder when the object supports breakup. */
export function breakApartPieces(instance) {
    return hasBreakApart(instance) ? KINDS[instance.id](instance) : [];
} // end breakApartPieces

/* apartWedges(centre, nodes): each wedge's rest handle (the middle of its outer side between node k and node k+1)
   and its bisector direction (from the centre through that handle, as a unit vector). */
export function apartWedges(centre, nodes) {
    const n = nodes.length;
    return nodes.map((a, k) => {
        const b = nodes[(k + 1) % n];
        const rest = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const dx = rest.x - centre.x, dy = rest.y - centre.y;
        const len = Math.hypot(dx, dy) || 1;
        return { a, b, rest, dir: { x: dx / len, y: dy / len } };
    });
} // end apartWedges

/* wedgeParts(w, c, dx, dy): the two Parabolas of one wedge, as { line1, line2 } Lines, moved by (dx, dy) along the
   bisector. The first has its corner at node a (centre to a, then a to b); the second at node b. This is the one
   place the wedge's lines are made: Draw's drawing and Figures' break apart both use it. */
export function wedgeParts(w, c, dx, dy) {
    const centre = { x: c.x + dx,   y: c.y + dy };
    const a      = { x: w.a.x + dx, y: w.a.y + dy };
    const b      = { x: w.b.x + dx, y: w.b.y + dy };
    return [
        { line1: new Line(centre, a), line2: new Line(a, b) },
        { line1: new Line(centre, b), line2: new Line(b, a) }
    ];
} // end wedgeParts


// end breakApart.js
