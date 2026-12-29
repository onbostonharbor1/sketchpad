/* placeMode.js
   ============================================================
   Place mode: the buttons and the readout (28 December 2026, worklist item 231)
   ============================================================
   Role:
     Barry's mode for putting points exactly. The Place button (beside - + Fit)
     turns it on: the view as it is now is kept, and a selected handle, green
     point or weld is centred at the greatest zoom. Done turns it off and puts
     the kept view back. While it is on, the Inspector (ui/inspector.js, since the newGUI branch) adds
     the zoom to what it says about the selection: its layer and place on it, its position to 0.01 px,
     the welds there and whether each is met, and the zoom. The zoom, the kept
     view, the marker size and the arrow keys' step are in ui/canvasView.js;
     this file is the buttons and the redraw that follows a zoom.

   
   Exports:
     installPlaceMode()   wires the two buttons and the "placechange" event, once at start-up (main.js)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { isPlacing, enterPlace, leavePlace, markScale } from "/ui/canvasView.js";
import { refreshInteractor } from "/ui/interactor.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";
import { redrawFigure } from "/ui/figures/figureDraw.js";
import { selectedSpot } from "/ui/inspector.js";


/* redrawMarkers: draws the handles, and the figure if one is showing, again, so the markers take the size
   markScale now says (a zoom, or entering or leaving the mode, changes it). */
function redrawMarkers() {
  refreshInteractor();
  const tabId = onScreenEditorId();
  if (tabId) redrawFigure(tabId);
} // end redrawMarkers


/* showPlaceParts: the mode's buttons as the state says (Place when off; Done when on). The readout is the Inspector's (ui/inspector.js). */
function showPlaceParts() {
  const placing = isPlacing();
  showElement(document.getElementById("canvasPlace"), !placing, "");
  showElement(document.getElementById("canvasPlaceDone"), placing, "");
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
