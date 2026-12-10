/* figureBreakApart.js
   ============================================================
   Figures Tab -- Break Apart (Phase 7c)
   ============================================================
   Role:
     Replaces a layer's object with its pieces, each a layer of its
     own. Moved here from figureLayers.js (2026-11-01). Since 9 December
     the pieces are welded where their handles meet (Barry: they come
     apart as separate Parabolas, still joined; unweld what you want).

   Exports:
     canBreakApart(tabId)
     breakApartLayer(tabId)
   ============================================================ */

import { insertLayer } from "./figureLayers.js";
import { rememberForUndo, holdUndo } from "./figureUndo.js";
import { weldHandleDrop } from "./figureWelds.js";
import { EPS } from "./figureWeldModel.js";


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
   Then the pieces are welded wherever their handles meet (an Inverse
   Star's centre and nodes, a Regular Polygon's corners). All of it is one
   undo step.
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
    const firstPiece = figure.layers.length;
    for (const piece of pieces) {
      insertLayer(tabId, piece.key, { params: piece.params, transform: layer.transform });
    }
    weldMeetingHandles(tabId, firstPiece);
  });

} // end breakApartLayer

// end figureBreakApart.js


/* weldMeetingHandles: welds the handles of the layers from firstPiece on wherever a handle of one sits on a
   handle of another, as if it had been dropped there (weldHandleDrop). The pieces share one transform, so
   their handles can be compared where they are kept. */
function weldMeetingHandles(tabId, firstPiece) {
  const ts = uiState.figures.tabs[tabId];
  const last = ts.figure.layers.length;
  const handlesOf = (li) => ts.instances[li]?.params?.points || [];
  const meetsAnother = (li, pt) => {
    for (let other = firstPiece; other < last; other++) {
      if (other === li) continue;
      if (handlesOf(other).some((q) => Math.hypot(q.x - pt.x, q.y - pt.y) <= EPS)) return true;
    }
    return false;
  };
  for (let li = firstPiece; li < last; li++) {
    handlesOf(li).forEach((pt, h) => {
      if (meetsAnother(li, pt)) weldHandleDrop(tabId, li, h);
    });
  }
} // end weldMeetingHandles
