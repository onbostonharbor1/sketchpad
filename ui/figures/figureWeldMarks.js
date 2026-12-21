/* figureWeldMarks.js
   ============================================================
   Figures Tab -- Weld Discs and the Small Plus (Phase 8; Phase A4)
   ============================================================
   Role:
     Draws one disc per weld on the main canvas, and the small plus
     that shows which nail the mouse is on.

   The weld disc (Phase A4, Barry 2026-12-05: "the disc used
   previously can be the indicator"): dark, with a white rim, red while
   the weld's members have come apart. The selected weld has a black
   ring outside it. A handle in the weld is drawn over it on the
   interaction layer (a red dot in a dark ring).

   A weld to a template (a weld template's point; TP5, Barry 9 December)
   is one-way -- the template never follows what is welded to it -- and
   its mark says so: a square instead of a disc, same colours, so it
   reads as "held by the frame".
   The weld ring (20 December, worklist item 16): while a handle is
   dragged, a dashed ring round the handle it would weld to if released
   now (tabState.weldRing, set by the drag's snap hook in figureLayers.js,
   cleared on release).
   The small plus (until Phase A4 it was the weld mark): it marks a
   nail -- the one under the mouse, where a click would put a green
   point, and the one a dragged point will land on. It goes on the
   "nodes" overlay canvas (canvasLayerManager.js), which nothing else in
   Figures uses, so it can come and go without redrawing the figure.

   Exports:
     drawWeldMarks(tabState)
     drawWeldRing(tabState)
     showPlus(x, y), clearPlus()
     WELD_DISC_RADIUS()
   ============================================================ */

import { canvasLayerManager } from "/ui/canvasLayerManager.js";
import { weldPlace, weldIsMet, weldKey } from "./figureWeldModel.js";
import { setting } from "/ui/settings.js";

export const WELD_DISC_RADIUS = () => setting("weldDiscSize");  // Utilities > Settings (S11); default 9
const WELD_COLOR   = "#333333";
const UNMET_COLOR  = "#d00000";
const SELECT_GAP   = 4;     // the selected weld's black ring, outside the disc
const RING_GAP     = 5;     // the weld ring during a drag, outside a disc's size
const PLUS_HALO    = () => setting("plusSize") + 1;    // the small plus: its white backing (8 until S36, 6 December)  // Utilities > Settings (S11); default 11
const PLUS_ARM     = () => setting("plusSize");    // and its arms (7 until S36), the size the old weld mark was  // Utilities > Settings (S11); default 10


/* ============================================================
   drawWeldMarks(tabState)
   ------------------------------------------------------------
   One disc per weld, at its first member's spot (all of a whole
   weld's members are there). A weld none of whose layers is visible
   is not drawn. Figured fresh every call, nothing is stored.
   ============================================================ */
export function drawWeldMarks(tabState) {

  const figure = tabState.figure;
  if (!figure.welds || !figure.welds.length) return;

  ctx.save();
  for (const weld of figure.welds) {
    if (weld.invisible) continue;          // a centre template's weld (13 December, item 2): nothing is drawn
    const at = weldPlace(figure, weld);
    if (!at) continue;
    const visible = weld.members.some((m) => figure.layers[m.layer]?.visible && !figure.layers[m.layer]?.deleted);
    if (!visible) continue;

    const toTemplate = weld.members.some((m) => figure.layers[m.layer]?.role === "template");
    const r = WELD_DISC_RADIUS();
    ctx.beginPath();
    if (toTemplate) ctx.rect(at.x - r * 0.85, at.y - r * 0.85, r * 1.7, r * 1.7);   // TP5: one-way
    else ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    // Broken lock (SV1, 15 December; Barry's WL2): the solver could not meet this weld. Red, with an
    // open padlock drawn on it in white.
    const broken = !weldIsMet(figure, weld, setting("solverTolerance"));
    ctx.fillStyle   = broken ? UNMET_COLOR : WELD_COLOR;
    ctx.fill();
    ctx.lineWidth   = 1.5;
    ctx.strokeStyle = "white";
    ctx.stroke();
    if (broken) {
      // The open padlock: its body, the left side of the shackle and the shackle's arch,
      // and a short stroke at the right where the shackle has come open.
      ctx.beginPath();
      ctx.rect(at.x - r * 0.5, at.y, r, r * 0.55);                       // the body
      ctx.moveTo(at.x - r * 0.36, at.y);
      ctx.lineTo(at.x - r * 0.36, at.y - r * 0.3);                       // the shackle's left side
      ctx.arc(at.x, at.y - r * 0.3, r * 0.36, Math.PI, 2 * Math.PI);      // its arch
      ctx.moveTo(at.x + r * 0.4, at.y - r * 0.16);
      ctx.lineTo(at.x + r * 0.7, at.y - r * 0.4);                         // sprung open
      ctx.lineWidth = 2;
      ctx.strokeStyle = "white";
      ctx.stroke();
    }

    // some(...) is true if the test holds for any member.
    if (weld.members.some((m) => m.n === tabState.selectedPoint)) {
      // A purple ring round each member's own point: a broken weld's members can be apart.
      for (const member of weld.members) {
        const memberPoint = figure.points.find(point => point.n === member.n);
        if (!memberPoint || !figure.layers[member.layer]?.visible) continue;
        ctx.beginPath();
        ctx.arc(memberPoint.x, memberPoint.y, r + SELECT_GAP + 3, 0, Math.PI * 2);
        ctx.strokeStyle = "#903ca6";
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(at.x, at.y, WELD_DISC_RADIUS() + SELECT_GAP, 0, Math.PI * 2);
      ctx.lineWidth   = 1.5;
      ctx.strokeStyle = "black";
      ctx.stroke();
    }
  }
  ctx.restore();

} // end drawWeldMarks


/* drawWeldRing(tabState): the dashed ring round the handle a dragged handle would weld to if it were
   released now (tabState.weldRing, { x, y }, or null when it would weld to nothing). */
export function drawWeldRing(tabState) {
  const ring = tabState.weldRing;
  if (!ring) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ring.x, ring.y, WELD_DISC_RADIUS() + RING_GAP, 0, Math.PI * 2);
  ctx.setLineDash([4, 3]);
  ctx.lineWidth   = 2;
  ctx.strokeStyle = WELD_COLOR;
  ctx.stroke();
  ctx.restore();
} // end drawWeldRing


/* ============================================================
   showPlus(x, y) / clearPlus()
   ------------------------------------------------------------
   The small plus on the "nodes" overlay canvas: a black plus on a
   white backing, at (x, y) in canvas pixels. Only one at a time.
   ============================================================ */
export function showPlus(x, y) {
  const canvas = canvasLayerManager.get("nodes");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.beginPath();
  c.arc(x, y, PLUS_HALO(), 0, Math.PI * 2);
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.fill();
  c.lineWidth   = 2;
  c.strokeStyle = "#000000";
  c.beginPath();
  c.moveTo(x - PLUS_ARM(), y); c.lineTo(x + PLUS_ARM(), y);
  c.moveTo(x, y - PLUS_ARM()); c.lineTo(x, y + PLUS_ARM());
  c.stroke();
  c.restore();
} // end showPlus

/* clearPlus: clear the temporary weld indicator from the nodes overlay. */
export function clearPlus() {
  const canvas = canvasLayerManager.get("nodes");
  if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
} // end clearPlus

// end figureWeldMarks.js
