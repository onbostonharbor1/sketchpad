/* ui/figures/figurePlaceLine.js
   ============================================================
   Figures Tab -- Draw a Line where you want it (worklist 59)
   ============================================================
   Role:
     The pencil key of the tool row arms it; the next press and drag
     on the canvas draws a Line from the press to the release. An end
     that lands on a handle (within the weld snap radius) is welded to
     it, by the same rules as a handle dropped there. One Line per
     press of the key; Esc, or the key again, cancels. The whole Line,
     welds included, is one undo step. A click without a drag makes
     nothing and leaves the key armed.

     figurePointer.js hands the press, moves and release here.

   Exports:
     setPlacingLine(on)
     placeStart(tabId, at), placeMove(tabId, drag, at), placeEnd(tabId, drag, at)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { insertLayer } from "./figureLayers.js";
import { redrawFigure } from "./figureDraw.js";
import { weldHandleDrop } from "./figureWelds.js";
import { undoFigure } from "./figureUndo.js";
import { showWeldNotice } from "./figurePointer.js";

// A drag shorter than this, in canvas pixels, is a click.
const SHORTEST = 5;


/* setPlacingLine: arms or disarms, and shows it on the pencil key. */
export function setPlacingLine(on) {
  uiState.figures.placingLine = !!on;
  document.getElementById("figureLineKey")?.setAttribute("aria-pressed", String(!!on));
} // end setPlacingLine


/* setEnds: gives the new Line its two ends and draws the figure. */
function setEnds(tabId, layerIndex, from, to) {
  const instance = uiState.figures.tabs[tabId].instances[layerIndex];
  const points = instance.params.points;
  points[0].x = from.x; points[0].y = from.y;
  points[1].x = to.x;   points[1].y = to.y;
  instance.update(instance.params);       // the middle handle follows
  redrawFigure(tabId);
} // end setEnds


/* placeStart: a new Line with both ends at the press; returns the drag figurePointer.js keeps. */
export function placeStart(tabId, at) {
  insertLayer(tabId, "drawLine");         // one undo step; a new layer is not moved or turned
  const layerIndex = uiState.figures.tabs[tabId].figure.layers.length - 1;
  setEnds(tabId, layerIndex, at, at);
  return { tabId, mode: "place", layer: layerIndex, from: { x: at.x, y: at.y } };
} // end placeStart


/* placeMove: the far end follows the mouse. */
export function placeMove(tabId, drag, at) {
  setEnds(tabId, drag.layer, drag.from, at);
} // end placeMove


/* placeEnd: the release. Welds each end that is on a handle; a click makes nothing. */
export function placeEnd(tabId, drag, at) {
  if (Math.hypot(at.x - drag.from.x, at.y - drag.from.y) < SHORTEST) {
    undoFigure(tabId);                    // takes the Line out again
    return;
  }
  setEnds(tabId, drag.layer, drag.from, at);
  setPlacingLine(false);
  const results = [0, 1].map((h) => weldHandleDrop(tabId, drag.layer, h)).filter(Boolean);
  if (results.length) showWeldNotice(results.map((r) => r.message).join(" "));
  redrawFigure(tabId);
} // end placeEnd
