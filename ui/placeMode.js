/* placeMode.js
   ============================================================
   Place mode: the buttons and the readout (28 December 2026, worklist item 231)
   ============================================================
   Role:
     Barry's mode for putting points exactly. The Place button (beside - + Fit)
     turns it on: the view as it is now is kept, and a selected handle, green
     point or weld is centred at the greatest zoom. Done turns it off and puts
     the kept view back. While it is on, the strip across the top of the canvas
     says what is selected: its layer and place on it, its position to 0.01 px,
     the welds there and whether each is met, and the zoom. The zoom, the kept
     view, the marker size and the arrow keys' step are in ui/canvasView.js;
     this file is the buttons, the readout and the redraw that follows a zoom.

   The readout is worked out from state (the interactor's selected handle,
   tabState.selectedPoint, figure.points and figure.welds), never read from the
   page. It is refreshed on every animation frame while the mode is on, so a
   selection or a drag shows at once without each of them having to say so.

   Exports:
     installPlaceMode()   wires the two buttons and the "placechange" event, once at start-up (main.js)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { isPlacing, enterPlace, leavePlace, markScale } from "/ui/canvasView.js";
import { selectedHandle, refreshInteractor } from "/ui/interactor.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";
import { redrawFigure } from "/ui/figures/figureDraw.js";
import { pointByN, weldOf } from "/ui/figures/figureWeldModel.js";
import { layerWords, pointWords, weldWords, weldStateWords } from "/ui/figures/figureWeldNames.js";


/* selectedSpot: what is selected, as { x, y, words, point } in canvas pixels, or null for nothing.
   point is the figure's point record when there is one (a weld's member, a green point, a welded handle). */
function selectedSpot() {
  const tabId    = onScreenEditorId();
  const tabState = tabId ? uiState.figures.tabs[tabId] : null;

  // A green point or a weld, selected on the figure.
  if (tabState && tabState.selectedPoint !== null && tabState.selectedPoint !== undefined) {
    const point = pointByN(tabState.figure, tabState.selectedPoint);
    if (point) return { x: point.x, y: point.y, words: pointWords(tabState, point), point };
  }

  // A handle of the armed object.
  const handle = selectedHandle();
  if (!handle) return null;
  if (!tabState) return { x: handle.x, y: handle.y, words: "handle " + (handle.index + 1), point: null };

  const figure = tabState.figure;
  const layer  = figure.activeLayer;
  const point  = figure.points.find((p) => p.kind === "handle" && p.layer === layer && p.h === handle.index) || null;
  const words  = layerWords(figure, layer) + ", handle " + (handle.index + 1);
  return { x: handle.x, y: handle.y, words, point };
} // end selectedSpot


/* stripText: the readout for the strip. */
function stripText() {
  const spot = selectedSpot();
  const zoom = (1 / markScale()).toFixed(1) + "x";
  if (!spot) return "Place mode · nothing selected: click a handle or a green point · zoom " + zoom;

  let text = spot.words + " · x " + spot.x.toFixed(2) + ", y " + spot.y.toFixed(2);

  const tabId = onScreenEditorId();
  if (tabId && spot.point) {
    const figure = uiState.figures.tabs[tabId].figure;
    const weld   = weldOf(figure, spot.point.n);
    if (weld) text += " · weld (" + weldStateWords(figure, weld) + "): " + weldWords(uiState.figures.tabs[tabId], weld);
  }
  return text + " · zoom " + zoom;
} // end stripText


/* showStrip: puts the readout in the strip, and keeps doing so on each animation frame while the mode is on. */
function showStrip() {
  const strip = document.getElementById("placeStrip");
  if (!strip || !isPlacing()) return;
  const text = stripText();
  if (strip.textContent !== text) strip.textContent = text;
  requestAnimationFrame(showStrip);
} // end showStrip


/* redrawMarkers: draws the handles, and the figure if one is showing, again, so the markers take the size
   markScale now says (a zoom, or entering or leaving the mode, changes it). */
function redrawMarkers() {
  refreshInteractor();
  const tabId = onScreenEditorId();
  if (tabId) redrawFigure(tabId);
} // end redrawMarkers


/* showPlaceParts: the mode's buttons and strip as the state says (Place when off; Done and the strip when on). */
function showPlaceParts() {
  const placing = isPlacing();
  showElement(document.getElementById("canvasPlace"), !placing, "");
  showElement(document.getElementById("canvasPlaceDone"), placing, "");
  showElement(document.getElementById("placeStrip"), placing, "block");
  if (placing && !uiState.canvasView.place.watching) {
    uiState.canvasView.place.watching = true;    // one refresh loop only, however often the zoom changes
    showStrip();
  }
} // end showPlaceParts


/* installPlaceMode: wires the Place and Done buttons, and the redraw after the mode or its zoom changes. */
export function installPlaceMode() {
  document.getElementById("canvasPlace").addEventListener("click", () => {
    enterPlace(selectedSpot());
  });
  document.getElementById("canvasPlaceDone").addEventListener("click", leavePlace);
  window.addEventListener("placechange", () => {
    showPlaceParts();
    redrawMarkers();
  });
  showPlaceParts();
} // end installPlaceMode
