/* ============================================================
   Nautilus — Curve Stitching (Interactive)
   ------------------------------------------------------------
   Converted from standalone HTML to Sketchpad Scripts/Gallery script.

   UI GOAL
   -------
   Use the new "rangeHeader" control style (label + live value above slider).

   Lifecycle shape (drawRegistry-style):
     controls / params / elements / init / update / draw

   ParameterControls compatibility:
     parameters alias
     redrawHandler
     onParamChange (stub, required by some control flows)

   FAIL-FAST assumptions:
     - window.ctx exists (shared canvas 2D context)
     - buildParameterControls exists
     - target panel id = "tab-scripts"

   Transparency: an alpha control (default 0.12) sets the line opacity.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";


/* ============================================================
   Static text blocks (kept out of widget clutter)
   NOTE:
   Must be declared BEFORE scriptInfo references them.
============================================================ */
const NAUTILUS_INTRO_TEXT =
  "A parametric / logarithmic spiral with chord-stitching produces shell-like ridges."; // end NAUTILUS_INTRO_TEXT

const NAUTILUS_TIP_TEXT =
  "Tip: increase steps and lower opacity for smoother shells. Try different skip values to change ridges."; // end NAUTILUS_TIP_TEXT


/* ============================================================
   scriptInfo  (drawRegistry-shaped top object)
============================================================ */

export const scriptInfo = {

  // --- identity / metadata (drawRegistry-like) ---
  name:        "Nautilus — Curve Stitching",
  id:          "nautilusCurveStitching",
  version:     0.1,
  category:    "Elliptical",
  source:      "gallery",
  tags:        ["nautilus", "spiral", "curve-stitch"],
  description: "Log-spiral curve stitching with shell-like ridges.",

  // --- visual styling placeholders (drawRegistry-like) ---
  background: null,
  overlays:   [],
  transforms: [],

  // --- persistent runtime state (drawRegistry-like) ---
  elements: null,

  // --------------------------------------------------------
  // controls (kept as-is; uses rangeHeader + staticText + button)
  // --------------------------------------------------------
  help: {
    introText: "A note about this drawing; there is nothing to set.",
    steps: "How many points are put along the spiral. More gives a denser shell.",
    turns: "How many times the spiral goes round. It is always scaled to fit.",
    b: "How fast the spiral grows each turn. Higher leaves the inner turns small and the outer one wide.",
    skip: "How many points ahead each chord reaches. Two more sets of chords use about 0.6 and 1.5 times this.",
    alpha: "How solid the chords are. Higher is stronger, lower is fainter.",
    tipText: "A tip about the settings; there is nothing to set.",
  },
  controls: {

    introText: {
      widget: "staticText",
      getText: function (info) {
        return info.params.introText;
      }
    }, // end introText

    steps: {
      label: "Steps",
      widget: "rangeHeader",
      min: 64,
      max: 3000,
      step: 1,
      default: 600
    }, // end steps

    turns: {
      label: "Turns (θ max / 2π)",
      widget: "rangeHeader",
      min: 1,
      max: 20,
      step: 1,
      default: 6
    }, // end turns

    b: {
      label: "Spiral tightness (b)",
      widget: "rangeHeader",
      min: 0.05,
      max: 0.8,
      step: 0.01,
      default: 0.20
    }, // end b

    skip: {
      label: "Skip",
      widget: "rangeHeader",
      min: 1,
      max: 200,
      step: 1,
      default: 10
    }, // end skip

    alpha: {
      label: "Transparency",
      widget: "rangeHeader",
      min: 0.01,
      max: 0.5,
      step: 0.01,
      default: 0.12
    }, // end alpha

    exportPng: {
      label: "Export PNG",
      widget: "button",
      action: function () {
        exportCanvasPng("nautilus");
      }
    }, // end exportPng

    tipText: {
      widget: "staticText",
      getText: function (info) {
        return info.params.tipText;
      }
    } // end tipText

  }, // end controls

  // --------------------------------------------------------
  // params (authoritative live object)
  // --------------------------------------------------------
  params: {
    introText: NAUTILUS_INTRO_TEXT,
    tipText:   NAUTILUS_TIP_TEXT,

    steps: 600,
    turns:  6,
    b:      0.20,
    skip:   10,
    alpha:  0.12
  }, // end params

  // --------------------------------------------------------
  // lifecycle wrappers (thin; defer to workers)
  // --------------------------------------------------------
  init() {
    doInit(this);
  }, // end init

  update(params) {
    doUpdate(this, params);
  }, // end update

  draw() {
    doDraw(this);
  }, // end draw

  // --------------------------------------------------------
  // parameterControls compatibility
  // --------------------------------------------------------
  parameters: null,

  onParamChange() {
    // required by some parameterControls flows
  }, // end onParamChange

  redrawHandler() {
    this.update(this.params);
    this.draw();
  } // end redrawHandler

}; // end scriptInfo


/* ============================================================
   runPattern()
============================================================ */
export function runPattern() {

  if (!window.ctx) throw new Error("nautilus: window.ctx missing");

  scriptInfo.parameters = scriptInfo.params;

  scriptInfo.init();

  buildParameterControls(
    scriptInfo,
    "tab-scripts",
    true
  );

  scriptInfo.redrawHandler();

} // end runPattern


/* ============================================================
   Worker: doInit(info)
============================================================ */
function doInit(info) {

  if (!info) throw new Error("doInit: info missing");
  if (!info.params) throw new Error("doInit: info.params missing");

  const p = info.params;

  info.elements = {
    element: {
      introText: p.introText,
      tipText:   p.tipText,

      points: p.steps,
      turns:  p.turns,
      b:      p.b,
      skip:   p.skip,
      alpha:  p.alpha
    }
  };

} // end doInit


/* ============================================================
   Worker: doUpdate(info, params)
============================================================ */
function doUpdate(info, params) {

  if (!info) throw new Error("doUpdate: info missing");
  if (!info.elements || !info.elements.element) throw new Error("doUpdate: info.elements.element missing");
  if (!params) throw new Error("doUpdate: params missing");

  const e = info.elements.element;

  e.introText = params.introText;
  e.tipText   = params.tipText;

  e.points = parseInt(params.steps, 10);
  e.turns  = parseInt(params.turns, 10);
  e.b      = parseFloat(params.b);
  e.skip   = parseInt(params.skip, 10);
  e.alpha  = parseFloat(params.alpha);

  if (e.points < 64) e.points = 64;
  if (e.turns  < 1)  e.turns  = 1;
  if (e.skip   < 1)  e.skip   = 1;

  if (e.b < 0.05) e.b = 0.05;
  if (e.alpha < 0.01) e.alpha = 0.01;

} // end doUpdate


/* ============================================================
   Worker: doDraw(info)
============================================================ */
function doDraw(info) {

  if (!info) throw new Error("doDraw: info missing");
  if (!info.elements || !info.elements.element) throw new Error("doDraw: info.elements.element missing");

  drawNautilus(info.elements.element);

} // end doDraw


/* ============================================================
   Math / drawing helpers (original code, unchanged)
============================================================ */

/* ------------------------------------------------------------
   lerp(a, b, t)
------------------------------------------------------------ */
function lerp(a, b, t) {
  return a + (b - a) * t;
} // end lerp


/* ------------------------------------------------------------
   clearCanvasFull()
------------------------------------------------------------ */
function clearCanvasFull() {

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.restore();

} // end clearCanvasFull


/* ------------------------------------------------------------
   generateSpiralPoints(spec)
   Logarithmic spiral in polar: r = a * e^(b * theta)
------------------------------------------------------------ */
function generateSpiralPoints(spec) {

  const points  = spec.points;
  const turns   = spec.turns;
  const a       = spec.a;
  const b       = spec.b;
  const centerX = spec.centerX;
  const centerY = spec.centerY;
  const scale   = spec.scale;

  const pts = new Array(points);

  const thetaMax = turns * Math.PI * 2;

  for (let i = 0; i < points; i++) {

    const t = i / (points - 1);
    const theta = t * thetaMax;
    const r = a * Math.exp(b * theta);

    const x = centerX + r * Math.cos(theta) * scale;
    const y = centerY + r * Math.sin(theta) * scale;

    pts[i] = { x, y, theta, r };
  }

  return pts;

} // end generateSpiralPoints


/* ------------------------------------------------------------
   exportCanvasPng(filenameBase)
------------------------------------------------------------ */
function exportCanvasPng(filenameBase) {

  const canvas = ctx.canvas;

  const tmp = document.createElement("canvas");
  tmp.width  = canvas.width;
  tmp.height = canvas.height;

  const tctx = tmp.getContext("2d");
  tctx.drawImage(canvas, 0, 0);

  const url = tmp.toDataURL("image/png");

  const a = document.createElement("a");
  a.href = url;
  a.download = filenameBase + ".png";
  a.click();

} // end exportCanvasPng


/* ------------------------------------------------------------
   drawNautilus(thing)
------------------------------------------------------------ */
function drawNautilus(thing) {

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  clearCanvasFull();

  // ----------------------------------------------------------
  // Parameters (already normalized in update())
  // ----------------------------------------------------------
  const points = thing.points;
  const turns  = thing.turns;
  const b      = thing.b;
  const skip   = thing.skip;
  const alpha  = thing.alpha;

  // ----------------------------------------------------------
  // Background (linear gradient, like the original)
  // ----------------------------------------------------------
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#071025");
  grad.addColorStop(1, "#07111d");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();

  // ----------------------------------------------------------
  // Center placement (keeps aperture offset left)
  // ----------------------------------------------------------
  const cx = w * 0.36;
  const cy = h * 0.50;

  // ----------------------------------------------------------
  // Scale so spiral fits
  // ----------------------------------------------------------
  const a0 = 2.8;

  const thetaMax = turns * Math.PI * 2;
  const rMax = a0 * Math.exp(b * thetaMax);

  const scale = Math.min(w, h) * 0.55 / rMax;

  const pts = generateSpiralPoints({
    points:  points,
    turns:   turns,
    a:       a0,
    b:       b,
    centerX: cx,
    centerY: cy,
    scale:   scale
  });

  // ----------------------------------------------------------
  // Color palette along curve (shell-ish)
  // ----------------------------------------------------------
  function colorForIndex(i) {

    const t = i / points;

    const rr = Math.round(lerp(220, 255, Math.pow(t, 0.6)));
    const gg = Math.round(lerp(160, 245, Math.pow(t, 0.9)));
    const bb = Math.round(lerp(120, 220, t));

    return "rgba(" + rr + "," + gg + "," + bb + "," + alpha + ")";

  } // end colorForIndex

  ctx.lineCap = "round";

  // ----------------------------------------------------------
  // Curve stitching layers
  // ----------------------------------------------------------
  const layerSkips = [
    skip,
    Math.max(1, Math.floor(skip * 0.6)),
    Math.max(1, Math.floor(skip * 1.5))
  ];

  for (let layer = 0; layer < layerSkips.length; layer++) {

    const s = layerSkips[layer];

    for (let i = 0; i < points; i++) {

      const j = (i + s) % points;

      const p = pts[i];
      const q = pts[j];

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);

      ctx.strokeStyle = colorForIndex(i);
      ctx.lineWidth = 1.0;
      ctx.stroke();

    }
  }

  // ----------------------------------------------------------
  // Outline spiral accent
  // ----------------------------------------------------------
  ctx.beginPath();

  for (let i = 0; i < points; i++) {
    const p = pts[i];
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // ----------------------------------------------------------
  // Aperture highlight
  // ----------------------------------------------------------
  ctx.beginPath();

  const apertureR = Math.max(6, Math.min(40, Math.log(points) * 2));

  ctx.arc(cx, cy, apertureR, 0, Math.PI * 2);

  ctx.fillStyle = "rgba(8,10,15,0.9)";
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

} // end drawNautilus
