/* ============================================================
   Fourier Smooth — Gallery Script (Interactive)
   ============================================================
   GOAL
   ----
   Show what a Fourier transform does to a closed outline, as a tool for
   post-processing a curve. Any closed loop of points can be written as a
   sum of circles turning at whole-number speeds: the first one (speed 1)
   gives the broad shape, and each higher speed adds finer detail and sharper
   corners. Keeping only the lowest few and throwing the rest away rounds the
   outline off. The "Harmonics" slider is how many are kept.

   The transform itself is draw/shapers.js, fourierSmoothed(pts, keep), a
   shaper like the others: points in, points out, nothing drawn. It works on
   any array of points, so a Parametric curve's points can go through it
   the same way (not yet wired into Parametrics).

   THE OUTLINES (Source)
   ---------------------
     Star            Spikes tips, straight sides, the dips Spikiness of the way in
     Wobbly ring     a circle with a random radius at each point (Seed)
     Random polygon  Corners random points round a circle, joined by straight sides
   Points is how many points the loop has; the smoothing works on those points.

   The source outline is drawn thin and grey when Show source is ticked, and
   the smoothed loop in the colour.

   Every line goes through drawLine (draw/drawUtilities.js).
   Written 22 December 2026 (Barry: Fourier transforms, perhaps as post-processing for Parametrics).
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";
import { fourierSmoothed } from "/draw/shapers.js";


/* seededRandom(seed): a function giving a new number from 0 up to 1 on each call, the same run for the same seed. */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end seededRandom


/* makeSource(settings): the closed outline as an array of { x, y }, centred on the canvas. */
function makeSource(s) {
  const cx = ctx.canvas.width / 2;
  const cy = ctx.canvas.height / 2;
  const big = Math.min(ctx.canvas.width, ctx.canvas.height) * 0.4;
  const random = seededRandom(s.seed);
  const pts = [];

  if (s.source === "ring") {
    for (let k = 0; k < s.points; k++) {
      const angle = 2 * Math.PI * k / s.points;
      const r = big * (1 - s.spikiness * random());
      pts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    return pts;
  }

  // Star and Random polygon: a list of corners, joined by straight sides, then Points spread along the sides.
  const corners = [];
  if (s.source === "star") {
    for (let i = 0; i < 2 * s.spikes; i++) {
      const angle = Math.PI * i / s.spikes;
      const r = i % 2 === 0 ? big : big * (1 - s.spikiness);
      corners.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
  } else {
    // Random corners at random angles round the centre, in order of angle.
    const angles = [];
    for (let i = 0; i < s.corners; i++) angles.push(random() * 2 * Math.PI);
    angles.sort((p, q) => p - q);
    for (const angle of angles) {
      const r = big * (1 - s.spikiness * random());
      corners.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
  }
  for (let k = 0; k < s.points; k++) {
    const along = (k / s.points) * corners.length;
    const i = Math.floor(along);
    const t = along - i;
    const a = corners[i % corners.length];
    const b = corners[(i + 1) % corners.length];
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return pts;
} // end makeSource


function init() {
  scriptInfo.elements = { settings: null, source: [], smoothed: [], madeFor: "" };
} // end init


function update(params) {
  const elements = scriptInfo.elements;
  const settings = {
    source:     params.source,
    points:     Math.max(8, parseInt(params.points, 10)),
    seed:       parseInt(params.seed, 10),
    spikes:     Math.max(2, parseInt(params.spikes, 10)),
    corners:    Math.max(3, parseInt(params.corners, 10)),
    spikiness:  parseFloat(params.spikiness),
    keep:       Math.max(1, parseInt(params.keep, 10)),
    showSource: !!params.showSource,
    size:       parseFloat(params.size),
    color:      params.color
  };
  elements.settings = settings;

  const madeFor = [settings.source, settings.points, settings.seed, settings.spikes, settings.corners,
    settings.spikiness, ctx.canvas.width, ctx.canvas.height].join(",");
  if (madeFor !== elements.madeFor) {
    elements.source = makeSource(settings);
    elements.madeFor = madeFor;
  }
  elements.smoothed = fourierSmoothed(elements.source, settings.keep);
} // end update


function draw() {
  const { settings, source, smoothed } = scriptInfo.elements;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  if (settings.showSource) {
    for (let i = 0; i < source.length; i++) {
      drawLine(source[i], source[(i + 1) % source.length], "#aaaaaa", 0.6);
    }
  }
  for (let i = 0; i < smoothed.length; i++) {
    drawLine(smoothed[i], smoothed[(i + 1) % smoothed.length], settings.color, settings.size);
  }
} // end draw


export const scriptInfo = {
  title: "Fourier Smooth",

  controls: {
    source: { label: "Source", widget: "select", options: [
      { value: "star",    label: "Star" },
      { value: "ring",    label: "Wobbly ring" },
      { value: "polygon", label: "Random polygon" }
    ] },
    points:    { label: "Points",     widget: "range", min: 12, max: 400, step: 1,    default: 300 },
    seed:      { label: "Seed",       widget: "range", min: 1,  max: 9999, step: 1,   default: 1 },
    spikes:    { label: "Spikes",     widget: "range", min: 2,  max: 30,  step: 1,    default: 9 },
    corners:   { label: "Corners",    widget: "range", min: 3,  max: 40,  step: 1,    default: 9 },
    spikiness: { label: "Spikiness",  widget: "range", min: 0,  max: 0.9, step: 0.01, default: 0.5 },
    keep:      { label: "Harmonics",  widget: "range", min: 1,  max: 60,  step: 1,    default: 12 },
    showSource: { label: "Show source", widget: "checkbox", default: true },
    size:      { label: "Line width", widget: "range", min: 0.3, max: 4, step: 0.1,   default: 1.5 },
    color:     { label: "Color",      widget: "color", default: "#1a3a8a" }
  }, // end controls

  params: {
    source: "star",
    points: 300,
    seed: 1,
    spikes: 9,
    corners: 9,
    spikiness: 0.5,
    keep: 12,
    showSource: true,
    size: 1.5,
    color: "#1a3a8a"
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
