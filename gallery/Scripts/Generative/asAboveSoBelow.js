/* ============================================================
   As Above, So Below
   Gallery Script (ParameterControls-integrated, animated)

   SOURCE
   ------
   Converted from a p5.js sketch made for the "As Above, So Below" #WCCChallenge.
   A mirrored geometry: nodes drift in the upper half of the canvas, and every node,
   every connection between nearby nodes, and a thread joining each node to its
   reflection is repeated below the horizon line.
   Click the canvas to add a node (a click at the top half's width, a random height).

   CONVERSION RULES APPLIED
   -----------------------
   - Use global ctx directly (no window.ctx, no ctx variable)
   - drawRegistry-style lifecycle: init / update / draw
   - p5 calls replaced by canvas calls: background with alpha is a translucent fillRect
     (it leaves the fading trails), circle is arc, random is Math.random
   - p5's frame counter (t += 0.01 per frame) is replaced by seconds, so the speed is the
     same on any screen: t grows 0.6 per second at Speed 1
   - Animation uses requestAnimationFrame(); the Animate checkbox starts and stops it
   - The click handler is removed again by stop()

   Draws on the canvas directly, not through drawLine: it makes no nails and is not part of a
   template. A still picture of this script shows only the first frame.
============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";

/* ============================================================
   scriptInfo
============================================================ */

export const scriptInfo = {

  title: "As Above, So Below",

  params: {
    animate: true,
    steps: 42,           // how many starting nodes (nodes added by a click are extra and stay)
    reach: 145,          // two nodes closer than this are joined
    speed: 1,            // animation speed multiplier
    trail: 35            // how much of the last frame is painted over (0 to 255): low leaves long trails
  },

  help: {
    animate: "Sets the points drifting. Untick to hold a still picture.",
    reach: "Points closer together than this are joined. Higher gives a denser web.",
    speed: "How fast the points drift. Used with Animate.",
    trail: "How quickly old frames are painted over. Low leaves long trails. Used with Animate.",
  },
  controls: {
    animate: {
      label: "Animate",
      widget: "checkbox"
    },
    steps: { widget: "macro", type: "steps", label: "Nodes", min: 2 },
    reach: {
      label: "Reach",
      widget: "range",
      min: 20,
      max: 400,
      step: 1
    },
    speed: {
      label: "Speed",
      widget: "range",
      min: 0,
      max: 4,
      step: 0.05
    },
    trail: {
      label: "Trail fade",
      widget: "range",
      min: 3,
      max: 255,
      step: 1
    }
  },

  background: null,
  overlays: [],
  transforms: [],

  elements: null,

  // Compatibility aliases filled in runPattern()
  parameters: null,
  redrawHandler: null,
  onParamChange: null
};

/* ============================================================
   Internal animation state
============================================================ */

const SECONDS_TO_T = 0.6;   // the sketch's t grew 0.01 a frame, 0.6 a second at 60 frames a second

let _rafId = 0;
let _lastMs = 0;
let _t = 0;
let _nodes = [];
let _clearNext = true;      // the next frame paints the background solid, not translucent
let _clickCanvas = null;

/* ============================================================
   Helpers
============================================================ */

/* makeNode: one node, with its own base place, wander radius, phase and size. */
function makeNode(baseX, baseY) {
  return {
    baseX: baseX,
    baseY: baseY,
    x: baseX,
    y: baseY,
    r: 80 + Math.random() * 140,
    offset: Math.random() * Math.PI * 2,
    size: 3 + Math.random() * 4
  };
} // end makeNode

/* upperHalfNode: a node at x, at a random height in the upper half. */
function upperHalfNode(x) {
  return makeNode(x, Math.random() * ctx.canvas.height / 2);
} // end upperHalfNode

/* fitNodeCount: adds or drops the starting nodes so there are count of them. Nodes added by a click stay. */
function fitNodeCount(count) {
  const starting = () => _nodes.filter((node) => !node.clicked);
  while (starting().length > count) {
    _nodes.splice(_nodes.lastIndexOf(starting().pop()), 1);
  }
  while (starting().length < count) {
    _nodes.push(upperHalfNode(Math.random() * ctx.canvas.width));
  }
} // end fitNodeCount

/* mirrorY: the place below the horizon that mirrors y above it. */
function mirrorY(horizon, y) {
  return horizon + (horizon - y);
} // end mirrorY

/* ============================================================
   init / update / draw
============================================================ */

function init() {
  _nodes = [];
  fitNodeCount(scriptInfo.params.steps);
  _t = 0;
  _clearNext = true;
  scriptInfo.elements = { element: { steps: _nodes } };
} // end init

/* update: moves every node to where it is at time t. */
function update() {
  for (const node of _nodes) {
    node.x = node.baseX + Math.cos(_t * 2 + node.offset) * node.r * 0.25;
    node.y = node.baseY + Math.sin(_t * 3 + node.offset) * node.r * 0.18;
  }
} // end update

/* drawHorizon: the line between the two worlds, with its soft band. */
function drawHorizon(horizon, width) {
  ctx.strokeStyle = "rgba(255, 220, 150, 0.47)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(width, horizon);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 220, 150, 0.07)";
  ctx.fillRect(0, horizon - 8, width, 16);
} // end drawHorizon

/* drawConnections: a line between every two nodes that are close, above the horizon and mirrored below it. */
function drawConnections(horizon) {
  const reach = scriptInfo.params.reach;
  ctx.lineWidth = 1;
  for (let i = 0; i < _nodes.length; i++) {
    for (let j = i + 1; j < _nodes.length; j++) {
      const a = _nodes[i];
      const b = _nodes[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d >= reach) continue;

      const alpha = (120 + (8 - 120) * (d / reach)) / 255;

      ctx.strokeStyle = "rgba(120, 190, 255, " + alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 170, 90, " + (alpha * 0.8).toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(a.x, mirrorY(horizon, a.y));
      ctx.lineTo(b.x, mirrorY(horizon, b.y));
      ctx.stroke();
    }
  }
} // end drawConnections

/* drawNode: the node above, its reflection below, and the thread between them. */
function drawNode(node, horizon) {
  const reflectedY = mirrorY(horizon, node.y);

  ctx.fillStyle = "rgba(120, 190, 255, 0.75)";
  ctx.beginPath();
  ctx.arc(node.x, node.y, node.size / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 170, 90, 0.63)";
  ctx.beginPath();
  ctx.arc(node.x, reflectedY, node.size * 0.9 / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(node.x, node.y);
  ctx.lineTo(node.x, reflectedY);
  ctx.stroke();
} // end drawNode

/* draw: one frame. The background is painted over translucently, so the last frames fade out slowly. */
function draw() {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const horizon = height / 2;

  ctx.save();
  ctx.fillStyle = _clearNext ? "rgb(8, 10, 18)" : "rgba(8, 10, 18, " + (scriptInfo.params.trail / 255).toFixed(3) + ")";
  ctx.fillRect(0, 0, width, height);
  _clearNext = false;

  drawHorizon(horizon, width);
  drawConnections(horizon);
  for (const node of _nodes) {
    drawNode(node, horizon);
  }
  ctx.restore();
} // end draw

/* ============================================================
   Animation loop
============================================================ */

function renderFrame(nowMs) {
  const elapsedSeconds = Math.min(0.1, (nowMs - _lastMs) * 0.001);   // a long pause does not jump the nodes
  _lastMs = nowMs;
  _t += SECONDS_TO_T * scriptInfo.params.speed * elapsedSeconds;

  update();
  draw();

  _rafId = requestAnimationFrame(renderFrame);
} // end renderFrame

function startAnimation() {
  stopAnimation();
  _lastMs = performance.now();
  _rafId = requestAnimationFrame(renderFrame);
} // end startAnimation

function stopAnimation() {
  if (_rafId) {
    cancelAnimationFrame(_rafId);
    _rafId = 0;
  }
} // end stopAnimation

/* addNodeAtClick: a click adds a node where it was, at a random height in the upper half. */
function addNodeAtClick(event) {
  const rect = ctx.canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (ctx.canvas.width / rect.width);
  const node = upperHalfNode(x);
  node.clicked = true;
  _nodes.push(node);
} // end addNodeAtClick

/* ============================================================
   runPattern (Gallery entry point)
============================================================ */

export function runPattern() {

  scriptInfo.parameters = scriptInfo.params;

  scriptInfo.onParamChange = function () {
    // no-op compatibility hook
  }; // end onParamChange

  scriptInfo.redrawHandler = function () {

    fitNodeCount(scriptInfo.params.steps);

    if (scriptInfo.params.animate) {
      startAnimation();
      return;
    }

    // Animate off: stop, and show one solid frame.
    stopAnimation();
    _clearNext = true;
    update();
    draw();

  }; // end redrawHandler

  init();

  buildParameterControls(scriptInfo, "tab-scripts", true);

  _clickCanvas = ctx.canvas;
  _clickCanvas.addEventListener("click", addNodeAtClick);

  // Honor initial checkbox state
  scriptInfo.redrawHandler();

} // end runPattern

/* ============================================================
   TEARDOWN (Crucial for Gallery)
   ============================================================ */
export function stop() {
  stopAnimation();
  if (_clickCanvas) {
    _clickCanvas.removeEventListener("click", addNodeAtClick);
    _clickCanvas = null;
  }
} // end stop
