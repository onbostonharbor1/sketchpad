/* ============================================================
   Spiralize Voronoi — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Scatter points (sites) over the canvas, give each site its
   Voronoi cell (the part of the canvas nearer to it than to any
   other site), and draw inside each cell nested copies of the cell,
   each one turned and shrunk about the cell's centre: a "spiralized"
   polygon.

   20 December (Barry: replace with a working Voronoi script with
   controls to manipulate it): the script no longer loads d3-delaunay
   from the internet. It works out the cells itself, so it runs with
   no connection, and every slider takes effect at once (before,
   Sites and Seed waited for the Regenerate button).

   HOW THE CELLS ARE MADE
   ----------------------
   draw/voronoiCells.js works out the cells (each cell is the whole canvas
   cut by the line halfway to every other site), moves the sites to their
   cells' centres Evenness times (Lloyd's method), and scatters the sites
   from a seeded random-number routine, so a seed always gives the same
   picture. The script Voronoi Stitch shares that file.

   CONTROLS
   --------
     Sites, Seed, Evenness        where the cells are
     Depth, Rotate start,
     Rotate step, Scale factor    the nested copies inside each cell
     Line width, Color,
     Transparency                 how the copies are drawn
     Show cell outlines (with
     its colour and width),
     Show sites                   extras drawn on top

   Every line goes through drawLine (draw/drawUtilities.js), so Final
   mode and stepping see it. Transparency is the canvas's alpha while
   the copies draw.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { cellCentre, evenCells } from "/draw/voronoiCells.js";


/* ------------------------------------------------------------
   makeCells(settings)
   The sites and their cells: the sites scattered by the seed, then moved
   to their cells' centres Evenness times (Lloyd's method).
------------------------------------------------------------ */
function makeCells(settings) {
  return evenCells(settings.numSites, settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height);
} // end makeCells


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
   spiralizeCell(cell, settings)
   The cell, then Depth copies of it, each turned a little further and
   shrunk again about the cell's centre. The first copy turns by Rotate
   start plus Rotate step; each one after turns a further Rotate step
   more than the one before, and shrinks by Scale factor.
------------------------------------------------------------ */
function spiralizeCell(cell, settings) {
  const centre = cellCentre(cell);
  let corners = cell;
  let turnDegrees = settings.r;
  drawOutline(corners, settings.color, settings.t);

  for (let copy = 0; copy < settings.depth; copy++) {
    turnDegrees += settings.s;
    const angle = (turnDegrees * Math.PI) / 180;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    corners = corners.map((p) => {
      const dx = p.x - centre.x;
      const dy = p.y - centre.y;
      return {
        x: centre.x + settings.f * (dx * cos - dy * sin),
        y: centre.y + settings.f * (dx * sin + dy * cos)
      };
    });
    drawOutline(corners, settings.color, settings.t);
  }
} // end spiralizeCell


/* ------------------------------------------------------------
   init()
   A cold start: the settings from params, then the cells.
------------------------------------------------------------ */
function init() {
  scriptInfo.elements = { settings: null, sites: [], cells: [], madeFor: "" };
  update(scriptInfo.params);
} // end init


/* ------------------------------------------------------------
   update(params)
   The settings as numbers. The cells are made again only when Sites, Seed
   or Evenness (or the canvas size) has changed: the other sliders only
   change how they are drawn.
------------------------------------------------------------ */
function update(params) {
  const elements = scriptInfo.elements;
  const settings = {
    numSites: Math.max(2, parseInt(params.numSites, 10)),
    seed:     parseInt(params.seed, 10),
    evenness: Math.max(0, parseInt(params.evenness, 10)),
    depth:    Math.max(0, parseInt(params.depth, 10)),
    r:        parseFloat(params.r),
    s:        parseFloat(params.s),
    f:        parseFloat(params.f),
    t:        parseFloat(params.t),
    color:   params.color,
    alpha:    parseFloat(params.alpha),
    showCellOutlines: !!params.showCellOutlines,
    outlineStroke:    params.outlineStroke,
    outlineWidth:     parseFloat(params.outlineWidth),
    showSites:        !!params.showSites
  };
  elements.settings = settings;

  const madeFor = [settings.numSites, settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height].join(",");
  if (madeFor !== elements.madeFor) {
    const { sites, cells } = makeCells(settings);
    elements.sites = sites;
    elements.cells = cells;
    elements.madeFor = madeFor;
  }
} // end update


/* ------------------------------------------------------------
   draw()
   A white canvas, the spiralized cells, then the extras on top.
------------------------------------------------------------ */
function draw() {
  const { settings, sites, cells } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = settings.alpha;
  for (const cell of cells) {
    if (cell.length >= 3) spiralizeCell(cell, settings);
  }
  ctx.restore();

  if (settings.showCellOutlines) {
    for (const cell of cells) {
      if (cell.length >= 3) drawOutline(cell, settings.outlineStroke, settings.outlineWidth);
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
  title: "Spiralize Voronoi",

  help: {
    numSites: "How many cells the canvas is cut into.",
    seed: "Picks a different random scatter. The same number always gives the same picture.",
    evenness: "0 is a plain random scatter; higher makes the cells more alike in size.",
    depth: "How many shrinking copies are drawn inside each cell.",
    r: "Degrees of turn from one copy to the next, to start with.",
    s: "Extra turn added with each new copy, so the twist gets faster or slower going inward.",
    f: "Size of each copy compared with the one before. Lower closes in on the centre quickly.",
    t: "Thickness of the copies' lines.",
    showCellOutlines: "Draws the edge of every cell on top.",
    outlineWidth: "Thickness of the cell edges. Used with Show cell outlines.",
    showSites: "Marks each cell's starting point with a dot.",
  },
  controls: {
    numSites: { label: "Sites",         widget: "range", min: 5,    max: 200,  step: 1,     default: 50 },
    seed:     { label: "Seed",          widget: "range", min: 1,    max: 9999, step: 1,     default: 1 },
    evenness: { label: "Evenness",      widget: "range", min: 0,    max: 10,   step: 1,     default: 0 },
    depth:    { label: "Depth",         widget: "range", min: 0,    max: 120,  step: 1,     default: 40 },
    r:        { label: "Rotate start",  widget: "range", min: -30,  max: 30,   step: 0.5,   default: 5 },
    s:        { label: "Rotate step",   widget: "range", min: -5,   max: 5,    step: 0.1,   default: 1 },
    f:        { label: "Scale factor",  widget: "range", min: 0.70, max: 0.99, step: 0.005, default: 0.85 },
    t:        { label: "Line width",    widget: "range", min: 0.1,  max: 3,    step: 0.1,   default: 0.3 },
    color:   { widget: "macro", type: "color", default: "#000000" },
    alpha:    { widget: "macro", type: "alpha", default: 0.9 },
    showCellOutlines: { label: "Show cell outlines", widget: "checkbox", default: false },
    outlineStroke:    { widget: "macro", type: "color", label: "Outline color", default: "#999999" },
    outlineWidth:     { label: "Outline width",      widget: "range", min: 0.1, max: 2, step: 0.1, default: 0.5 },
    showSites:        { label: "Show sites",         widget: "checkbox", default: false }
  }, // end controls

  params: {
    numSites: 50,
    seed: 1,
    evenness: 0,
    depth: 40,
    r: 5,
    s: 1,
    f: 0.85,
    t: 0.3,
    color: "#000000",
    alpha: 0.9,
    showCellOutlines: false,
    outlineStroke: "#999999",
    outlineWidth: 0.5,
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
