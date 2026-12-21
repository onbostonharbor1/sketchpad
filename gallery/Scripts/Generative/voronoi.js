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
   A cell starts as the whole canvas. For every other site, the cell
   is cut by the straight line halfway between the two sites, keeping
   the side nearer its own site (clipToNearSide). What is left is the
   cell. For 200 sites that is 200 × 199 cuts, quick enough to redo
   on every slider move.

   Evenness (Lloyd's method): each site is moved to the centre of its
   cell and the cells are made again, as many times as the slider
   says. More passes give cells of more even size and shape.

   The sites come from a small seeded random-number routine
   (seededRandom), so a seed always gives the same picture.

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


/* ------------------------------------------------------------
   seededRandom(seed)
   A function giving a new number from 0 up to 1 on each call, the same
   run of numbers for the same seed (the "mulberry32" routine).
------------------------------------------------------------ */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
} // end seededRandom


/* ------------------------------------------------------------
   clipToNearSide(cell, site, other)
   The part of the polygon cell nearer to site than to other: the cell
   cut by the line halfway between them. A corner is kept when it is on
   site's side; where an edge crosses the halfway line, the crossing
   point is added.
------------------------------------------------------------ */
function clipToNearSide(cell, site, other) {
  // A point p is on site's side when (p - middle) · (other - site) <= 0.
  const towardX = other.x - site.x;
  const towardY = other.y - site.y;
  const middleX = (site.x + other.x) / 2;
  const middleY = (site.y + other.y) / 2;
  const sideOf = (p) => (p.x - middleX) * towardX + (p.y - middleY) * towardY;

  const kept = [];
  for (let i = 0; i < cell.length; i++) {
    const from = cell[i];
    const to   = cell[(i + 1) % cell.length];
    const fromSide = sideOf(from);
    const toSide   = sideOf(to);
    if (fromSide <= 0) kept.push(from);
    if ((fromSide < 0 && toSide > 0) || (fromSide > 0 && toSide < 0)) {
      const along = fromSide / (fromSide - toSide);          // where the edge meets the line
      kept.push({ x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along });
    }
  }
  return kept;
} // end clipToNearSide


/* ------------------------------------------------------------
   voronoiCells(sites, width, height)
   One polygon (a list of corners) per site: its Voronoi cell within the
   canvas.
------------------------------------------------------------ */
function voronoiCells(sites, width, height) {
  const canvasCorners = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }];
  return sites.map((site, i) => {
    let cell = canvasCorners;
    for (let j = 0; j < sites.length && cell.length; j++) {
      if (j !== i) cell = clipToNearSide(cell, site, sites[j]);
    }
    return cell;
  });
} // end voronoiCells


/* ------------------------------------------------------------
   cellCentre(cell)
   The centre of a polygon's area (its centroid), from the shoelace sums.
   A cell too thin to have an area gives the average of its corners.
------------------------------------------------------------ */
function cellCentre(cell) {
  let twiceArea = 0, sumX = 0, sumY = 0;
  for (let i = 0; i < cell.length; i++) {
    const a = cell[i];
    const b = cell[(i + 1) % cell.length];
    const cross = a.x * b.y - b.x * a.y;
    twiceArea += cross;
    sumX += (a.x + b.x) * cross;
    sumY += (a.y + b.y) * cross;
  }
  if (Math.abs(twiceArea) < 1e-9) {
    return {
      x: cell.reduce((total, p) => total + p.x, 0) / cell.length,
      y: cell.reduce((total, p) => total + p.y, 0) / cell.length
    };
  }
  return { x: sumX / (3 * twiceArea), y: sumY / (3 * twiceArea) };
} // end cellCentre


/* ------------------------------------------------------------
   makeCells(settings)
   The sites and their cells: the sites scattered by the seed, then moved
   to their cells' centres Evenness times (Lloyd's method).
------------------------------------------------------------ */
function makeCells(settings) {
  const width  = ctx.canvas.width;
  const height = ctx.canvas.height;
  const random = seededRandom(settings.seed);

  let sites = [];
  for (let i = 0; i < settings.numSites; i++) sites.push({ x: random() * width, y: random() * height });

  let cells = voronoiCells(sites, width, height);
  for (let pass = 0; pass < settings.evenness; pass++) {
    sites = cells.map((cell, i) => (cell.length ? cellCentre(cell) : sites[i]));
    cells = voronoiCells(sites, width, height);
  }
  return { sites, cells };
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
  drawOutline(corners, settings.stroke, settings.t);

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
    drawOutline(corners, settings.stroke, settings.t);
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
    stroke:   params.stroke,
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

  controls: {
    numSites: { label: "Sites",         widget: "range", min: 5,    max: 200,  step: 1,     default: 50 },
    seed:     { label: "Seed",          widget: "range", min: 1,    max: 9999, step: 1,     default: 1 },
    evenness: { label: "Evenness",      widget: "range", min: 0,    max: 10,   step: 1,     default: 0 },
    depth:    { label: "Depth",         widget: "range", min: 0,    max: 120,  step: 1,     default: 40 },
    r:        { label: "Rotate start",  widget: "range", min: -30,  max: 30,   step: 0.5,   default: 5 },
    s:        { label: "Rotate step",   widget: "range", min: -5,   max: 5,    step: 0.1,   default: 1 },
    f:        { label: "Scale factor",  widget: "range", min: 0.70, max: 0.99, step: 0.005, default: 0.85 },
    t:        { label: "Line width",    widget: "range", min: 0.1,  max: 3,    step: 0.1,   default: 0.3 },
    stroke:   { label: "Color",         widget: "color",                                     default: "#000000" },
    alpha:    { label: "Transparency",  widget: "range", min: 0.05, max: 1,    step: 0.05,  default: 0.9 },
    showCellOutlines: { label: "Show cell outlines", widget: "checkbox", default: false },
    outlineStroke:    { label: "Outline color",      widget: "color",    default: "#999999" },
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
    stroke: "#000000",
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
