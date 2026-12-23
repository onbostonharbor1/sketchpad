/* figureContainers.js
   ============================================================
   Figures Tab -- Containers: drawing and the stand-in instance (17 December)
   ============================================================
   Role:
     A container is a layer of kind "container" that holds a whole figure
     (figureModel.js): its own layers, welds, points and drawOrder, copied
     in when it was inserted. The container is a UI grouping over arrays
     (Barry, 17 December), so the container itself has no registry object
     and no geometry of its own. What it draws is its embedded figure, drawn
     through the container's transform.

   Three things here:
     containerStub(layer)        the instance kept beside a container layer in
                                 tabState.instances (same index, as every layer
                                 has). It has no geometry, so every reader that
                                 asks for an arm, a handle or a draw gets nothing.
     drawContainerLayer(tabState, index, dim)
                                 draws the container's contents. Each inner
                                 layer's transform is composed with the
                                 container's, so the inner figure draws where
                                 the container puts it. A container inside a
                                 container recurses with the composed transform.
     embeddedInstances(figure)   the draw instances of an embedded figure, built
                                 once per figure object and reused. A change
                                 makes a new figure object (undo copies, load),
                                 so the cache is keyed by the object itself.

   Composition (draw/drawTransform.js): mapTransform(map, t) is the layer
   transform t with the map applied after it. The container's transform C is
   turned into a map (its turn, size and stretch, then its shift), and each
   inner layer's transform t gives mapTransform(mapOf(C), t): the inner
   layer's own position in the container, put on the canvas by C.

   Rules kept from the figure draw:
     - a guide (template) layer inside a container is not drawn;
     - in Final a template layer inside a container is not drawn;
     - an error in one inner layer is reported and that layer is left out.

   Exports:
     containerStub(layer)
     drawContainerLayer(tabState, index, dim)
     embeddedInstances(figure)
     mapOfTransform(t)
     containerBoxPoints(layer, bounds)   -- derive attachment positions from the outer bounds without exposing child handles
     boxPointAt(layer, side, k)
     forgetEmbedded(figure)
   ============================================================ */

import { outputsNails } from "./figureModel.js";
import { drawState, startClock, stopClock } from "/draw/drawState.js";
import { linearOf, mapTransform, newBounds, applyTransform } from "/draw/drawTransform.js";
import { reportError } from "/ui/errorReport.js";
import { setting } from "/ui/settings.js";

const DIM_ALPHA = () => setting("dimOtherLayers");   // the same dimming as the layers around it

// The map of a transform: canvas point p goes to (a*x + c*y + e, b*x + d*y + f).
// Same turn, size and stretch as the transform, then its shift.
export function mapOfTransform(t) {
  const L = linearOf(t || { angle: 0, tx: 0, ty: 0 });
  return { a: L.a, b: L.b, c: L.c, d: L.d, e: (t && t.tx) || 0, f: (t && t.ty) || 0 };
} // end mapOfTransform


/* containerStub(layer)
   The instance kept beside a container layer. It draws nothing itself: the
   container draws through drawContainerLayer, and the stub answers the
   questions the other code asks of every instance (no arms, no handles). */
export function containerStub(layer) {
  return {
    container: true,
    id: "container",
    name: "Container",
    params: layer.params || {},
    // The box's magic points (19 December, worklist item 1): the same slider as a rectangle's.
    controls: { divisions: { widget: "range", min: 1, max: 5, step: 1, label: "Magic points" } },
    bounds: null,
    stitchEnds: [],
    init() {},
    update() {},
    draw() {},
    infrastructure() { return []; },
    getTransform() { return layer.transform; }
  };
} // end containerStub


/* containerBoxPoints(layer, bounds)  (17 December, C-box)
   The bounding box of a container as four sides of points. bounds is the
   contents' extent in the container's own coordinates (stub.bounds). Each
   side has BOX_POINTS points from one corner to the next, in figure
   coordinates (the container's transform applied). Returns the four sides,
   or null when there is no extent yet. A weld to the box will refer to a
   point by its side and its place along it. */
export const BOX_POINTS = 100;
/* containerBoxPoints: derive attachment positions from the outer bounds without exposing child handles. */
export function containerBoxPoints(layer, bounds) {
  if (!bounds || !isFinite(bounds.minX) || !isFinite(bounds.maxX)) return null;
  const t = layer.transform || null;
  const corners = [
    { x: bounds.minX, y: bounds.minY }, { x: bounds.maxX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.maxY }, { x: bounds.minX, y: bounds.maxY }
  ].map((p) => applyTransform(t, p));
  const sides = [];
  for (let i = 0; i < 4; i++) {
    const from = corners[i], to = corners[(i + 1) % 4];
    const side = [];
    for (let k = 0; k < BOX_POINTS; k++) {
      const f = k / BOX_POINTS;
      side.push({ x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f });
    }
    sides.push(side);
  }
  return sides;
} // end containerBoxPoints

/* boxPointAt(layer, side, k)  (17 December, C-weld)
   The point k of side (0 to 3) of a container's box, in figure coordinates,
   or null when there is no extent yet. Points on the box are kept in the
   figure's point list (kind "box", figurePoints.js), renewed at each refresh. */
export function boxPointAt(layer, side, k) {
  const sides = containerBoxPoints(layer, layer.extent);
  return sides && sides[side] && sides[side][k] ? sides[side][k] : null;
} // end boxPointAt

// One cache per figure object. A WeakMap lets an old figure be dropped.
const instanceCache = new WeakMap();

/* forgetEmbedded(figure)  (19 December, worklist item 1)
   Drops the cached draw instances of a container's figure, so the next draw builds
   them from its current layers. Called when a container is entered and left, since
   lines are added or removed inside it while it is open. */
export function forgetEmbedded(figure) {
  instanceCache.delete(figure);
} // end forgetEmbedded


/* embeddedInstances(figure)
   The draw instances of an embedded figure, one per layer, in layer order. A
   container inside gets its own stub. Built from the registry, as the parent's
   layers are (rebuildInstances in figureLayers.js). */
export function embeddedInstances(figure) {
  if (instanceCache.has(figure)) return instanceCache.get(figure);
  const made = (figure.layers || []).map((layer) => {
    if (layer.kind === "container") return containerStub(layer);
    const entry = window.drawRegistry?.[layer.id];
    if (!entry) return null;                       // reported by checkFigureFormat when the file opens
    const instance  = Object.create(entry);
    instance.params = layer.params;                // the same object: a slider's change shows at once
    instance.elements = null;
    instance.init();
    return instance;
  });
  instanceCache.set(figure, made);
  return made;
} // end embeddedInstances


/* drawContainerLayer(tabState, index, dim)
   Draws the contents of the container at layer index of the figure in
   tabState. The container sits at the top of the canvas, so its map is its
   own transform. dim is true when the container is not the active layer: its
   contents are then drawn at the dimmed alpha, as the figure's layers are.
   The stub's bounds are the contents' extent in the container's own coordinates
   (so the centroid and box can be found, as for one object). */
export function drawContainerLayer(tabState, index, dim, exporting = false) {
  const layer = tabState.figure.layers[index];
  const stub  = (tabState.instances || [])[index];
  const canvasCtx = window.drawCtx;
  if (canvasCtx) canvasCtx.save();
  if (dim && canvasCtx) canvasCtx.globalAlpha = DIM_ALPHA();
  let inside = null;
  const ends = [];
  const previous = drawState.collect;
  try {
    inside = paintEmbedded(layer.figure, mapOfTransform(layer.transform), drawState.final, `Container ${index + 1}`, ends, exporting);
    if (stub) stub.stitchEnds = ends;
  } finally {
    drawState.collect = previous;
    if (canvasCtx) canvasCtx.restore();
    drawState.transform = null;
    drawState.bounds    = null;
  }
  // The extent of the contents in the container's own coordinates: what the
  // centroid and box code reads (figureCentroid.js), as for a single object.
  if (exporting || drawState.final) return; // output filtering must not resize the editing box
  if (stub) stub.bounds = inside && isFinite(inside.minX) ? inside : null;
  // Option 3 (18 December): the container's box is always shown, dimmed. Not drawn in Final, which is the clean output.
  if (!drawState.final && canvasCtx && inside && isFinite(inside.minX)) drawContainerBox(canvasCtx, layer, inside, dim);
  // C-box (17 December): the extent is also kept on the layer, so the weld model can read the box
  // without drawing. Saved with the figure, rewritten at each draw.
  const holder = tabState.figure.layers[index];
  if (holder) holder.extent = stub && stub.bounds ? { minX: stub.bounds.minX, minY: stub.bounds.minY, maxX: stub.bounds.maxX, maxY: stub.bounds.maxY } : null;
} // end drawContainerLayer


/* drawContainerBox(ctx, layer, extent, dim)  (18 December)
   The dashed box round a container's contents, always shown, dimmed. extent is the
   contents' extent in the container's own coordinates; the layer's transform places it. */
function drawContainerBox(ctx, layer, extent, dim) {
  const t = layer.transform || null;
  const corners = [
    { x: extent.minX, y: extent.minY }, { x: extent.maxX, y: extent.minY },
    { x: extent.maxX, y: extent.maxY }, { x: extent.minX, y: extent.maxY }
  ].map((p) => applyTransform(t, p));
  ctx.save();
  ctx.globalAlpha = dim ? DIM_ALPHA() : Math.max(DIM_ALPHA(), 0.5);
  ctx.strokeStyle = "#777";
  ctx.lineWidth   = 1;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  corners.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
} // end drawContainerBox


/* paintEmbedded(figure, outerMap, wasFinal, label)
   The layers of one embedded figure, bottom to top. Each layer is drawn
   through mapTransform(outerMap, its own transform): the map of the container
   it sits in, applied after the layer's own placement. A container inside
   recurses with its own composed transform as the new outer map. */
function paintEmbedded(figure, outerMap, wasFinal, label, ends, exporting) {
  const instances = embeddedInstances(figure);
  const order = figure.drawOrder || [];
  const extent = newBounds();                 // in this figure's own coordinates (before outerMap)
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k];
    const layer = figure.layers[i];
    if (!layer || layer.deleted) continue;
    if (wasFinal || exporting) {
      if (!outputsNails(layer)) continue;
    } else if (layer.visible === false) continue;
    const collector = outputsNails(layer) ? ends : null;
    if (layer.role === "guide") continue;                      // guides are for drawing against, never inside
    if (wasFinal && layer.role === "template") continue;       // as in the figure draw: no template in Final
    const where = `${label}, layer ${i + 1} (${layer.id || layer.kind})`;
    const composed = mapTransform(outerMap, layer.transform || null);
    if (layer.kind === "container") {
      const sub = paintEmbedded(layer.figure, mapOfTransform(composed), wasFinal, where, collector, exporting);
      addCorners(extent, sub, layer.transform || null);
      continue;
    }
    const inst = instances[i];
    if (!inst && (exporting || wasFinal)) throw new Error(where + ": missing object");
    if (!inst) continue;
    drawState.collect = collector;
    drawState.transform = composed;
    drawState.bounds    = newBounds();
    try {
      inst.update(inst.params);
      startClock(where);
      inst.draw();
    } catch (err) {
      if (exporting || wasFinal) { stopClock(); throw err; }
      reportError(where, err, "draw:" + layer.id);
    }
    stopClock();
    // The object's own extent (object space), turned into this figure's coordinates by the layer's own transform.
    addCorners(extent, drawState.bounds, layer.transform || null);
    drawState.transform = null;
    drawState.bounds    = null;
  }
  return extent;
} // end paintEmbedded

/* addCorners(extent, box, t): grows extent to hold the four corners of box (a
   bounds object, or null) with the transform t applied to them. */
function addCorners(extent, box, t) {
  if (!box || !isFinite(box.minX)) return;
  for (const [x, y] of [[box.minX, box.minY], [box.maxX, box.minY], [box.maxX, box.maxY], [box.minX, box.maxY]]) {
    const p = applyTransform(t, { x, y });
    extent.minX = Math.min(extent.minX, p.x); extent.maxX = Math.max(extent.maxX, p.x);
    extent.minY = Math.min(extent.minY, p.y); extent.maxY = Math.max(extent.maxY, p.y);
  }
} // end addCorners

// end figureContainers.js
