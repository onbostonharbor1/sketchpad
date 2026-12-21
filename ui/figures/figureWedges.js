/* figureWedges.js
   ============================================================
   Figures Tab -- Circular Parabola wedges (Barry's BA1 to BA5)
   ============================================================
   Role:
     Break apart of a Circular Parabola, and of every copy in a
     Circular Parabola (Multi), gives one wedge per node: a sealed
     container (Barry: "wedges are containers") holding a copy of the
     object that draws only its own sector, the spoke and the curved
     rim together. So each wedge keeps the original's exact curve.

   The rules (Barry, BA1 to BA5):
     - the angle between a wedge's two radials stays fixed: a wedge
       moves and turns, but is not skewed or stretched (it is sealed);
     - wedges are never welded to each other, even where their centres
       or rim ends meet (figureWelds.js refuses it);
     - the wedges of one breakup form a family, numbered by the figure
       (figure.nextBreakup), so the number is never used twice, even
       after a wedge is deleted or the breakup undone;
     - resizing one wedge resizes every wedge of its family, about the
       original assembly's centre (the pivot), wherever each wedge has
       since been moved; moving and turning stay one wedge's own;
     - a wedge can leave its family (the layer menu's Leave family, 20
       December): it gets a family number of its own, so it can differ
       while the rest keep changing together.

   Each wedge layer carries wedge: { source, pivot }: source is the
   family's breakup number, pivot the original centre in the parent
   figure's coordinates.

   Exports:
     nextBreakupNumber(figure)
     makeWedges(tabState, index)    the wedge layers, not yet added
     appendWedges(tabState, layers) adds them (inside the caller's undo step)
     siblings(figure, layer)        the family's wedges that can be changed
     resizeWedges(figure, layer, factor)
     familySize(figure, layer)      how many wedges share its family number
     leaveFamily(figure, layer)
   ============================================================ */

import { createEmptyFigure, MAX_DEPTH } from "./figureModel.js";
import { applyTransform, newTransform, mapTransform, mapAbout } from "/draw/drawTransform.js";
import { containerStub } from "./figureContainers.js";


/* nextBreakupNumber: the number for a new family of wedges: above every number the figure has
   given before (figure.nextBreakup) and above every family it still holds. (Files made before the
   counter numbered a family by its source layer, so those numbers count too.) */
export function nextBreakupNumber(figure) {
  let next = figure.nextBreakup ?? 1;
  for (const layer of figure.layers) {
    if (layer.wedge) next = Math.max(next, layer.wedge.source + 1);
  }
  if (!Number.isSafeInteger(next) || next < 1 || next >= Number.MAX_SAFE_INTEGER) {
    throw new Error("The figure's breakup numbers are not in order.");
  }
  return next;
} // end nextBreakupNumber


/* makeWedges: the wedge layers for the Circular Parabola (or Multi) at layer index: one sealed
   container per node of each copy. Nothing is added to the figure here (appendWedges does that),
   so a failure part way leaves the figure as it was. */
export function makeWedges(tabState, index) {
  if ((tabState.editors?.length || 0) >= MAX_DEPTH) {
    throw new Error("A wedge would go deeper than eight levels of containers.");
  }
  const source   = tabState.figure.layers[index];
  const instance = tabState.instances[index];
  // Multi holds one drawing per copy; the single object has one.
  const copies = source.id === "circularParabolaMulti" ? instance.elements : [instance.elements.thing];
  const pivot  = applyTransform(source.transform, source.params.points[0]);   // the original centre
  const family = nextBreakupNumber(tabState.figure);

  const wedges = [];
  copies.forEach((copy, copyIndex) => {
    for (let sector = 0; sector < copy.numNodes; sector++) {
      // Inside: the object itself, drawing only this sector.
      const inner = createEmptyFigure("Wedge " + (wedges.length + 1));
      const piece = structuredClone(source);
      Object.assign(piece.params, { sector, copyIndex, steps: copy.steps, lineWidth: copy.lineWidth, color: copy.color });
      Object.assign(piece, { lid: "L1", transform: newTransform(), visible: true, sealed: true });
      delete piece.group;
      inner.layers = [piece];
      inner.drawOrder = [0];
      inner.activeLayer = 0;

      // Outside: a sealed container where the original stood, never welded to its brothers.
      wedges.push({
        id: "container", kind: "container", objectVersion: 1, role: "stitch",
        lid: "L" + (tabState.figure.layers.length + wedges.length + 1),
        figure: inner, sealed: true, weldTarget: "none",
        includeInOutput: source.includeInOutput !== false, visible: true, color: source.color, params: {},
        transform: structuredClone(source.transform),
        wedge: { source: family, pivot: { x: pivot.x, y: pivot.y } }
      });
    }
  });
  return wedges;
} // end makeWedges


/* appendWedges: adds the wedge layers on top of the drawing order, all within the caller's one
   undo step, and notes the family number as used. Nothing is redrawn here. */
export function appendWedges(tabState, layers) {
  if (layers.length) tabState.figure.nextBreakup = layers[0].wedge.source + 1;
  for (const layer of layers) {
    const index = tabState.figure.layers.push(layer) - 1;
    tabState.figure.drawOrder.unshift(index);
    tabState.instances.push(containerStub(layer));
  }
  tabState.figure.activeLayer = tabState.figure.layers.length - 1;
} // end appendWedges


/* siblings: the layer indexes of the wedges of this wedge's family that can be changed (not deleted,
   not locked), from every copy. */
export function siblings(figure, layer) {
  const family = [];
  figure.layers.forEach((other, i) => {
    if (!other.deleted && !other.locked && other.wedge && other.wedge.source === layer.wedge.source) family.push(i);
  });
  return family;
} // end siblings


/* familySize: how many wedges, not deleted, share this wedge's family number (locked ones count:
   they are still in the family). */
export function familySize(figure, layer) {
  return figure.layers.filter((other) => !other.deleted && other.wedge && other.wedge.source === layer.wedge.source).length;
} // end familySize


/* leaveFamily: takes this wedge out of its family (worklist item 24): it gets a family number of its
   own, never used before, so changing its Color, Steps, Line width or size no longer changes the
   others, nor theirs it. Its pivot stays the original centre. The caller makes the undo step. */
export function leaveFamily(figure, layer) {
  const ownNumber = nextBreakupNumber(figure);
  layer.wedge.source = ownNumber;
  figure.nextBreakup = ownNumber + 1;
} // end leaveFamily


/* resizeWedges: resizes every wedge of this wedge's family by factor, about the original centre (the
   pivot, in the parent's coordinates), wherever each wedge has been moved since. */
export function resizeWedges(figure, layer, factor) {
  const { x, y } = layer.wedge.pivot;
  const resize = mapAbout(x, y, { a: factor, b: 0, c: 0, d: factor });
  for (const i of siblings(figure, layer)) {
    figure.layers[i].transform = mapTransform(resize, figure.layers[i].transform);
  }
} // end resizeWedges
