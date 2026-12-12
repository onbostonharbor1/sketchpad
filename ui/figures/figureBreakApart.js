/* figureBreakApart.js
   ============================================================
   Figures Tab -- Break Apart (Phase 7c)
   ============================================================
   Role:
     Replaces a layer's object with its pieces, each a layer of its
     own. Moved here from figureLayers.js (2026-11-01), unchanged.

   Exports:
     canBreakApart(tabId)
     breakApartLayer(tabId)
   ============================================================ */

import { insertLayer } from "./figureLayers.js";
import { rememberForUndo, holdUndo } from "./figureUndo.js";
import { createOrJoinWeld } from "./figureWeldModel.js";

// The handle number of each end of a Parabola's arms (drawRegistry/fundamental/parabola.js, points order).
const END_HANDLE = { line1_pt1: 0, line1_pt2: 1, line2_pt1: 3, line2_pt2: 4 };
const SAME_PLACE = 1e-6;


/* ============================================================
   canBreakApart(tabId)
   ------------------------------------------------------------
   True when the active layer is visible and its object can come apart
   (its registry entry has a decompose()).
   ============================================================ */
export function canBreakApart(tabId) {

  const ts = uiState.figures.tabs[tabId];
  const f  = ts?.figure;
  if (!f || f.activeLayer < 0) return false;
  return !!f.layers[f.activeLayer].visible &&
         typeof ts.instances?.[f.activeLayer]?.decompose === "function";

} // end canBreakApart


/* ============================================================
   breakApartLayer(tabId)
   ------------------------------------------------------------
   Replaces the active layer's object with its pieces (Phase 7c). The
   object's decompose() returns [{ key, params }]; each piece becomes a
   new layer of its own, on top of the stack, with the same transform, so
   the picture does not change. The original layer is hidden, not deleted:
   layer numbers are never reused and deleting layers waits for Phase 11.
   Its points stay with it. The last piece becomes the active layer.
   ============================================================ */
export function breakApartLayer(tabId) {

  if (!canBreakApart(tabId)) return;

  const ts     = uiState.figures.tabs[tabId];
  const figure = ts.figure;
  const index  = figure.activeLayer;
  const layer  = figure.layers[index];
  const pieces = ts.instances[index].decompose();

  // One undo step for the whole break (Phase A4): the inserts below would
  // each be a step of their own otherwise.
  rememberForUndo(tabId);
  holdUndo(tabId, () => {
    layer.visible          = false;
    ts.selectedPoint       = null;
    ts.centroidSelected    = false;

    // insertLayer copies the transform ({ ...transform }), so the pieces
    // can later be moved without moving each other or the hidden original.
    const made = [];
    for (const piece of pieces) {
      insertLayer(tabId, piece.key, { params: piece.params, transform: layer.transform });
      made.push(figure.layers.length - 1);
    }
    weldUnits(figure, pieces, made);
  });

} // end breakApartLayer


/* weldUnits(figure, pieces, made): a piece with a unit number (decompose's unit) is welded to the other pieces of
   its unit at every end they share, so the unit moves as one (Barry, 12 December: break apart along radial lines;
   the Inverse Star unit is the radial wedge at one node). Pieces with no unit are left free, as before. Pieces of
   different units are never welded. The shared ends are found by their coordinates, before any move. */
function weldUnits(figure, pieces, made) {
  for (let a = 0; a < pieces.length; a++) {
    for (let b = a + 1; b < pieces.length; b++) {
      if (pieces[a].unit === undefined || pieces[a].unit !== pieces[b].unit) continue;
      for (const endA of Object.keys(END_HANDLE)) {
        for (const endB of Object.keys(END_HANDLE)) {
          const pa = pieces[a].params[endA];
          const pb = pieces[b].params[endB];
          if (Math.abs(pa.x - pb.x) > SAME_PLACE || Math.abs(pa.y - pb.y) > SAME_PLACE) continue;
          const nA = handleNumber(figure, made[a], END_HANDLE[endA]);
          const nB = handleNumber(figure, made[b], END_HANDLE[endB]);
          if (nA !== null && nB !== null) createOrJoinWeld(figure, nA, nB);
        }
      }
    }
  }
} // end weldUnits

/* handleNumber(figure, layerIndex, h): the point number of handle h of a layer, or null. */
function handleNumber(figure, layerIndex, h) {
  const p = figure.points.find((q) => q.layer === layerIndex && q.kind === "handle" && q.h === h);
  return p ? p.n : null;
} // end handleNumber

// end figureBreakApart.js
