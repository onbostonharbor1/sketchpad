/* ============================================================
   Fourier Hybrid — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Make a new shape from two parametric curves by splitting each at a
   harmonic. The broad shape (the lowest harmonics, up to Cutoff) comes
   from Curve 1, and the fine detail (the harmonics above Cutoff) from Curve 2, added
   to it. Neither curve is drawn on, scaled or stretched; they are only
   taken apart by speed and put together. It is the same trick as a hybrid
   picture that shows one face close up and another from far away.

   Examples to try
   ---------------
     Curve 1 Superellipse (A 4: a squircle), Curve 2 Rose (A 9), Cutoff 2, Detail 0.3: a rounded square with
       a petalled edge.
     Curve 1 Cardioid, Curve 2 Lissajous (A 11, B 13), Cutoff 3, Detail 0.1: a heart with a fine
       scribbled edge.
     Curve 1 Lissajous (3, 2), Curve 2 Lissajous (8, 7), Detail 0.15, Cutoff 3: the pretzel
       with a second, fast pretzel wound round it.
   Cutoff low (1 to 3) gives a simple outline carrying Curve 2's detail; high gives mostly Curve 1 with a
   few touches of Curve 2. Detail is how much of Curve 2's fine detail is added: 0 is Curve 1
   smoothed, 1 is the full detail.

   Skip joins each point to the one Skip places on: chords across the hybrid, as in curve stitching.

   The filters are fourierFiltered in draw/shapers.js; the curves are in gallery/Scripts/Named parametric/lib/fourierCurves.js.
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
import { CURVE_CHOICES, curveLoop, fittedToCanvas } from "/gallery/Scripts/Named parametric/lib/fourierCurves.js";


function init() {
  scriptInfo.elements = { settings: null, hybrid: [], first: [], second: [] };
} // end init


function update(params) {
  const s = {
    shape1:  params.shape1,
    a1:      parseFloat(params.a1),
    b1:      parseFloat(params.b1),
    phase1:  parseFloat(params.phase1),
    shape2:  params.shape2,
    a2:      parseFloat(params.a2),
    b2:      parseFloat(params.b2),
    phase2:  parseFloat(params.phase2),
    steps:  Math.max(64, parseInt(params.steps, 10)),
    cutoff:  Math.max(1, parseInt(params.cutoff, 10)),
    detail:  parseFloat(params.detail),
    showSources: !!params.showSources,
    skip:    Math.max(1, parseInt(params.skip, 10)),
    lineWidth:    parseFloat(params.lineWidth),
    color:   params.color
  };
  const elements = scriptInfo.elements;
  elements.settings = s;

  const one = curveLoop(s.shape1, s.steps, s.a1, s.b1, s.phase1);
  const two = curveLoop(s.shape2, s.steps, s.a2, s.b2, s.phase2);
  const broad = fourierFiltered(one, 0, s.cutoff);
  const fine = fourierFiltered(two, s.cutoff + 1, one.length);
  const hybrid = broad.map((p, k) => ({ ...p, x: p.x + s.detail * fine[k].x, y: p.y + s.detail * fine[k].y }));

  const all = fittedToCanvas([...hybrid, ...one, ...two], ctx.canvas.width, ctx.canvas.height, 40);
  elements.hybrid = all.slice(0, hybrid.length);
  elements.first = all.slice(hybrid.length, hybrid.length + one.length);
  elements.second = all.slice(hybrid.length + one.length);
} // end update


function draw() {
  const { settings: s, hybrid, first, second } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  if (s.showSources) {
    for (let i = 0; i < first.length; i++) {
      drawLine(first[i], first[(i + 1) % first.length], "#cccccc", 0.6);
      drawLine(second[i], second[(i + 1) % second.length], "#e6c9c9", 0.6);
    }
  }
  for (let i = 0; i < hybrid.length; i++) {
    drawLine(hybrid[i], hybrid[(i + s.skip) % hybrid.length], s.color, s.lineWidth);
  }
} // end draw


export const scriptInfo = {
  title: "Fourier Hybrid",

  help: {
    shape1: "The curve that supplies the overall shape.",
    phase1: "Changes the form of Curve 1 when it is a Lissajous. Other curves ignore it.",
    shape2: "The curve that supplies the small detail.",
    phase2: "Changes the form of Curve 2 when it is a Lissajous. Other curves ignore it.",
    cutoff: "Where the split is made. Low takes only a simple outline from Curve 1 and more from Curve 2; high keeps more of Curve 1.",
    detail: "How much of Curve 2's fine detail is added. 0 leaves just Curve 1, smoothed.",
    showSources: "Draws the two starting curves faintly behind the result.",
    a1: "Means something different for each Curve: a Lissajous frequency; Rose petals; Epicycloid lobes; Hypocycloid cusps; the Limacon's inner loop; how square the Superellipse is. Cardioid ignores it.",
    b1: "The second Lissajous frequency. The other curves mostly use only A.",
    a2: "Means something different for each Curve: a Lissajous frequency; Rose petals; Epicycloid lobes; Hypocycloid cusps; the Limacon's inner loop; how square the Superellipse is. Cardioid ignores it.",
    b2: "The second Lissajous frequency. The other curves mostly use only A.",
  },
  controls: {
    shape1:  { label: "Curve 1 (broad shape)", widget: "select", options: CURVE_CHOICES },
    a1:      { label: "Curve 1 (A)",     widget: "range", min: 1, max: 24, step: 1,  default: 4 },
    b1:      { label: "Curve 1 (B)",     widget: "range", min: 1, max: 24, step: 1,  default: 3 },
    phase1:  { label: "Phase (1)", widget: "range", min: 0, max: 180, step: 5, default: 90 },
    shape2:  { label: "Curve 2 (fine detail)", widget: "select", options: CURVE_CHOICES },
    a2:      { label: "Curve 2 (A)",     widget: "range", min: 1, max: 24, step: 1,  default: 9 },
    b2:      { label: "Curve 2 (B)",     widget: "range", min: 1, max: 24, step: 1,  default: 7 },
    phase2:  { label: "Phase (2)", widget: "range", min: 0, max: 180, step: 5, default: 90 },
    steps:  { widget: "macro", type: "steps", label: "Points", max: 800, step: 8, default: 400 },
    cutoff:  { label: "Cutoff harmonic", widget: "range", min: 1, max: 40, step: 1, default: 2 },
    detail:  { label: "Detail",    widget: "range", min: 0, max: 1.5, step: 0.05, default: 0.3 },
    showSources: { label: "Show the two curves", widget: "checkbox", default: true },
    skip:    { widget: "macro", type: "skip", label: "Skip (chords)", default: 1 },
    lineWidth:    { widget: "macro", type: "lineWidth", max: 4, step: 0.1, default: 1.5 },
    color:   { widget: "macro", type: "color", default: "#1a3a8a" }
  }, // end controls

  params: {
    shape1: "superellipse", a1: 4, b1: 3, phase1: 90,
    shape2: "rose", a2: 9, b2: 7, phase2: 90,
    steps: 400, cutoff: 2, detail: 0.3, showSources: true, skip: 1, lineWidth: 1.5, color: "#1a3a8a"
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
