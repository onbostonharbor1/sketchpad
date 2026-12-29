/* figureWeldPanel.js
   ============================================================
   Figures Tab -- the Show welds panel (28 December 2026, worklist item 232)
   ============================================================
   Role:
     A panel that lists the welds of the
     figure showing, one row each: the points welded (the layer, as the layer
     menu names it, and the nail or handle), whether the weld is met or broken,
     and how it was made (weld.how, howWords in figureWeldNames.js). It is
     opened and closed by Figures Commands > Show welds, or its own x. Since newGUI it sits in the Weld tab of the controls
   (item 242), and opening it brings that tab forward.

       A click on a row selects that weld in the figure (its black ring shows).
       Delete, with a row selected or its Delete button, removes the weld
       (deleteSelected in figurePointer.js: one undo step, and a pinned weld is
       refused).
       A weld of three or more points lists its points beneath it, each with a
       Remove button that takes that one point out of the weld (one undo step).
       Selecting a weld in the figure, by a click on it, selects its row.

     The panel is made again whenever the figure is redrawn (redrawFigure sends
     "figureredrawn"), which every weld, move, undo and redo ends in, so it is
     always as the figure is. Several redraws in one frame make it once.

   State: uiState.figures.weldPanel { open, queued }. The panel's place is
   #weldPanel in index.html.

   Exports:
     installWeldPanel()      listens for the redraw, once at start-up (main.js)
     toggleWeldPanel()       Figures Commands > Show welds
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { onScreenEditorId } from "./figureHost.js";
import { redrawFigure } from "./figureDraw.js";
import { weldIsMet } from "./figureWeldModel.js";
import { howWords, weldWords, pointWords, weldStateWords } from "./figureWeldNames.js";
import { deleteSelected, showWeldNotice } from "./figurePointer.js";
import { deletePoint, refreshPoints } from "./figurePoints.js";
import { rememberForUndo } from "./figureUndo.js";
import { clearInteractorSelection } from "/ui/interactor.js";


/* textElement: a new element of the given kind holding plain text. */
function textElement(kind, text, className = "") {
  const element = document.createElement(kind);
  element.textContent = text;
  if (className) element.className = className;
  return element;
} // end textElement


/* buttonElement: a small button with a label, a hint and what it does when pressed. The press does not
   reach the row under it. */
function buttonElement(label, hint, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.title = hint;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    action();
  });
  return button;
} // end buttonElement


/* selectWeld: selects the weld in the figure, so its ring shows and Delete and the arrow keys are its. */
function selectWeld(tabId, weld) {
  const tabState = uiState.figures.tabs[tabId];
  tabState.selectedPoint    = weld.members[0].n;
  tabState.centroidSelected = false;
  clearInteractorSelection();
  redrawFigure(tabId);
} // end selectWeld


/* deleteWeld: removes the weld, as Delete does on a selected weld. */
function deleteWeld(tabId, weld) {
  const tabState = uiState.figures.tabs[tabId];
  tabState.selectedPoint = weld.members[0].n;
  if (deleteSelected(tabId)) redrawFigure(tabId);
} // end deleteWeld


/* removeMember: takes one point out of a weld of three or more (the weld stays, with the others). */
function removeMember(tabId, weld, point) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  if (weld.pinned) {
    showWeldNotice("This weld is pinned: it cannot be taken apart.");
    return;
  }
  rememberForUndo(tabId);
  deletePoint(figure, point.n);
  refreshPoints(tabState);
  tabState.selectedPoint = null;
  showWeldNotice("Point removed from the weld.");
  redrawFigure(tabId);
} // end removeMember


/* weldRow: the row for one weld: a line naming its points, a line saying met or broken and how it was made,
   its Delete button, and, for three or more points, one line per point with Remove. */
function weldRow(tabId, weld, number) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const selected = weld.members.some((member) => member.n === tabState.selectedPoint);

  const row = document.createElement("div");
  row.className = "weld-row" + (selected ? " selected" : "") + (weldIsMet(figure, weld) ? "" : " broken");
  row.tabIndex = 0;
  row.addEventListener("click", () => selectWeld(tabId, weld));
  row.addEventListener("keydown", (event) => {
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      deleteWeld(tabId, weld);
    }
  });

  row.appendChild(textElement("div", number + ". " + weldWords(tabState, weld), "weld-points"));

  const second = document.createElement("div");
  second.className = "weld-state";
  second.appendChild(textElement("span", weldStateWords(figure, weld) + " · made by " + howWords(weld.how) + (weld.pinned ? " · pinned" : "")));
  second.appendChild(buttonElement("Delete", "Remove this weld (Ctrl+Z brings it back)", () => deleteWeld(tabId, weld)));
  row.appendChild(second);

  if (weld.members.length >= 3) {
    for (const member of weld.members) {
      const point = figure.points.find((p) => p.n === member.n);
      if (!point) continue;
      const line = document.createElement("div");
      line.className = "weld-member";
      line.appendChild(textElement("span", pointWords(tabState, point)));
      line.appendChild(buttonElement("Remove", "Take just this point out of the weld", () => removeMember(tabId, weld, point)));
      row.appendChild(line);
    }
  }
  return row;
} // end weldRow


/* showPanel: makes the panel's content again from the figure showing. */
function showPanel() {
  const state = uiState.figures.weldPanel;
  state.queued = false;

  const panel = document.getElementById("weldPanel");
  if (!panel) return;
  const tabId = onScreenEditorId();
  if (!state.open || !tabId) {
    showElement(panel, false);
    return;
  }

  const figure = uiState.figures.tabs[tabId].figure;
  const welds  = figure.welds || [];
  const heading = document.createElement("div");
  heading.className = "weld-heading";
  heading.appendChild(textElement("strong", welds.length === 1 ? "1 weld" : welds.length + " welds"));
  heading.appendChild(buttonElement("x", "Close the list of welds", toggleWeldPanel));

  const content = [heading];
  if (welds.length === 0) content.push(textElement("div", "No welds in this figure.", "weld-none"));
  welds.forEach((weld, index) => content.push(weldRow(tabId, weld, index + 1)));
  panel.replaceChildren(...content);
  showElement(panel, true, "block");

  const selectedRow = panel.querySelector(".weld-row.selected");
  if (selectedRow) selectedRow.scrollIntoView({ block: "nearest" });
} // end showPanel


/* queuePanel: asks for the panel to be made again on the next animation frame (once, however many redraws). */
function queuePanel() {
  const state = uiState.figures.weldPanel;
  if (!state.open || state.queued) return;
  state.queued = true;
  requestAnimationFrame(showPanel);
} // end queuePanel


/* toggleWeldPanel: opens the panel, or closes it if it is open. */
export function toggleWeldPanel() {
  const state = uiState.figures.weldPanel;
  state.open = !state.open;
  showPanel();
  // The list is in the Weld tab of the controls: opening it brings that tab forward.
  if (state.open) {
    const tab = document.querySelector('.ctrl-tab[data-tab="weld"]');
    if (tab) tab.click();
  }
} // end toggleWeldPanel


/* installWeldPanel: the panel follows the figure: made again after each redraw. */
export function installWeldPanel() {
  window.addEventListener("figureredrawn", queuePanel);
} // end installWeldPanel
