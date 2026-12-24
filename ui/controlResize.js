/* ui/controlResize.js
   ============================================================
   The left column's width (23 December)
   ============================================================
   What it does:
     #controlResizer (index.html), the strip between the left column and
     the rest, is dragged to widen the left column; a double-click puts
     the column back to its usual width. The width is kept in the browser
     (localStorage), so it survives a reload; where that is not
     available it lasts for the session.

   State:
     uiState.controlWidth   the chosen width in pixels, or null for the usual one

   The width reaches the page as the CSS property --control-width
   (css/wrapper.css, #control). The canvas refits by itself
   (ui/canvasView.js watches its container).

   Exports:
     installControlResize()   wires the strip once, at start-up (main.js)
   ============================================================ */

import { uiState } from "/ui/uiState.js";

const STORAGE_KEY = "sketchpad.controlWidth";
const MIN_WIDTH = 300;    // the usual width
const MAX_WIDTH = 600;


/* applyWidth: puts the chosen width, or the usual one, on the page. */
function applyWidth() {
  const style = document.documentElement.style;
  if (uiState.controlWidth) style.setProperty("--control-width", uiState.controlWidth + "px");
  else style.removeProperty("--control-width");
} // end applyWidth


/* chooseWidth: holds a width inside the limits, shows it and keeps it. */
function chooseWidth(width) {
  uiState.controlWidth = width > MIN_WIDTH ? Math.min(MAX_WIDTH, Math.round(width)) : null;
  applyWidth();
  try {
    if (uiState.controlWidth) window.localStorage.setItem(STORAGE_KEY, String(uiState.controlWidth));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Not available: the width lasts for this session only.
  }
} // end chooseWidth


/* installControlResize: reads the kept width and wires the strip's drag and double-click. */
export function installControlResize() {
  try {
    const kept = Number(window.localStorage.getItem(STORAGE_KEY));
    if (kept > MIN_WIDTH) uiState.controlWidth = Math.min(MAX_WIDTH, kept);
  } catch (err) {
    // Not available: the usual width.
  }
  applyWidth();

  const strip  = document.getElementById("controlResizer");
  const column = document.getElementById("control");
  if (!strip || !column) return;

  strip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    strip.setPointerCapture(event.pointerId);
  });
  strip.addEventListener("pointermove", (event) => {
    if (!strip.hasPointerCapture(event.pointerId)) return;
    chooseWidth(event.clientX - column.getBoundingClientRect().left);
  });
  strip.addEventListener("dblclick", () => chooseWidth(0));
} // end installControlResize
