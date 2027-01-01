/* ============================================================
   Fourier Epicycles — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Take apart a parametric curve into the circles that make it, and show them
   working. The curve's Fourier transform gives, for each speed (harmonic), a
   circle: its size and the angle it starts at. Place the circles end to end,
   each turning at its own speed about the end of the one before, and the end of
   the last one traces the curve. That is what you see here, frozen at one moment, which the
   Position slider sets (0 is the start of the curve, 1 the finish).

   WHAT YOU SEE
   ------------
     grey        the original curve
     colour      the curve the chosen circles draw (it is the original when there are enough of them)
     thin circles and arms   the chain at Position
   The circles are in order of size, biggest first, which is also the order in which each
   one adds most to the picture. Circles is how many are used. For a Lissajous figure four are enough
   (the curve is exactly four circles: see Fourier Spectrum), and more change nothing; for a Rose,
   Epicycloid or Hypocycloid a few more; for a curve with cusps or a ripple, many.
   Add Ripple to see how many more circles that takes.

   Slide Position and watch the last arm: its end stays on the colour curve.
   Lower Circles one by one and watch the curve lose its finest detail first, the
   big circles last.

   The transform is fourierTerms in draw/shapers.js; the curves and the ripple are in gallery/Scripts/Named parametric/lib/fourierCurves.js.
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
import { fourierTerms } from "/draw/shapers.js";
import { CURVE_CHOICES, curveLoop, rippled, fitFor } from "/gallery/Scripts/Named parametric/lib/fourierCurves.js";

const CIRCLE_SEGMENTS = 48;


/* chainAt(terms, turn): the running end point after each term, at turn (0 to 1 round the curve). Returns the
   list of { x, y } starting with the first term's own place, one for each term. */
function chainAt(terms, turn) {
  const ends = [];
  let x = 0;
  let y = 0;
  for (const t of terms) {
    const angle = 2 * Math.PI * t.freq * turn;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    x += t.re * c - t.im * s;
    y += t.re * s + t.im * c;
    ends.push({ x, y });
  }
  return ends;
} // end chainAt


function init() {
  scriptInfo.elements = { settings: null, source: [], redrawn: [], chain: [], fit: null, terms: [] };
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
    circles:  Math.max(1, parseInt(params.circles, 10)),
    position: parseFloat(params.position),
    showChain: !!params.showChain,
    showSource: !!params.showSource,
    lineWidth:     parseFloat(params.lineWidth),
    color:    params.color
  };
  const elements = scriptInfo.elements;
  elements.settings = s;

  const loop = rippled(curveLoop(s.shape, s.steps, s.a, s.b, s.phase), s.ripple, s.rippleAt, 0);
  const fit = fitFor(loop, ctx.canvas.width, ctx.canvas.height, 50);
  const toCanvas = (p) => ({ x: p.x * fit.scale + fit.offsetX, y: p.y * fit.scale + fit.offsetY });

  // Every term, biggest first, the centre (frequency 0) always first: it is where the chain starts.
  const all = fourierTerms(loop, Math.floor((loop.length - 1) / 2), 0);
  const centre = all.filter((t) => t.freq === 0);
  const rest = all.filter((t) => t.freq !== 0).sort((p, q) => Math.hypot(q.re, q.im) - Math.hypot(p.re, p.im));
  const terms = [...centre, ...rest.slice(0, s.circles)];
  elements.terms = terms;
  elements.fit = fit;
  elements.source = loop.map(toCanvas);

  // The curve the chosen circles draw: the chain's end at each of the loop's points.
  elements.redrawn = [];
  for (let k = 0; k < loop.length; k++) {
    const ends = chainAt(terms, k / loop.length);
    elements.redrawn.push(toCanvas(ends[ends.length - 1]));
  }
  elements.chain = chainAt(terms, s.position);
} // end update


function draw() {
  const { settings: s, source, redrawn, chain, terms, fit } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  if (s.showSource) {
    for (let i = 0; i < source.length; i++) {
      drawLine(source[i], source[(i + 1) % source.length], "#bbbbbb", 0.8);
    }
  }
  for (let i = 0; i < redrawn.length; i++) {
    drawLine(redrawn[i], redrawn[(i + 1) % redrawn.length], s.color, s.lineWidth);
  }

  if (s.showChain) {
    // Term i is a circle about the end of the chain so far, as big as the term, with an arm to its end.
    const toCanvas = (p) => ({ x: p.x * fit.scale + fit.offsetX, y: p.y * fit.scale + fit.offsetY });
    for (let i = 1; i < terms.length; i++) {
      const from = toCanvas(chain[i - 1]);
      const to = toCanvas(chain[i]);
      const radius = Math.hypot(terms[i].re, terms[i].im) * fit.scale;
      for (let k = 0; k < CIRCLE_SEGMENTS; k++) {
        const a1 = 2 * Math.PI * k / CIRCLE_SEGMENTS;
        const a2 = 2 * Math.PI * (k + 1) / CIRCLE_SEGMENTS;
        drawLine({ x: from.x + radius * Math.cos(a1), y: from.y + radius * Math.sin(a1) },
                 { x: from.x + radius * Math.cos(a2), y: from.y + radius * Math.sin(a2) }, "#cc6622", 0.6);
      }
      drawLine(from, to, "#cc2222", 1.2);
    }
  }
} // end draw


export const scriptInfo = {
  title: "Fourier Epicycles",

  help: {
    a: "Means something different for each Curve: a Lissajous frequency; Rose petals; Epicycloid lobes; Hypocycloid cusps; the Limacon's inner loop; how square the Superellipse is. Cardioid ignores it.",
    b: "The second Lissajous frequency. The other curves mostly use only A.",
    shape: "The curve that is taken apart into circles.",
    phase: "Lissajous only. Slides one swing against the other, which appears to turn the figure.",
    ripple: "Adds small waves to the original curve. At 0 it is smooth.",
    rippleAt: "How many small waves go round the curve. Only shows when Ripple size is above 0.",
    circles: "How many circles are used, biggest first. Fewer loses fine detail from the coloured curve.",
    position: "Moves the chain of circles and arms along the curve; 0 is the start, 1 the finish.",
    showChain: "Shows the circles and arms that draw the curve.",
    showSource: "Shows the original curve in grey underneath.",
  },
  controls: {
    shape:    { label: "Curve",  widget: "select", options: CURVE_CHOICES },
    a:        { label: "Curve number (A)",      widget: "range", min: 1, max: 12, step: 1,   default: 3 },
    b:        { label: "Curve number (B)",      widget: "range", min: 1, max: 12, step: 1,   default: 2 },
    phase:    { label: "Phase",  widget: "range", min: 0, max: 180, step: 5,  default: 90 },
    steps:   { widget: "macro", type: "steps", label: "Points", max: 600, step: 8, default: 300 },
    ripple:   { label: "Ripple size",      widget: "range", min: 0, max: 0.3, step: 0.01, default: 0 },
    rippleAt: { label: "Ripple frequency", widget: "range", min: 1, max: 60,  step: 1,    default: 20 },
    circles:  { label: "Circles",  widget: "range", min: 1, max: 60, step: 1, default: 4 },
    position: { label: "Position", widget: "range", min: 0, max: 1, step: 0.005, default: 0.15 },
    showChain:  { label: "Show circles",  widget: "checkbox", default: true },
    showSource: { label: "Show original", widget: "checkbox", default: true },
    lineWidth:  { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.5 },
    color: { widget: "macro", type: "color", default: "#1a3a8a" }
  }, // end controls

  params: {
    shape: "lissajous", a: 3, b: 2, phase: 90, steps: 300, ripple: 0, rippleAt: 20,
    circles: 4, position: 0.15, showChain: true, showSource: true, lineWidth: 1.5, color: "#1a3a8a"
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
