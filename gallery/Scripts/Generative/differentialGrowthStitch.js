/* gallery/Scripts/Generative/differentialGrowthStitch.js
   ============================================================
   DIFFERENTIAL GROWTH (STRING BETWEEN GENERATIONS)
   ============================================================
   The growth of differentialGrowth.js, with strings stretched between one generation and a later one. Nodes keep their
   identity as the loop grows: each node of the later generation is joined to the node of the earlier one it comes from
   (a node added in the middle of an edge comes from the nearer of the two nodes it was put between, which is the
   engine's root). That makes the loop's ruffles read as a woven surface.

   The starting shape is a ring of red handles (Corners of them). Drag any handle and the whole growth is run again from
   the new shape. A different number of Corners lays the ring out afresh, which gives up any dragging. The loop that
   grows is the shape through the handles with a node every few pixels.

   ATTRIBUTION
   -----------
   Differential growth is described by Jason Webb and by Anders Hoff (inconvergent.net); only those descriptions of the idea were read.
   The method and all the code are written here independently (differentialGrowthEngine.js, repulsion.js). The handle
   approach is the one voronoiV2.js uses.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { growthCached, cornerRing, loopFromCorners } from "./lib/differentialGrowthEngine.js";
import { pairwise } from "/draw/connectors.js";



/* numbers: the settings as numbers. */
function numbers(params) {
  const p = {};
  for (const key in params) p[key] = typeof params[key] === "string" ? params[key] : params[key];
  for (const key of ["iterations", "repulsionRadius", "springLength", "splitDistance", "smoothing", "seed", "corners"]) p[key] = parseFloat(params[key]);
  p.strength = 1.9;       // close to the edge of stability: any more and the loop runs away
  return p;
} // end numbers


/* startHandles: lay the handles out again if Corners or the canvas size has changed since they were made. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = [p.corners, ctx.canvas.width, ctx.canvas.height].join(",");
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    handles.push(...cornerRing(p.corners, ctx.canvas.width / 2, ctx.canvas.height / 2, Math.min(ctx.canvas.width, ctx.canvas.height) * 0.12));
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* generationsFor: the generations grown from the handles' shape, kept until the handles or a setting change. */
function generationsFor(p) {
  const handles = startHandles(p);
  const loop = loopFromCorners(handles, p.splitDistance * 0.8);
  return growthCached(scriptInfo.elements, loop, p, p.iterations);
} // end generationsFor


/* drawLoop: a closed loop drawn as lines. */
function drawLoop(loop, p, width) {
  for (let i = 0; i < loop.length; i++) drawLine(loop[i], loop[(i + 1) % loop.length], p.color, width);
} // end drawLoop


/* showHandles: a dot on each handle's place, so the shape being dragged can be seen. */
function showHandles() {
  for (const handle of scriptInfo.params.points) displayPoint(handle, "#d00000");
} // end showHandles


/* nearestOfRoot: the node of the earlier generation that has the given root and is nearest to the point. */
function nearestOfRoot(earlier, node) {
  let best = null;
  let bestDistance = Infinity;
  for (const candidate of earlier) {
    if (candidate.root !== node.root) continue;
    const distance = Math.hypot(candidate.x - node.x, candidate.y - node.y);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
} // end nearestOfRoot


/* drawIt: the strings from the generation first to the generation first + gap, then the two loops. */
function drawIt(p) {
  const generations = generationsFor(p);
  const last = generations.length - 1;
  const from = Math.min(Math.max(0, Math.round(p.first)), last);
  const to = Math.min(from + Math.max(1, Math.round(p.gap)), last);
  const later = generations[to];
  const stride = Math.max(1, Math.floor(later.length / p.strings));
  const lowerEnds = [];
  const upperEnds = [];
  for (let i = 0; i < later.length; i += stride) {
    const partner = nearestOfRoot(generations[from], later[i]);
    if (partner) {
      lowerEnds.push(partner);
      upperEnds.push(later[i]);
    }
  }
  for (const [a, b] of pairwise(lowerEnds, upperEnds)) drawLine(a, b, p.color, p.lineWidth);
  drawLoop(generations[from], p, p.lineWidth);
  drawLoop(later, p, p.lineWidth);
  showHandles();
} // end drawIt


export const scriptInfo = {
  title: "Differential Growth (string between generations)",
  interactive: true,                // true: show the drag handles (the starting shape, params.points)
  elements: {},

  params: {
    iterations: 180,
    repulsionRadius: 30,
    springLength: 8,
    splitDistance: 5,
    smoothing: 0.005,
    seed: 1,
    corners: 5,
    first: 0,
    gap: 180,
    strings: 300,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    iterations: "How many growth steps are run. More gives a bigger, more folded loop.",
    repulsionRadius: "How close two nodes must be, in pixels, before they push each other apart. Bigger gives broader folds.",
    springLength: "Neighbouring nodes further apart than this pull together.",
    splitDistance: "An edge longer than this gets a new node in its middle. Smaller makes a finer, more crowded loop.",
    smoothing: "How much each node is pulled toward the middle of its two neighbours. 0 leaves it free; more rounds the folds off.",
    seed: "Shakes the starting nodes a little, differently for each number; the same number always gives the same picture.",
    corners: "How many red handles the starting shape has. Drag them; a new number lays the ring out again.",
    first: "The generation the stitching starts at (0 is the starting loop).",
    gap: "How many generations apart the two ends of a string are.",
    strings: "At most this many strings from each generation to the later one, spread evenly round the loop.",
  }, // end help

  controls: {
    iterations: { label: "Iterations", widget: "range", min: 0, max: 400, step: 1, default: 180 },
    repulsionRadius: { label: "Repulsion radius", widget: "range", min: 4, max: 60, step: 1, default: 30 },
    springLength: { label: "Spring length", widget: "range", min: 2, max: 30, step: 0.5, default: 8 },
    splitDistance: { label: "Split distance", widget: "range", min: 3, max: 20, step: 0.5, default: 5 },
    smoothing: { label: "Smoothing", widget: "range", min: 0, max: 0.1, step: 0.005, default: 0.005 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1, default: 1 },
    corners: { label: "Corners", widget: "range", min: 3, max: 12, step: 1, default: 5 },
    first: { label: "First generation", widget: "range", min: 0, max: 400, step: 1, default: 0 },
    gap: { label: "Generations apart", widget: "range", min: 1, max: 400, step: 1, default: 180 },
    strings: { label: "Strings", widget: "range", min: 3, max: 600, step: 1, default: 300 },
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
