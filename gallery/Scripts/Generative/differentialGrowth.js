/* gallery/Scripts/Generative/differentialGrowth.js
   ============================================================
   DIFFERENTIAL GROWTH (CONTOURS)
   ============================================================
   A closed loop grows the way a leaf edge or coral does: it lengthens faster than the space it sits in, so it ruffles and folds
   without crossing itself. The final loop is drawn, with every kth generation inside it as a nested contour. The pictures
   the generations make together look like a contour map of the growth.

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


/* drawIt: the final loop, and every kth generation as a ring. */
function drawIt(p) {
  const generations = generationsFor(p);
  if (p.every > 0) {
    for (let g = 0; g < generations.length - 1; g += p.every) drawLoop(generations[g], p, p.lineWidth);
  }
  drawLoop(generations[generations.length - 1], p, p.lineWidth);
  showHandles();
} // end drawIt


export const scriptInfo = {
  title: "Differential Growth (contours)",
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
    every: 20,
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
    every: "Every this-many generations is drawn as a ring, from the first to the last. 0 draws only the final loop.",
  }, // end help

  controls: {
    iterations: { label: "Iterations", widget: "range", min: 0, max: 400, step: 1, default: 180 },
    repulsionRadius: { label: "Repulsion radius", widget: "range", min: 4, max: 60, step: 1, default: 30 },
    springLength: { label: "Spring length", widget: "range", min: 2, max: 30, step: 0.5, default: 8 },
    splitDistance: { label: "Split distance", widget: "range", min: 3, max: 20, step: 0.5, default: 5 },
    smoothing: { label: "Smoothing", widget: "range", min: 0, max: 0.1, step: 0.005, default: 0.005 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1, default: 1 },
    corners: { label: "Corners", widget: "range", min: 3, max: 12, step: 1, default: 5 },
    every: { label: "Ring every kth", widget: "range", min: 0, max: 100, step: 1, default: 20 },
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
