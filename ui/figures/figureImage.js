import { embeddedInstances, mapOfTransform } from "./figureContainers.js";
import { mapTransform } from "/draw/drawTransform.js";
import { outputsNails } from "./figureModel.js";
/* figureImage.js
   ============================================================
   Figures Tab -- the nail image for Snagit
   ============================================================
   Role:
     Turns a figure into its nails and saves them as one large PNG
     (caption menu > Save image for Snagit...). Barry sizes and tiles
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

   Exports:
     includedLayers(figure)
     nailsOf(tabState)
     nailImage(tabState)    the picture, as a canvas
     saveNailImage(tabId)   downloads it
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { redrawFigure } from "./figureDraw.js";
import { setting } from "/ui/settings.js";
import { drawState } from "/draw/drawState.js";

const SAME_SPOT_PX = 0.5;     // closer than this (canvas px): the same nail
const IMAGE_SIZE   = () => setting("imageSize");    // pixels on the picture's longer side  // Utilities > Settings (S11); default 4000
const MARGIN_PX    = () => setting("imageMargin");     // white round the nails, in picture pixels  // Utilities > Settings (S11); default 120
const ARM_PX       = () => setting("crosshairArm");      // half the width of a crosshair  // Utilities > Settings (S11); default 14
const LINE_PX      = () => setting("crosshairLine");       // the crosshair's line width  // Utilities > Settings (S11); default 2
const NAIL_COLOURS = ["#d00000", "#008000", "#ff8c00", "#0040ff", "#d4b000"];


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


/* ============================================================
   nailImage(tabState)
   ------------------------------------------------------------
   The nails drawn on a new canvas (not the page's), scaled so the
   longer side of the nails' box fills IMAGE_SIZE() less the margins.
   Returns { canvas, nails } or null when there are no nails.
   ============================================================ */
export function nailImage(tabState) {
  const { nails } = nailsOf(tabState);
  if (!nails.length) return null;
  const segments = tabState.showTemplates ? templateSegments(tabState) : [];

  const ends = segments.flatMap((s) => [s.a, s.b]);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const list of [nails,ends]) for (const p of list) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) throw new Error("Invalid output coordinates");
    minX = Math.min(minX,p.x); minY = Math.min(minY,p.y);
    maxX = Math.max(maxX,p.x); maxY = Math.max(maxY,p.y);
  }
  const spanX = maxX - minX, spanY = maxY - minY;
  const room  = IMAGE_SIZE() - 2 * MARGIN_PX();
  if (room <= 0 || MARGIN_PX() < ARM_PX() + LINE_PX()/2) {
    throw new Error("In Settings, leave room for each crosshair and keep the margin below half the picture size.");
  }
  const zoom  = Math.max(spanX, spanY) > 0 ? room / Math.max(spanX, spanY) : 1;   // one nail: no zoom

  const pixels = Math.round(spanX*zoom + 2*MARGIN_PX()) * Math.round(spanY*zoom + 2*MARGIN_PX());
  if (!Number.isFinite(pixels) || pixels > 64000000) throw new Error("Choose a smaller picture size (64 megapixel limit).");
  const canvas = document.createElement("canvas");
  canvas.width  = Math.round(spanX * zoom + 2 * MARGIN_PX());
  canvas.height = Math.round(spanY * zoom + 2 * MARGIN_PX());
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // The template lines first, so the nails sit on top.
  ctx.strokeStyle = "#b0b0b0";
  ctx.lineWidth = 1;
  const at = (p) => ({ x: (p.x - minX) * zoom + MARGIN_PX(), y: (p.y - minY) * zoom + MARGIN_PX() });
  for (const s of segments) {
    const a = at(s.a), b = at(s.b);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.lineWidth = LINE_PX();

  nails.forEach((nail, i) => {
    const x = (nail.x - minX) * zoom + MARGIN_PX();
    const y = (nail.y - minY) * zoom + MARGIN_PX();
    ctx.strokeStyle = NAIL_COLOURS[i % NAIL_COLOURS.length];
    ctx.beginPath();
    ctx.moveTo(x - ARM_PX(), y); ctx.lineTo(x + ARM_PX(), y);
    ctx.moveTo(x, y - ARM_PX()); ctx.lineTo(x, y + ARM_PX());
    ctx.stroke();
  });
  return { canvas, nails: nails.length };
} // end nailImage


/* templateSegments(tabState): every straight piece the figure's guides and
   templates draw, in canvas space, [{ a, b }] (TP8). Each such layer draws
   once with drawState.record set, then the figure is drawn
   again so the screen is as it was. */
export function templateSegments(tabState) {
  const out = [];
  // A nested template uses the same composed canvas coordinates as the nails.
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


/* saveNailImage: downloads the picture as <figure name>.png. Returns the
   picture's { canvas, nails }, or null. */
export function saveNailImage(tabId, preview = null) {
  const ts = uiState.figures.tabs[tabId];
  if (!ts || !ts.figure) return null;
  let image;
  try { image = preview || nailImage(ts); }
  catch (err) { window.alert("No image saved. " + err.message); return null; }
  if (!image) { window.alert("The figure has no nails: no stitches on layers that go into the image."); return null; }
  image.canvas.toBlob((blob) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = (ts.figure.name || "figure").replace(/[^A-Za-z0-9 _-]/g, "_") + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, "image/png");
  return image;
} // end saveNailImage

// end figureImage.js
