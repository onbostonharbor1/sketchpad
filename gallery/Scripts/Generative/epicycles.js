/* ============================================================
   Epicycles — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Build a closed curve by adding turning circles (Fourier synthesis), the
   reverse of Fourier Smooth. Circle number k has a size, turns Speed k times
   while the point goes once round the curve, and starts at some angle. The
   curve is where the sum of all the circles' arms ends up:

       point(t) = sum over the circles of  size  x  ( cos(speed t + start), sin(speed t + start) )

   for t from 0 to one full turn. Speeds are whole numbers, so the curve
   always closes. With a few circles you get roses and spirographs; with
   many, sizes falling as 1/speed gives a curve like a random scribble.

   HOW THE CIRCLES ARE CHOSEN
   --------------------------
   Seed gives the random choices (the same seed, the same circles).
   Circles is how many there are. Largest speed is the highest speed they
   may take (speeds are -Largest to +Largest, never 0; a negative speed turns
   the other way). Falloff sets how fast sizes shrink with speed: size =
   1 / |speed| to the power Falloff, so 0 gives equal sizes and 2 makes the
   fast circles tiny. Points is how many points the curve has.

   Every line goes through drawLine (draw/drawUtilities.js).
   Written 22 December 2026 (Barry: something to play with using Fourier transforms).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";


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


/* makeCurve(settings): the closed curve as an array of { x, y }, scaled to fill the canvas. */
function makeCurve(s) {
  const random = seededRandom(s.seed);
  const circles = [];
  for (let i = 0; i < s.circles; i++) {
    let speed = 1 + Math.floor(random() * s.largest);
    if (random() < 0.5) speed = -speed;
    circles.push({ speed, size: 1 / Math.pow(Math.abs(speed), s.falloff), start: random() * 2 * Math.PI });
  }

  const raw = [];
  for (let k = 0; k < s.steps; k++) {
    const t = 2 * Math.PI * k / s.steps;
    let x = 0;
    let y = 0;
    for (const c of circles) {
      x += c.size * Math.cos(c.speed * t + c.start);
      y += c.size * Math.sin(c.speed * t + c.start);
    }
    raw.push({ x, y });
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const margin = 40;
  const spanX = Math.max(maxX - minX, 1e-9);
  const spanY = Math.max(maxY - minY, 1e-9);
  const scale = Math.min((ctx.canvas.width - 2 * margin) / spanX, (ctx.canvas.height - 2 * margin) / spanY);
  const offsetX = (ctx.canvas.width - spanX * scale) / 2 - minX * scale;
  const offsetY = (ctx.canvas.height - spanY * scale) / 2 - minY * scale;
  return raw.map((p) => ({ x: p.x * scale + offsetX, y: p.y * scale + offsetY }));
} // end makeCurve


function init() {
  scriptInfo.elements = { settings: null, curve: [], madeFor: "" };
} // end init


function update(params) {
  const elements = scriptInfo.elements;
  const settings = {
    seed:    parseInt(params.seed, 10),
    circles: Math.max(1, parseInt(params.circles, 10)),
    largest: Math.max(1, parseInt(params.largest, 10)),
    falloff: parseFloat(params.falloff),
    steps:  Math.max(20, parseInt(params.steps, 10)),
    skip:    Math.max(1, parseInt(params.skip, 10)),
    lineWidth:    parseFloat(params.lineWidth),
    color:   params.color
  };
  elements.settings = settings;

  const madeFor = [settings.seed, settings.circles, settings.largest, settings.falloff, settings.steps,
    ctx.canvas.width, ctx.canvas.height].join(",");
  if (madeFor !== elements.madeFor) {
    elements.curve = makeCurve(settings);
    elements.madeFor = madeFor;
  }
} // end update


function draw() {
  const { settings, curve } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  // Skip 1 joins each point to the next (the curve). A larger Skip joins each point to the one Skip places on:
  // chords across the curve, the way curve stitching does.
  for (let i = 0; i < curve.length; i++) {
    drawLine(curve[i], curve[(i + settings.skip) % curve.length], settings.color, settings.lineWidth);
  }
} // end draw


export const scriptInfo = {
  title: "Epicycles (Fourier synthesis)",

  help: {
    seed: "Each number gives a different random set of circles, so a different curve. The same number repeats it.",
    circles: "How many turning circles are added together. More makes a busier curve.",
    largest: "The fastest a circle may turn. Higher allows tighter, more frequent wiggles.",
    falloff: "How much smaller the fast circles are. At 0 all are the same size; higher gives a calmer curve.",
  },
  controls: {
    seed:    { label: "Seed",          widget: "range", min: 1,   max: 9999, step: 1,    default: 3 },
    circles: { label: "Circles",       widget: "range", min: 1,   max: 30,   step: 1,    default: 5 },
    largest: { label: "Largest speed", widget: "range", min: 1,   max: 40,   step: 1,    default: 7 },
    falloff: { label: "Falloff",       widget: "range", min: 0,   max: 3,    step: 0.1,  default: 1 },
    steps:  { widget: "macro", type: "steps", label: "Points", max: 1000, step: 10, default: 400 },
    skip:    { widget: "macro", type: "skip", default: 1 },
    lineWidth:    { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.2 },
    color:   { widget: "macro", type: "color", default: "#8a1a3a" }
  }, // end controls

  params: {
    seed: 3, circles: 5, largest: 7, falloff: 1, steps: 400, skip: 1, lineWidth: 1.2, color: "#8a1a3a"
  }, // end params

  elements: null,
  init,
  update,
  draw,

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
