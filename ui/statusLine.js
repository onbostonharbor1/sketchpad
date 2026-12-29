/* ===========================================================
   statusLine.js
   -----------------------------------------------------------
   The status line under the canvas (newGUI branch, 29 December 2026):
     hint     what the pointer and keys can do in the tab and mode on show
     zoom     how big the canvas is shown, in per cent of its real size
     errors   how many errors are open; a click shows the red error bar
   The three elements are declared in index.html. The line is brought up
   to date by events: "tabchange" (ui/setUI.js), "viewchange"
   (ui/canvasView.js), "placechange" (Place mode) and "openerrorschange"
   (ui/openErrors.js). Figures' own subtab changes come with a tab change.

   Exports:
     installStatusLine()        wires the events and the badge; called once from main.js
     refreshStatusLine()        shows the hint, zoom and error count now
     hintFor(tab, subtab, placing)   the hint text, apart so a test can read it
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { isPlacing, shownPercent } from "/ui/canvasView.js";
import { showErrorBar } from "/ui/errorReport.js";


/* hintFor: the words for the tab, its subtab and whether Place mode is on. */
export function hintFor(tab, subtab, placing) {
  if (placing) return "Place mode: arrow keys nudge the selected point (1 screen pixel); Done leaves. ? lists all rules.";
  if (tab === "figures") {
    const list = String(subtab || "").toLowerCase();
    if (list.includes("categor") || list.includes("catalog")) return "Choose a figure, or make a new one. Ctrl+K searches commands.";
    return "Click a nail: green point. Right-click where lines meet: weld. Drag a handle to move it. ? lists all rules, Ctrl+K searches commands.";
  }
  if (tab === "draw") return "Drag a red handle to move it; arrow keys nudge it. ? lists the rules, Ctrl+K searches commands.";
  return "Ctrl+K searches commands. ? lists the mouse and key rules.";
} // end hintFor


/* refreshStatusLine: puts the hint, the zoom and the error count on the line. */
export function refreshStatusLine() {
  const hint = document.getElementById("statusHint");
  if (!hint) return;
  hint.textContent = hintFor(uiState.activeTab, uiState.figures.activeSubtab, isPlacing());
  const showsCanvas = document.getElementById("sketchpad-wrapper")?.offsetParent !== null;
  document.getElementById("statusZoom").textContent = showsCanvas ? shownPercent() + "%" : "";
  const count = uiState.openErrors.length;
  const badge = document.getElementById("statusErrors");
  badge.textContent = count === 0 ? "No errors" : count === 1 ? "1 error" : count + " errors";
  badge.classList.toggle("has-errors", count > 0);
} // end refreshStatusLine


/* installStatusLine: wires the events and the badge. Once. */
export function installStatusLine() {
  const badge = document.getElementById("statusErrors");
  if (!badge || badge.dataset.wired === "yes") return;
  badge.dataset.wired = "yes";
  for (const name of ["tabchange", "viewchange", "placechange", "openerrorschange"]) {
    window.addEventListener(name, refreshStatusLine);
  }
  window.addEventListener("resize", refreshStatusLine);
  badge.addEventListener("click", () => { if (uiState.openErrors.length > 0) showErrorBar(); });
  refreshStatusLine();
} // end installStatusLine
