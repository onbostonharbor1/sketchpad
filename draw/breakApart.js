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
     inverseStar             two Parabolas per wedge
     regularPolygon          one Parabola per pair of neighbouring sides
     regularPursuit          one Parabola per side pair
   hasBreakApart(instance): true when breakApartPieces makes pieces for it.
   ============================================================ */

import { Line }                              from "../classes/classes.js";
import { createNodes }                       from "./createNodes.js";
import { circularParabolaPieces, regularPolygonPieces, inverseStarParabolas } from "./drawRegular.js";

const KINDS = {
    circularParabola(instance) {
        return circularParabolaPieces(instance.elements.thing);
    },

    inverseStar(instance) {
        // Each wedge is two Parabolas, unit k; the wedge's two pieces are welded at their shared ends (same unit).
        const t = instance.elements.thing;
        const pieces = [];
        const count = createNodes(t).length;
        // Both directions share one wedge. Use the trimmed arms the original
        // star stitches, pairing forward k with backward k+1.
        const parts = inverseStarParabolas(t);
        Array.from({ length: count }, (unused, k) => k).forEach((k) => {
            // Paint in the original two passes. Alternating directions changes
            // antialiasing at shared pixels. Unit k still pairs the two directions.
            for (const index of [k, count + (k+1)%count]) {
                const part = parts[index];
                pieces[index] = {
                    key: "parabola",
                    unit: k,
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


// end breakApart.js
