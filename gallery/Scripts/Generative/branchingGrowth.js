/* gallery/Scripts/Generative/branchingGrowth.js
   ============================================================
   BRANCHING GROWTH
   ============================================================
   A tree that grows from one or more red handles: each branch grows in small steps, wobbles a little, now and then forks to one side,
   and stops where it would touch another branch or the edge (see branchingGrowthEngine.js, which says how). It looks like
   mould threads, lightning or river deltas. Drag a handle and the whole tree grows again from its new place.

   Marks chooses what is drawn: the branches as lines; just the tips of the branches as nails; or points at a set spacing along every
   branch (Nail spacing), as nails, so a result can be printed as a template.

   ATTRIBUTION
   -----------
   The method follows Anders Hoff's (inconvergent) description of his "hyphae" piece (https://github.com/inconvergent/hyphae).
   Only a description of that project was read; none of its code is used. The engine and this script are written independently.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { resampled } from "/draw/shapers.js";

import { branchingCached } from "./lib/branchingGrowthEngine.js";


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { marks: params.marks, color: params.color, lineWidth: parseFloat(params.lineWidth) };
  for (const key of ["seed", "seedCount", "radius", "shrink", "wobble", "branchChance", "branchSpread", "minRadius", "maxTries", "maxNodes", "nailSpacing"]) {
    p[key] = Number(params[key]);
  }
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  p.rounds = p.maxNodes * 60;
  return p;
} // end numbers


/* startHandles: the seed handles, laid out again when their number or the canvas size changes. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = ctx.canvas.width + "," + ctx.canvas.height + "," + p.seedCount;
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    const centreX = ctx.canvas.width / 2;
    const centreY = ctx.canvas.height / 2;
    const ring = Math.min(ctx.canvas.width, ctx.canvas.height) * 0.3;
    for (let i = 0; i < p.seedCount; i++) {
      if (p.seedCount === 1) handles.push({ x: centreX, y: centreY });
      else handles.push({ x: centreX + ring * Math.cos(i / p.seedCount * 2 * Math.PI), y: centreY + ring * Math.sin(i / p.seedCount * 2 * Math.PI) });
    }
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* treeFor: the grown tree for the settings and the handles, kept until one of them changes. */
function treeFor(p) {
  const seeds = startHandles(p).map((handle) => ({ x: handle.x, y: handle.y }));
  const settings = {
    seed: p.seed, width: p.width, height: p.height, radius: p.radius, shrink: p.shrink, wobble: p.wobble,
    branchChance: p.branchChance, branchSpread: p.branchSpread, minRadius: p.minRadius, maxTries: p.maxTries,
    maxNodes: p.maxNodes, rounds: p.rounds
  };
  return branchingCached(scriptInfo.elements, seeds, settings);
} // end treeFor


/* pathLength: how long a path is, in pixels. */
function pathLength(path) {
  let length = 0;
  for (let i = 1; i < path.length; i++) length += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  return length;
} // end pathLength


/* tipsOf: the nodes no other node grew from: the ends of the branches. */
function tipsOf(nodes) {
  const hasChild = new Set();
  for (const node of nodes) if (node.parent >= 0) hasChild.add(node.parent);
  return nodes.filter((node, index) => !hasChild.has(index));
} // end tipsOf


/* showHandles: a dot on each seed handle. */
function showHandles() {
  for (const handle of scriptInfo.params.points) displayPoint(handle, "#d00000");
} // end showHandles


/* drawIt: the branches as lines, the tips as nails, or points along every branch as nails. */
function drawIt(p) {
  const tree = treeFor(p);
  if (p.marks === "tips") {
    for (const tip of tipsOf(tree.nodes)) displayPoint(tip, p.color);
  } else if (p.marks === "spaced") {
    for (const path of tree.paths) {
      const count = Math.max(2, Math.round(pathLength(path) / Math.max(1, p.nailSpacing)) + 1);
      for (const nail of resampled(path, count)) displayPoint(nail, p.color);
    }
  } else {
    for (const path of tree.paths) {
      for (let i = 1; i < path.length; i++) drawLine(path[i - 1], path[i], p.color, p.lineWidth);
    }
  }
  showHandles();
} // end drawIt


export const scriptInfo = {
  title: "Branching Growth",
  interactive: true,                // true: show the drag handles (where the branches start, params.points)
  elements: {},

  params: {
    marks: "lines",
    seed: 1,
    seedCount: 1,
    radius: 6,
    shrink: 0.985,
    wobble: 25,
    branchChance: 0.12,
    branchSpread: 30,
    minRadius: 1.5,
    maxTries: 8,
    maxNodes: 1500,
    nailSpacing: 12,
    color: "#006699",
    lineWidth: 0.75,
    points: [],
    madeFor: null
  }, // end params

  help: {
    marks: "What is drawn. Lines: the branches. Tips: only the end of each branch, as nails. Spaced: points along every branch, Nail spacing apart, as nails.",
    seed: "A different tree. The same number always gives the same picture.",
    seedCount: "How many red handles, so how many trees start. A new number lays the handles out again.",
    radius: "The size of the circle at each seed, in pixels. A branch is a chain of circles; this is how far apart its first steps are.",
    shrink: "Each circle is this much of its parent's size. Below 1 the branches thin and stop; 1 keeps them the same width.",
    wobble: "How far a branch may turn at each step, in degrees either way. 0 grows straight.",
    branchChance: "The chance, at each step, that a branch forks off to one side instead of going on. 0 never forks.",
    branchSpread: "A fork leaves at 90 degrees to the parent's direction, give or take this many degrees.",
    minRadius: "A branch stops when its circles would be smaller than this, in pixels.",
    maxTries: "How many times a branch may be refused (it would touch another branch or the edge) before it stops.",
    maxNodes: "The most circles, so the most steps, in the whole tree. More makes a bigger tree and takes longer.",
    nailSpacing: "For Marks: spaced. How far apart the points along each branch are, in pixels."
  }, // end help

  controls: {
    marks: { widget: "select", label: "Marks", options: ["lines", "tips", "spaced"] },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    seedCount: { label: "Starts", widget: "range", min: 1, max: 8, step: 1 },
    radius: { label: "Radius", widget: "range", min: 2, max: 20, step: 0.5 },
    shrink: { label: "Shrink", widget: "range", min: 0.9, max: 1, step: 0.001 },
    wobble: { label: "Wobble", widget: "range", min: 0, max: 90, step: 1 },
    branchChance: { label: "Branch chance", widget: "range", min: 0, max: 1, step: 0.01 },
    branchSpread: { label: "Branch spread", widget: "range", min: 0, max: 90, step: 1 },
    minRadius: { label: "Min radius", widget: "range", min: 0.5, max: 10, step: 0.1 },
    maxTries: { label: "Max tries", widget: "range", min: 1, max: 30, step: 1 },
    maxNodes: { label: "Max nodes", widget: "range", min: 50, max: 6000, step: 50 },
    nailSpacing: { label: "Nail spacing", widget: "range", min: 2, max: 60, step: 1 },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 3, step: 0.25 }
  }, // end controls

  redrawHandler() {
    this.parameters = this.params;
    drawIt(numbers(this.params));
  } // end redrawHandler
}; // end scriptInfo

scriptInfo.parameters = scriptInfo.params;


/* runPattern: the entry point the gallery calls. */
export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.elements = {};
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
