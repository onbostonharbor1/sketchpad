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

   The rules (Barry, BA1 to BA5, and 22 December):
     - the angle between a wedge's two radials stays fixed: a wedge
       moves and turns, but is not skewed or stretched (it is sealed);
     - wedges are never welded to each other, even where their centres
       or rim ends meet (figureWelds.js refuses it);
     - the wedges of one breakup form a group (layer.group, the same
       group the layer strip shows as one row with an arrow). A wedge
       chosen on its own is changed on its own: Color, Steps, Line width,
       and its Move, Scale and Rotate sliders. The group row chooses
       every wedge together, and then each change goes to all of them,
       moving, turning and sizing about the original centre (the pivot).

   Each wedge layer carries wedge: { pivot, ends }: the original centre in the parent
   figure's coordinates, and the wedge's three ends (the centre and the two rim ends) in
   its own coordinates. A right-click on an end makes a point of kind "end" there
   (figureWelds.js), which welds like a box point, so a line can hold a wedge by its end
   (item 38, 22 December).

   Exports:
     makeWedges(tabState, index)    the wedge layers, not yet added
     appendWedges(tabState, layers) adds them (inside the caller's undo step)
     wedgeSet(ts, layerIndex)       the wedges a change to this one reaches
     guidesFollowing(figure, members)  the guides that move with these layers
     withFamilyOfGuide(figure, members)  the layers, and the wedge family of any following guide among them
   ============================================================ */

import { createEmptyFigure, MAX_DEPTH } from "./figureModel.js";
import { applyTransform, newTransform } from "/draw/drawTransform.js";
import { containerStub } from "./figureContainers.js";
import { createNodes } from "/draw/createNodes.js";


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
  const group  = 1 + Math.max(0, ...tabState.figure.layers.map((l) => l.group || 0));   // one group for the breakup

  const wedges = [];
  copies.forEach((copy, copyIndex) => {
    const nodes = createNodes(copy);
    for (let sector = 0; sector < copy.numNodes; sector++) {
      // The wedge's own ends, a weld can reach them: the centre and the two rim ends (in the wedge's own coordinates).
      const next = nodes[(sector + 1) % copy.numNodes];
      const ends = [{ x: copy.midpoint.x, y: copy.midpoint.y }, { x: nodes[sector].x, y: nodes[sector].y }, { x: next.x, y: next.y }];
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
        figure: inner, sealed: true, weldTarget: "translate",   // a weld to an end carries the wedge
        includeInOutput: source.includeInOutput !== false, visible: true, color: source.color, params: {},
        transform: structuredClone(source.transform),
        group,
        wedge: { pivot: { x: pivot.x, y: pivot.y }, ends }
      });
    }
  });
  return wedges;
} // end makeWedges


/* appendWedges: adds the wedge layers on top of the drawing order, all within the caller's one
   undo step. Nothing is redrawn here. */
export function appendWedges(tabState, layers) {
  for (const layer of layers) {
    const index = tabState.figure.layers.push(layer) - 1;
    tabState.figure.drawOrder.unshift(index);
    tabState.instances.push(containerStub(layer));
  }
  tabState.figure.activeLayer = tabState.figure.layers.length - 1;
} // end appendWedges


/* wedgeSet: the wedges a change to wedge layerIndex reaches: that wedge alone, or, when the group row (or Ctrl+click)
   has chosen others of its group, those too. Wedges that are deleted or locked are left out. The chosen one is first. */
export function wedgeSet(ts, layerIndex) {
  const figure = ts.figure;
  const group  = figure.layers[layerIndex].group;
  const others = (ts.groupLayers || []).filter((i) => {
    const other = figure.layers[i];
    return i !== layerIndex && other && other.wedge && other.group === group && !other.deleted && !other.locked;
  });
  return [layerIndex, ...new Set(others)];
} // end wedgeSet


/* guidesFollowing: the guide layers that move, turn and size with the layers `members` (Barry, 23 December): a
   bisector guide follows its wedge family (layer.follows, the family's group) when every wedge of the family is among
   them. A wedge moved alone leaves the guide where it is. */
export function guidesFollowing(figure, members) {
  const moving = new Set(members);
  return figure.layers.map((layer, i) => i).filter((i) => {
    const guide = figure.layers[i];
    if (!guide.follows || guide.deleted || guide.locked) return false;
    const family = figure.layers.map((l, k) => k).filter((k) =>
      figure.layers[k].wedge && figure.layers[k].group === guide.follows && !figure.layers[k].deleted);
    return family.length > 0 && family.every((k) => moving.has(k));
  });
} // end guidesFollowing


/* withFamilyOfGuide: `members`, and, for each guide among them that follows a wedge family, that family's wedges
   (Barry, 23 December, item 92: moving the bisectors alone had left the wedges behind). Loose and locked wedges stay. */
export function withFamilyOfGuide(figure, members) {
  const all = new Set(members);
  for (const i of members) {
    const group = figure.layers[i].follows;
    if (!group) continue;
    figure.layers.forEach((layer, k) => {
      if (layer.wedge && layer.group === group && !layer.deleted && !layer.locked) all.add(k);
    });
  }
  return [...all];
} // end withFamilyOfGuide
