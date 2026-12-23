/* figureBreakApart.js
   ============================================================
   Figures Tab -- Break Apart (Phase 7c)
   ============================================================
   Role:
     Replaces a layer's object with its pieces, each a layer of its
     own. Circular objects keep each sector inside a sealed container
     so its two fans use the original curved samples.

   Exports:
     canBreakApart(tabId)
     breakApartLayer(tabId)
   ============================================================ */

import { debugLog } from "/ui/debugLog.js";
import { uiState } from "/ui/uiState.js";
import { makeWedges, appendWedges } from "./figureWedges.js";
import { hasBreakApart, breakApartPieces } from "/draw/breakApart.js";
import { hasCentre, centreOf } from "/draw/centre.js";
import { insertLayer, selectLayer, chooseWedgeGroup } from "./figureLayers.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { rememberForUndo, holdUndo } from "./figureUndo.js";
import { createOrJoinWeld } from "./figureWeldModel.js";
import { addHandlePoint, deletePoint } from "./figurePoints.js";
import { applyTransform } from "/draw/drawTransform.js";
import { createNodes } from "/draw/createNodes.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

// The handle number of each end of a Parabola's arms (drawRegistry/fundamental/parabola.js, points order).
const END_HANDLE = { line1_pt1: 0, line1_pt2: 1, line2_pt1: 3, line2_pt2: 4 };
const SAME_PLACE = 1e-6;


/* ============================================================
   canBreakApart(tabId)
   ------------------------------------------------------------
   True when the active layer is visible and its object can come apart
   (breakApartPieces has a rule for its kind).
   ============================================================ */
export function canBreakApart(tabId) {

  const ts = uiState.figures.tabs[tabId];
  const f  = ts?.figure;
  if (!f || f.activeLayer < 0) return false;
  return !!f.layers[f.activeLayer].visible &&
         hasBreakApart(ts.instances?.[f.activeLayer]);

} // end canBreakApart


/* ============================================================
   breakApartLayer(tabId)
   ------------------------------------------------------------
   Replaces the active layer's object with its pieces (Phase 7c). The
   breakApartPieces(instance) returns [{ key, params }]; each piece becomes a
   new layer of its own, on top of the stack, with the same transform, so
   the picture does not change. The original layer is hidden, not deleted:
   layer numbers are never reused and deleting layers waits for Phase 11.
   Its points stay with it. The last piece becomes the active layer.
   A Circular Parabola (or Multi) becomes wedges instead (figureWedges.js,
   Barry's BA1 to BA5): one sealed container per node.
   ============================================================ */
export function breakApartLayer(tabId) {

  if (!canBreakApart(tabId)) return;

  const ts     = uiState.figures.tabs[tabId];
  const figure = ts.figure;
  const index  = figure.activeLayer;
  const layer  = figure.layers[index];
  const instance = ts.instances[index];
  let wedges = null;
  if (layer.id === "circularParabola" || layer.id === "circularParabolaMulti") {
    try {
      wedges = makeWedges(ts, index);
    } catch (err) {
      showNotice(err.message);
      return;
    }
  }
  const pieces = wedges ? [] : breakApartPieces(instance);
  // Item 2 (13 December): an object with a centre gets its centre template (bisectors) as a guide layer, welded
  // invisibly to the centre point. The guide's only weld end is its centre handle (weldEnds).
  // An object with no ellipse settings (a regular polygon, 17 December) has no nodes to make, so it gets no bisector guide.
  if (!wedges && hasCentre(instance) && instance.elements && instance.elements.thing) {
    const c = centreOf(instance);
    const nodes = createNodes(instance.elements.thing);
    pieces.push({
      key: "guideBisectors",
      role: "guide",
      weldEnds: [0],
      weldAcross: true,
      params: { points: [{ x: c.x, y: c.y }, ...nodes.map((n) => ({ x: n.x, y: n.y }))] }
    });
  }

  // One undo step for the whole break (Phase A4): the inserts below would
  // each be a step of their own otherwise.
  rememberForUndo(tabId);
  holdUndo(tabId, () => {
    // The original object is replaced by its pieces, so it is deleted (as Delete layer does), not hidden:
    // its points leave their welds, and it leaves the drawing order (14 December).
    const numbers = figure.points.filter((p) => p.layer === index).map((p) => p.n);
    for (const n of numbers) deletePoint(figure, n);
    layer.deleted         = true;
    layer.visible         = false;
    figure.drawOrder      = figure.drawOrder.filter((i) => i !== index);
    ts.selectedPoint       = null;
    ts.centroidSelected    = false;

    // insertLayer copies the transform ({ ...transform }), so the pieces
    // can later be moved without moving each other or the hidden original.
    if (wedges) {
      appendWedges(ts, wedges);
      addRadialGuide(tabId, ts, instance, layer, wedges[0].group);
      debugLog(() => `Break apart ${tabId} layer ${index}: group ${wedges[0]?.group}, ${wedges.length} wedges`);
      chooseWedgeGroup(tabId, wedges[0].group);   // the group row: every wedge is chosen
      return;
    }
    const made = [];
    for (const piece of pieces) {
      insertLayer(tabId, piece.key, { params: piece.params, transform: layer.transform, role: piece.role || null });
      made.push(figure.layers.length - 1);
      // A wedge's bisector (Inverse Star): the layer slides along it (figurePointer.js, wedge mode).
      if (piece.bisector) figure.layers[made[made.length - 1]].bisector = piece.bisector;
    }
    weldUnits(figure, pieces, made);
    groupUnits(figure, pieces, made);
    // One breakup number for every piece but the guide (item 38): the strip shows the breakup as one row, and
    // choosing it chooses every piece, while a wedge (a unit's group) opened from it is chosen alone.
    const breakup = 1 + Math.max(0, ...figure.layers.map((l) => l.breakup || 0));
    pieces.forEach((piece, i) => { if (!piece.role) figure.layers[made[i]].breakup = breakup; });
    // Item 4 (13 December): the rigid-move tick box, checked by default, for the pieces of a break apart.
    for (const i of made) {
      figure.layers[i].breakApart = true;
      figure.layers[i].rigid      = true;
    }
    // The centre template's welds are invisible: they bind it, and nothing is drawn for them.
    pieces.forEach((piece, i) => {
      if (piece.role !== "guide") return;
      for (const w of figure.welds || []) {
        if (w.members.some((m) => m.layer === made[i])) {
          w.invisible = true;
          w.pinned    = true;      // item 7 (13 December): welds made by code are pinned by default
        }
      }
    });
  });
  // The strip was drawn while the pieces were being inserted, before their groups and break-apart flags were set.
  // The breakup's row is chosen (every piece with it), as for wedges.
  const firstPiece = figure.layers.findIndex((l) => l.breakup && !l.deleted);
  if (firstPiece >= 0) selectLayer(tabId, firstPiece);
  else renderLayerPanel(tabId);

} // end breakApartLayer


/* addRadialGuide(tabId, ts, instance, layer, group): a Circular Parabola's radials as a guide layer, so the wedges can be seen against
   them (item 37, 22 December). Same guide as an Inverse Star's centre template: the centre, then each node, drawn grey.
   It is not welded to the wedges (wedges are never welded to each other); it follows their family (layer.follows) when
   the whole family is moved, turned or sized, and stays put for Spread or a wedge moved alone.
   Only a single Circular Parabola has the one centre it needs; a Multi has none to give. The last wedge stays active. */
function addRadialGuide(tabId, ts, instance, layer, group) {
  if (layer.id !== "circularParabola") return;
  if (!instance.elements || !instance.elements.thing) return;
  const centre = instance.params.points[0];
  const nodes  = createNodes(instance.elements.thing);
  const active = ts.figure.activeLayer;
  insertLayer(tabId, "guideBisectors", {
    params:    { points: [{ x: centre.x, y: centre.y }, ...nodes.map((n) => ({ x: n.x, y: n.y }))] },
    transform: layer.transform,
    role:      "guide"
  });
  ts.figure.layers[ts.figure.layers.length - 1].follows = group;
  ts.figure.activeLayer = active;
} // end addRadialGuide


/* groupUnits(figure, pieces, made): the pieces of one unit (a wedge of Inverse Star, two Parabolas) become one
   group (layer.group, the same set that Ctrl+click and the template groups use), so the unit moves, turns and
   stretches as one, and the layer strip shows it once (Barry, 13 December). A piece with no unit, or a unit of one
   piece, is not grouped. The guide's piece has a role and is left out. */
function groupUnits(figure, pieces, made) {
  const byUnit = new Map();
  pieces.forEach((piece, i) => {
    if (piece.unit === undefined || piece.role) return;
    if (!byUnit.has(piece.unit)) byUnit.set(piece.unit, []);
    byUnit.get(piece.unit).push(made[i]);
  });
  let next = 1 + Math.max(0, ...figure.layers.map((l) => l.group || 0));
  for (const members of byUnit.values()) {
    if (members.length < 2) continue;
    for (const li of members) figure.layers[li].group = next;
    next += 1;
  }
} // end groupUnits


/* weldUnits(figure, pieces, made): pieces are welded where their handles meet (the same coordinates, before any
   move). Two pieces of one unit (breakApartPieces' unit number) are welded at every shared end, so the unit moves as one
   (Barry, 12 December). Two pieces flagged weldAcross (the Parabolas of Inverse Star, 13 December, item 12) are welded where
   they meet even when their units differ: adjacent wedges share a radial. Other pieces of different units are
   never welded, as before. A piece's ends are its params.points (numbered by position) or the Parabola ends
   (END_HANDLE). */
function weldUnits(figure, pieces, made) {
  for (let a = 0; a < pieces.length; a++) {
    for (let b = a + 1; b < pieces.length; b++) {
      const sameUnit = pieces[a].unit !== undefined && pieces[a].unit === pieces[b].unit;
      const across   = pieces[a].weldAcross === true && pieces[b].weldAcross === true;
      if (!sameUnit && !across) continue;
      for (const endA of endsOf(pieces[a])) {
        for (const endB of endsOf(pieces[b])) {
          if (Math.abs(endA.x - endB.x) > SAME_PLACE || Math.abs(endA.y - endB.y) > SAME_PLACE) continue;
          const nA = handleNumber(figure, made[a], endA);
          const nB = handleNumber(figure, made[b], endB);
          if (nA !== null && nB !== null) createOrJoinWeld(figure, nA, nB);
        }
      }
    }
  }
} // end weldUnits

/* endsOf(piece): the handle ends of a piece as { h, x, y }: its params.points by position, or a Parabola's ends. */
function endsOf(piece) {
  if (Array.isArray(piece.params.points)) {
    const all = piece.params.points.map((q, h) => ({ h, x: q.x, y: q.y }));
    return piece.weldEnds ? all.filter((e) => piece.weldEnds.includes(e.h)) : all;
  }
  return Object.keys(END_HANDLE).map((name) => {
    const q = piece.params[name];
    return { h: END_HANDLE[name], x: q.x, y: q.y };
  });
} // end endsOf

/* handleNumber(figure, layerIndex, end): the point number of the handle end ({ h, x, y }, object space) of a
   layer. Handle discs are made when a weld is first made (figureWelds.js), and break apart welds before any
   draw, so the disc is made here if it is not there yet; it sits where the handle is, through the layer's
   transform. */
function handleNumber(figure, layerIndex, end) {
  const found = figure.points.find((q) => q.layer === layerIndex && q.kind === "handle" && q.h === end.h);
  if (found) return found.n;
  const at = applyTransform(figure.layers[layerIndex].transform || null, end);
  return addHandlePoint(figure, layerIndex, end.h, at.x, at.y).n;
} // end handleNumber

// end figureBreakApart.js
