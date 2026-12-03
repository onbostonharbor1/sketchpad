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

   Nails. Every disc on a layer that goes into the image is a nail, with
   three rules: the discs of one weld group are one nail; discs that sit
   on the same spot without being welded are also one nail; and a
   figure with no discs at all uses the stitch ends instead (the points
   Final mode shows). A layer goes in when it is not deleted, its role
   is "stitch", and includeInOutput is true (layer menu > Leave layer
   out of image). Hidden layers still go in (hiding is for editing).

   The picture. About IMAGE_SIZE pixels on its longer side, white, each
   nail a thin crosshair: when Snagit enlarges the picture a filled dot
   turns into a blob, but a crosshair's centre stays exact. Black, or
   coloured red, green, orange, blue, yellow in turn (Barry's O-14), in
   nail order, so neighbouring nails are easy to tell apart while
   hammering. The file downloads as <figure name>.png.

   Exports:
     includedLayers(figure)
     nailsOf(tabState)
     nailImage(tabState, colourCycle)   the picture, as a canvas
     saveNailImage(tabId)               asks black or coloured, downloads it
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { redrawFigure } from "./figureDraw.js";

const SAME_SPOT_PX = 0.5;     // closer than this (canvas px): the same nail
const IMAGE_SIZE   = 4000;    // pixels on the picture's longer side
const MARGIN_PX    = 120;     // white round the nails, in picture pixels
const ARM_PX       = 14;      // half the width of a crosshair
const LINE_PX      = 2;       // the crosshair's line width
const NAIL_COLOURS = ["#d00000", "#008000", "#ff8c00", "#0040ff", "#d4b000"];


// The layers whose nails go into the image, by index.
export function includedLayers(figure) {
  const out = [];
  figure.layers.forEach((l, i) => {
    if (l && !l.deleted && (l.role || "stitch") === "stitch" && l.includeInOutput !== false) out.push(i);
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
   { source: "discs" | "stitch ends", nails: [{ x, y, label }],
     coincident: <how many unwelded discs shared a spot> }.
   x, y are canvas pixels. label is the disc numbers ("3" or "3+7"),
   or "" for stitch ends. fresh: false uses the stitch ends from the
   last redraw instead of redrawing (for use during a redraw).
   ============================================================ */
export function nailsOf(tabState, { fresh = true } = {}) {
  const figure = tabState.figure;
  const layers = new Set(includedLayers(figure));
  const discs  = figure.points.filter((p) => layers.has(p.layer));

  if (discs.length) {
    // A weld group is one nail, wherever its first member is.
    const inWeld = new Map();
    for (const w of (figure.welds || [])) for (const m of w.members) inWeld.set(m.n, w);
    const units = [];
    const seenWeld = new Set();
    for (const p of discs) {
      const w = inWeld.get(p.n);
      if (w) {
        if (seenWeld.has(w)) continue;
        seenWeld.add(w);
        const members = w.members.map((m) => m.n).filter((n) => discs.some((d) => d.n === n));
        units.push({ x: p.x, y: p.y, numbers: members, welded: true });
      } else {
        units.push({ x: p.x, y: p.y, numbers: [p.n], welded: false });
      }
    }
    // Unwelded discs on one spot are one nail too (decision G-3), counted.
    const groups = groupBySpot(units);
    let coincident = 0;
    const nails = groups.map((g) => {
      if (g.members.length > 1) coincident += g.members.length - 1;
      const numbers = g.members.flatMap((u) => u.numbers).sort((a, b) => a - b);
      return { x: g.x, y: g.y, label: numbers.join("+") };
    });
    return { source: "discs", nails, coincident };
  }

  // No discs: the stitch ends of the layers that go into the image. Hidden layers are not
  // drawn while editing, so draw once with every layer shown to collect them.
  // (Not when called during a redraw, fresh: false, which would loop.)
  const tabId = fresh ? Object.keys(uiState.figures.tabs).find((k) => uiState.figures.tabs[k] === tabState) : null;
  const wasPreview = tabState.preview;
  if (tabId) { tabState.preview = true; redrawFigure(tabId, { dim: false }); }
  const ends = [];
  for (const i of layers) ends.push(...(tabState.instances?.[i]?.stitchEnds || []));
  if (tabId) { tabState.preview = wasPreview; redrawFigure(tabId); }
  return { source: "stitch ends", nails: groupBySpot(ends).map((g) => ({ x: g.x, y: g.y, label: "" })), coincident: 0 };
} // end nailsOf


/* ============================================================
   nailImage(tabState, colourCycle)
   ------------------------------------------------------------
   The nails drawn on a new canvas (not the page's), scaled so the
   longer side of the nails' box fills IMAGE_SIZE less the margins.
   Returns { canvas, nails } or null when there are no nails.
   ============================================================ */
export function nailImage(tabState, colourCycle = false) {
  const { nails } = nailsOf(tabState);
  if (!nails.length) return null;

  const xs = nails.map((n) => n.x), ys = nails.map((n) => n.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX, spanY = Math.max(...ys) - minY;
  const room  = IMAGE_SIZE - 2 * MARGIN_PX;
  const zoom  = Math.max(spanX, spanY) > 0 ? room / Math.max(spanX, spanY) : 1;   // one nail: no zoom

  const canvas = document.createElement("canvas");
  canvas.width  = Math.round(spanX * zoom + 2 * MARGIN_PX);
  canvas.height = Math.round(spanY * zoom + 2 * MARGIN_PX);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = LINE_PX;

  nails.forEach((nail, i) => {
    const x = (nail.x - minX) * zoom + MARGIN_PX;
    const y = (nail.y - minY) * zoom + MARGIN_PX;
    ctx.strokeStyle = colourCycle ? NAIL_COLOURS[i % NAIL_COLOURS.length] : "#000000";
    ctx.beginPath();
    ctx.moveTo(x - ARM_PX, y); ctx.lineTo(x + ARM_PX, y);
    ctx.moveTo(x, y - ARM_PX); ctx.lineTo(x, y + ARM_PX);
    ctx.stroke();
  });
  return { canvas, nails: nails.length };
} // end nailImage


/* saveNailImage: asks black or coloured, then downloads the picture as
   <figure name>.png. Returns the picture's { canvas, nails }, or null. */
export function saveNailImage(tabId) {
  const ts = uiState.figures.tabs[tabId];
  if (!ts || !ts.figure) return null;
  const colour = window.confirm("Colour the nails in turn (red, green, orange, blue, yellow)?\nOK: coloured. Cancel: black.");
  const image = nailImage(ts, colour);
  if (!image) { window.alert("The figure has no nails: no discs or stitches on layers that go into the image."); return null; }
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
