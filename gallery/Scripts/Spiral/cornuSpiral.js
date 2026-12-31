/* ============================================================
   Cornu Spiral (Euler spiral, clothoid)
   Gallery Script (ParameterControls-integrated)

   WHAT IT DRAWS
   -------------
   The curve whose angle grows with the square of the distance along it. At arc length t the curve points
   in the direction pi * t * t / 2, so
        x(t) = integral of cos(pi * s * s / 2) ds   from 0 to t
        y(t) = integral of sin(pi * s * s / 2) ds   from 0 to t
   (the Fresnel integrals). From t = -T to T it is two mirror-image spirals, one at each end, wound into a
   point each, joined by an S-shaped middle. The curve is symmetric about the middle: the point at -t is
   the point at t turned half a way round.

   HOW IT IS COMPUTED
   ------------------
   Each piece of the curve between two of the Number of points is walked in 40 small steps; each step moves
   a short distance in the direction at its middle. The steps are small enough that the corners of the
   result cannot be told from the true curve.

   SOURCE
   ------
   The Fresnel-integral method is standard mathematics. This file was written fresh for Sketchpad, from a
   description of the curve only: no web code or script was used. It replaces the old funnyEuler pattern,
   whose steps were so large that the curve turned many times in a single step and scribbled.

   STITCH (how the points are joined)
   ----------------------------------
   Curve        the curve itself, point to point.
   Chords       each point joined to the point Skip places further along the curve.
   Across arms  each point of the right-hand arm (t from 0 to T) joined to the point Skip places further
                along the left-hand arm (t from 0 to -T). With Skip 0 every line passes through the
                middle, so a larger Skip gives an envelope.

   Every line goes through drawLine (drawPairs).
============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawPairs }              from "/draw/drawUtilities.js";
import { chords, pairwise, polyline } from "/draw/connectors.js";

/* ============================================================
   scriptInfo
============================================================ */
export const scriptInfo = {

  title: "Cornu Spiral (Euler spiral)",

  params: {
    length:  3.5,
    scale:   400,
    points:  120,
    stitch:  "chords",
    skip:    8,
    color:   "#000000",
    lineWidth: 1
  },

  help: {
    length: "How far along the curve to go in each direction from the middle. A longer curve winds the two ends tighter.",
    scale: "Enlarges the figure: the pixels to a unit of the curve. The curve is about 1.2 units across, so 400 makes it about 480 pixels wide.",
    points: "How many points are put along the whole curve. Each is a place a nail could go.",
    stitch: "Curve draws the curve itself. Chords joins each point to one further along. Across arms joins a point of one arm to a point of the other.",
    skip: "How many places further along each line reaches. Used by Chords and Across arms; Curve ignores it."
  },

  controls: {

    length: { widget: "range", label: "Length", min: 0.5, max: 6, step: 0.1, showValue: true, showButtons: true },

    scale: { widget: "range", label: "Scale", min: 100, max: 800, step: 10, showValue: true, showButtons: true },

    points: { widget: "range", label: "Number of points", min: 20, max: 400, step: 1, showValue: true, showButtons: true },

    stitch: { widget: "select", label: "Stitch", options: ["curve", "chords", "across"] },

    skip: { widget: "range", label: "Skip", min: 0, max: 80, step: 1, showValue: true, showButtons: true },

    lineWidth: { widget: "macro", type: "lineWidth", max: 6, step: 0.5, showValue: true, showButtons: true },

    color: { widget: "macro", type: "color" }

  },

  parameters: null,
  redrawHandler: null,
  onParamChange: null

}; // end scriptInfo


/* ============================================================
   cornuPoints(length, count): the points of the curve, from t = -length to t = length, as {x, y} in curve
   units (the curve ends at about 0.5, 0.5). The curve is walked outward from the middle in both directions,
   40 small steps between each pair of points.
============================================================ */
function cornuPoints(length, count) {

  const gap = length / ((count - 1) / 2);   // the distance in t between points
  const steps = 40;
  const h = gap / steps;

  // walk outward from t = 0 in one direction (sign +1 or -1), recording a point every gap
  const walk = (sign, howMany) => {
    const out = [];
    let x = 0;
    let y = 0;
    let t = 0;
    for (let k = 0; k < howMany; k++) {
      for (let s = 0; s < steps; s++) {
        const middle = t + sign * h / 2;
        const angle = Math.PI * middle * middle / 2;
        x += sign * Math.cos(angle) * h;
        y += sign * Math.sin(angle) * h;
        t += sign * h;
      }
      out.push({ x, y });
    }
    return out;
  }; // end walk

  const half = Math.floor((count - 1) / 2);
  const right = walk(1, half);
  const left = walk(-1, half);

  // the left arm outward-in, then the middle, then the right arm
  const all = [];
  for (let i = left.length - 1; i >= 0; i--) all.push(left[i]);
  all.push({ x: 0, y: 0 });
  for (let i = 0; i < right.length; i++) all.push(right[i]);
  return all;

} // end cornuPoints


/* ============================================================
   elements + lifecycle
============================================================ */
const elements = {
  element: null
}; // end elements


/* init: sets up the figure's working data. */
function init() {

  elements.element = { pts: [], left: [], right: [] };

} // end init


/* update: checks the settings and makes the points. */
function update(params) {

  if (!Number.isFinite(params.length) || params.length <= 0) throw new Error("cornuSpiral: length must be a positive number");
  if (!Number.isFinite(params.scale)) throw new Error("cornuSpiral: scale must be numeric");
  if (!Number.isFinite(params.points)) throw new Error("cornuSpiral: points must be numeric");
  if (!Number.isFinite(params.skip)) throw new Error("cornuSpiral: skip must be numeric");
  if (!Number.isFinite(params.lineWidth)) throw new Error("cornuSpiral: lineWidth must be numeric");

  params.points = clampInt(params.points, 5, 2000);
  params.skip = clampInt(params.skip, 0, 2000);

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  const unit = cornuPoints(params.length, params.points);
  const pts = unit.map((p) => ({ x: w / 2 + p.x * params.scale, y: h / 2 + p.y * params.scale }));

  // the arms, both from the middle outward: the right arm is t from 0 to length, the left arm 0 to -length
  const middle = Math.floor(pts.length / 2);
  elements.element.pts = pts;
  elements.element.right = pts.slice(middle);
  elements.element.left = pts.slice(0, middle + 1).reverse();

} // end update


/* draw: draws the lines for the chosen stitch. */
function draw() {

  const p = scriptInfo.params;
  const e = elements.element;

  let pairs = [];
  if (p.stitch === "chords") pairs = chords(e.pts, { skip: p.skip, wrap: false });
  else if (p.stitch === "across") pairs = pairwise(e.right, e.left, { offset: p.skip });
  else pairs = polyline(e.pts);

  drawPairs(pairs, p.color, p.lineWidth);

} // end draw


/* ============================================================
   runPattern()
============================================================ */
export function runPattern() {

  scriptInfo.parameters = scriptInfo.params;

  scriptInfo.onParamChange = function () {
    // no-op (compatibility)
  }; // end onParamChange

  scriptInfo.redrawHandler = function () {
    update(scriptInfo.params);
    draw();
  }; // end redrawHandler

  init();

  buildParameterControls(scriptInfo, "tab-scripts", true);

  scriptInfo.redrawHandler();

} // end runPattern


/* ============================================================
   numeric helpers
============================================================ */
function clampInt(v, a, b) {

  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) throw new Error("clampInt: value must be numeric");

  if (n < a) return a;
  if (n > b) return b;
  return n;

} // end clampInt
