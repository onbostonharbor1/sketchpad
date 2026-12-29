/* ===========================================================
   figureLibrary.js
   -----------------------------------------------------------
   The Library (newGUI branch, 29 December 2026). It is not a pane any more: the
   Insert key in the Figures row opens it as a panel under the key (worklist items
   238 to 240). The panel lists the groups of Insert Object (Shapes, Curves, then
   the Draw categories; insertableGroups in figureLayers.js), one label each.
   Holding the mouse over a label, or pressing it, shows beside the panel the
   pictures of that group's objects (the Draw thumbnails, as the old Insert panel
   showed them; a > beside a picture lists the object's saved settings). A click on
   a picture inserts the object as a new layer of the figure on show and closes the
   panel. Escape, or a click anywhere outside the panel, closes it without inserting.
   The panel and its picture flyout are declared in index.html (#libraryPanel,
   #libraryFlyout). What is open is in uiState.libraryPanel.

   Exports:
     installLibrary()          wires the Escape key and the outside click; once, from main.js
     openLibrary(tabId)        opens the panel under the Insert key (a second press closes it)
     closeLibrary()            closes the panel and its flyout
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { insertableGroups, insertLayer } from "./figureLayers.js";
import { addCells, addSettingsButtons } from "./figureInsertPanel.js";
import { reportError } from "/ui/errorReport.js";

const HOVER_DELAY = 150;       // ms the mouse rests on a label before its pictures show
const LEAVE_DELAY = 300;       // ms after the mouse leaves label and flyout before the flyout goes


/* clearTimer: stops the pending show or hide of the flyout. */
function clearTimer() {
  if (uiState.libraryPanel.timer !== null) clearTimeout(uiState.libraryPanel.timer);
  uiState.libraryPanel.timer = null;
} // end clearTimer


/* closeLibrary: closes the panel and its flyout. */
export function closeLibrary() {
  clearTimer();
  uiState.libraryPanel.open = false;
  uiState.libraryPanel.group = null;
  showElement(document.getElementById("libraryFlyout"), false);
  showElement(document.getElementById("libraryPanel"), false);
} // end closeLibrary


/* hideFlyoutSoon: the flyout goes a moment after the mouse has left both the label and the flyout. */
function hideFlyoutSoon() {
  clearTimer();
  uiState.libraryPanel.timer = setTimeout(() => {
    uiState.libraryPanel.timer = null;
    uiState.libraryPanel.group = null;
    showElement(document.getElementById("libraryFlyout"), false);
  }, LEAVE_DELAY);
} // end hideFlyoutSoon


/* showFlyout: the pictures of one group's objects, beside the panel, level with its label. */
function showFlyout(group, label, tabId) {
  clearTimer();
  if (uiState.libraryPanel.group === group.title) return;
  uiState.libraryPanel.group = group.title;
  const flyout = document.getElementById("libraryFlyout");
  flyout.textContent = "";
  const size = uiState.thumbnails.size;
  const grid = document.createElement("div");
  grid.className = "library-grid";
  flyout.appendChild(grid);
  addCells(grid, group.objects, tabId, size, (key) => { insertLayer(tabId, key); closeLibrary(); });
  addSettingsButtons(grid, tabId).catch((err) => reportError("Library: find the saved settings", err));
  const panel = document.getElementById("libraryPanel").getBoundingClientRect();
  const row = label.getBoundingClientRect();
  flyout.style.left = (panel.right + 4) + "px";
  flyout.style.top = Math.max(row.top - 6, 4) + "px";
  showElement(flyout, true, "block");
} // end showFlyout


/* buildPanel: one label for each group. */
function buildPanel(tabId) {
  const panel = document.getElementById("libraryPanel");
  panel.textContent = "";
  const heading = document.createElement("div");
  heading.className = "library-heading";
  heading.textContent = "INSERT AN OBJECT";
  panel.appendChild(heading);
  for (const group of insertableGroups()) {
    const label = document.createElement("div");
    label.className = "library-label";
    label.textContent = group.title + "  \u25B8";
    label.title = "Show the " + group.title + " objects";
    label.addEventListener("mouseenter", () => {
      clearTimer();
      uiState.libraryPanel.timer = setTimeout(() => showFlyout(group, label, tabId), HOVER_DELAY);
    });
    label.addEventListener("mouseleave", hideFlyoutSoon);
    label.addEventListener("click", () => showFlyout(group, label, tabId));
    panel.appendChild(label);
  }
} // end buildPanel


/* openLibrary: opens the panel under the Insert key; pressing the key again closes it. */
export function openLibrary(tabId) {
  if (uiState.libraryPanel.open) { closeLibrary(); return; }
  buildPanel(tabId);
  const panel = document.getElementById("libraryPanel");
  const key = document.getElementById("figureInsertPictures").getBoundingClientRect();
  panel.style.left = key.left + "px";
  panel.style.top = (key.bottom + 4) + "px";
  showElement(panel, true, "block");
  uiState.libraryPanel.open = true;
  uiState.libraryPanel.group = null;
} // end openLibrary


/* installLibrary: Escape and a click outside close the panel. Once. */
export function installLibrary() {
  const flyout = document.getElementById("libraryFlyout");
  if (flyout.dataset.wired === "yes") return;
  flyout.dataset.wired = "yes";
  flyout.addEventListener("mouseenter", clearTimer);
  flyout.addEventListener("mouseleave", hideFlyoutSoon);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && uiState.libraryPanel.open) closeLibrary();
  });
  document.addEventListener("mousedown", (e) => {
    if (!uiState.libraryPanel.open) return;
    const inside = e.target.closest("#libraryPanel, #libraryFlyout, #figureInsertPictures");
    if (!inside) closeLibrary();
  });
} // end installLibrary

// end figureLibrary.js
