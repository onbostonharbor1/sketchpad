/* ============================================================
   Fourier Filter — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Post-process a parametric curve with a Fourier filter. The curve is taken
   apart into circles by speed (harmonic), only the circles you choose are put
   back, and the result is drawn over the original. This is the same operation
   as a bass or treble control on sound.

   THE FILTER
   ----------
     Low-pass    keeps harmonics 0 up to To: the broad shape. Rounds corners and
                 removes ripple. To 1 is an ellipse; more bring the shape back.
     High-pass   keeps harmonics From and up: only the fine detail, as a wiggle
                 about the centre. It is small, so it is drawn alone and as big as the
                 canvas: the original is not shown for High-pass and Band-pass.
     Band-pass   keeps harmonics From up to To only: a single band of detail, for
                 instance the ripple alone, or the middle of the shape without
                 its broad outline or its fine texture.

   TRY
   ---
   1. Curve Lissajous, A 3, B 2, Ripple size 0.08, Ripple frequency 20: a pretzel with a ripple. Low-pass,
      To 5: the ripple is gone, and the pretzel is exact (a Lissajous has no harmonic above 3).
   2. High-pass, From 15: only the ripple is left, a wavy ring.
   3. Band-pass, From 18, To 22: the ripple again, with a little more of the shape.
   4. Curve Rose or Hypocycloid (sharp cusps), Low-pass, To 4 to 10: the cusps soften into loops.
   5. Raise Skip (chords) and Points to stitch chords across the filtered curve:
      curve stitching on a smoothed curve.
   6. Noise on, low-pass: random jitter smoothed to a gentle wobble. Different Noise gives a different
      wobble, always the same size.

   The filter is fourierFiltered in draw/shapers.js; the curves and the ripple are in gallery/Scripts/Named parametric/lib/fourierCurves.js.
   Every line goes through drawLine (draw/drawUtilities.js).
   Written 22 December 2026 (Barry: Fourier applied to selected Parametrics, Lissajous first).

   WHAT THE SETTINGS DO
   --------------------
   A and B mean something different for each Curve: Lissajous, the two
   frequencies; Rose, A sets the petals; Epicycloid, A lobes; Hypocycloid, A cusps;
   Limacon, A sets the inner loop; Superellipse, A sets how square it is.
   Cardioid uses neither (gallery/Scripts/Named parametric/lib/fourierCurves.js).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";
import { fourierFiltered } from "/draw/shapers.js";
import { CURVE_CHOICES, curveLoop, rippled, fittedToCanvas } from "/gallery/Scripts/Named parametric/lib/fourierCurves.js";
import { centreOfPoints } from "/draw/shapers.js";

const LOW = "low";
const HIGH = "high";
const BAND = "band";


function init() {
  scriptInfo.elements = { settings: null, source: [], filtered: [] };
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
    kind:     params.kind,
    from:     Math.max(1, parseInt(params.from, 10)),
    to:       Math.max(1, parseInt(params.to, 10)),
    showSource: !!params.showSource,
    skip:     Math.max(1, parseInt(params.skip, 10)),
    lineWidth:     parseFloat(params.lineWidth),
    color:    params.color
  };
  const elements = scriptInfo.elements;
  elements.settings = s;

  let loop = curveLoop(s.shape, s.steps, s.a, s.b, s.phase);
  loop = rippled(loop, s.ripple, s.rippleAt, 0);
  if (s.noise > 0) loop = rippled(loop, s.noise, 0, 7);

  // The kept harmonics. A high-pass or band-pass has no centre in it: it is drawn about the original's centre.
  let filtered;
  if (s.kind === HIGH) {
    filtered = fourierFiltered(loop, s.from, loop.length);
  } else if (s.kind === BAND) {
    filtered = fourierFiltered(loop, s.from, Math.max(s.from, s.to));
  } else {
    filtered = fourierFiltered(loop, 0, s.to);
  }
  if (s.kind !== LOW) {
    const c = centreOfPoints(loop);
    filtered = filtered.map((p) => ({ ...p, x: p.x + c.x, y: p.y + c.y }));
  }

  if (s.kind === LOW) {
    // Fit both to the canvas together, so they keep their place against each other.
    const both = fittedToCanvas([...loop, ...filtered], ctx.canvas.width, ctx.canvas.height, 40);
    elements.source = both.slice(0, loop.length);
    elements.filtered = both.slice(loop.length);
  } else {
    // The detail alone is small: it fills the canvas, and the original, at another size, is left out.
    elements.source = [];
    elements.filtered = fittedToCanvas(filtered, ctx.canvas.width, ctx.canvas.height, 40);
  }
} // end update


function draw() {
  const { settings: s, source, filtered } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  if (s.showSource) {
    for (let i = 0; i < source.length; i++) {
      drawLine(source[i], source[(i + 1) % source.length], "#bbbbbb", 0.6);
    }
  }
  for (let i = 0; i < filtered.length; i++) {
    drawLine(filtered[i], filtered[(i + s.skip) % filtered.length], s.color, s.lineWidth);
  }
} // end draw


export const scriptInfo = {
  title: "Fourier Filter",

  help: {
    a: "Means something different for each Curve: a Lissajous frequency; Rose petals; Epicycloid lobes; Hypocycloid cusps; the Limacon's inner loop; how square the Superellipse is. Cardioid ignores it.",
    b: "The second Lissajous frequency. The other curves mostly use only A.",
    shape: "Which curve is filtered.",
    phase: "Slides a Lissajous's across swing against its up swing. The other curves ignore it.",
    ripple: "Height of a wave added round the curve, as a fraction of its size. 0 is none.",
    rippleAt: "How many waves of ripple go round the curve. No effect when Ripple size is 0.",
    noise: "Adds random jitter to the curve, giving it fine roughness. 0 is none.",
    kind: "What is kept: the broad shape (low), only the fine detail (high), or a band between From and To.",
    from: "Lowest harmonic kept, for High-pass and Band-pass. Raising it drops more of the coarse shape.",
    to: "Highest harmonic kept, for Low-pass and Band-pass. Raising it brings back finer detail.",
    showSource: "Draws the unfiltered curve in grey behind the result. Low-pass only.",
  },
  controls: {
    shape:    { label: "Curve",  widget: "select", options: CURVE_CHOICES },
    a:        { label: "Curve number (A)",      widget: "range", min: 1, max: 12, step: 1,   default: 3 },
    b:        { label: "Curve number (B)",      widget: "range", min: 1, max: 12, step: 1,   default: 2 },
    phase:    { label: "Phase",  widget: "range", min: 0, max: 180, step: 5,  default: 90 },
    steps:   { widget: "macro", type: "steps", label: "Points", max: 800, step: 8, default: 400 },
    ripple:   { label: "Ripple size",      widget: "range", min: 0, max: 0.3, step: 0.01, default: 0.08 },
    rippleAt: { label: "Ripple frequency", widget: "range", min: 1, max: 60,  step: 1,    default: 20 },
    noise:    { label: "Noise",            widget: "range", min: 0, max: 0.1, step: 0.005, default: 0 },
    kind: { label: "Filter", widget: "select", options: [
      { value: LOW,  label: "Low-pass (keep the broad shape)" },
      { value: HIGH, label: "High-pass (keep only the detail)" },
      { value: BAND, label: "Band-pass (keep From to To)" }
    ] },
    from: { label: "From harmonic", widget: "range", min: 1, max: 100, step: 1, default: 15 },
    to:   { label: "To harmonic",   widget: "range", min: 1, max: 100, step: 1, default: 5 },
    showSource: { label: "Show original", widget: "checkbox", default: true },
    skip: { widget: "macro", type: "skip", label: "Skip (chords)", default: 1 },
    lineWidth:  { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.5 },
    color: { widget: "macro", type: "color", default: "#1a3a8a" }
  }, // end controls

  params: {
    shape: "lissajous", a: 3, b: 2, phase: 90, steps: 400, ripple: 0.08, rippleAt: 20, noise: 0,
    kind: LOW, from: 15, to: 5, showSource: true, skip: 1, lineWidth: 1.5, color: "#1a3a8a"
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
