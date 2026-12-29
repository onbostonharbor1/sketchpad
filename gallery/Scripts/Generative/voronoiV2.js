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
   lib/voronoiCells.js works out the cells (each cell is the whole canvas
   cut by the line halfway to every other site), moves the sites to their
   cells' centres Evenness times (Lloyd's method), and scatters the sites
   from a seeded random-number routine, so a seed always gives the same
   picture. The script Voronoi Stitch shares that file.

   THE SITES ARE HANDLES (27 December, Barry)
   ------------------------------------------
   Each site is a red handle, one entry of params.points, as in Joined
   Parabolas (M x N) (gallery/Scripts/Curve Stitch/manyRowsColumns.js). Drag
   one and every cell round it changes at once: the cells are made again from
   the sites on every move (about 200 sites is quick enough, per
   lib/voronoiCells.js). Seed and Evenness only give the starting layout:
   change either and the sites are laid out again, giving up any drags. Sites
   adds handles (at the places the starting layout for that count has them) or
   takes the last ones away, and keeps the drags of the rest. Which layout the
   handles came from (madeFor) is kept in params too, because the app's Undo
   keeps copies of params and only of params.

   CONTROLS
   --------
     Sites, Seed, Evenness        where the cells start (the handles are where they are now)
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
import { armInteractor } from "/ui/interactor.js";          // puts the red drag handles on a list of points
import { cellCentre, evenCells, voronoiCells } from "/gallery/Scripts/Generative/lib/voronoiCells.js";


/* ------------------------------------------------------------
   startingSites(settings, count)
   The sites a layout starts from: count of them, scattered by the seed and
   moved to their cells' centres Evenness times (Lloyd's method).
------------------------------------------------------------ */
function startingSites(settings, count) {
  return evenCells(count, settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height).sites;
} // end startingSites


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
   A cold start: the settings from params, then the sites and cells.
------------------------------------------------------------ */
function init() {
  scriptInfo.elements = { settings: null, sites: [], cells: [] };
  update(scriptInfo.params);
} // end init


/* ------------------------------------------------------------
   update(params)
   The settings as numbers. The handles are laid out afresh only when Seed,
   Evenness or the canvas size has changed (params.madeFor says which layout
   they came from); when only Sites has changed, handles are added or taken
   away and the rest keep where they were dragged to. The cells are made again
   from the handles every time, since a drag moves them.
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

  const handles = params.points;
  const layout = [settings.seed, settings.evenness, ctx.canvas.width, ctx.canvas.height].join(",");
  let newHandles = false;
  if (params.madeFor !== layout) {
    handles.length = 0;
    handles.push(...startingSites(settings, settings.numSites));
    params.madeFor = layout;
    newHandles = true;
  } else if (handles.length !== settings.numSites) {
    if (handles.length > settings.numSites) {
      handles.length = settings.numSites;
    } else {
      const start = startingSites(settings, settings.numSites);
      for (let i = handles.length; i < settings.numSites; i++) handles.push(start[i]);
    }
    newHandles = true;
  }
  if (newHandles) armInteractor(scriptInfo);      // a different list of points, so different handles

  elements.sites = handles;
  elements.cells = voronoiCells(handles, ctx.canvas.width, ctx.canvas.height);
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
  interactive: true,                 // true: show the drag handles (the sites, params.points)

  help: {
    numSites: "How many cells the canvas is cut into. Each site is a red handle: drag one and its cells change. More sites add handles, fewer take the last ones away, and the others stay where you dragged them.",
    seed: "Picks a different random scatter. The same number always gives the same picture. A new seed lays the sites out again, giving up any dragging.",
    evenness: "0 is a plain random scatter; higher makes the cells more alike in size. A new value lays the sites out again, giving up any dragging.",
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
    showSites: false,
    points: [],            // the sites, one red handle each; filled by update
    madeFor: null          // which Seed, Evenness and canvas size the handles were laid out for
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
