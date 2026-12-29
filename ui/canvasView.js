/* ui/canvasView.js
   ============================================================
   Zoom and pan of the canvas display
   ============================================================
   What it does:
     Shows the canvas stack (the drawing canvas and its overlay canvases)
     larger or smaller, and moved, without changing the drawing. The
     canvases keep their own pixels; only the stack's CSS transform changes,
     so every interactor that reads getBoundingClientRect() still maps the
     mouse onto the right canvas pixel.

   The controls:
     − and +        zoom out and in (the buttons in #canvasViewTools, index.html)
     Fit            the drawing as large as the space takes it (the whole canvas when the drawing fills it)
     mouse wheel    zoom about the pointer, while the pointer is over the canvas
     space + drag   hold the space bar with the pointer over the canvas and
                    drag to move the view (20 December: replaces the Pan button)

   Limits (Barry, 20 December): from the fitted size (zoom 1) up to four
   times it. Below fitted shows nothing new; above four times the picture is
   too blurred to help, because the canvas bitmap is only enlarged.

   State (uiState.canvasView, declared in ui/uiState.js):
     views       { <view key>: { zoom, x, y } }. The view key is the main tab,
                 or "figures/<figure tab id>" in Figures, so each figure keeps
                 its own view and a tab switch does not reset it.
     drag        the pan in progress ({ startX, startY, fromX, fromY }), or null
     spaceHeld   true while the space bar is down over the canvas
     pointerOver true while the pointer is over the canvas

   Place mode (28 December, worklist item 231; the buttons and strip are in ui/placeMode.js): a mode for
   putting points exactly. Entering keeps the view as it was, and with a point selected centres it at the
   greatest zoom; leaving puts the kept view back. While it is on, markers are drawn at the size they have at
   the fitted view (markScale) and an arrow key moves a handle 1 screen pixel (nudgeStep). A tab switch ends it.
   The mode changing, or the zoom changing while it is on, is announced to the page as a "placechange" event.

   Exports:
     installCanvasView()   wires the controls once, at start-up (main.js)
     layoutCanvasView()    applies the current tab's view (setUI calls it
                           after each tab switch)
     isPlacing(), enterPlace(spot), leavePlace()   Place mode
     markScale()           the factor for a marker's size: 1, or less while placing
     nudgeStep()           canvas pixels in one arrow press: 1, or one screen pixel while placing
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";

const MIN_ZOOM  = 1;      // the fitted size
const MAX_ZOOM  = 4;      // four times the fitted size
const ZOOM_STEP = 1.25;   // one press of − or +, or one notch of the wheel


/* viewKey: the key of the view now showing: the main tab, or the figure's own key in Figures. */
function viewKey() {
  const editorId = onScreenEditorId();
  if (editorId) return "figures/" + editorId;          // a figure of Figures or of a Utilities editor subtab
  if (uiState.activeTab === "figures") return "figures/" + uiState.figures.activeSubtab;
  return uiState.activeTab;
} // end viewKey


/* currentView: the view of the tab now showing, made at the fitted size if it has none yet. */
function currentView() {
  const views = uiState.canvasView.views;
  const key = viewKey();
  if (!views[key]) views[key] = { zoom: 1, x: 0, y: 0 };
  return views[key];
} // end currentView


/* fittedScale: the scale at which the whole canvas fits in the space shown for it (never above 1). */
function fittedScale(container, canvas) {
  return Math.min(1, container.clientWidth / canvas.width, visibleHeight(container) / canvas.height);
} // end fittedScale


/* visibleHeight: the height of the canvas area that is in the window. A tall list of controls may make
   the page longer than the window, so the area can run on below it. */
function visibleHeight(container) {
  return Math.max(100, Math.min(container.clientHeight, window.innerHeight - container.getBoundingClientRect().top - 10));
} // end visibleHeight


/* layoutCanvasView: puts the current tab's zoom and position on the canvas stack. */
export function layoutCanvasView() {
  const container = document.getElementById("sketchpad-container");
  const stack     = document.getElementById("sketchpad-stack");
  const canvas    = stack ? stack.querySelector("#sharedCanvas") : null;
  if (!container || !canvas || !container.clientWidth) return;

  const place = uiState.canvasView.place;
  if (place) {
    place.fitted = fittedScale(container, canvas);
    if (place.key !== viewKey()) endPlace();       // another tab or figure is showing: Place mode ends
  }

  const view  = currentView();
  const scale = fittedScale(container, canvas) * view.zoom;
  stack.style.transformOrigin = "top left";
  stack.style.transform = "translate(" + view.x + "px," + view.y + "px) scale(" + scale + ")";
  window.dispatchEvent(new Event("viewchange"));    // the status line shows the zoom (ui/statusLine.js)
} // end layoutCanvasView


/* announcePlace: tells the page that Place mode changed, or that the zoom changed while it is on. */
function announcePlace() {
  window.dispatchEvent(new Event("placechange"));
} // end announcePlace


/* isPlacing: true while Place mode is on. */
export function isPlacing() {
  return uiState.canvasView.place !== null;
} // end isPlacing


/* screenScale: canvas pixels to screen pixels as the canvas is shown now (1 when it cannot be told). */
function screenScale() {
  const canvas = document.getElementById("sharedCanvas");
  if (!canvas || !canvas.width) return 1;
  const shown = canvas.getBoundingClientRect().width / canvas.width;
  return shown > 0 ? shown : 1;
} // end screenScale


/* shownPercent: how big the canvas is shown, as a whole number of per cent of its real size (100 when it cannot be told). */
export function shownPercent() {
  return Math.round(screenScale() * 100);
} // end shownPercent


/* markScale: the factor for a marker's size in canvas pixels. 1 normally. In Place mode the markers keep the
   size they have at the fitted view, so zooming in does not make them cover the nails (Barry, 28 December). */
export function markScale() {
  const place = uiState.canvasView.place;
  if (!place) return 1;
  return Math.min(1, place.fitted / screenScale());
} // end markScale


/* nudgeStep: how far an arrow key moves a handle, in canvas pixels. 1 normally; in Place mode one screen pixel. */
export function nudgeStep() {
  if (!uiState.canvasView.place) return 1;
  return 1 / screenScale();
} // end nudgeStep


/* enterPlace: turns Place mode on. The view as it is now is kept for leavePlace. With a spot ({ x, y } in canvas
   pixels) the view is centred on it at the greatest zoom. */
export function enterPlace(spot) {
  if (uiState.canvasView.place) return;
  const container = document.getElementById("sketchpad-container");
  const canvas    = document.getElementById("sharedCanvas");
  if (!container || !canvas) return;

  const view = currentView();
  uiState.canvasView.place = { key: viewKey(), saved: { zoom: view.zoom, x: view.x, y: view.y }, fitted: fittedScale(container, canvas) };

  if (spot) {
    const fitted = fittedScale(container, canvas);
    view.zoom = MAX_ZOOM;
    view.x = container.clientWidth / 2 - spot.x * fitted * MAX_ZOOM;
    view.y = visibleHeight(container) / 2 - spot.y * fitted * MAX_ZOOM;
  }
  layoutCanvasView();
  announcePlace();
} // end enterPlace


/* endPlace: ends Place mode and puts the kept view back on the view it was kept for. */
function endPlace() {
  const place = uiState.canvasView.place;
  if (!place) return;
  uiState.canvasView.place = null;
  const views = uiState.canvasView.views;
  views[place.key] = { zoom: place.saved.zoom, x: place.saved.x, y: place.saved.y };
  announcePlace();
} // end endPlace


/* leavePlace: leaves Place mode: the view is as it was on entering. */
export function leavePlace() {
  endPlace();
  layoutCanvasView();
} // end leavePlace


/* zoomAbout: sets a new zoom, keeping the canvas point under (pointX, pointY) where it is.
   pointX and pointY are in pixels from the container's top left corner. */
function zoomAbout(newZoom, pointX, pointY) {
  const container = document.getElementById("sketchpad-container");
  const canvas    = document.getElementById("sharedCanvas");
  if (!container || !canvas) return;

  const view    = currentView();
  const fitted  = fittedScale(container, canvas);
  const oldZoom = view.zoom;
  newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom));
  if (newZoom === oldZoom) return;

  // The canvas point under the pointer, in canvas pixels, before the change.
  const canvasX = (pointX - view.x) / (fitted * oldZoom);
  const canvasY = (pointY - view.y) / (fitted * oldZoom);
  view.zoom = newZoom;
  if (newZoom === MIN_ZOOM) {
    // Back at the fitted size, nothing is hidden, so the view returns home.
    view.x = 0;
    view.y = 0;
  } else {
    view.x = pointX - canvasX * fitted * newZoom;
    view.y = pointY - canvasY * fitted * newZoom;
  }
  layoutCanvasView();
  if (uiState.canvasView.place) announcePlace();
} // end zoomAbout


/* zoomAboutCentre: zooms the keys' way: about the middle of the part of the canvas that can be seen
   (the canvas as shown, cut to the canvas area and the window), so what is in the middle stays there. */
function zoomAboutCentre(factor) {
  const container = document.getElementById("sketchpad-container");
  const canvas    = document.getElementById("sharedCanvas");
  if (!container || !canvas) return;
  const view  = currentView();
  const scale = fittedScale(container, canvas) * view.zoom;
  const left   = Math.max(0, view.x);
  const top    = Math.max(0, view.y);
  const right  = Math.min(container.clientWidth, view.x + canvas.width * scale);
  const bottom = Math.min(visibleHeight(container), view.y + canvas.height * scale);
  const seen = right > left && bottom > top;
  const middleX = seen ? (left + right) / 2 : container.clientWidth / 2;
  const middleY = seen ? (top + bottom) / 2 : visibleHeight(container) / 2;
  zoomAbout(view.zoom * factor, middleX, middleY);
} // end zoomAboutCentre


/* drawnBox: { left, top, right, bottom } of what is painted on the canvas, in canvas pixels, or null. */
function drawnBox(canvas) {
  const { width, height } = canvas;
  const alpha = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  let left = width, top = height, right = 0, bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!alpha[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = y + 1;
    }
  }
  return right > left ? { left, top, right, bottom } : null;
} // end drawnBox


/* fitView: the drawing as large as the space takes it, in the middle (within the zoom limits). With nothing
   drawn, or a drawing that fills the canvas, this is the fitted size, not moved. */
function fitView() {
  const container = document.getElementById("sketchpad-container");
  const canvas    = document.getElementById("sharedCanvas");
  if (!container || !canvas) return;
  const view = currentView();
  const box  = drawnBox(canvas);
  view.zoom = 1;
  view.x = 0;
  view.y = 0;
  if (box) {
    const fitted = fittedScale(container, canvas);
    const height = visibleHeight(container);
    const best = Math.min(container.clientWidth / (box.right - box.left), height / (box.bottom - box.top)) / fitted;
    view.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, best * 0.92));     // a little air round it
    if (view.zoom > MIN_ZOOM) {
      const scale = fitted * view.zoom;
      view.x = container.clientWidth / 2 - (box.left + box.right) / 2 * scale;
      view.y = height / 2 - (box.top + box.bottom) / 2 * scale;
    }
  }
  layoutCanvasView();
  if (uiState.canvasView.place) announcePlace();
} // end fitView


/* typingInAField: true when a key press belongs to a text field, so the space bar must type a space. */
function typingInAField(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
} // end typingInAField


/* installCanvasView: wires the zoom buttons, the wheel and space-drag panning, once at start-up. */
export function installCanvasView() {
  const container = document.getElementById("sketchpad-container");
  const stack     = document.getElementById("sketchpad-stack");
  const state     = uiState.canvasView;

  document.getElementById("canvasZoomOut").addEventListener("click", () => zoomAboutCentre(1 / ZOOM_STEP));
  document.getElementById("canvasZoomIn").addEventListener("click",  () => zoomAboutCentre(ZOOM_STEP));
  document.getElementById("canvasZoomFit").addEventListener("click", fitView);

  // Whether the pointer is over the canvas area: noted as it moves there (an entry alone is not
  // always reported, for instance when the page under a resting pointer changes), cleared as it leaves.
  container.addEventListener("pointermove",  () => { state.pointerOver = true; });
  container.addEventListener("pointerenter", () => { state.pointerOver = true; });
  container.addEventListener("pointerleave", () => { state.pointerOver = false; });

  // The wheel zooms about the pointer, and does not scroll the page.
  container.addEventListener("wheel", (event) => {
    event.preventDefault();
    const box = container.getBoundingClientRect();
    const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;
    zoomAbout(currentView().zoom * factor, event.clientX - box.left, event.clientY - box.top);
  }, { passive: false });

  // Space held over the canvas turns a drag into a pan. Anywhere else the
  // space bar keeps its usual job (pressing a button, typing a space).
  window.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || !state.pointerOver || typingInAField(event.target)) return;
    event.preventDefault();
    state.spaceHeld = true;
    container.classList.add("pan-ready");
  });
  window.addEventListener("keyup", (event) => {
    if (event.code !== "Space") return;
    state.spaceHeld = false;
    container.classList.remove("pan-ready");
  });

  // The pan takes the press before any interactor sees it (capture phase).
  container.addEventListener("pointerdown", (event) => {
    if (!(state.spaceHeld || uiState.figuresTool === "pan") || event.target.closest("#canvasViewTools, #toolPalette")) return;
    event.preventDefault();
    event.stopPropagation();
    const view = currentView();
    state.drag = { startX: event.clientX, startY: event.clientY, fromX: view.x, fromY: view.y };
    container.setPointerCapture(event.pointerId);
  }, true);
  container.addEventListener("pointermove", (event) => {
    if (!state.drag) return;
    const view = currentView();
    view.x = state.drag.fromX + (event.clientX - state.drag.startX);
    view.y = state.drag.fromY + (event.clientY - state.drag.startY);
    layoutCanvasView();
  });
  container.addEventListener("lostpointercapture", () => { state.drag = null; });

  // A new canvas size, a new window size or a new canvas puts the view on again.
  new ResizeObserver(layoutCanvasView).observe(container);
  new MutationObserver(layoutCanvasView).observe(stack, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["width", "height"]
  });
  window.addEventListener("resize", layoutCanvasView);
  layoutCanvasView();
} // end installCanvasView
