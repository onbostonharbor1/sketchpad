/* ============================================================
   Superformula — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Draw Johan Gielis's superformula, one equation that makes circles, stars,
   flowers, shells and many shapes between. For an angle t the distance from
   the centre is

       r(t) = ( |cos(m t / 4) / a| ^ n2  +  |sin(m t / 4) / b| ^ n3 ) ^ (-1 / n1)

   m is the number of lobes (4 gives a square-ish shape, 5 a star with five
   tips, 6 a hexagon). n1, n2 and n3 round or pinch the lobes: all three equal
   to 2 give a circle (with m = 4), small values give spikes, large values give
   fat rounded shapes. a and b stretch the shape across and up.

   Skip joins each point to the one Skip places on (the chords of curve
   stitching) instead of the next: 1 draws the outline.

   Every line goes through drawLine (draw/drawUtilities.js).
   Written 22 December 2026 (Barry: other shapes).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";


/* makeCurve(settings): the outline as an array of { x, y }, scaled to fill the canvas. */
function makeCurve(s) {
  const raw = [];
  for (let k = 0; k < s.steps; k++) {
    const t = s.turns * 2 * Math.PI * k / s.steps;
    const across = Math.pow(Math.abs(Math.cos(s.m * t / 4) / s.a), s.n2);
    const up = Math.pow(Math.abs(Math.sin(s.m * t / 4) / s.b), s.n3);
    const sum = across + up;
    const r = sum === 0 ? 0 : Math.pow(sum, -1 / s.n1);
    raw.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
  }

  let biggest = 1e-9;
  for (const p of raw) biggest = Math.max(biggest, Math.abs(p.x), Math.abs(p.y));
  const scale = (Math.min(ctx.canvas.width, ctx.canvas.height) / 2 - 40) / biggest;
  return raw.map((p) => ({ x: ctx.canvas.width / 2 + p.x * scale, y: ctx.canvas.height / 2 + p.y * scale }));
} // end makeCurve


function init() {
  scriptInfo.elements = { settings: null, curve: [], madeFor: "" };
} // end init


function update(params) {
  const elements = scriptInfo.elements;
  const settings = {
    m:      parseFloat(params.m),
    n1:     Math.max(0.05, parseFloat(params.n1)),
    n2:     parseFloat(params.n2),
    n3:     parseFloat(params.n3),
    a:      Math.max(0.1, parseFloat(params.a)),
    b:      Math.max(0.1, parseFloat(params.b)),
    turns:  Math.max(1, parseInt(params.turns, 10)),
    steps: Math.max(20, parseInt(params.steps, 10)),
    skip:   Math.max(1, parseInt(params.skip, 10)),
    lineWidth:   parseFloat(params.lineWidth),
    color:  params.color
  };
  elements.settings = settings;

  const madeFor = [settings.m, settings.n1, settings.n2, settings.n3, settings.a, settings.b, settings.turns,
    settings.steps, ctx.canvas.width, ctx.canvas.height].join(",");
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

  for (let i = 0; i < curve.length; i++) {
    drawLine(curve[i], curve[(i + settings.skip) % curve.length], settings.color, settings.lineWidth);
  }
} // end draw


export const scriptInfo = {
  title: "Superformula",

  help: {
    m: "Number of lobes or corners round the shape: 5 gives five points, 6 a hexagon.",
    n1: "Small values exaggerate the points and dents; large values bring the shape closer to a circle.",
    n2: "Reshapes the lobes through the cosine half of the formula. When it differs from n3 they come out uneven.",
    n3: "Reshapes the lobes through the sine half of the formula. When it differs from n2 they come out uneven.",
    a: "Scales the cosine half of the formula. With 4 lobes it stretches the shape across; with other counts it changes lobes unevenly.",
    b: "Scales the sine half of the formula. With 4 lobes it stretches the shape up and down; with other counts it changes lobes unevenly.",
    turns: "How many times round the centre the line is traced. Some lobe counts need more than one turn to close.",
  },

  controls: {
    m:      { label: "Lobes (m)",  widget: "range", min: 0,   max: 24,  step: 0.5,  default: 5 },
    n1:     { label: "Fullness (n1)",         widget: "range", min: 0.1, max: 20,  step: 0.1,  default: 2 },
    n2:     { label: "Cos bend (n2)",         widget: "range", min: 0.1, max: 20,  step: 0.1,  default: 7 },
    n3:     { label: "Sin bend (n3)",         widget: "range", min: 0.1, max: 20,  step: 0.1,  default: 7 },
    a:      { label: "Stretch (a)",          widget: "range", min: 0.2, max: 3,   step: 0.05, default: 1 },
    b:      { label: "Stretch (b)",          widget: "range", min: 0.2, max: 3,   step: 0.05, default: 1 },
    turns:  { label: "Turns",      widget: "range", min: 1,   max: 12,  step: 1,    default: 2 },
    steps: { widget: "macro", type: "steps", label: "Points", max: 1000, step: 10, default: 600 },
    skip:   { widget: "macro", type: "skip", default: 1 },
    lineWidth:   { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.2 },
    color:  { widget: "macro", type: "color", default: "#1a6a3a" }
  }, // end controls

  params: {
    m: 5, n1: 2, n2: 7, n3: 7, a: 1, b: 1, turns: 2, steps: 600, skip: 1, lineWidth: 1.2, color: "#1a6a3a"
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
