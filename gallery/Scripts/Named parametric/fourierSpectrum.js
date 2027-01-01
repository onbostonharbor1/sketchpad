/* ============================================================
   Fourier Spectrum — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Show what a curve is made of. A closed curve can be written as a sum of
   circles, one for each whole-number speed ("harmonic"): the Fourier transform
   finds the size of each. This script draws the curve and, under it, a bar for
   the size of every harmonic from -Harmonics to +Harmonics. A positive harmonic turns
   one way and a negative one the other.

   WHAT TO LOOK FOR
   ----------------
   A Lissajous figure, x = sin(A t + Phase), y = sin(B t), is made of exactly
   four circles: speeds +A, -A, +B and -B, all the same size. So its spectrum is
   four bars (two when A and B are equal, since the bars land on top of each other)
   and nothing else. The bars at A and B are drawn red. Change A, B and
   Phase: the bars move, and Phase changes the angle each circle starts at but
   not its size, so the bars do not change.

   Roughen it. Ripple adds a wave of Ripple frequency waves round the loop, Ripple size
   tall: a few small bars appear around that frequency on each side, and the four big ones stay where they are.
   Noise adds random jitter: a low carpet of small bars across every frequency.
   That is the point of the transform: the broad shape and the fine detail are on
   different bars, and a filter (the next script, Fourier Filter) can keep one and
   drop the other.

   Other curves (Curve; A, B and Phase mean different things for each, see
   gallery/Scripts/Named parametric/lib/fourierCurves.js) have other bars: a rose has two, and a curve with sharp cusps has a long
   tail of small ones. Harmonic 0 is the centre of the curve, far bigger than the rest, and is not shown.

   Every line goes through drawLine (draw/drawUtilities.js); the labels through printText. The transform is
   fourierTerms in draw/shapers.js.
   Written 22 December 2026 (Barry: Fourier applied to selected Parametrics, Lissajous first).

   WHAT THE SETTINGS DO
   --------------------
   A and B mean something different for each Curve: Lissajous, the two
   frequencies; Rose, A sets the petals; Epicycloid, A lobes; Hypocycloid, A cusps;
   Limacon, A sets the inner loop; Superellipse, A sets how square it is.
   Cardioid uses neither (gallery/Scripts/Named parametric/lib/fourierCurves.js).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, printText } from "/draw/drawUtilities.js";
import { fourierTerms } from "/draw/shapers.js";
import { CURVE_CHOICES, curveLoop, rippled, fittedToCanvas } from "/gallery/Scripts/Named parametric/lib/fourierCurves.js";


function init() {
  scriptInfo.elements = { settings: null, curve: [], terms: [] };
} // end init


function update(params) {
  const s = {
    shape:    params.shape,
    a:        parseFloat(params.a),
    b:        parseFloat(params.b),
    phase:    parseFloat(params.phase),
    steps:   Math.max(32, parseInt(params.steps, 10)),
    ripple:   parseFloat(params.ripple),
    rippleAt: Math.max(1, parseInt(params.rippleAt, 10)),
    noise:    parseFloat(params.noise),
    shown:    Math.max(4, parseInt(params.shown, 10)),
    lineWidth:     parseFloat(params.lineWidth),
    color:    params.color
  };
  const elements = scriptInfo.elements;
  elements.settings = s;

  // The curve, with the ripple and the noise added. Noise is the jitter alone: the ripple is the wave.
  let loop = curveLoop(s.shape, s.steps, s.a, s.b, s.phase);
  loop = rippled(loop, s.ripple, s.rippleAt, 0);
  if (s.noise > 0) loop = rippled(loop, s.noise, 0, 7);
  elements.curve = fittedToCanvas(loop, ctx.canvas.width, ctx.canvas.height * 0.62, 30);
  elements.terms = fourierTerms(loop, s.shown, 1);          // from 1: the centre is left out
} // end update


function draw() {
  const { settings: s, curve, terms } = scriptInfo.elements;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  for (let i = 0; i < curve.length; i++) {
    drawLine(curve[i], curve[(i + 1) % curve.length], s.color, s.lineWidth);
  }

  // The spectrum: one vertical bar for each harmonic, as tall as its size, from the baseline up.
  const baseline = H * 0.95;
  const tallest = H * 0.28;
  const left = W * 0.06;
  const across = W * 0.88;
  let biggest = 1e-9;
  for (const t of terms) biggest = Math.max(biggest, Math.hypot(t.re, t.im));
  drawLine({ x: left, y: baseline }, { x: left + across, y: baseline }, "#888888", 1);
  for (const t of terms) {
    const x = left + across * (t.freq + s.shown) / (2 * s.shown);
    const height = tallest * Math.hypot(t.re, t.im) / biggest;
    const marked = s.shape === "lissajous" && (Math.abs(t.freq) === Math.round(s.a) || Math.abs(t.freq) === Math.round(s.b));
    drawLine({ x, y: baseline }, { x, y: baseline - height }, marked ? "#cc2222" : "#1a3a8a", 2);
  }
  printText("-" + s.shown, { x: left - 6, y: baseline + 4 });
  printText("0", { x: left + across / 2 - 4, y: baseline + 4 });
  printText("+" + s.shown, { x: left + across - 12, y: baseline + 4 });
} // end draw


export const scriptInfo = {
  title: "Fourier Spectrum",

  help: {
    a: "Means something different for each Curve: a Lissajous frequency; Rose petals; Epicycloid lobes; Hypocycloid cusps; the Limacon's inner loop; how square the Superellipse is. Cardioid ignores it.",
    b: "The second Lissajous frequency. The other curves mostly use only A.",
    shape: "Which curve is taken apart into harmonics.",
    phase: "Slides a Lissajous's across swing against its up swing. The other curves ignore it.",
    ripple: "Height of a wave added round the curve, as a fraction of its size. 0 is none.",
    rippleAt: "How many waves of ripple go round the curve. No effect when Ripple size is 0.",
    noise: "Adds random jitter to the curve, giving it fine roughness. 0 is none.",
    shown: "How far the bar chart reaches on each side of 0. Higher shows finer detail with the bars closer together.",
  },
  controls: {
    shape:    { label: "Curve",  widget: "select", options: CURVE_CHOICES },
    a:        { label: "Curve number (A)",      widget: "range", min: 1, max: 12, step: 1,   default: 3 },
    b:        { label: "Curve number (B)",      widget: "range", min: 1, max: 12, step: 1,   default: 2 },
    phase:    { label: "Phase",  widget: "range", min: 0, max: 180, step: 5,  default: 90 },
    steps:   { widget: "macro", type: "steps", label: "Points", max: 800, step: 8, default: 400 },
    ripple:   { label: "Ripple size",      widget: "range", min: 0, max: 0.3, step: 0.01, default: 0 },
    rippleAt: { label: "Ripple frequency", widget: "range", min: 1, max: 60,  step: 1,    default: 20 },
    noise:    { label: "Noise",            widget: "range", min: 0, max: 0.1, step: 0.005, default: 0 },
    shown:    { label: "Harmonics shown",  widget: "range", min: 4, max: 80,  step: 1,    default: 30 },
    lineWidth:     { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.5 },
    color:    { widget: "macro", type: "color", default: "#1a3a8a" }
  }, // end controls

  params: {
    shape: "lissajous", a: 3, b: 2, phase: 90, steps: 400, ripple: 0, rippleAt: 20, noise: 0, shown: 30, lineWidth: 1.5, color: "#1a3a8a"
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
