/* ============================================================
   Voronoi Stitch — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Curve stitching inside Voronoi cells. Sites are scattered over the
   canvas (or spread evenly), each site gets its cell (the part of the
   canvas nearer to it than to any other site), and each cell is
   stitched like a nail board: the sides of a cell are divided into
   equal steps and joined with straight lines.

   This is a second Voronoi script beside Spiralize Voronoi
   (voronoiV2.js), which nests turned copies of each cell. Both take
   their cells from lib/voronoiCells.js.

   STYLES (the Style control)
   --------------------------
     Corner stitch   at every corner of every cell, the two sides that
                     meet there are divided into Stitch steps and joined
                     in the order of a curve stitch, so each corner
                     gets the small parabola-shaped curve a stitched
                     corner has. Reach says how far along each side the
                     stitching goes: 1 is the whole side, 0.3 only the
                     third of it next to the corner.
     Fan to centre   every side of a cell is divided into Stitch steps
                     and each point is joined to the cell's centre.
     Both            the two together.

   CONTROLS
   --------
     Sites, Seed, Evenness   where the cells are. Evenness 0 is a plain
                             random scatter; 3 to 6 gives cells of
                             near-equal size (Lloyd's method).
     Style, Stitch steps,
     Reach                   how the cells are stitched
     Cell gap                each cell is shrunk about its centre by
                             this fraction, so neighbouring cells do
                             not share a side: 0 leaves them touching
     Colour by               One colour, By cell (a different hue for
                             each cell) or By size (blue for the
                             smallest cells, red for the largest)
     Line width, Color,
     Transparency            how the lines are drawn (Color is used for
                             One colour)
     Show cell outlines
     (with its colour), Show sites
                             extras drawn on top

   Try: Sites 30, Evenness 5, Style Corner stitch, Stitch steps 14,
   Cell gap 0.1, Colour by By cell. Then Style Both with Reach 0.5.

   Every line goes through drawLine (draw/drawUtilities.js), so Final
   mode and stepping see it. Transparency is the canvas's alpha while
   the stitching draws.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { cellCentre, polygonArea, evenCells } from "/gallery/Scripts/Generative/lib/voronoiCells.js";


/* ------------------------------------------------------------
   shrunkCell(cell, gap)
   The cell's corners moved toward the cell's centre by the fraction gap
   (0 leaves it as it is).
------------------------------------------------------------ */
function shrunkCell(cell, gap) {
  if (gap <= 0) return cell;
  const centre = cellCentre(cell);
  return cell.map((corner) => ({
    x: centre.x + (corner.x - centre.x) * (1 - gap),
    y: centre.y + (corner.y - centre.y) * (1 - gap)
  }));
} // end shrunkCell


/* ------------------------------------------------------------
   pointBetween(from, to, fraction)
   The point the given fraction of the way from one point to another.
------------------------------------------------------------ */
function pointBetween(from, to, fraction) {
  return { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
} // end pointBetween


/* ------------------------------------------------------------
   cornerStitch(cell, steps, reach, color, lineWidth)
   At each corner of the cell: the side coming in and the side going out
   are each divided into steps. Point i of the incoming side, counted from
   its far end, is joined to point i of the outgoing side, counted from the
   corner. Line 0 is the incoming side's far end to the corner, and the
   last line is the corner to the outgoing side's far end. reach (0 to 1)
   is how much of each side is used.
------------------------------------------------------------ */
function cornerStitch(cell, steps, reach, color, lineWidth) {
  const count = cell.length;
  for (let k = 0; k < count; k++) {
    const before = cell[(k + count - 1) % count];
    const corner = cell[k];
    const after  = cell[(k + 1) % count];
    const inFar  = pointBetween(corner, before, reach);     // the incoming side's far end
    const outFar = pointBetween(corner, after, reach);      // the outgoing side's far end
    for (let i = 0; i <= steps; i++) {
      const onIncoming = pointBetween(inFar, corner, i / steps);
      const onOutgoing = pointBetween(corner, outFar, i / steps);
      drawLine(onIncoming, onOutgoing, color, lineWidth);
    }
  }
} // end cornerStitch


/* ------------------------------------------------------------
   fanToCentre(cell, steps, color, lineWidth)
   Every side of the cell divided into steps; each point joined to the
   cell's centre.
------------------------------------------------------------ */
function fanToCentre(cell, steps, color, lineWidth) {
  const centre = cellCentre(cell);
  for (let k = 0; k < cell.length; k++) {
    const from = cell[k];
    const to   = cell[(k + 1) % cell.length];
    for (let i = 0; i < steps; i++) {              // the side's last point is the next side's first
      drawLine(pointBetween(from, to, i / steps), centre, color, lineWidth);
    }
  }
} // end fanToCentre


/* ------------------------------------------------------------
   drawOutline(polygon, color, lineWidth)
   The polygon's edges, each through drawLine.
------------------------------------------------------------ */
function drawOutline(polygon, color, lineWidth) {
  for (let i = 0; i < polygon.length; i++) {
    drawLine(polygon[i], polygon[(i + 1) % polygon.length], color, lineWidth);
  }
} // end drawOutline


/* ------------------------------------------------------------
   colorOfCell(settings, index, sizeRank)
   The line colour for a cell: the chosen Color, a hue of its own by cell
   number, or a hue from blue (the smallest cells) to red (the largest)
   by sizeRank, the cell's place in size order from 0 to 1.
------------------------------------------------------------ */
function colorOfCell(settings, index, sizeRank) {
  if (settings.colorBy === "cell") return "hsl(" + Math.round((index * 137.5) % 360) + ", 70%, 40%)";
  if (settings.colorBy === "size") return "hsl(" + Math.round(240 * (1 - sizeRank)) + ", 80%, 42%)";
  return settings.color;
} // end colorOfCell


/* ------------------------------------------------------------
   sizeRanks(cells)
   For each cell, its place in size order from 0 (the smallest) to 1 (the
   largest).
------------------------------------------------------------ */
function sizeRanks(cells) {
  const order = cells.map((cell, index) => ({ index, area: polygonArea(cell) })).sort((a, b) => a.area - b.area);
  const ranks = new Array(cells.length).fill(0);
  order.forEach((entry, place) => { ranks[entry.index] = order.length > 1 ? place / (order.length - 1) : 0; });
  return ranks;
} // end sizeRanks


/* ------------------------------------------------------------
   init()
   A cold start: the settings from params, then the cells.
------------------------------------------------------------ */
function init() {
  scriptInfo.elements = { settings: null, sites: [], cells: [], ranks: [], madeFor: "" };
  update(scriptInfo.params);
} // end init


/* ------------------------------------------------------------
   update(params)
   The settings as numbers. The cells are made again only when Sites, Seed
   or Evenness (or the canvas size) has changed: the other controls only
   change how they are stitched.
------------------------------------------------------------ */
function update(params) {
  const elements = scriptInfo.elements;
  const settings = {
    numSites: Math.max(2, parseInt(params.numSites, 10)),
    seed:     parseInt(params.seed, 10),
    evenness: Math.max(0, parseInt(params.evenness, 10)),
    style:    params.style,
    steps:    Math.max(1, parseInt(params.steps, 10)),
    reach:    Math.min(1, Math.max(0.05, parseFloat(params.reach))),
    gap:      Math.min(0.9, Math.max(0, parseFloat(params.gap))),
    colorBy:  params.colorBy,
    lineWidth: parseFloat(params.lineWidth),
    color:   params.color,
    alpha:    parseFloat(params.alpha),
    showCellOutlines: !!params.showCellOutlines,
    outlineStroke:    params.outlineStroke,
    showSites:        !!params.showSites
  };
  elements.settings = settings;

  const madeFor = [settings.numSites, settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height].join(",");
  if (madeFor !== elements.madeFor) {
    const { sites, cells } = evenCells(settings.numSites, settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height);
    elements.sites = sites;
    elements.cells = cells;
    elements.ranks = sizeRanks(cells);
    elements.madeFor = madeFor;
  }
} // end update


/* ------------------------------------------------------------
   draw()
   A white canvas, every cell stitched, then the extras on top.
------------------------------------------------------------ */
function draw() {
  const { settings, sites, cells, ranks } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = settings.alpha;
  cells.forEach((cell, index) => {
    if (cell.length < 3) return;
    const shape = shrunkCell(cell, settings.gap);
    const color = colorOfCell(settings, index, ranks[index]);
    if (settings.style === "corner" || settings.style === "both") {
      cornerStitch(shape, settings.steps, settings.reach, color, settings.lineWidth);
    }
    if (settings.style === "fan" || settings.style === "both") {
      fanToCentre(shape, settings.steps, color, settings.lineWidth);
    }
  });
  ctx.restore();

  if (settings.showCellOutlines) {
    for (const cell of cells) {
      if (cell.length >= 3) drawOutline(shrunkCell(cell, settings.gap), settings.outlineStroke, 0.6);
    }
  }
  if (settings.showSites) {
    for (const site of sites) displayPoint(site, "#d00000");
  }
} // end draw


/* ------------------------------------------------------------
   scriptInfo
------------------------------------------------------------ */
export const scriptInfo = {
  title: "Voronoi Stitch",

  help: {
    numSites: "How many cells the canvas is cut into.",
    seed: "Picks a different random scatter. The same number always gives the same picture.",
    evenness: "0 is a plain random scatter; 3 to 6 makes the cells nearly equal in size.",
    style: "Stitch each cell's corners, fan lines from its sides to its centre, or both.",
    reach: "How much of each side the corner stitch uses: 1 is the whole side. Corner stitch and Both only.",
    gap: "Shrinks each cell towards its centre, leaving space between neighbours.",
    colorBy: "One colour, a different colour for each cell, or blue through red from smallest cell to largest.",
    showCellOutlines: "Draws the edge of every stitched cell on top.",
    showSites: "Marks each cell's starting point with a dot.",
  },
  controls: {
    numSites: { label: "Sites",    widget: "range", min: 3, max: 150,  step: 1, default: 30 },
    seed:     { label: "Seed",     widget: "range", min: 1, max: 9999, step: 1, default: 1 },
    evenness: { label: "Evenness", widget: "range", min: 0, max: 10,   step: 1, default: 4 },
    style: { label: "Style", widget: "select", options: [
      { value: "corner", label: "Corner stitch" },
      { value: "fan",    label: "Fan to centre" },
      { value: "both",   label: "Both" }
    ] },
    steps:    { widget: "macro", type: "steps", label: "Stitch steps", min: 2, default: 12 },
    reach:    { label: "Reach",        widget: "range", min: 0.1,  max: 1,   step: 0.05, default: 1 },
    gap:      { label: "Cell gap",     widget: "range", min: 0,    max: 0.6, step: 0.01, default: 0.08 },
    colorBy: { label: "Colour by", widget: "select", options: [
      { value: "one",  label: "One colour" },
      { value: "cell", label: "By cell" },
      { value: "size", label: "By size" }
    ] },
    lineWidth: { widget: "macro", type: "lineWidth", min: 0.1, step: 0.1, default: 0.5 },
    color:    { widget: "macro", type: "color", default: "#1a3a8a" },
    alpha:     { widget: "macro", type: "alpha", default: 0.9 },
    showCellOutlines: { label: "Show cell outlines", widget: "checkbox", default: false },
    outlineStroke:    { widget: "macro", type: "color", label: "Outline color", default: "#999999" },
    showSites:        { label: "Show sites",         widget: "checkbox", default: false }
  }, // end controls

  params: {
    numSites: 30,
    seed: 1,
    evenness: 4,
    style: "corner",
    steps: 12,
    reach: 1,
    gap: 0.08,
    colorBy: "cell",
    lineWidth: 0.5,
    color: "#1a3a8a",
    alpha: 0.9,
    showCellOutlines: false,
    outlineStroke: "#999999",
    showSites: false
  }, // end params

  elements: null,
  init,
  update,
  draw,

  // parameterControls compatibility
  parameters: null,
  redrawHandler() {
    this.update(this.params);
    this.draw();
  } // end redrawHandler
}; // end scriptInfo


/* ------------------------------------------------------------
   runPattern()
------------------------------------------------------------ */
export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.init();
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
