/* figureNailPreview.js
   ============================================================
   Figures Tab -- the Nails preview: the nail image sized against a ruler
   ============================================================
   Role:
     The Nails key of the Figures tool row opens this preview (Barry,
     20 December). It shows the figure's nails under a ruler marked in
     inches, 24 inches long unless the drawing is set wider. The width of
     the drawing, from its leftmost nail to its rightmost, is set by
     typing inches or by dragging the handle at the drawing's right edge;
     the height follows and is shown. Save Images writes two pictures
     (27 December, Barry): the nail image at that size at 300 dots per inch,
     recording the 300 in the file (figureImage.js) so Snagit prints it at
     true size without resizing, and a second picture of what the canvas
     shows, fitted to one letter page.

     Alignment marks (27 December, Barry): Add mark puts a large black plus
     over the drawing; drag it where wanted, right-click it to remove it. The
     marks print on the nail image so the sheets it is cut into can be lined
     up. They are kept with the figure (figure.alignMarks, canvas pixels), so
     they are there next time. Their size is two Settings (Print Image).

   The parts of the dialog are declared in index.html
   (#nailPreviewDialog); this file fills them. The width chosen is kept
   for the session in the figure's tab state (tabState.nailWidthInches);
   the preview's own working state is in uiState.figures.nailPreview.

   The preview is drawn from the nails' positions (small dots, in the
   picture's colours), not from the big picture, so dragging is quick.
   The picture itself is made only on Save.

   Exports:
     openNailPreview(tabId)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { setting } from "/ui/settings.js";
import { nailsOf, nailBox, crowdedNails, nailImage, canvasImage, alignMarkSize, saveNailImage, NAIL_COLOURS, DOTS_PER_INCH } from "./figureImage.js";
import { rememberForUndo } from "./figureUndo.js";
import { showNotice } from "/ui/notice.js";

const RULER_INCHES = 24;       // the ruler's length, unless the drawing is set wider
const RULER_HEIGHT = 34;       // canvas pixels for the ruler band at the top
const SIDE_ROOM    = 12;       // canvas pixels left and right of the ruler
const HANDLE_SIZE  = 10;       // the drag handle's side, canvas pixels
const SMALLEST     = 0.5;      // the narrowest width allowed, inches
const WIDTH_STEP   = 0.125;    // a dragged width is rounded to an eighth of an inch


/* preview: the preview's working state (uiState.figures.nailPreview). */
function preview() {
  return uiState.figures.nailPreview;
} // end preview


/* marginInches: the white margin round the nails in the saved picture, in inches. */
function marginInches() {
  return setting("imageMargin") / DOTS_PER_INCH;
} // end marginInches


/* heightInches: the drawing's height for a width, keeping its proportions. */
function heightInches(widthInches) {
  const box = preview().box;
  return box.spanX > 0 ? widthInches * box.spanY / box.spanX : 0;
} // end heightInches


/* rulerLength: the ruler's length in whole inches: 24, or longer when the drawing is set wider. */
function rulerLength(widthInches) {
  return Math.max(RULER_INCHES, Math.ceil(widthInches + marginInches()));
} // end rulerLength


/* pixelsPerInch: how many preview canvas pixels make an inch. The canvas holds the picture's left
   margin, then the ruler, with a little room at each side. */
function pixelsPerInch() {
  const canvas = document.getElementById("nailPreviewCanvas");
  return (canvas.width - 2 * SIDE_ROOM) / (preview().rulerInches + marginInches());
} // end pixelsPerInch


/* drawingLeft: the preview x of the leftmost nail, which is also the ruler's 0: the width is measured
   from the leftmost nail to the rightmost. The picture's white margin lies to the left of it. */
function drawingLeft() {
  return SIDE_ROOM + marginInches() * pixelsPerInch();
} // end drawingLeft


/* drawRuler: the ruler band: a line with a tick every quarter inch, longer at the half and
   the inch, and the inch numbers (every inch, or every second inch when they would crowd). */
function drawRuler(pen, inchPixels, inches) {
  const start = drawingLeft();          // the ruler's 0, at the leftmost nail
  pen.fillStyle = "#f4f1e8";
  pen.fillRect(start, 0, inches * inchPixels, RULER_HEIGHT);
  pen.strokeStyle = "#555555";
  pen.fillStyle   = "#333333";
  pen.lineWidth   = 1;
  pen.font        = "10px sans-serif";
  pen.textAlign   = "center";
  const numberEvery = inchPixels < 22 ? 2 : 1;
  for (let quarter = 0; quarter <= inches * 4; quarter++) {
    const x = start + (quarter / 4) * inchPixels + 0.5;
    const tickLength = quarter % 4 === 0 ? 14 : quarter % 2 === 0 ? 9 : 5;
    pen.beginPath();
    pen.moveTo(x, RULER_HEIGHT);
    pen.lineTo(x, RULER_HEIGHT - tickLength);
    pen.stroke();
    const inch = quarter / 4;
    if (quarter % 4 === 0 && inch % numberEvery === 0) pen.fillText(String(inch), x, 11);
  }
  pen.beginPath();
  pen.moveTo(start, RULER_HEIGHT + 0.5);
  pen.lineTo(start + inches * inchPixels, RULER_HEIGHT + 0.5);
  pen.stroke();
} // end drawRuler


/* drawPreview: the ruler, the outline of the saved picture, the nails as dots and the drag handle,
   at the width now chosen. */
function drawPreview() {
  const state  = preview();
  const width  = uiState.figures.tabs[state.tabId].nailWidthInches;
  const height = heightInches(width);
  const canvas = document.getElementById("nailPreviewCanvas");
  const inchPixels = pixelsPerInch();
  const margin = marginInches();
  const top    = RULER_HEIGHT + 8;                        // the picture starts just under the ruler

  canvas.height = Math.ceil(top + (height + 2 * margin) * inchPixels + SIDE_ROOM);
  const pen = canvas.getContext("2d");
  pen.clearRect(0, 0, canvas.width, canvas.height);
  drawRuler(pen, inchPixels, state.rulerInches);

  // The saved picture's edge, margin included, as a thin grey box.
  pen.strokeStyle = "#c8c8c8";
  pen.strokeRect(drawingLeft() - margin * inchPixels + 0.5, top + 0.5,
                 (width + 2 * margin) * inchPixels, (height + 2 * margin) * inchPixels);

  // The nails: a canvas pixel of the figure is width / spanX inches.
  const box = state.box;
  const inchesPerFigurePixel = box.spanX > 0 ? width / box.spanX : 0;
  const left = drawingLeft();
  const drawingTop = top + margin * inchPixels;
  // Nails closer than a nail's size at this width are ringed in red, and counted in the heading.
  const size = setting("nailSize");
  const crowded = inchesPerFigurePixel > 0 ? crowdedNails(state.nails, size / inchesPerFigurePixel) : new Set();
  document.getElementById("nailPreviewCount").textContent = state.nails.length + " nails" +
    (crowded.size ? " · " + crowded.size + " closer than " + size + " in (ringed red)" : "");
  state.nails.forEach((nail, i) => {
    const x = left + (nail.x - box.minX) * inchesPerFigurePixel * inchPixels;
    const y = drawingTop + (nail.y - box.minY) * inchesPerFigurePixel * inchPixels;
    pen.fillStyle = NAIL_COLOURS[i % NAIL_COLOURS.length];
    pen.beginPath();
    pen.arc(x, y, 1.6, 0, 2 * Math.PI);
    pen.fill();
    if (crowded.has(i)) {
      pen.strokeStyle = "#d00000";
      pen.beginPath();
      pen.arc(x, y, 4.5, 0, 2 * Math.PI);
      pen.stroke();
    }
  });

  // The alignment marks: heavy black pluses, their size scaled as the nails' places are.
  const { arm, line } = alignMarkSize();
  const markArm  = arm * inchesPerFigurePixel * inchPixels;
  pen.strokeStyle = "#000000";
  pen.lineWidth   = Math.max(1, line * inchesPerFigurePixel * inchPixels);
  for (const mark of marksOf(state.tabId)) {
    const x = left + (mark.x - box.minX) * inchesPerFigurePixel * inchPixels;
    const y = drawingTop + (mark.y - box.minY) * inchesPerFigurePixel * inchPixels;
    pen.beginPath();
    pen.moveTo(x - markArm, y);
    pen.lineTo(x + markArm, y);
    pen.moveTo(x, y - markArm);
    pen.lineTo(x, y + markArm);
    pen.stroke();
  }
  pen.lineWidth = 1;

  // The drag handle, at the middle of the drawing's right edge.
  const handleX = left + width * inchPixels;
  const handleY = drawingTop + (height * inchPixels) / 2;
  state.handle = { x: handleX, y: handleY };
  pen.fillStyle   = "#2060b0";
  pen.strokeStyle = "#ffffff";
  pen.fillRect(handleX - HANDLE_SIZE / 2, handleY - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
  pen.strokeRect(handleX - HANDLE_SIZE / 2, handleY - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);

  document.getElementById("nailPreviewHeight").textContent = "height " + height.toFixed(2) + " in";
} // end drawPreview


/* setWidth: a new width, from typing or dragging. The ruler is fitted again afterwards
   unless a drag is under way (so the scale does not change under the pointer). */
function setWidth(widthInches) {
  const state = preview();
  const width = Math.max(SMALLEST, widthInches);
  uiState.figures.tabs[state.tabId].nailWidthInches = width;
  if (!state.dragging) state.rulerInches = rulerLength(width);
  document.getElementById("nailPreviewWidth").value = String(Math.round(width * 1000) / 1000);
  document.getElementById("nailPreviewNote").textContent = "";
  drawPreview();
} // end setWidth


/* canvasPoint: where a pointer event falls on the preview canvas, in canvas pixels. */
function canvasPoint(event) {
  const canvas = document.getElementById("nailPreviewCanvas");
  const shown  = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - shown.left) * canvas.width / shown.width,
    y: (event.clientY - shown.top) * canvas.height / shown.height
  };
} // end canvasPoint


/* marksOf: the figure's alignment marks (an empty list when it has none). */
function marksOf(tabId) {
  return uiState.figures.tabs[tabId].figure.alignMarks || [];
} // end marksOf


/* previewScale: preview canvas pixels per figure canvas pixel at the width now chosen, and where the
   drawing's top left falls. */
function previewScale(state) {
  const width = uiState.figures.tabs[state.tabId].nailWidthInches;
  const inchesPerFigurePixel = state.box.spanX > 0 ? width / state.box.spanX : 0;
  const top = RULER_HEIGHT + 8 + marginInches() * pixelsPerInch();
  return { perPixel: inchesPerFigurePixel * pixelsPerInch(), left: drawingLeft(), top, inchesPerFigurePixel };
} // end previewScale


/* markAt: the place in the mark list of the mark the point is on (within its arms), or -1. The nearest wins. */
function markAt(point) {
  const state = preview();
  const scale = previewScale(state);
  const reach = alignMarkSize().arm * scale.perPixel + 4;
  let found = -1;
  let foundDistance = Infinity;
  marksOf(state.tabId).forEach((mark, i) => {
    const x = scale.left + (mark.x - state.box.minX) * scale.perPixel;
    const y = scale.top  + (mark.y - state.box.minY) * scale.perPixel;
    const dx = Math.abs(point.x - x);
    const dy = Math.abs(point.y - y);
    if (dx > reach || dy > reach) return;
    const distance = Math.hypot(dx, dy);
    if (distance < foundDistance) {
      found = i;
      foundDistance = distance;
    }
  });
  return found;
} // end markAt


/* moveMarkTo: puts mark number i where the point is, kept inside the saved picture (the drawing and its margin). */
function moveMarkTo(i, point) {
  const state = preview();
  const scale = previewScale(state);
  if (!(scale.perPixel > 0)) return;
  const marginPixels = marginInches() * pixelsPerInch() / scale.perPixel;     // the margin, in figure pixels
  const box = state.box;
  const x = box.minX + (point.x - scale.left) / scale.perPixel;
  const y = box.minY + (point.y - scale.top)  / scale.perPixel;
  const mark = marksOf(state.tabId)[i];
  mark.x = Math.min(box.maxX + marginPixels, Math.max(box.minX - marginPixels, x));
  mark.y = Math.min(box.maxY + marginPixels, Math.max(box.minY - marginPixels, y));
} // end moveMarkTo


/* addMark: a new alignment mark at the middle of the drawing, to be dragged where it is wanted. */
function addMark() {
  const state  = preview();
  const figure = uiState.figures.tabs[state.tabId].figure;
  rememberForUndo(state.tabId);
  if (!figure.alignMarks) figure.alignMarks = [];
  figure.alignMarks.push({ x: (state.box.minX + state.box.maxX) / 2, y: (state.box.minY + state.box.maxY) / 2 });
  drawPreview();
} // end addMark


/* removeMark: takes mark number i away (the list goes from the figure when it is empty). */
function removeMark(i) {
  const state  = preview();
  const figure = uiState.figures.tabs[state.tabId].figure;
  rememberForUndo(state.tabId);
  figure.alignMarks.splice(i, 1);
  if (figure.alignMarks.length === 0) delete figure.alignMarks;
  drawPreview();
} // end removeMark


/* saveImages: Save Images (27 December, Barry): downloads two pictures. The nail image at the chosen width at 300
   dots per inch, <figure name>.png; then what the canvas shows, fitted to a letter page, <figure name> canvas.png. */
async function saveImages() {
  const state    = preview();
  const tabState = uiState.figures.tabs[state.tabId];
  const width    = tabState.nailWidthInches;
  const note     = document.getElementById("nailPreviewNote");
  // Picture pixels per figure pixel: the nails' spread is to be width inches at 300 dots per inch.
  const zoom = (width * DOTS_PER_INCH) / state.box.spanX;
  try {
    const image = nailImage(tabState, { zoom });
    if (!image) { note.textContent = "No image saved: no stitches on layers that go into the image."; return; }
    note.textContent = "Saving...";
    const saved = await saveNailImage(state.tabId, image, DOTS_PER_INCH);   // says why itself when it fails
    if (!saved) { note.textContent = "No image saved."; return; }
    const shown = canvasImage();
    if (!shown) { note.textContent = "Saved the nail image only: the canvas has no picture."; return; }
    const savedCanvas = await saveNailImage(state.tabId, shown, DOTS_PER_INCH, " canvas");
    if (!savedCanvas) { note.textContent = "Saved the nail image only."; return; }
    note.textContent = "Saved: nails " + image.canvas.width + " × " + image.canvas.height + " pixels, canvas " +
                       shown.canvas.width + " × " + shown.canvas.height + " pixels, at " + DOTS_PER_INCH + " dots per inch.";
  } catch (err) {
    note.textContent = "No image saved. " + err.message;
  }
} // end saveImages


/* wireDialog: the dialog's buttons, width field and drag handle, wired once. */
function wireDialog(dialog) {
  if (preview().wired) return;
  preview().wired = true;

  document.getElementById("nailPreviewClose").addEventListener("click", () => dialog.close());
  document.getElementById("nailPreviewSave").addEventListener("click", saveImages);
  document.getElementById("nailPreviewAddMark").addEventListener("click", addMark);
  document.getElementById("nailPreviewWidth").addEventListener("change", (event) => {
    const typed = Number(event.target.value);
    if (Number.isFinite(typed) && typed > 0) setWidth(typed);
  });

  const canvas = document.getElementById("nailPreviewCanvas");
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;                  // a right-click removes a mark (contextmenu, below)
    const state = preview();
    const point = canvasPoint(event);
    const onHandle = state.handle && Math.abs(point.x - state.handle.x) <= HANDLE_SIZE &&
                     Math.abs(point.y - state.handle.y) <= HANDLE_SIZE;
    if (!onHandle) {
      const mark = markAt(point);
      if (mark < 0) return;
      rememberForUndo(state.tabId, "alignMark");
      state.dragMark = mark;
      canvas.setPointerCapture(event.pointerId);
      return;
    }
    state.dragging = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    const state = preview();
    const point = canvasPoint(event);
    const nearHandle = state.handle && Math.abs(point.x - state.handle.x) <= HANDLE_SIZE &&
                       Math.abs(point.y - state.handle.y) <= HANDLE_SIZE;
    canvas.style.cursor = state.dragging || nearHandle ? "ew-resize" : state.dragMark >= 0 || markAt(point) >= 0 ? "move" : "default";
    if (state.dragMark >= 0) {
      moveMarkTo(state.dragMark, point);
      drawPreview();
      return;
    }
    if (!state.dragging) return;
    const inches = (point.x - drawingLeft()) / pixelsPerInch();
    setWidth(Math.round(inches / WIDTH_STEP) * WIDTH_STEP);
  });
  canvas.addEventListener("lostpointercapture", () => {
    const state = preview();
    state.dragging = false;
    state.dragMark = -1;
    setWidth(uiState.figures.tabs[state.tabId].nailWidthInches);    // fit the ruler to the new width
  });
  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const mark = markAt(canvasPoint(event));
    if (mark >= 0) removeMark(mark);
  });
} // end wireDialog


/* openNailPreview: collects the figure's nails and shows them under the ruler. */
export function openNailPreview(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;

  let nails;
  try { nails = nailsOf(tabState).nails; }
  catch (err) { showNotice("No nails shown. " + err.message); return; }
  if (!nails.length) { showNotice("No nails: no stitches on layers that go into the image."); return; }

  const box = nailBox(nails);
  if (!(box.spanX > 0)) {
    showNotice("The nails stand in one upright line, so the drawing has no width to set.");
    return;
  }

  const state = preview();
  state.tabId = tabId;
  state.nails = nails;
  state.box   = box;
  state.dragging = false;
  state.dragMark = -1;

  // The first width: the size the Settings picture would print at 300 dots per inch.
  if (!tabState.nailWidthInches) {
    const room = setting("imageSize") - 2 * setting("imageMargin");
    const startZoom = room / Math.max(box.spanX, box.spanY);
    tabState.nailWidthInches = Math.round((box.spanX * startZoom / DOTS_PER_INCH) * 4) / 4;
  }

  const dialog = document.getElementById("nailPreviewDialog");
  wireDialog(dialog);
  dialog.showModal();

  // The canvas fills the dialog's width; its pixels match the screen.
  const canvas = document.getElementById("nailPreviewCanvas");
  canvas.width = Math.max(400, Math.floor(document.getElementById("nailPreviewScroll").clientWidth));
  setWidth(tabState.nailWidthInches);
} // end openNailPreview
