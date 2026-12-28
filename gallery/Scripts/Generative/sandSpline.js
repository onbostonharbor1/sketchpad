/* gallery/Scripts/Generative/sandSpline.js
   ============================================================
   SAND SPLINE
   ============================================================
   Many tiny dots scattered about a curve, thick on the curve and thinning away from it, so the curve looks like a line of sand.
   Each dot is a point of the curve (chosen at random along it) moved sideways, at right angles to the curve, by a bell-curve
   (Gaussian) amount: most dots land close to the curve and a few land far from it. The amount is clamped at about three
   standard deviations, so no dot flies off.

   The curve is either one of the library's curves (draw/curves.js, with its own default settings) or a smooth curve through red handles
   you can drag (Source). Dots are drawn as tiny dots (Line width is their size); Nails marks N of the dots, evenly through the list, as larger dots, so a result
   can be printed as a template.

   ATTRIBUTION
   -----------
   Sand splines are Anders Hoff's (inconvergent.net): many dots scattered about a spline. Only his description of the idea was
   read, none of his code is used. The bell curve (Box-Muller), the clamping, the smooth curve through the handles (Catmull-Rom) and
   everything else are written here independently.

   A dot is a very short line through drawLine (its width is the dot size, set by Line width), so Final mode and stepping see it; nails and handles are marked with displayPoint. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { curveLibrary, curvePoints } from "/draw/curves.js";
import { makeRandom } from "/draw/shapers.js";


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { source: params.source, curve: params.curve, color: params.color, lineWidth: parseFloat(params.lineWidth) };
  for (const key of ["dots", "spread", "seed", "size", "nails", "handleCount"]) p[key] = parseFloat(params[key]);
  return p;
} // end numbers


/* startHandles: handleCount handles round a wavy ring when the source is the handles; none otherwise. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = p.source === "handles" ? [p.handleCount, ctx.canvas.width, ctx.canvas.height].join(",") : "none";
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    if (p.source === "handles") {
      for (let i = 0; i < p.handleCount; i++) {
        const angle = (2 * Math.PI * i) / p.handleCount;
        const radius = Math.min(ctx.canvas.width, ctx.canvas.height) * (0.28 + 0.08 * Math.sin(3 * angle));
        handles.push({ x: ctx.canvas.width / 2 + radius * Math.cos(angle), y: ctx.canvas.height / 2 + radius * Math.sin(angle) });
      }
    }
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* splineThrough: a closed smooth curve through the points (Catmull-Rom), with about perPiece points between each two. */
function splineThrough(points, perPiece) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[(i + n - 1) % n], b = points[i], c = points[(i + 1) % n], d = points[(i + 2) % n];
    for (let k = 0; k < perPiece; k++) {
      const t = k / perPiece;
      const t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * ((2 * b.x) + (-a.x + c.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (-a.x + 3 * b.x - 3 * c.x + d.x) * t3),
        y: 0.5 * ((2 * b.y) + (-a.y + c.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (-a.y + 3 * b.y - 3 * c.y + d.y) * t3)
      });
    }
  }
  return out;
} // end splineThrough


/* gaussian: the next number from a bell curve with mean 0 and standard deviation 1 (Box-Muller), no more than 3 either way. */
function gaussian(random) {
  const first = Math.max(random(), 1e-12);
  const second = random();
  const bell = Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
  return Math.max(-3, Math.min(3, bell));
} // end gaussian


/* curveSamples: the curve densely sampled as points, closed or not does not matter here. */
function curveSamples(p) {
  const handles = startHandles(p);
  if (p.source === "handles") return splineThrough(handles, 40);
  const middle = { x: ctx.canvas.width / 2, y: ctx.canvas.height / 2 };
  return curvePoints(curveLibrary[p.curve] ?? curveLibrary.rose, middle, p.size, 1500, {});
} // end curveSamples


/* dotsFor: the dots: a random point along the curve (between two samples) moved sideways by a Gaussian amount of spread pixels. */
function dotsFor(p) {
  const samples = curveSamples(p);
  const random = makeRandom(Math.round(p.seed) || 1);
  const dots = [];
  for (let i = 0; i < p.dots; i++) {
    const along = random() * (samples.length - 1);
    const at = Math.min(samples.length - 2, Math.floor(along));
    const share = along - at;
    const here = samples[at];
    const next = samples[at + 1];
    const length = Math.hypot(next.x - here.x, next.y - here.y) || 1;
    const sideways = gaussian(random) * p.spread;
    const onX = here.x + (next.x - here.x) * share;
    const onY = here.y + (next.y - here.y) * share;
    dots.push({ x: onX + (-(next.y - here.y) / length) * sideways, y: onY + ((next.x - here.x) / length) * sideways });
  }
  return dots;
} // end dotsFor


/* drawIt: the dots, and N of them again as nails. */
function drawIt(p) {
  const dots = dotsFor(p);
  for (const dot of dots) drawLine(dot, { x: dot.x + p.lineWidth, y: dot.y }, p.color, p.lineWidth);
  const count = Math.min(dots.length, Math.max(0, Math.round(p.nails)));
  for (let k = 0; k < count; k++) displayPoint(dots[Math.floor((k * dots.length) / count)], "#d00000");
  if (p.source === "handles") for (const h of scriptInfo.params.points) displayPoint(h, "#444444");
} // end drawIt


export const scriptInfo = {
  title: "Sand Spline",
  interactive: true,                // true: show the drag handles (the curve's points when Source is handles)
  elements: {},

  params: {
    source: "curve",
    curve: "rose",
    size: 260,
    handleCount: 6,
    dots: 6000,
    spread: 6,
    seed: 1,
    nails: 0,
    color: "#006699",
    lineWidth: 1.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    source: "Where the curve comes from: one of the library's curves, or a smooth curve through red handles you drag.",
    curve: "For the library source: which curve, with its own default settings.",
    size: "For the library source: how big the curve is, in pixels.",
    handleCount: "For the handles source: how many handles. A new number lays them out again.",
    dots: "How many dots are scattered. More makes the sand thicker and takes longer to draw.",
    spread: "How far from the curve dots land, in pixels: the standard deviation of the bell curve, so most land within this and few beyond twice it.",
    seed: "A different scatter. The same number always gives the same picture.",
    lineWidth: "The size of a dot, in pixels.",
    nails: "Marks this many of the dots, evenly through the list, as nails in red. 0 marks none."
  }, // end help

  controls: {
    source: { widget: "select", label: "Source", options: ["curve", "handles"] },
    curve: { widget: "select", label: "Curve", options: ["rose", "lissajous", "epicycloid", "hypocycloid", "astroid", "cardioid", "limacon", "superellipse", "archimedeanSpiral"] },
    size: { label: "Size", widget: "range", min: 50, max: 380, step: 5 },
    handleCount: { label: "Handles", widget: "range", min: 3, max: 16, step: 1 },
    dots: { label: "Dots", widget: "range", min: 100, max: 20000, step: 100 },
    spread: { label: "Spread", widget: "range", min: 0, max: 40, step: 0.5 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    nails: { label: "Nails", widget: "range", min: 0, max: 400, step: 1 },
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
