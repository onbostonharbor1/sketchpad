/* ============================================================
   Pursuit, break apart
   Gallery Script (ParameterControls-integrated)

   This is the script Pursuit, all controls (pursuitAll.js) with two more controls, Break apart and Distance
   (item 266). Everything else is as it is there.

   BREAK APART
   -----------
   The figure is cut into one wedge for each corner of the starting polygon: the sector of the canvas, about
   its middle, whose middle line points at that corner at the start. Each wedge is moved straight out from
   the middle along its own middle line by Distance. One slider moves all the wedges by the same amount, so
   they stay a set and are never moved one at a time. With Break apart unticked, or Distance 0, the whole
   figure is drawn as it is in pursuitAll.js.

   ONE SCRIPT FOR THE ITERATIVE CHASE
   ----------------------------------
   Points start on a regular polygon and each moves a little toward a target, again and again. The picture
   is the polygon at each step (nested polygons), the paths of the points (trails), both, or each polygon
   filled with a little colour. This script carries the controls of the nine chase scripts it replaces in
   the set (the old scripts stay until Barry says to remove them):
       pursuit.js, pursuit2.js, pursuit3.js, pursuitMice.js, pursuitStatic5.js, pursuitDynamic5.js,
       pusuitSurface.js, copilot1.js, copilotAnimation.js
   pursuit4.js is not one of them: it stitches one side to another and nothing chases anything.

   Where two scripts named one control differently it appears once. Speed and Time step of the old scripts
   only ever multiplied each other, so they are one control here, Rate. Direction and Reverse are the same
   thing, so they are one control, Direction.

   THE COMPUTING
   -------------
   pursuitSteps in gallery/Ideabook/scripts/pursuitEngine.js: the rules (next, kth, opposite, centroid,
   random, circle, fixed), a fraction of the way or a fixed speed, a rate for each point, curvature bias,
   jitter, a seed, reverse. The engine was given an Alpha and a Range for this script (item 265). The
   dynamics of copilotAnimation.js (a velocity kept from step to step, steered toward the target) are the
   engine's curvature bias: the same idea, but not step for step the same numbers.

   ANIMATION
   ---------
   Animate plays the steps one after another, each frame fading the earlier ones a little (Fade); Step
   shows the next one; Reset starts again. The picture the animation builds is the same as the still one.

   SHOW POINTS
   -----------
   Marks every point of every polygon shown. They are the places a nail would go.

   Every line goes through drawLine (the engine's drawPursuit). The filled style fills polygons on the
   canvas, as pusuitSurface.js did.
============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { clearCanvas }            from "/ui/scriptRedraw.js";
import { pursuitSteps, drawPursuit } from "/gallery/Ideabook/scripts/pursuitEngine.js";


/* ============================================================
   scriptInfo
============================================================ */
export const scriptInfo = {

  title: "Pursuit, break apart",

  params: {
    // the start
    numPoints:   6,
    sizeBy:      "radius",
    size:        220,
    rotation:    0,
    direction:   "cw",
    // the chase
    rule:        "next",
    k:           2,
    move:        "fraction",
    rate:        0.08,
    speed:       4,
    diffSpeeds:  false,
    speedSpread: 0.5,
    speedSeed:   3,
    steps:       60,
    jitter:      0,
    bias:        0,
    seed:        1,
    circleRadius: 150,
    targetX:     0,
    targetY:     0,
    // the drawing
    style:       "polygons",
    color:       "#0000ff",
    blend:       false,
    color2:      "#d00000",
    lineWidth:   1,
    trailAlpha:  0.6,
    alphaBase:   0.03,
    alphaStep:   0.002,
    showPoints:  false,
    // breaking apart
    breakApart:  false,
    distance:    40,
    // the animation
    animate:       false,
    animationRate: 1,
    fadeStrength:  0.02
  },

  help: {
    numPoints: "How many points are chasing, at the corners of a regular polygon. Changing it restarts.",
    sizeBy: "Whether Size is the radius of the circle through the corners, or the length of one side.",
    size: "The size of the starting polygon, in pixels.",
    rotation: "Turns the starting polygon, in degrees.",
    direction: "Which way round the points chase. Anticlockwise gives a whorl that twists the other way.",
    rule: "What each point heads for: the next point, the one K places ahead, the one opposite, the middle of them all, a random other point, a spot going round a circle, or a fixed spot.",
    k: "How many places ahead the target is, for the K-th rule.",
    move: "Fraction: each point goes a set part of the way to its target, so the polygons shrink. Speed: it goes a set distance, so the paths keep their pace.",
    rate: "The part of the way to its target that each point goes in a step (Fraction). Larger shrinks and twists the figure faster.",
    speed: "How far each point goes in a step, in pixels (Speed).",
    diffSpeeds: "Gives each point its own rate, spread about the Rate or Speed, so the points do not keep in step.",
    speedSpread: "How much the points' rates differ from each other. Used with Different speeds.",
    speedSeed: "Picks a different mix of rates. Used with Different speeds.",
    steps: "How many steps the chase runs.",
    jitter: "A random nudge, in pixels, given to every point at each step, so the paths wobble.",
    bias: "How much a point keeps its last direction instead of turning straight to its target. 0 turns at once.",
    seed: "Makes the random target and the jitter repeat exactly. A different number gives a different mix.",
    circleRadius: "The radius of the circle the target moves round, for the Circle rule.",
    targetX: "How far right of the middle the fixed spot is, for the Fixed spot rule.",
    targetY: "How far below the middle the fixed spot is, for the Fixed spot rule.",
    style: "Nested polygons, polygons left open, the paths of the points, polygons with the paths, or each polygon filled with a little colour.",
    blend: "Changes the colour from the first polygon to the last.",
    color2: "The colour of the last polygon, when Blend colours is ticked.",
    trailAlpha: "How dark the lines are. Low values let overlapping lines build up.",
    alphaBase: "Filled style: how dark the first, outermost polygon's colour is.",
    alphaStep: "Filled style: how much darker each following polygon is than the one before.",
    showPoints: "Marks every point of every polygon shown. They are the places a nail would go.",
    breakApart: "Cuts the figure into one wedge for each corner of the starting polygon and moves each wedge straight out from the middle.",
    distance: "How far every wedge moves out from the middle, in pixels. All the wedges move together.",
    animate: "Plays the chase step by step. Untick to stop it; Step then moves it on one step at a time.",
    animationRate: "Screen frames to a step while animating. Larger is slower.",
    fadeStrength: "How quickly earlier lines fade to white at each step while animating. 0 never fades them."
  },

  controls: {

    numPoints:   { label: "Points",        widget: "range", min: 3,   max: 24,  step: 1,     showValue: true, showButtons: true },
    sizeBy:      { label: "Size by",       widget: "select", options: [ { value: "radius", label: "Radius" }, { value: "side", label: "Side length" } ] },
    size:        { label: "Size",          widget: "range", min: 20,  max: 400, step: 1,     showValue: true, showButtons: true },
    rotation:    { label: "Rotation",      widget: "range", min: 0,   max: 360, step: 1,     showValue: true, showButtons: true },
    direction:   { label: "Direction",     widget: "select", options: [ { value: "cw", label: "Clockwise" }, { value: "ccw", label: "Anticlockwise" } ] },

    rule: {
      label: "Rule", widget: "select",
      options: [
        { value: "next",     label: "Next point" },
        { value: "kth",      label: "K-th point" },
        { value: "opposite", label: "Opposite point" },
        { value: "centroid", label: "Middle of all" },
        { value: "random",   label: "Random point" },
        { value: "circle",   label: "Circle" },
        { value: "fixed",    label: "Fixed spot" }
      ]
    },
    k:           { label: "K",             widget: "range", min: 1,   max: 23,  step: 1,     showValue: true, showButtons: true },
    move:        { label: "Move",          widget: "select", options: [ { value: "fraction", label: "Fraction" }, { value: "speed", label: "Speed" } ] },
    rate:        { label: "Rate",          widget: "range", min: 0.005, max: 0.5, step: 0.005, showValue: true, showButtons: true },
    speed:       { label: "Speed",         widget: "range", min: 0.5, max: 30,  step: 0.5,   showValue: true, showButtons: true },
    diffSpeeds:  { label: "Different speeds", widget: "checkbox" },
    speedSpread: { label: "Spread",        widget: "range", min: 0,   max: 1,   step: 0.05,  showValue: true, showButtons: true },
    speedSeed:   { label: "Speed seed",    widget: "range", min: 0,   max: 20,  step: 1,     showValue: true, showButtons: true },
    steps:       { label: "Steps",         widget: "range", min: 1,   max: 600, step: 1,     showValue: true, showButtons: true },
    jitter:      { label: "Jitter",        widget: "range", min: 0,   max: 5,   step: 0.1,   showValue: true, showButtons: true },
    bias:        { label: "Curvature bias", widget: "range", min: 0,  max: 1,   step: 0.01,  showValue: true, showButtons: true },
    seed:        { label: "Seed",          widget: "range", min: 1,   max: 100, step: 1,     showValue: true, showButtons: true },
    circleRadius: { label: "Circle radius", widget: "range", min: 20, max: 400, step: 1,     showValue: true, showButtons: true },
    targetX:     { label: "Fixed spot X",  widget: "range", min: -400, max: 400, step: 1,    showValue: true, showButtons: true },
    targetY:     { label: "Fixed spot Y",  widget: "range", min: -400, max: 400, step: 1,    showValue: true, showButtons: true },

    style: {
      label: "Style", widget: "select",
      options: [
        { value: "polygons", label: "Nested polygons" },
        { value: "open",     label: "Open polygons" },
        { value: "trails",   label: "Trails" },
        { value: "both",     label: "Polygons and trails" },
        { value: "filled",   label: "Filled polygons" }
      ]
    },
    color:       { widget: "macro", type: "color" },
    blend:       { label: "Blend colours", widget: "checkbox" },
    color2:      { label: "End colour",    widget: "macro", type: "color" },
    lineWidth:   { widget: "macro", type: "lineWidth", min: 0.2, max: 6, step: 0.1, showValue: true, showButtons: true },
    trailAlpha:  { label: "Line alpha",    widget: "range", min: 0.01, max: 1, step: 0.01, showValue: true, showButtons: true },
    alphaBase:   { label: "Alpha base",    widget: "range", min: 0.005, max: 0.3, step: 0.005, showValue: true, showButtons: true },
    alphaStep:   { label: "Alpha step",    widget: "range", min: 0,   max: 0.01, step: 0.0005, showValue: true, showButtons: true },
    showPoints:  { label: "Show points",   widget: "checkbox" },

    breakApart:  { label: "Break apart",   widget: "checkbox" },
    distance:    { label: "Distance",      widget: "range", min: 0, max: 250, step: 1, showValue: true, showButtons: true },

    animate:       { label: "Animate",        widget: "checkbox" },
    animationRate: { label: "Animation rate", widget: "range", min: 1, max: 20, step: 1, showValue: true, showButtons: true },
    fadeStrength:  { label: "Fade",           widget: "range", min: 0, max: 0.2, step: 0.005, showValue: true, showButtons: true },
    stepButton:    { widget: "button", label: "Step",  action: "stepOnce", redraw: false },
    resetButton:   { widget: "button", label: "Reset", action: "resetSim", redraw: false }

  },

  actions: {

    // stepOnce: Step: shows the next step, when the animation is not running.
    stepOnce(info) {
      if (info.params.animate) return;
      showNextStep();
    }, // end stepOnce

    // resetSim: Reset: back to the first step, on a clean canvas.
    resetSim(info) {
      resetAnimation();
    } // end resetSim

  },

  parameters: null,
  redrawHandler: null,
  onParamChange: null

}; // end scriptInfo


/* ============================================================
   elements: the working data (the steps, the animation's place)
============================================================ */
const elements = {
  element: { steps: [], frame: 0, counter: 0, frameId: null }
}; // end elements


/* ============================================================
   helpers
============================================================ */

/* rgbOf: "#rrggbb" as { r, g, b } (0 when it is not that form). */
function rgbOf(color) {
  const n = [1, 3, 5].map((j) => parseInt(String(color).slice(j, j + 2), 16) || 0);
  return { r: n[0], g: n[1], b: n[2] };
} // end rgbOf


/* speedsFor: one rate for each point, spread about base (the mix the old pursuit2.js made, from a seed). */
function speedsFor(count, base, spread, seed) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 1) * (seed + 1) * 0.731;
    const f = Math.sin(t * 3.11) * Math.cos(t * 1.73);
    out.push(Math.max(0, base * (1 + spread * f)));
  }
  return out;
} // end speedsFor


/* startPoints: the corners of the regular polygon the chase starts from, round the middle of the canvas. */
function startPoints(p) {
  const n = Math.round(p.numPoints);
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const radius = p.sizeBy === "side" ? p.size / (2 * Math.sin(Math.PI / n)) : p.size;
  const turn = p.rotation * Math.PI / 180 - Math.PI / 2;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = turn + 2 * Math.PI * i / n;
    pts.push({ x: w / 2 + radius * Math.cos(a), y: h / 2 + radius * Math.sin(a) });
  }
  return pts;
} // end startPoints


/* engineSettings: the settings pursuitSteps and drawPursuit take, from the controls. */
function engineSettings(p) {
  const n = Math.round(p.numPoints);
  const base = p.move === "speed" ? p.speed : p.rate;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  return {
    steps: Math.round(p.steps),
    rule: p.rule,
    k: Math.round(p.k) % n || 1,
    move: p.move,
    f: p.rate,
    speed: p.speed,
    speeds: p.diffSpeeds ? speedsFor(n, base, p.speedSpread, p.speedSeed) : null,
    bias: p.bias,
    jitter: p.jitter,
    seed: p.seed,
    reverse: p.direction === "ccw",
    center: { x: w / 2, y: h / 2 },
    radius: p.circleRadius,
    target: { x: w / 2 + p.targetX, y: h / 2 + p.targetY },
    as: p.style === "trails" ? "trails" : (p.style === "both" ? "both" : "edges"),
    close: p.style !== "open",
    color: p.color,
    colors: p.blend ? [p.color, p.color2] : null,
    lineWidth: p.lineWidth,
    alpha: p.trailAlpha
  };
} // end engineSettings


/* markPoints: a small dot at every point of the steps from first to last. */
function markPoints(steps, first, last, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let k = first; k <= last && k < steps.length; k++) {
    for (const pt of steps[k]) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.5, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.restore();
} // end markPoints


/* fillSteps: each polygon from first to last filled with a little colour, darker by Alpha step at each step. */
function fillSteps(steps, first, last, p) {
  const rgb = rgbOf(p.color);
  for (let k = first; k <= last && k < steps.length; k++) {
    const pts = steps[k];
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    const a = Math.min(1, p.alphaBase + k * p.alphaStep);
    ctx.fillStyle = "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + "," + a + ")";
    ctx.fill();
  }
} // end fillSteps


/* drawWhole: the steps from first to last, in the chosen style, with the points if asked. */
function drawWhole(first, last) {
  const p = scriptInfo.params;
  const steps = elements.element.steps;
  if (p.style === "filled") fillSteps(steps, first, last, p);
  else drawPursuit(steps, { ...engineSettings(p), range: [first, last] });
  if (p.showPoints) markPoints(steps, first, last, p.color);
} // end drawWhole


/* drawSteps: the steps from first to last. With Break apart ticked and a Distance, the figure is drawn once for each corner of the start, clipped to that corner's wedge (the sector about the middle of the canvas, 360/Points degrees wide, whose middle line points at the corner) and moved out along the middle line by Distance. */
function drawSteps(first, last) {
  const p = scriptInfo.params;
  if (!p.breakApart || p.distance <= 0) {
    drawWhole(first, last);
    return;
  }
  const n = Math.round(p.numPoints);
  const cx = ctx.canvas.width / 2;
  const cy = ctx.canvas.height / 2;
  const far = Math.hypot(ctx.canvas.width, ctx.canvas.height);
  const turn = p.rotation * Math.PI / 180 - Math.PI / 2;
  const half = Math.PI / n;
  for (let i = 0; i < n; i++) {
    const middle = turn + 2 * Math.PI * i / n;
    ctx.save();
    ctx.translate(p.distance * Math.cos(middle), p.distance * Math.sin(middle));
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + far * Math.cos(middle - half), cy + far * Math.sin(middle - half));
    ctx.lineTo(cx + far * Math.cos(middle + half), cy + far * Math.sin(middle + half));
    ctx.closePath();
    ctx.clip();
    drawWhole(first, last);
    ctx.restore();
  }
} // end drawSteps


/* ============================================================
   animation
============================================================ */

/* fadeCanvas: covers what is on the canvas with a little white. */
function fadeCanvas() {
  const alpha = scriptInfo.params.fadeStrength;
  if (alpha <= 0) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "rgba(255,255,255," + alpha + ")";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
} // end fadeCanvas


/* showNextStep: fades the canvas a little and draws the next step (the polygon and the paths that reached it); after the last step it starts again. */
function showNextStep() {
  const e = elements.element;
  if (e.frame >= e.steps.length) {
    resetAnimation();
    return;
  }
  fadeCanvas();
  drawSteps(e.frame, e.frame);
  e.frame++;
} // end showNextStep


/* resetAnimation: clears the canvas and goes back to the first step. */
function resetAnimation() {
  const e = elements.element;
  e.frame = 0;
  e.counter = 0;
  clearCanvas();
  if (scriptInfo.params.animate) drawSteps(0, 0);
  e.frame = scriptInfo.params.animate ? 1 : 0;
} // end resetAnimation


/* stopAnimation: ends the frame loop, if it is running. */
function stopAnimation() {
  const e = elements.element;
  if (e.frameId !== null) {
    cancelAnimationFrame(e.frameId);
    e.frameId = null;
  }
} // end stopAnimation


/* startAnimation: starts the frame loop; each Animation rate frames it shows the next step. */
function startAnimation() {
  const e = elements.element;
  if (e.frameId !== null) return;
  const loop = () => {
    if (!scriptInfo.params.animate) {
      e.frameId = null;
      return;
    }
    e.counter++;
    if (e.counter >= scriptInfo.params.animationRate) {
      e.counter = 0;
      showNextStep();
    }
    e.frameId = requestAnimationFrame(loop);
  };
  e.frameId = requestAnimationFrame(loop);
} // end startAnimation


/* stop: called by the runner when another script is run. */
export function stop() {
  stopAnimation();
} // end stop


/* ============================================================
   lifecycle
============================================================ */

/* init: the working data, empty. */
function init() {
  elements.element = { steps: [], frame: 0, counter: 0, frameId: null };
} // end init


/* update: checks the controls and computes the steps. */
function update(params) {
  for (const key of ["numPoints", "size", "rotation", "rate", "speed", "steps", "jitter", "bias", "lineWidth", "trailAlpha"]) {
    if (!Number.isFinite(params[key])) throw new Error("pursuitBreakApart: " + key + " must be numeric");
  }
  if (params.numPoints < 3) throw new Error("pursuitBreakApart: Points must be at least 3");
  elements.element.steps = pursuitSteps(startPoints(params), engineSettings(params));
} // end update


/* draw: the whole picture, every step. (An animation builds the same picture, a step at a time.) */
function draw() {
  const e = elements.element;
  if (scriptInfo.params.animate) {
    // the animation draws its own steps; a redraw puts it back at the start
    e.frame = 0;
    e.counter = 0;
    drawSteps(0, 0);
    e.frame = 1;
    return;
  }
  drawSteps(0, e.steps.length - 1);
} // end draw


/* ============================================================
   runPattern()
============================================================ */
export function runPattern() {

  scriptInfo.parameters = scriptInfo.params;

  scriptInfo.onParamChange = function () {
    // no-op (compatibility): redrawHandler does the work
  }; // end onParamChange

  scriptInfo.redrawHandler = function () {
    update(scriptInfo.params);
    draw();
    if (scriptInfo.params.animate) startAnimation();
    else stopAnimation();
  }; // end redrawHandler

  stopAnimation();
  init();

  buildParameterControls(scriptInfo, "tab-scripts", true);

  scriptInfo.redrawHandler();

} // end runPattern
