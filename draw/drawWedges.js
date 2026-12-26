/* draw/drawWedges.js
   ============================================================
   Wedges: the break apart code shared by Draw and Figures (Build 599)
   ------------------------------------------------------------
   Role:
     A Circular Parabola, an Inverse Star or a Regular Polygon comes apart into one wedge per node. A wedge
     is the object drawing only one sector, and it slides outward or inward along its own bisector.
     This file is the one place that says where a wedge's ends and bisector are. Draw uses all of it; Figures
     (ui/figures/figureWedges.js, figureSlide.js) uses the ends and the bisector, and does the rest with layers.

     An object can break apart in Draw when its registry definition has an `apart` setting. It needs
     params apart, rigid, slide and apartCentre, calls keepWedgeHandles(this) at the end of update(), and
     draws through drawWithWedges(this, (sector) => ...). No member is added to the object.

   Exports:
     WEDGE_SETTINGS                  the params that belong to break apart
     wedgeEnds(id, thing, nodes, k)  wedge k's centre and two rim ends
     bisectorOf(ends)                { rest, dir }: the middle of the rim ends and the outward unit vector
     canBreakApart(instance)         true when the object's definition has `apart`
     setApart(instance, on)          Draw's Break apart and Put together
     wedgeHandleSnap(instance)       the interactor's snapPoint: a wedge handle stays on its bisector
     keepWedgeHandles(instance)      reads the slides from the handles and puts the handles back
     drawWithWedges(instance, draw)  draw(sector) once, or once for each slid wedge
   ============================================================ */

import { createNodes } from "./createNodes.js";

export const WEDGE_SETTINGS = ["apart", "rigid", "slide", "apartCentre"];


/* thingOf(instance): the drawn settings: a Regular Polygon keeps them in elements.element, the others in
   elements.thing. */
export function thingOf(instance) {
  return instance.elements.element || instance.elements.thing;
} // end thingOf


/* wedgeEnds(id, thing, nodes, sector): the three ends of a wedge, in the object's own coordinates: the centre and
   the two rim ends. A Circular Parabola's and an Inverse Star's wedge lies between node `sector` and the next. A
   Regular Polygon's wedge is the corner at the node after `sector`, between sides `sector` and the next, so its rim
   ends are the far ends of those two sides: the middle of the two lies on the corner's bisector. */
export function wedgeEnds(id, thing, nodes, sector) {
  const count  = nodes.length;
  const first  = nodes[sector];
  const second = nodes[(sector + (id === "regularPolygon" ? 2 : 1)) % count];
  return [{ x: thing.midpoint.x, y: thing.midpoint.y }, { x: first.x, y: first.y }, { x: second.x, y: second.y }];
} // end wedgeEnds


/* bisectorOf(ends): rest is the middle of the two rim ends; dir is the unit vector from the centre through it. */
export function bisectorOf([centre, first, second]) {
  const rest = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  const dx = rest.x - centre.x, dy = rest.y - centre.y;
  const length = Math.hypot(dx, dy) || 1;
  return { rest, dir: { x: dx / length, y: dy / length } };
} // end bisectorOf


/* wedgesOf(instance): every wedge's { rest, dir }. */
function wedgesOf(instance) {
  const thing = thingOf(instance);
  const nodes = createNodes(thing);
  return nodes.map((node, k) => bisectorOf(wedgeEnds(instance.id, thing, nodes, k)));
} // end wedgesOf


/* slidAlong(w, s): where wedge w's handle is when slid by s. */
function slidAlong(w, s) {
  return { x: w.rest.x + s * w.dir.x, y: w.rest.y + s * w.dir.y };
} // end slidAlong


/* slideOfPlace(w, place): the slide that puts wedge w's handle nearest to place. */
function slideOfPlace(w, place) {
  return (place.x - w.rest.x) * w.dir.x + (place.y - w.rest.y) * w.dir.y;
} // end slideOfPlace


export function canBreakApart(instance) {
  const params = window.drawRegistry?.[instance?.id]?.params;
  return !!params && "apart" in params;
} // end canBreakApart


/* setApart(instance, on): on, the object is drawn as its wedges, each with one handle on its bisector (handle 0 stays
   the centre). Off, the object again. */
export function setApart(instance, on) {
  const p = instance.params;
  const centre = { x: p.points[0].x, y: p.points[0].y };
  p.apart = !!on;
  p.slide = on ? wedgesOf(instance).map(() => 0) : [];
  p.apartCentre = on ? { ...centre } : null;
  p.points.length = 1;
  if (on) p.points.push(...wedgesOf(instance).map((w) => ({ ...w.rest })));
} // end setApart


/* wedgeHandleSnap(instance): undefined for an object with no break apart. */
export function wedgeHandleSnap(instance) {
  if (!canBreakApart(instance)) return undefined;
  return (i, place) => {
    if (!instance.params.apart || i === 0) return place;
    const w = wedgesOf(instance)[i - 1];
    return w ? slidAlong(w, slideOfPlace(w, place)) : place;
  };
} // end wedgeHandleSnap


/* keepWedgeHandles(instance): if the centre moved, the handles go with it and the slides stay. If a handle moved, its
   slide is taken from it; with Rigid slide ticked, every wedge takes that same slide. */
export function keepWedgeHandles(instance) {
  const p = instance.params;
  if (!p.apart) return;
  const centre = { x: p.points[0].x, y: p.points[0].y };
  const wedges = wedgesOf(instance);
  if (wedges.length !== p.slide.length) p.slide = wedges.map(() => 0);
  const moved = !p.apartCentre || p.apartCentre.x !== centre.x || p.apartCentre.y !== centre.y;
  if (!moved) {
    let biggest = 0, which = -1;
    wedges.forEach((w, k) => {
      const handle = p.points[k + 1];
      if (!handle) return;
      const s = slideOfPlace(w, handle);
      const change = Math.abs(s - p.slide[k]);
      if (change > biggest) { biggest = change; which = k; }
      p.slide[k] = s;
    });
    if (which >= 0 && p.rigid) p.slide = p.slide.map(() => p.slide[which]);
  }
  p.apartCentre = centre;
  // Changed in place: the interactor holds this array, so a new one would leave the handles behind.
  p.points.length = 0;
  p.points.push({ ...centre }, ...wedges.map((w, k) => slidAlong(w, p.slide[k])));
} // end keepWedgeHandles


/* drawWithWedges(instance, drawSector): together, drawSector once (params.sector is set on the object inside a Figures
   wedge). Apart, once for each wedge, with the object's centre moved along that wedge's bisector while it draws. */
export function drawWithWedges(instance, drawSector) {
  const p = instance.params;
  if (!p.apart) {
    drawSector(p.sector ?? null);
    return;
  }
  const { midpoint } = thingOf(instance);
  const home = { x: midpoint.x, y: midpoint.y };
  wedgesOf(instance).forEach((w, k) => {
    midpoint.x = home.x + (p.slide[k] || 0) * w.dir.x;
    midpoint.y = home.y + (p.slide[k] || 0) * w.dir.y;
    try {
      drawSector(k);
    } finally {
      midpoint.x = home.x;
      midpoint.y = home.y;
    }
  });
} // end drawWithWedges

// end drawWedges.js
