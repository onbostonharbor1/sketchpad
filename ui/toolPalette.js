/* ===========================================================
   toolPalette.js
   -----------------------------------------------------------
   The tools of the icon bar on a figure (newGUI branch, 29 December 2026): the
   buttons Move, Weld, Nail, Pan and Place, the first group of the bar at the left of
   the canvas (ui/iconBar.js).
     Move   the usual: drag handles, click a nail for a green point,
            right-click to weld, Alt + drag to slide a weld
     Weld   a plain click where lines meet welds them
     Nail   a plain click marks a nail with a green point; no handle is dragged
     Pan    a drag moves the view (as space + drag does)
     Place  Place mode (ui/placeMode.js), the same as the Place button
   The gestures stay as shortcuts in Move; the keys M, W, N and H (hand)
   choose a tool when a figure is on screen and no text is being typed.
   The tool is uiState.figuresTool; ui/figures/figurePointer.js and
   ui/canvasView.js read it. The palette is declared in index.html.

   Exports:
     installToolPalette()   wires the buttons and keys; once, from main.js
     refreshToolPalette()   shows the palette on a figure, and the chosen tool
     chooseTool(tool)       "move", "weld", "nail" or "pan"; Weld also brings the Weld tab forward
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";
import { enterPlace, leavePlace, isPlacing } from "/ui/canvasView.js";
import { selectedSpot } from "/ui/inspector.js";

const TOOL_KEYS = { m: "move", w: "weld", n: "nail", h: "pan" };


/* chooseTool: makes tool the current one and shows it. */
export function chooseTool(tool) {
  uiState.figuresTool = tool;
  refreshToolPalette();
  // The Weld tool brings the Weld tab of the left column forward, so the weld information shows there (worklist item 257).
  if (tool === "weld") {
    const tab = document.querySelector('.ctrl-tab[data-tab="weld"]');
    if (tab) tab.click();
  }
} // end chooseTool


/* refreshToolPalette: the tools are shown only on a figure; the chosen tool is marked. A tab with no figure on screen is back to Move. */
export function refreshToolPalette() {
  const onFigure = !!onScreenEditorId();
  if (!onFigure && uiState.figuresTool !== "move") uiState.figuresTool = "move";
  showElement(document.getElementById("toolPalette"), onFigure, "flex");
  for (const button of document.querySelectorAll("#toolPalette button[data-tool]")) {
    button.classList.toggle("chosen", button.dataset.tool === uiState.figuresTool);
  }
  document.getElementById("toolPlace").classList.toggle("chosen", isPlacing());
  const container = document.getElementById("sketchpad-container");
  if (container) container.classList.toggle("pan-ready", uiState.figuresTool === "pan");
} // end refreshToolPalette


/* installToolPalette: wires the buttons and the keys. Once. */
export function installToolPalette() {
  const palette = document.getElementById("toolPalette");
  if (!palette || palette.dataset.wired === "yes") return;
  palette.dataset.wired = "yes";

  for (const button of palette.querySelectorAll("button[data-tool]")) {
    button.addEventListener("click", () => chooseTool(button.dataset.tool));
  }
  document.getElementById("toolPlace").addEventListener("click", () => {
    if (isPlacing()) leavePlace(); else enterPlace(selectedSpot());
  });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || !onScreenEditorId()) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
    const tool = TOOL_KEYS[e.key.toLowerCase()];
    if (tool) chooseTool(tool);
  });
} // end installToolPalette
