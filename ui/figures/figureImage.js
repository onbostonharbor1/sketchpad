/* figureImage.js
   ============================================================
   Figures Tab -- the nail image for Snagit
   ============================================================
   Role:
     Turns a figure into its nails and saves them as one large PNG
     (the Nails preview's Save Images, figureNailPreview.js). Barry sizes and tiles
     the picture in Snagit, so Sketchpad only has to hand over a sharp
     picture in the right proportions (2026-12-02). This replaced the
     true-size printing of Phase 9: Print template with its Letter
     sheets and calibration line, Save template as one SVG, Print
     size, and the nail spacing check.

   Nails: the stitch ends of every layer that goes into the image (the
   points Final mode shows), stitch ends on the same spot counted once.
   Green points and weld points are markers for working, not nails, so
   they change nothing here (Phase A4, 2026-12-06; until then, a figure
   with discs printed only its points). A layer goes in when it is not
   deleted, its role is "stitch", and includeInOutput is true. Hidden
   layers still go in (hiding is for editing).

   The picture. About IMAGE_SIZE() pixels on its longer side, white, each
   nail a thin crosshair: when Snagit enlarges the picture a filled dot
   turns into a blob, but a crosshair's centre stays exact. Always
   coloured red, green, orange, blue, yellow in turn (Barry's O-14; the
   black choice was removed on 2026-12-02), in nail order, so
   neighbouring nails are easy to tell apart while hammering. The file
   downloads as <figure name>.png.

   Template lines (TP8, Barry 9 December): with Template lines ticked in
   Figures, the guides' and templates' lines go into the picture too, thin
   and grey, under the nails (templateSegments). They are not nails.

   Set size (20 December): the Nails preview (figureNailPreview.js) can
   ask for the picture at a chosen width in inches. nailImage then scales
   the nails so their spread is that many inches at DOTS_PER_INCH, and
   the downloaded PNG records the same dots per inch, so Snagit prints it
   at true size.

   Alignment marks (27 December, Barry): the Nails preview lets him place
   large black plus signs over the picture (figure.alignMarks, canvas pixels).
   They print on the nail image so the sheets it is cut into can be lined up.
   A mark's arm and line width are Settings (alignMarkArm, alignMarkLine) in
   canvas pixels, so the picture scales them with the nails.

   The canvas picture (27 December, Barry): canvasImage(tabId) is what the
   canvas shows, scaled down to fit one letter page at 300 dots per inch
   (never scaled up), saved beside the nail image by Save Images.

   Exports:
     DOTS_PER_INCH            300
     NAIL_COLOURS             the crosshair colours, in turn
     includedLayers(figure)
     nailsOf(tabState)
     nailBox(nails)           the box round the nails (canvas px)
     nailImage(tabState, options)   the picture, as a canvas
     alignMarkSize()          { arm, line } of an alignment mark, canvas pixels
     canvasImage()            what the canvas shows, fitted to a letter page, as { canvas }
     saveNailImage(tabId, preview, dotsPerInch, nameEnd)   downloads it (async: null when nothing was saved)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { redrawFigure } from "./figureDraw.js";
import { embeddedInstances, mapOfTransform } from "./figureContainers.js";
import { mapTransform } from "/draw/drawTransform.js";
import { outputsNails } from "./figureModel.js";
import { setting } from "/ui/settings.js";
import { drawState } from "/draw/drawState.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

const SAME_SPOT_PX = 0.5;     // closer than this (canvas px): the same nail
const IMAGE_SIZE   = () => setting("imageSize");    // pixels on the picture's longer side  // Utilities > Settings (S11); default 4000
const MARGIN_PX    = () => setting("imageMargin");     // white round the nails, in picture pixels  // Utilities > Settings (S11); default 120
const ARM_PX       = () => setting("crosshairArm");      // half the width of a crosshair  // Utilities > Settings (S11); default 14
const LINE_PX      = () => setting("crosshairLine");       // the crosshair's line width  // Utilities > Settings (S11); default 2
export const NAIL_COLOURS  = ["#d00000", "#008000", "#ff8c00", "#0040ff", "#d4b000"];
export const DOTS_PER_INCH = 300;     // the picture at a set size, and the number written into its file
const MAX_PIXELS = 64000000;          // larger pictures are refused (64 megapixels)
const PAGE_LONG_INCHES  = 11;         // a letter page, for the canvas picture (Barry, 27 December)
const PAGE_SHORT_INCHES = 8.5;


/* alignMarkSize: the arm and line width of an alignment mark, in canvas pixels (Settings, Print Image). */
export function alignMarkSize() {
  return { arm: setting("alignMarkArm"), line: setting("alignMarkLine") };
} // end alignMarkSize


// The layers whose nails go into the image, by index.
export function includedLayers(figure) {
  const out = [];
  figure.layers.forEach((l, i) => {
    if (outputsNails(l)) out.push(i);
  });
  return out;
} // end includedLayers


// Puts each point into the first group whose first point is within
// SAME_SPOT_PX of it, or starts a new group.
function groupBySpot(points) {
  const groups = [];
  for (const p of points) {
    const g = groups.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < SAME_SPOT_PX);
    if (g) g.members.push(p); else groups.push({ x: p.x, y: p.y, members: [p] });
  }
  return groups;
} // end groupBySpot


/* ============================================================
   nailsOf(tabState)
   ------------------------------------------------------------
   { source: "stitch ends", nails: [{ x, y, label }] }, x and y in
   canvas pixels, label "". Hidden layers are not drawn while editing,
   so the figure is drawn once with every layer shown to collect the
   stitch ends, then drawn as it was. fresh: false uses the stitch
   ends from the last redraw instead (for use during a redraw).
   ============================================================ */
export function nailsOf(tabState, { fresh = true } = {}) {
  const layers = new Set(includedLayers(tabState.figure));
  const tabId = fresh ? Object.keys(uiState.figures.tabs).find((k) => uiState.figures.tabs[k] === tabState) : null;
  const wasPreview = tabState.preview;
  const ends = [];
  try {
    if (tabId) {
      tabState.preview = true;
      redrawFigure(tabId, { dim: false, marks: false, exporting: true });
    }
    for (const i of layers) {
      const instance = tabState.instances?.[i];
      if (!instance && tabId) throw new Error("Missing layer " + (i + 1));
      for (const p of instance?.stitchEnds || []) {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) throw new Error("Invalid nail coordinates");
        ends.push(p);
      }
    }
  } finally {
    if (tabId) { tabState.preview = wasPreview; redrawFigure(tabId); }
  }
  return { source: "stitch ends", nails: groupBySpot(ends).map((g) => ({ x: g.x, y: g.y, label: "" })) };
} // end nailsOf


/* crowdedNails: the places in the list of the nails that have another within `limit` (the same units as the
   nails). The nails are sorted into squares of that size, so only neighbouring squares are compared. */
export function crowdedNails(nails, limit) {
  const squares = new Map();                      // "column,row" -> [places in nails]
  const crowded = new Set();
  nails.forEach((nail, i) => {
    const column = Math.floor(nail.x / limit), row = Math.floor(nail.y / limit);
    for (let c = column - 1; c <= column + 1; c++) {
      for (let r = row - 1; r <= row + 1; r++) {
        for (const j of squares.get(c + "," + r) || []) {
          if (Math.hypot(nail.x - nails[j].x, nail.y - nails[j].y) < limit) { crowded.add(i); crowded.add(j); }
        }
      }
    }
    const key = column + "," + row;
    if (!squares.has(key)) squares.set(key, []);
    squares.get(key).push(i);
  });
  return crowded;
} // end crowdedNails


/* nailBox: the box round a list of points, { minX, minY, maxX, maxY, spanX, spanY }. */
export function nailBox(points) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const point of points) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) throw new Error("A nail has no proper position.");
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { minX, minY, maxX, maxY, spanX: maxX - minX, spanY: maxY - minY };
} // end nailBox


/* ============================================================
   nailImage(tabState, options)
   ------------------------------------------------------------
   The nails drawn on a new canvas (not the page's). Returns
   { canvas, nails } or null when there are no nails.
   The scale (picture pixels per canvas pixel):
     options.zoom given: that (the Nails preview's chosen width);
     otherwise: the longer side of the nails' box fills IMAGE_SIZE()
     less the margins.
   Template lines go in, thin and grey, when Show Templates is ticked.
   ============================================================ */
export function nailImage(tabState, options = {}) {
  const { nails } = nailsOf(tabState);
  if (!nails.length) return null;
  const segments = tabState.showTemplates ? templateSegments(tabState) : [];
  const segmentEnds = segments.flatMap(segment => [segment.a, segment.b]);
  // An alignment mark's arms go into the box, so a mark placed near the edge is not cut off.
  const marks = tabState.figure.alignMarks || [];
  const { arm: markArm, line: markLine } = alignMarkSize();
  const markEnds = marks.flatMap((mark) => [
    { x: mark.x - markArm, y: mark.y - markArm },
    { x: mark.x + markArm, y: mark.y + markArm }
  ]);
  const box = nailBox([...nails, ...segmentEnds, ...markEnds]);

  const margin = MARGIN_PX();
  const room   = IMAGE_SIZE() - 2 * margin;
  if (room <= 0 || margin < ARM_PX() + LINE_PX() / 2) {
    throw new Error("In Settings, leave room for each crosshair and keep the margin below half the picture size.");
  }
  const longerSide = Math.max(box.spanX, box.spanY);
  const zoom = options.zoom ?? (longerSide > 0 ? room / longerSide : 1);   // one nail: no zoom

  const width  = Math.round(box.spanX * zoom + 2 * margin);
  const height = Math.round(box.spanY * zoom + 2 * margin);
  if (!Number.isFinite(width * height) || width * height > MAX_PIXELS) {
    throw new Error("The picture would be " + width + " × " + height + " pixels, over the 64 megapixel limit. Choose a smaller size.");
  }

  const canvas = document.createElement("canvas");
  canvas.width  = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, width, height);

  // A canvas position on the picture.
  const onPicture = (point) => ({ x: (point.x - box.minX) * zoom + margin, y: (point.y - box.minY) * zoom + margin });

  // The template lines first, so the nails sit on top.
  pen.strokeStyle = "#b0b0b0";
  pen.lineWidth = 1;
  for (const segment of segments) {
    const a = onPicture(segment.a), b = onPicture(segment.b);
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(b.x, b.y);
    pen.stroke();
  }

  // Each nail a crosshair, the colours in turn.
  pen.lineWidth = LINE_PX();
  nails.forEach((nail, i) => {
    const { x, y } = onPicture(nail);
    pen.strokeStyle = NAIL_COLOURS[i % NAIL_COLOURS.length];
    pen.beginPath();
    pen.moveTo(x - ARM_PX(), y);
    pen.lineTo(x + ARM_PX(), y);
    pen.moveTo(x, y - ARM_PX());
    pen.lineTo(x, y + ARM_PX());
    pen.stroke();
  });

  // The alignment marks last, heavy black, so they cannot be taken for a nail.
  pen.strokeStyle = "#000000";
  pen.lineWidth = markLine * zoom;
  for (const mark of marks) {
    const { x, y } = onPicture(mark);
    pen.beginPath();
    pen.moveTo(x - markArm * zoom, y);
    pen.lineTo(x + markArm * zoom, y);
    pen.moveTo(x, y - markArm * zoom);
    pen.lineTo(x, y + markArm * zoom);
    pen.stroke();
  }
  return { canvas, nails: nails.length };
} // end nailImage


/* canvasImage: what the canvas shows now, fitted to one letter page at 300 dots per inch: scaled down, keeping its
   proportions, to 2550 by 3300 pixels (3300 by 2550 when the canvas is wider than tall), and never scaled up.
   Returns { canvas }, or null when there is no canvas. The page canvas holds the figure as drawn; call this after
   the figure has been drawn for the screen (nailImage ends with that). */
export function canvasImage() {
  const shown = window.drawCanvas;
  if (!shown || !(shown.width > 0) || !(shown.height > 0)) return null;
  const landscape = shown.width > shown.height;
  const roomWide  = (landscape ? PAGE_LONG_INCHES : PAGE_SHORT_INCHES) * DOTS_PER_INCH;
  const roomHigh  = (landscape ? PAGE_SHORT_INCHES : PAGE_LONG_INCHES) * DOTS_PER_INCH;
  const shrink = Math.min(1, roomWide / shown.width, roomHigh / shown.height);
  const canvas = document.createElement("canvas");
  canvas.width  = Math.max(1, Math.round(shown.width * shrink));
  canvas.height = Math.max(1, Math.round(shown.height * shrink));
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.imageSmoothingQuality = "high";
  pen.drawImage(shown, 0, 0, canvas.width, canvas.height);
  return { canvas };
} // end canvasImage


/* templateSegments(tabState): every straight piece the figure's guides and
   templates draw, in canvas space, [{ a, b }] (TP8). Each such layer draws
   once with drawState.record set, then the figure is drawn
   again so the screen is as it was. */
export function templateSegments(tabState) {
  const out = [];
  /* collect: a nested template uses the same composed canvas coordinates as the nails. */
  function collect(figure, instances, parent) {
    figure.layers.forEach((layer, i) => {
      if (!layer || layer.deleted || layer.designOnly || layer.id === "alignmentGrid") return;
      const transform = parent ? mapTransform(parent, layer.transform || null) : layer.transform || null;
      if (layer.kind === "container") {
        if (outputsNails(layer)) collect(layer.figure, embeddedInstances(layer.figure), mapOfTransform(transform));
        return;
      }
      if (layer.role !== "guide" && layer.role !== "template") return;
      const inst = instances?.[i];
      if (!inst) throw new Error("Missing template layer " + (i+1));
      drawState.transform = transform;
      drawState.record = [];
      inst.update(inst.params);
      inst.draw();
      for (const segment of drawState.record) out.push(segment);
    });
  }
  const {record, transform} = drawState;
  try {
    collect(tabState.figure, tabState.instances, null);
    return out;
  } finally {
    drawState.record = record;
    drawState.transform = transform;
    const tabId = Object.keys(uiState.figures.tabs).find(k => uiState.figures.tabs[k] === tabState);
    if (tabId) redrawFigure(tabId);
  }
} // end templateSegments


/* ------------------------------------------------------------
   PNG dots per inch
   A PNG records its print resolution in a "pHYs" chunk: pixels per metre
   across and down, then 1 (the unit is the metre). A canvas never writes
   one, so it is put in after the IHDR chunk, which always comes first.
   Every chunk ends with a CRC-32 checksum of its type and data.
   ------------------------------------------------------------ */

/* crc32: the checksum PNG chunks carry. */
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
} // end crc32


/* withDotsPerInch: the PNG's bytes with a pHYs chunk saying dotsPerInch. */
function withDotsPerInch(pngBytes, dotsPerInch) {
  const perMetre = Math.round(dotsPerInch / 0.0254);
  const chunk = new Uint8Array(4 + 4 + 9 + 4);              // length, type, data, checksum
  const view  = new DataView(chunk.buffer);
  view.setUint32(0, 9);                                      // the data is 9 bytes
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);                    // "pHYs"
  view.setUint32(8, perMetre);                               // across
  view.setUint32(12, perMetre);                              // down
  chunk[16] = 1;                                             // per metre
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const endOfHeader = 8 + 4 + 4 + 13 + 4;                    // signature, then the IHDR chunk
  const out = new Uint8Array(pngBytes.length + chunk.length);
  out.set(pngBytes.subarray(0, endOfHeader), 0);
  out.set(chunk, endOfHeader);
  out.set(pngBytes.subarray(endOfHeader), endOfHeader + chunk.length);
  return out;
} // end withDotsPerInch


/* saveNailImage: downloads the picture as <figure name><nameEnd>.png. preview: a picture already made
   (the Nails preview's), else one is made at the Settings size. dotsPerInch: written into the
   file when given, so the picture prints at the size chosen. Returns a promise: { canvas, nails } once the
   PNG has been encoded and the download started, or null when nothing was saved (the reason is shown).
   Success is reported only after the encoding, so a failed encoding is never called "Saved" (item 129). */
export async function saveNailImage(tabId, preview = null, dotsPerInch = null, nameEnd = "") {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;
  let image;
  try { image = preview || nailImage(tabState); }
  catch (err) { showNotice("No image saved. " + err.message); return null; }
  if (!image) { showNotice("No image saved: no stitches on layers that go into the image."); return null; }

  const fileName = (tabState.figure.name || "figure").replace(/[^A-Za-z0-9 _-]/g, "_") + nameEnd + ".png";
  try {
    const blob = await new Promise((resolve) => image.canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("the browser could not encode the picture (it may be too large)");
    let bytes = new Uint8Array(await blob.arrayBuffer());
    if (dotsPerInch) bytes = withDotsPerInch(bytes, dotsPerInch);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (err) {
    showNotice("No image saved: " + err.message);
    return null;
  }
  return image;
} // end saveNailImage

// end figureImage.js
