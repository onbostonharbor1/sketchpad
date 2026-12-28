/* gallery/Scripts/Generative/flowFieldStitch.js
   ============================================================
   FLOW FIELD (STRING BETWEEN LINES)
   ============================================================
   The lines of flowField.js, ordered neighbour to neighbour (each next line is the nearest unused one to the last), then strings
   stretched between a line and the one Skip places on: a point on one line is joined to the point at the same share of the
   length of the other (pairwise, from draw/connectors.js). The strings make a ruled mesh that follows the field, and
   envelope curves show between the lines.

   The two red handles are the perturbations: the first is a radial impulse (the lines are pushed away from it) and the second a gravity well
   (the lines are pulled toward it). Drag them. Their strengths are controls; at 0 a perturbation does nothing.

   ATTRIBUTION
   -----------
   The method follows ToledoEM's "Flow Field Art Creator" (https://github.com/ToledoEM/field_generation): a field gives an angle at every
   point, lines are traced from seed points by following it, and the pipeline is generate, colour, then perturb, with path repulsion.
   Only a description of that project was read; none of its code is used, and the colour step is not used. The engine
   (flowFieldEngine.js) and this script are written independently.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { resampled } from "/draw/shapers.js";
import { pairwise } from "/draw/connectors.js";
import { traceFlowField } from "./lib/flowFieldEngine.js";


/* numbers: the settings as numbers, with the handles as the perturbations' places. */
function numbers(params) {
  const p = { field: params.field, color: params.color, lineWidth: parseFloat(params.lineWidth) };
  for (const key of ["seed", "lines", "step", "length", "minSpacing", "scale", "quantSteps", "impulseStrength", "impulseRadius", "wellStrength", "wellRadius", "used", "strings", "skip", "showLines"]) p[key] = parseFloat(params[key]);
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  return p;
} // end numbers


/* startHandles: the two handles (impulse, then well), laid out once for this canvas size. */
function startHandles() {
  const handles = scriptInfo.params.points;
  const layout = ctx.canvas.width + "," + ctx.canvas.height;
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    handles.push({ x: ctx.canvas.width * 0.3, y: ctx.canvas.height * 0.5 }, { x: ctx.canvas.width * 0.7, y: ctx.canvas.height * 0.5 });
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* pathsFor: the traced paths for the settings and the handles, kept until one of them changes. */
function pathsFor(p) {
  const handles = startHandles();
  const settings = {
    ...p,
    impulse: { x: handles[0].x, y: handles[0].y, radius: p.impulseRadius, strength: p.impulseStrength },
    well: { x: handles[1].x, y: handles[1].y, radius: p.wellRadius, strength: p.wellStrength }
  };
  const key = JSON.stringify(settings);
  if (scriptInfo.elements.key !== key) {
    scriptInfo.elements.paths = traceFlowField(settings);
    scriptInfo.elements.key = key;
  }
  return scriptInfo.elements.paths;
} // end pathsFor


/* drawPath: one path as lines. */
function drawPath(path, p) {
  for (let i = 1; i < path.length; i++) drawLine(path[i - 1], path[i], p.color, p.lineWidth);
} // end drawPath


/* showHandles: a dot on each handle. */
function showHandles() {
  for (const handle of scriptInfo.params.points) displayPoint(handle, "#d00000");
} // end showHandles


/* pathLength: the length of a path. */
function pathLength(path) {
  let length = 0;
  for (let i = 1; i < path.length; i++) length += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  return length;
} // end pathLength


/* orderedByNeighbour: the paths in a chain: the first is the longest and each next one has its start nearest the last one's end. */
function orderedByNeighbour(paths) {
  const left = [...paths];
  const chain = [];
  left.sort((a, b) => pathLength(b) - pathLength(a));
  chain.push(left.shift());
  while (left.length) {
    const end = chain[chain.length - 1][chain[chain.length - 1].length - 1];
    let best = 0;
    let bestDistance = Infinity;
    left.forEach((path, i) => {
      const distance = Math.min(Math.hypot(path[0].x - end.x, path[0].y - end.y), Math.hypot(path[path.length - 1].x - end.x, path[path.length - 1].y - end.y));
      if (distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    });
    chain.push(left.splice(best, 1)[0]);
  }
  return chain;
} // end orderedByNeighbour


/* drawIt: the strings between each used line and the one skip on. */
function drawIt(p) {
  const longest = [...pathsFor(p)].sort((a, b) => pathLength(b) - pathLength(a)).slice(0, Math.max(2, Math.round(p.used)));
  const chain = orderedByNeighbour(longest);
  const count = Math.max(2, Math.round(p.strings));
  const skip = Math.max(1, Math.round(p.skip));
  for (let i = 0; i + skip < chain.length; i++) {
    for (const [a, b] of pairwise(resampled(chain[i], count), resampled(chain[i + skip], count))) drawLine(a, b, p.color, p.lineWidth);
  }
  if (p.showLines) for (const path of chain) drawPath(path, { ...p, color: "#bbbbbb" });
  showHandles();
} // end drawIt


export const scriptInfo = {
  title: "Flow Field (string between lines)",
  interactive: true,                // true: show the drag handles (the impulse and the well, params.points)
  elements: {},

  params: {
    field: "smooth",
    seed: 1,
    lines: 1500,
    step: 2,
    length: 300,
    minSpacing: 8,
    scale: 150,
    quantSteps: 8,
    impulseStrength: 0,
    impulseRadius: 200,
    wellStrength: 0,
    wellRadius: 200,
    used: 12,
    strings: 30,
    skip: 1,
    showLines: false,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    field: "Which field the lines follow. Smooth noise wanders; quantized noise turns in a few directions, so lines are straight runs between turns; radial runs straight out from the middle; spiral runs out at a slant; waves are two sine waves; curl follows the contours of a noise, so lines never run together.",
    seed: "Picks a different field and different seed points. The same number always gives the same picture.",
    lines: "How many seed points are tried. Fewer lines come out than this where the minimum spacing rules a seed out.",
    step: "How far a line moves at each step, in pixels. Small steps give smoother lines and take longer.",
    length: "The most steps a line takes before it stops.",
    minSpacing: "Lines stay at least this far apart, in pixels. A line ends where it would come closer.",
    scale: "How big the field's features are, in pixels. Larger gives gentler turns.",
    quantSteps: "For quantized noise: how many directions the angle snaps to.",
    impulseStrength: "How hard the first handle pushes the lines away. 0 turns it off.",
    impulseRadius: "How far the push reaches, in pixels, fading to nothing at the edge.",
    wellStrength: "How hard the second handle pulls the lines toward it. 0 turns it off.",
    wellRadius: "How far the pull reaches, in pixels, fading to nothing at the edge.",
    used: "How many of the traced lines are used, the longest first.",
    strings: "How many strings join each line to the next.",
    skip: "Each line is joined to the one this many places on in the order.",
    showLines: "Also draws the traced lines themselves.",
  }, // end help

  controls: {
    field: { widget: "select", label: "Field", options: ["smooth", "quantized", "radial", "spiral", "waves", "curl"] },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    lines: { label: "Line count", widget: "range", min: 10, max: 4000, step: 10 },
    step: { label: "Step", widget: "range", min: 0.5, max: 10, step: 0.5 },
    length: { label: "Length", widget: "range", min: 10, max: 1000, step: 10 },
    minSpacing: { label: "Minimum spacing", widget: "range", min: 1, max: 60, step: 0.5 },
    scale: { label: "Noise scale", widget: "range", min: 20, max: 600, step: 5 },
    quantSteps: { label: "Quantize steps", widget: "range", min: 2, max: 32, step: 1 },
    impulseStrength: { label: "Impulse strength", widget: "range", min: 0, max: 5, step: 0.1 },
    impulseRadius: { label: "Impulse radius", widget: "range", min: 10, max: 600, step: 5 },
    wellStrength: { label: "Well strength", widget: "range", min: 0, max: 5, step: 0.1 },
    wellRadius: { label: "Well radius", widget: "range", min: 10, max: 600, step: 5 },
    used: { label: "Lines used", widget: "range", min: 2, max: 200, step: 1 },
    strings: { label: "Strings", widget: "range", min: 2, max: 200, step: 1 },
    skip: { label: "Skip", widget: "range", min: 1, max: 20, step: 1 },
    showLines: { label: "Show lines", widget: "checkbox" },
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
