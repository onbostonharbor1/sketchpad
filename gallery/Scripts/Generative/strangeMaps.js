/* ============================================================
   Strange Maps: Peter de Jong, Clifford, Popcorn and Gingerbread Man — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Play with 2D point-iteration maps (the first group on
   paulbourke.net/fractals). A map is a rule that takes a point to the
   next point. Start anywhere, apply the rule again and again, and the
   points settle onto a shape called an attractor. A small change in a, b,
   c or d changes the shape completely, which is the fun of it.

   THE MAPS (x, y is the point, the next point is nx, ny)
   -----------------------------------------------------
     Peter de Jong   nx = sin(a y) - cos(b x)       ny = sin(c x) - cos(d y)
     Clifford        nx = sin(a y) + c cos(a x)     ny = sin(b x) + d cos(b y)
     Popcorn         nx = x - h sin(y + tan(3 y))   ny = y - h sin(x + tan(3 x))
                     (h is the Step slider; a to d are not used)
     Gingerbread man nx = 1 - y + |x|               ny = x   (a to d are not used; it depends
                     on the start point, the Start x and Start y sliders)
   Choosing a map in Map shows only the controls that map uses and sets them to values that draw it well
   (MAP_SETTINGS).
   Peter de Jong and Clifford take a, b, c and d between -3 and 3; most
   values give a dull spiral or a dot, and some give a lace. Move one
   slider slowly.

   Orbits is how many start points are used: Orbit 1 starts at Start x, Start y
   and the others at random places up to Start spread away. Peter de Jong
   and Clifford are happy with one; Popcorn and Gingerbread man need 20 or
   more to show anything.

   FROM A CLOUD TO A TEMPLATE
   --------------------------
   A map makes hundreds of thousands of points, far more than anyone can
   pound as nails. So the points are thinned: the canvas is cut into
   squares of the size the "Spacing" slider says, and only the first point
   to land in each square is kept. Bigger squares, fewer points, an even
   spread (a template wants a Spacing of 10 or more; a small Spacing shows
   the lace the map makes, which is in how crowded the points are). The points kept are in scriptInfo.elements.kept (the Console
   gives their count).

   Draw as: Points (each kept point a small dot) or Connected (a line from
   each kept point to the next, in the order the map made them: the map
   jumps about, so this gives a web).

   Every line goes through drawLine (draw/drawUtilities.js), so Final mode
   and stepping see it. The shape is scaled to fill the canvas.
   Written 22 December 2026 (Barry: Peter de Jong attractors, anything on
   paulbourke.net/fractals).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";

const DE_JONG = "dejong";
const CLIFFORD = "clifford";
const POPCORN = "popcorn";
const GINGERBREAD = "gingerbread";
const SETTLE = 100;          // the first points are dropped, while the point finds the attractor


/* nextPoint(map, settings, x, y): the point after (x, y). */
function nextPoint(map, s, x, y) {
  if (map === CLIFFORD) {
    return [Math.sin(s.a * y) + s.c * Math.cos(s.a * x), Math.sin(s.b * x) + s.d * Math.cos(s.b * y)];
  }
  if (map === POPCORN) {
    return [x - s.h * Math.sin(y + Math.tan(3 * y)), y - s.h * Math.sin(x + Math.tan(3 * x))];
  }
  if (map === GINGERBREAD) {
    return [1 - y + Math.abs(x), x];
  }
  return [Math.sin(s.a * y) - Math.cos(s.b * x), Math.sin(s.c * x) - Math.cos(s.d * y)];
} // end nextPoint


/* MAP_SETTINGS: the settings each map starts with when it is chosen in Map (a to d for Peter de Jong and
   Clifford, Step for Popcorn; Popcorn and Gingerbread man need many orbits to show anything). */
const MAP_SETTINGS = {
  [DE_JONG]:     { a: 1.4,  b: -2.3, c: 2.4, d: -2.1, startX: 0.1, startY: 0.1, orbits: 1,  spread: 3 },
  [CLIFFORD]:    { a: -1.4, b: 1.6,  c: 1.0, d: 0.7,  startX: 0.1, startY: 0.1, orbits: 1,  spread: 3 },
  [POPCORN]:     { h: 0.05, startX: 0.1, startY: 0.1, orbits: 40, spread: 3 },
  [GINGERBREAD]: { startX: 0.1, startY: 0.1, orbits: 30, spread: 3 }
}; // end MAP_SETTINGS


/* seededRandom(seed): a function giving a new number from 0 up to 1 on each call, the same run for the same seed. */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end seededRandom


/* makeKept(settings): run the map from each start point, scale the points to the canvas and thin them to one per
   square. Orbit 1 starts at Start x, Start y; the others start at random places up to Start spread from it (a
   single orbit of Popcorn or Gingerbread man is only a few points, so these maps want several). The iterations are
   shared out between the orbits. Returns an array of { x, y } in canvas pixels, in the order the map made them. */
function makeKept(s) {
  const raw = [];
  const random = seededRandom(1);
  const each = Math.max(1, Math.floor(s.iterations / s.orbits));
  for (let orbit = 0; orbit < s.orbits; orbit++) {
    let x = s.startX + (orbit === 0 ? 0 : (random() * 2 - 1) * s.spread);
    let y = s.startY + (orbit === 0 ? 0 : (random() * 2 - 1) * s.spread);
    for (let i = 0; i < each + SETTLE; i++) {
      [x, y] = nextPoint(s.map, s, x, y);
      if (!isFinite(x) || !isFinite(y)) break;       // a map that runs away gives what it had
      if (i >= SETTLE) raw.push({ x, y });
    }
  }
  if (raw.length === 0) return [];

  // Scale to fill the canvas, keeping the shape's proportions, with a margin.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const margin = 30;
  const spanX = Math.max(maxX - minX, 1e-9);
  const spanY = Math.max(maxY - minY, 1e-9);
  const scale = Math.min((width - 2 * margin) / spanX, (height - 2 * margin) / spanY);
  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;

  // One point to a square of the grid.
  const seen = new Set();
  const kept = [];
  const cell = Math.max(0.5, s.spacing);
  for (const p of raw) {
    const px = p.x * scale + offsetX;
    const py = p.y * scale + offsetY;
    const key = Math.floor(px / cell) + "," + Math.floor(py / cell);
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ x: px, y: py });
  }
  return kept;
} // end makeKept


/* ------------------------------------------------------------
   init(), update(params), draw()
------------------------------------------------------------ */
function init() {
  scriptInfo.elements = { settings: null, kept: [], madeFor: "", settingsFor: scriptInfo.params.map };
} // end init


function update(params) {
  const elements = scriptInfo.elements;

  // A different map was chosen: its own settings replace the sliders'. (The controls are rebuilt after this, so they show them.)
  if (params.map !== elements.settingsFor) {
    Object.assign(params, MAP_SETTINGS[params.map]);
    elements.settingsFor = params.map;
  }
  const settings = {
    map:        params.map,
    a:          parseFloat(params.a),
    b:          parseFloat(params.b),
    c:          parseFloat(params.c),
    d:          parseFloat(params.d),
    h:          parseFloat(params.h),
    startX:     parseFloat(params.startX),
    startY:     parseFloat(params.startY),
    orbits:     Math.max(1, parseInt(params.orbits, 10)),
    spread:     parseFloat(params.spread),
    iterations: parseInt(params.iterations, 10),
    spacing:    parseFloat(params.spacing),
    mode:       params.mode,
    lineWidth:       parseFloat(params.lineWidth),
    color:      params.color,
    alpha:      parseFloat(params.alpha)
  };
  elements.settings = settings;

  // The points are made again only when something that changes them has changed.
  const madeFor = [settings.map, settings.a, settings.b, settings.c, settings.d, settings.h, settings.startX,
    settings.startY, settings.orbits, settings.spread, settings.iterations, settings.spacing, ctx.canvas.width, ctx.canvas.height].join(",");
  if (madeFor !== elements.madeFor) {
    elements.kept = makeKept(settings);
    elements.madeFor = madeFor;
  }
} // end update


function draw() {
  const { settings, kept } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = settings.alpha;
  if (settings.mode === "connected") {
    for (let i = 1; i < kept.length; i++) {
      drawLine(kept[i - 1], kept[i], settings.color, settings.lineWidth);
    }
  } else {
    // A dot is a short line as long as it is wide.
    for (const p of kept) {
      drawLine(p, { x: p.x + settings.lineWidth, y: p.y }, settings.color, settings.lineWidth);
    }
  }
  ctx.restore();
} // end draw


/* ------------------------------------------------------------
   scriptInfo
------------------------------------------------------------ */
export const scriptInfo = {
  title: "Strange Maps (Peter de Jong, Clifford, Popcorn, Gingerbread)",

  help: {
    map: "The rule that moves a point to its next place. Choosing one shows its settings and resets them to values that draw well.",
    a: "One of the four numbers in the Peter de Jong and Clifford rules. A small change can change the whole shape.",
    b: "The second number in the Peter de Jong and Clifford rules. Move it slowly and watch the shape change.",
    c: "The third number in the Peter de Jong and Clifford rules.",
    d: "The fourth number in the Peter de Jong and Clifford rules.",
    h: "How far a Popcorn point moves each time, which changes the swirls. Popcorn only.",
    startX: "How far across the first run starts. It matters most for Gingerbread man.",
    startY: "The up-and-down value the first run starts from. It matters most for Gingerbread man.",
    orbits: "How many start points are followed. Popcorn and Gingerbread man need many to show much.",
    spread: "How far from the start the other start points are scattered. No effect with 1 orbit.",
    iterations: "How many times the rule is applied, shared among the orbits. More fills in the shape.",
    spacing: "Keeps only one point in each square of this size. Higher gives fewer, more evenly spread points.",
    mode: "Draws each kept point as a dot, or joins them in the order they were made, which gives a web.",
  },
  controls: {
    map: { label: "Map", widget: "select", showsGroup: true, options: [
      { value: DE_JONG,     label: "Peter de Jong" },
      { value: CLIFFORD,    label: "Clifford" },
      { value: POPCORN,     label: "Popcorn" },
      { value: GINGERBREAD, label: "Gingerbread man" }
    ] },
    a: { label: "Map value (a)", belongsToGroup: [DE_JONG, CLIFFORD], widget: "range", min: -3, max: 3, step: 0.01, default: 1.4 },
    b: { label: "Map value (b)", belongsToGroup: [DE_JONG, CLIFFORD], widget: "range", min: -3, max: 3, step: 0.01, default: -2.3 },
    c: { label: "Map value (c)", belongsToGroup: [DE_JONG, CLIFFORD], widget: "range", min: -3, max: 3, step: 0.01, default: 2.4 },
    d: { label: "Map value (d)", belongsToGroup: [DE_JONG, CLIFFORD], widget: "range", min: -3, max: 3, step: 0.01, default: -2.1 },
    h: { label: "Step", belongsToGroup: POPCORN, widget: "range", min: 0.01, max: 0.2, step: 0.005, default: 0.05 },
    startX: { label: "Start x", widget: "range", min: -3, max: 3, step: 0.05, default: 0.1 },
    startY: { label: "Start y", widget: "range", min: -3, max: 3, step: 0.05, default: 0.1 },
    orbits: { label: "Orbits", widget: "range", min: 1, max: 60, step: 1, default: 1 },
    spread: { label: "Start spread", widget: "range", min: 0, max: 6, step: 0.1, default: 3 },
    iterations: { label: "Iterations", widget: "range", min: 1000, max: 500000, step: 1000, default: 300000 },
    spacing: { label: "Spacing", widget: "range", min: 0.5, max: 40, step: 0.5, default: 1 },
    mode: { label: "Draw as", widget: "select", options: [
      { value: "points",    label: "Points" },
      { value: "connected", label: "Connected" }
    ] },
    lineWidth:  { widget: "macro", type: "lineWidth", min: 0.2, max: 4, step: 0.1, default: 1 },
    color: { widget: "macro", type: "color", default: "#1a3a8a" },
    alpha: { widget: "macro", type: "alpha", default: 0.9 }
  }, // end controls

  params: {
    map: DE_JONG,
    a: 1.4, b: -2.3, c: 2.4, d: -2.1, h: 0.05,
    startX: 0.1, startY: 0.1,
    orbits: 1, spread: 3,
    iterations: 300000,
    spacing: 1,
    mode: "points",
    lineWidth: 1,
    color: "#1a3a8a",
    alpha: 0.9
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


export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.init();
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
