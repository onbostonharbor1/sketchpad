/* ============================================================
   Lissajous Curve Stitch
   Gallery Script (ParameterControls-integrated)

   SOURCE
   ------
   Converted from standalone HTML scaffold:
   - Curve-stitch Lissajous explorer
   - Sliders for amplitude, frequency, phase, point count, stitch step

   GOAL
   ----
   - Run under Gallery calling runPattern()
   - Use parameterControls.js
   - Match drawRegistry-style lifecycle and naming

   ASSUMPTIONS (FAIL-FAST)
   -----------------------
   - global ctx exists
   - #action exists

   WHAT THE SETTINGS DO
   --------------------
   a  how many times the curve swings across; b  how many times it swings up and
   down. Their ratio sets the figure: 3 and 2 make a pretzel, equal numbers make
   an ellipse, a line or a circle. Large numbers give a tight weave.
   Phase slides the across swing against the up swing, which appears to turn the
   figure; at some values it folds flat onto itself.
   Width (A) and Height (B) only stretch it.
============================================================ */

/*
    Here’s a complete, standalone HTML + JavaScript scaffold for a Curve-Stitch Lissajous Explorer. This version:
• 🧵 Uses straight-line stitching between points on a Lissajous curve
• 🎛️ Includes interactive sliders for controlling amplitude, frequency, and phase
• 🖼️ Renders the stitched curve on a canvas
• 🧠 Designed for extensibility—easy to animate, archive, or combine with your gallery system

---
  🧾 Full HTML + JS: Lissajous Curve-Stitch Explorer
*/

import { buildParameterControls } from "/ui/parameterControls.js";

/* ============================================================
   scriptInfo
============================================================ */
export const scriptInfo = {

  title: "Lissajous Curve Stitch",

  params: {
    A: 150,
    B: 150,
    a: 3,
    b: 2,
    delta: 1.57,
    steps: 300,
    step: 50,

    color: "#3366cc",
    lineWidth: 1
  },

  help: {
    step: "Each line joins a point to the one this many places further on.",
    a: "How many times the curve swings across. With Up waves it sets the figure: 3 and 2 make a pretzel; equal numbers an ellipse, line or circle.",
    b: "How many times the curve swings up and down. Large numbers give a tight weave.",
    delta: "Slides the across swing against the up swing, which appears to turn the figure; at some values it folds flat.",
    A: "Stretches the figure across. It does not change its shape.",
    B: "Stretches the figure up and down. It does not change its shape.",
  },
  controls: {

    A: {
      widget: "range",
      label: "Width (A)",
      min: 10,
      max: 300,
      step: 1
    },

    B: {
      widget: "range",
      label: "Height (B)",
      min: 10,
      max: 300,
      step: 1
    },

    a: {
      widget: "range",
      label: "Across waves (a)",
      min: 1,
      max: 10,
      step: 1
    },

    b: {
      widget: "range",
      label: "Up waves (b)",
      min: 1,
      max: 10,
      step: 1
    },

    delta: {
      widget: "range", unit: "radians",
      label: "δ (Phase Shift) (°)",
      min: 0,
      max: 360,
      step: 1
    },

    steps: { widget: "macro", type: "steps", label: "Point Count", max: 1000 },

    step: {
      widget: "range",
      label: "Stitch Step",
      min: 1,
      max: 300,
      step: 1
    },

    color: { widget: "macro", type: "color", label: "Stroke Color" },

    lineWidth: { widget: "macro", type: "lineWidth", max: 6, step: 0.5 }

  },

  elements: {
    element: null
  }

}; // end scriptInfo


// Compatibility aliases (per your Gallery conversion rules)
scriptInfo.parameters = scriptInfo.params;

scriptInfo.redrawHandler = function redrawHandler() {
  update(scriptInfo.params);
  draw();
}; // end redrawHandler

scriptInfo.onParamChange = function onParamChange() {
  // Compatibility no-op
}; // end onParamChange


/* ============================================================
   runPattern()
   ------------------------------------------------------------
   Gallery entry point.
   NO ctx argument. NO ctx variable declared.
============================================================ */
export function runPattern() {

  init();

  buildParameterControls(scriptInfo, "tab-scripts", true);

  scriptInfo.redrawHandler();

} // end runPattern


/* ============================================================
   init()
   ------------------------------------------------------------
   Cold-start only.
============================================================ */
function init() {

  scriptInfo.elements.element = {
    W: 0,
    H: 0,
    cx: 0,
    cy: 0,
    points: []
  };

} // end init


/* ============================================================
   update(params)
   ------------------------------------------------------------
   Recompute point set deterministically from params.
============================================================ */
function update(params) {

  const e = scriptInfo.elements.element;

  e.W = ctx.canvas.width;
  e.H = ctx.canvas.height;

  e.cx = e.W / 2;
  e.cy = e.H / 2;

  e.points = generateLissajousPoints(params, e.cx, e.cy);

} // end update


/* ============================================================
   generateLissajousPoints(params, cx, cy)
============================================================ */
function generateLissajousPoints(params, cx, cy) {

  const pts = [];

  const A = params.A;
  const B = params.B;
  const a = params.a;
  const b = params.b;
  const delta = params.delta;

  const pointCount = Math.max(10, Math.floor(params.steps));

  for (let i = 0; i < pointCount; i++) {

    const t = (i / pointCount) * Math.PI * 2;

    const x = cx + A * Math.sin(a * t + delta);
    const y = cy + B * Math.sin(b * t);

    pts.push({ x, y });

  }

  return pts;

} // end generateLissajousPoints


/* ============================================================
   draw()
============================================================ */
function draw() {

  const e = scriptInfo.elements.element;
  const p = scriptInfo.params;

  ctx.setTransform(1, 0, 0, 1, 0, 0);

  ctx.strokeStyle = p.color;
  ctx.lineWidth = p.lineWidth;

  const pts = e.points;
  const n = pts.length;

  if (n < 2) return;

  const step = ((Math.floor(p.step) % n) + n) % n;

  for (let i = 0; i < n; i++) {

    const j = (i + step) % n;

    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[j].x, pts[j].y);
    ctx.stroke();

  }

} // end draw
