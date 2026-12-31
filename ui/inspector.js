/* ===========================================================
   inspector.js
   -----------------------------------------------------------
   The Inspector (newGUI branch, 29 December 2026): a pane at the right of
   the canvas on a figure. It takes the place of Place mode's strip and
   the floating Show welds panel, which are now parts of it:
     Selected   what is selected (handle, green point or weld): its layer
                and place on it, its position to 0.01 px, the weld there
                and whether it is met; in Place mode also the zoom
     actions    Delete, for a selected green point or weld
     Welds      the list of the figure's welds (ui/figures/figureWeldPanel.js,
                opened with the Show button or Figures Commands > Show welds)
   The readout is worked out from state (the interactor's selected handle,
   tabState.selectedPoint, figure.points and figure.welds), never read from
   the page. While a figure is on screen it is refreshed on every animation
   frame, so a selection or a drag shows without each of them having to say so.
   The same loop keeps the tool palette and the Weld tab of the controls in step (ui/toolPalette.js).
   The Welds list and its Show button are in the Weld tab (next to Vary), not here: worklist item 242.
   The elements are declared in index.html (#inspector, ...); the selection readout, #selectionReadout, is in the caption row.

   Exports:
     installInspector()    starts the refresh loop; called once from main.js
     selectedSpot()        what is selected: { x, y, words, point } in canvas pixels, or null
     selectionText(spot, placing, zoom)   the readout for a selection (apart so a test can read it)
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { isPlacing, markScale } from "/ui/canvasView.js";
import { selectedHandle } from "/ui/interactor.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";
import { pointByN, weldOf } from "/ui/figures/figureWeldModel.js";
import { layerWords, pointWords, weldWords, weldStateWords, howWords } from "/ui/figures/figureWeldNames.js";
import { deleteSelected } from "/ui/figures/figurePointer.js";
import { toggleWeldPanel } from "/ui/figures/figureWeldPanel.js";
import { refreshToolPalette } from "/ui/toolPalette.js";


/* selectedSpot: what is selected, as { x, y, words, point } in canvas pixels, or null for nothing.
   point is the figure's point record when there is one (a weld's member, a green point, a welded handle). */
export function selectedSpot() {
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


/* selectionText: the readout for the Selected section. */
export function selectionText(spot, placing, zoom) {
  const tail = placing ? " · zoom " + zoom : "";
  if (!spot) return (placing ? "Place mode · " : "") + "nothing selected: click a handle or a green point" + tail;

  let text = spot.words + " · x " + spot.x.toFixed(2) + ", y " + spot.y.toFixed(2);
  const tabId = onScreenEditorId();
  if (tabId && spot.point) {
    const figure = uiState.figures.tabs[tabId].figure;
    const weld   = weldOf(figure, spot.point.n);
    if (weld) text += " · weld (" + weldStateWords(figure, weld) + "): " + weldWords(uiState.figures.tabs[tabId], weld);
  }
  return text + tail;
} // end selectionText


/* weldSummaryText: the Weld tab's count line: how many welds the figure has, how many are broken and how many pinned. */
function weldSummaryText(figure) {
  const welds = figure.welds || [];
  const broken = welds.filter((weld) => weldStateWords(figure, weld) === "broken").length;
  const pinned = welds.filter((weld) => weld.pinned === true).length;
  return welds.length + (welds.length === 1 ? " weld" : " welds") + " · " + broken + " broken · " + pinned + " pinned";
} // end weldSummaryText


/* weldSelectedText: the Weld tab's detail of the selected weld: its points, whether it is met, how it was made, whether it is pinned. */
function weldSelectedText(tabState) {
  const figure = tabState.figure;
  const n = tabState.selectedPoint;
  const weld = (n === null || n === undefined) ? null : weldOf(figure, n);
  if (!weld) return "No weld selected: click a weld, or a row of the list.";
  return "Selected weld: " + weldWords(tabState, weld) + "\n" +
         weldStateWords(figure, weld) + " · made by " + howWords(weld.how) + " · " + (weld.pinned ? "pinned" : "not pinned") +
         " · " + weld.members.length + " points";
} // end weldSelectedText


/* refreshInspector: shows the pane when a figure is on screen, and puts the readout, the Delete button's state
   and the Show or Hide of the welds list as the state says. Then asks for the next frame. */
function refreshInspector() {
  const tabId = onScreenEditorId();
  const pane = document.getElementById("inspector");
  showElement(pane, !!tabId, "flex");
  refreshToolPalette();
  if (tabId) {
    // The readout lives in the caption row (made by addCaptionTools in figuresNav.js); it is absent for a moment while the row is rebuilt.
    const strip = document.getElementById("selectionReadout");
    const text = selectionText(selectedSpot(), isPlacing(), (1 / markScale()).toFixed(1) + "x");
    if (strip && strip.textContent !== text) {
      strip.textContent = text;
      strip.title = text;
    }

    const tabState = uiState.figures.tabs[tabId];
    const picked = tabState.selectedPoint !== null && tabState.selectedPoint !== undefined && !!pointByN(tabState.figure, tabState.selectedPoint);
    document.getElementById("inspectorDelete").disabled = !picked;

    const toggle = document.getElementById("inspectorWeldsToggle");
    const word = uiState.figures.weldPanel.open ? "Hide" : "Show";
    if (toggle.textContent !== word) toggle.textContent = word;

    // The Weld tab's two lines (the tab is in the controls; its contents are parked when it is not on screen).
    const summary = document.getElementById("weldSummary");
    const summaryText = weldSummaryText(tabState.figure);
    if (summary.textContent !== summaryText) summary.textContent = summaryText;
    const selected = document.getElementById("weldSelected");
    const selectedText = weldSelectedText(tabState);
    if (selected.textContent !== selectedText) selected.textContent = selectedText;
  }
  requestAnimationFrame(refreshInspector);
} // end refreshInspector


/* installInspector: wires the buttons and starts the refresh loop. Once. */
export function installInspector() {
  const del = document.getElementById("inspectorDelete");
  if (!del || del.dataset.wired === "yes") return;
  del.dataset.wired = "yes";
  del.addEventListener("click", () => {
    const tabId = onScreenEditorId();
    if (tabId) deleteSelected(tabId);
  });
  document.getElementById("inspectorWeldsToggle").addEventListener("click", toggleWeldPanel);
  refreshInspector();
} // end installInspector
