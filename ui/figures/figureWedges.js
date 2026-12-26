/* figureWedges.js
   ============================================================
   Figures Tab -- wedges (Barry's BA1 to BA5, rewritten 25 December: one mechanism)
   ============================================================
   Role:
     Break apart of a Circular Parabola, an Inverse Star or a Regular Polygon gives one wedge per
     node: a sealed container (Barry: "wedges are containers") holding a copy of the object that
     draws only its own sector (the object's `sector` setting). So each wedge keeps the original's
     exact curve, and all three objects break apart the same way.

   The rules (Barry, 25 December):
     - a wedge has one movement: a slide along its own bisector, outward from the original centre,
       never below zero (figureSlide.js). Its angle and size never change, whatever is welded to it;
     - a wedge is a frame (weldTarget "none"): a weld from outside never moves, turns or sizes it.
       Layers welded to its ends ride it when it slides;
     - wedges are never welded to each other, even where their centres or rim ends meet (figureWelds.js);
     - the wedges of one breakup form a group (layer.group, shown as one row with an arrow in the
       layer strip). A wedge chosen on its own is changed on its own: Slide, Color, Steps and Line
       width. The group row chooses every wedge together, and each change goes to all of them;
     - the bisector guide follows its family: moved by itself it takes the whole family along.

   Each wedge layer carries wedge: { ends, slide }: the wedge's three ends (the centre and the two
   rim ends) in its own coordinates, and how far it has slid. A right-click on an end makes a point
   of kind "end" there (figureWelds.js), which welds like a box point, so a line can hold a wedge by
   its end (item 38, 22 December).

   Exports:
     WEDGE_OBJECTS                  the registry ids that break apart into wedges
     makeWedges(tabState, index)    the wedge layers, not yet added
     appendWedges(tabState, layers) adds them (inside the caller's undo step)
     wedgeSet(ts, layerIndex)       the wedges a change to this one reaches
     guidesFollowing(figure, members)  the guides that move with these layers
     withFamilyOfGuide(figure, members)  the layers, and the wedge family of any following guide among them
   ============================================================ */

import { createEmptyFigure, MAX_DEPTH, WEDGE_OBJECTS } from "./figureModel.js";
import { newTransform } from "/draw/drawTransform.js";
import { containerStub } from "./figureContainers.js";
import { createNodes } from "/draw/createNodes.js";

export { WEDGE_OBJECTS };


/* thingOf(instance): the drawn settings of a wedge object: a Regular Polygon keeps them in elements.element, the
   other two in elements.thing. */
function thingOf(instance) {
  return instance.id === "regularPolygon" ? instance.elements.element : instance.elements.thing;
} // end thingOf


/* endsOf(id, thing, nodes, sector): the three ends of a wedge, in the object's own coordinates: the centre and the two
   rim ends. A Circular Parabola's and an Inverse Star's wedge lies between node `sector` and the next. A Regular
   Polygon's wedge is the corner at the node after `sector`, between sides `sector` and the next, so its rim ends are the
   far ends of those two sides: the middle of the two lies on the corner's bisector. */
function endsOf(id, thing, nodes, sector) {
  const count  = nodes.length;
  const first  = nodes[sector];
  const second = nodes[(sector + (id === "regularPolygon" ? 2 : 1)) % count];
  return [{ x: thing.midpoint.x, y: thing.midpoint.y }, { x: first.x, y: first.y }, { x: second.x, y: second.y }];
} // end endsOf


/* makeWedges: the wedge layers for the Circular Parabola, Inverse Star or Regular Polygon at layer index: one sealed
   container per node. Nothing is added to the figure here (appendWedges does that), so a failure part way leaves the
   figure as it was. */
export function makeWedges(tabState, index) {
  if ((tabState.editors?.length || 0) >= MAX_DEPTH) {
    throw new Error("A wedge would go deeper than eight levels of containers.");
  }
  const source   = tabState.figure.layers[index];
  const instance = tabState.instances[index];
  const thing    = thingOf(instance);
  const nodes    = createNodes(thing);
  const group    = 1 + Math.max(0, ...tabState.figure.layers.map((l) => l.group || 0));   // one group for the breakup

  const wedges = [];
  for (let sector = 0; sector < thing.numNodes; sector++) {
    // Inside: the object itself, drawing only this sector.
    const inner = createEmptyFigure("Wedge " + (wedges.length + 1));
    const piece = structuredClone(source);
    Object.assign(piece.params, { sector, steps: thing.steps, lineWidth: thing.lineWidth, color: thing.color });
    if (source.id === "inverseStar") piece.params.apart = false;       // Draw's own way of pulling a star apart is off here
    Object.assign(piece, { lid: "L1", transform: newTransform(), visible: true, sealed: true });
    delete piece.group;
    inner.layers = [piece];
    inner.drawOrder = [0];
    inner.activeLayer = 0;

    // Outside: a sealed container where the original stood, never welded to its brothers. A frame: a weld from
    // outside does not move it.
    wedges.push({
      id: "container", kind: "container", objectVersion: 1, role: "stitch",
      lid: "L" + (tabState.figure.layers.length + wedges.length + 1),
      figure: inner, sealed: true, weldTarget: "none",
      includeInOutput: source.includeInOutput !== false, visible: true, color: source.color, params: {},
      transform: structuredClone(source.transform),
      group,
      wedge: { ends: endsOf(source.id, thing, nodes, sector), slide: 0 }
    });
  }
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
   has chosen others of its group, those too. The chosen set is the active layer plus tabState.groupLayers, so a change
   that starts on one of the others (a drag of its ring) must still reach the active layer (26 December, item 142: the
   active wedge was left in place). Wedges that are deleted or locked are left out. The one asked about is first. */
export function wedgeSet(ts, layerIndex) {
  const figure = ts.figure;
  const group  = figure.layers[layerIndex].group;
  const chosen = [figure.activeLayer, ...(ts.groupLayers || [])];
  const others = chosen.filter((i) => {
    const other = figure.layers[i];
    return i !== layerIndex && other && other.wedge && other.group === group && !other.deleted && !other.locked;
  });
  return [layerIndex, ...new Set(others)];
} // end wedgeSet


/* guidesFollowing: the guide layers that move, turn and size with the layers `members`: a bisector guide follows its
   wedge family (layer.follows, the family's group) when every wedge of the family is among them. A wedge slid alone
   leaves the guide where it is. */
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
   (Barry, 23 December, item 92: moving the bisectors alone had left the wedges behind). Locked wedges stay. */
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
