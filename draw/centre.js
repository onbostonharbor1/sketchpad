/* draw/centre.js
   ============================================================
   The centre of an object that has one (19 December)
   ------------------------------------------------------------
   The centre is points[0], the handle the user drags. Each object that has one
   keeps params.midpoint equal to it, so a draw function reads the centre from
   midpoint and needs no method on the object.
     hasCentre(instance)   true for the objects with a centre handle
     centreOf(instance)    the centre, as a new { x, y } from params.midpoint
   Bisector guides (draw/drawGuides.js) and Figures' break apart centre guide
   use these.
   ============================================================ */

const CENTRED_IDS = ["inverseStar", "regularPolygon"];

/* hasCentre: identify registry objects with a known centre convention. */
export function hasCentre(instance) {
    return !!instance && CENTRED_IDS.includes(instance.id);
} // end hasCentre

/* centreOf: find the object's centre using its registry parameter convention. */
export function centreOf(instance) {
    const m = instance.params.midpoint;
    return { x: m.x, y: m.y };
} // end centreOf

// end centre.js
