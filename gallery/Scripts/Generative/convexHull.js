/* gallery/Scripts/Generative/convexHull.js
   ============================================================
   CONVEX HULL
   ============================================================
   A set of red handles (Count of them, laid out from Seed). Drag any of them. The convex hull of the points, the outline that
   a rubber band stretched round them would make, is made again at every move, so dragging a point shows the hull change at
   once. Drawn: the hull as an outline, and strings between the hull's vertices, each to the one Skip places on round the hull,
   as the curve library's stitches do. Inner strings also draws a string from each inner point to the nearest hull vertex.

   The hull is found by the monotone chain method, written below (about 25 lines): sort the points, build the lower and upper
   chains by dropping any point that would make a turn the wrong way.

   ATTRIBUTION
   -----------
   The idea of using a hull as a stitch boundary comes from c2.js's ConvexHull class (https://github.com/ren-yuan/c2.js), read for the idea
   only. That class finds the hull by sorting points by angle; the monotone chain used here is a different, well-known
   method, and the code is written here independently. The handle approach is the one voronoiV2.js uses.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   Whether a hullOf function goes into draw/shapers.js is Barry's decision, later, with the other promotions.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { chords } from "/draw/connectors.js";


/* hullOf: the convex hull of the points, in order round it (monotone chain). Points on a hull edge are not vertices. */
function hullOf(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 3) return sorted;
  const turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of sorted) {
    while (lower.length >= 2 && turn(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (const p of [...sorted].reverse()) {
    while (upper.length >= 2 && turn(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
} // end hullOf


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { color: params.color, lineWidth: parseFloat(params.lineWidth), showOutline: !!params.showOutline, innerStrings: !!params.innerStrings, showPoints: !!params.showPoints };
  for (const key of ["count", "seed", "skip"]) p[key] = parseFloat(params[key]);
  return p;
} // end numbers


/* startHandles: lay the handles out again if Count, Seed or the canvas size has changed since they were made. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = [p.count, p.seed, ctx.canvas.width, ctx.canvas.height].join(",");
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    let state = (Math.round(p.seed) * 2654435761) >>> 0;
    const next = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    for (let i = 0; i < p.count; i++) handles.push({ x: ctx.canvas.width * (0.2 + 0.6 * next()), y: ctx.canvas.height * (0.2 + 0.6 * next()) });
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* nearestOf: the point of the list nearest to p. */
function nearestOf(list, p) {
  let best = list[0];
  let bestDistance = Infinity;
  for (const q of list) {
    const distance = Math.hypot(q.x - p.x, q.y - p.y);
    if (distance < bestDistance) {
      best = q;
      bestDistance = distance;
    }
  }
  return best;
} // end nearestOf


/* drawIt: the hull, the strings between its vertices, and optionally the inner strings. */
function drawIt(p) {
  const handles = startHandles(p);
  const hull = hullOf(handles);
  if (hull.length >= 3) {
    if (p.showOutline) for (let i = 0; i < hull.length; i++) drawLine(hull[i], hull[(i + 1) % hull.length], p.color, p.lineWidth * 2);
    for (const [a, b] of chords(hull, { skip: p.skip, wrap: true })) drawLine(a, b, p.color, p.lineWidth);
    if (p.innerStrings) {
      for (const point of handles) if (!hull.includes(point)) drawLine(point, nearestOf(hull, point), p.color, p.lineWidth);
    }
  }
  if (p.showPoints) for (const h of handles) displayPoint(h, "#d00000");
} // end drawIt


export const scriptInfo = {
  title: "Convex Hull",
  interactive: true,                // true: show the drag handles (the points, params.points)
  elements: {},

  params: {
    count: 14,
    seed: 1,
    skip: 3,
    showOutline: true,
    innerStrings: false,
    showPoints: true,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    count: "How many points. Each is a red handle to drag. A new number lays them out again.",
    seed: "A different random scatter. The same number always gives the same layout. A new seed lays the points out again, giving up any dragging.",
    skip: "Each vertex of the hull is joined to the one this many places round it.",
    showOutline: "Draws the hull's outline, a little heavier than the strings.",
    innerStrings: "Also draws a string from each point inside the hull to the nearest hull vertex.",
    showPoints: "Marks the points with their red handles."
  }, // end help

  controls: {
    count: { label: "Count", widget: "range", min: 3, max: 60, step: 1 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    skip: { label: "Skip", widget: "range", min: 1, max: 30, step: 1 },
    showOutline: { label: "Show outline", widget: "checkbox" },
    innerStrings: { label: "Inner strings", widget: "checkbox" },
    showPoints: { label: "Show points", widget: "checkbox" },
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
