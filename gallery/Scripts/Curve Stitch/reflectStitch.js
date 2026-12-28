/* gallery/Scripts/Curve Stitch/reflectStitch.js
   ============================================================
   REFLECT AND STITCH
   ============================================================
   A curve, a mirror line, and the curve's reflection in it. Nails are spaced evenly along the curve and along its
   reflection, and a straight thread joins each nail to its mirror image: a ladder of threads between the curve and
   its reflection.

   Handles (drag the red dots): the first is the centre of the curve; the other two are on the mirror line, which
   runs through both of them at any angle. Put the curve on either side of the line, or across it.

   Curve is one of a few from the curve library (draw/curves.js). Number is the petals of a rose, the lobes of an
   epicycloid, the cusps of a hypocycloid (3 at least), and the across waves of a Lissajous, whose up waves are one
   fewer (at least 1). A cardioid and a limacon have none.

   Offset joins each nail to the mirror nail that many places along, counting round (0 joins a nail to its own mirror
   image). Ties draws the threads. Curve and reflection draws the two curves themselves.

   Nails are spaced evenly by length (resampled, draw/shapers.js); the reflection is made with mirrored
   (draw/shapers.js); the threads are made with pairwise (draw/connectors.js). Every line goes through drawLine. The
   picture is static, with no random parts.

   ATTRIBUTION
   -----------
   The idea of a mirrored network with threads tying each node to its reflection came from Neha N's "Reflective
   Network", https://openprocessing.org/@nehanaik/2954807 (CC BY-NC-SA 3.0; its source is hidden by its author).
   Idea only; no code of it is used. This script is written independently.

   Exports:
     scriptInfo     the script's title, settings, controls, help and redraw
     runPattern()   the entry point the gallery calls
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { resampled, mirrored } from "/draw/shapers.js";
import { pairwise } from "/draw/connectors.js";
import { curveLibrary, curvePoints } from "/draw/curves.js";

const CURVES = ["lissajous", "rose", "epicycloid", "hypocycloid", "cardioid", "limacon"];
const DENSE_POINTS = 800;       // points taken along a curve before it is spaced by length


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = {
    curve: params.curve,
    showTies: !!params.showTies,
    showCurves: !!params.showCurves,
    color: params.color,
    lineWidth: parseFloat(params.lineWidth)
  };
  for (const key of ["number", "size", "nails", "offset"]) p[key] = parseFloat(params[key]);
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  return p;
} // end numbers


/* startHandles: the three handles (the curve's centre, then the two on the mirror line), laid out once for this canvas size. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = p.width + "," + p.height;
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    handles.push({ x: p.width * 0.5, y: p.height * 0.35 });
    handles.push({ x: p.width * 0.2, y: p.height * 0.65 });
    handles.push({ x: p.width * 0.8, y: p.height * 0.65 });
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* curveSettings: the curve library's settings for the chosen curve and Number. */
function curveSettings(p) {
  const number = Math.max(1, Math.round(p.number));
  return {
    k: number,
    lobes: number,
    cusps: Math.max(3, number),
    a: number,
    b: Math.max(1, number - 1),
    phase: 90
  };
} // end curveSettings


/* nailsOnCurve: nails spaced evenly by length round the curve (not repeating its first point). */
function nailsOnCurve(centre, p) {
  const curve = curveLibrary[p.curve];
  const dense = curvePoints(curve, centre, p.size, DENSE_POINTS, curveSettings(p));
  const closed = [...dense, dense[0]];
  const count = Math.max(3, Math.round(p.nails));
  return resampled(closed, count + 1).slice(0, count);
} // end nailsOnCurve


/* drawLoop: a closed curve as lines. */
function drawLoop(points, color, lineWidth) {
  for (let i = 0; i < points.length; i++) {
    drawLine(points[i], points[(i + 1) % points.length], color, lineWidth);
  }
} // end drawLoop


/* drawIt: the nails, their reflections, the threads between them and, if ticked, the two curves. */
function drawIt(p) {
  const handles = startHandles(p);
  const nails = nailsOnCurve(handles[0], p);
  const reflection = mirrored(nails, handles[1], handles[2]);

  if (p.showTies) {
    for (const [a, b] of pairwise(nails, reflection, { offset: p.offset, wrap: true })) {
      drawLine(a, b, p.color, p.lineWidth);
    }
  }
  if (p.showCurves) {
    drawLoop(nails, "#888888", p.lineWidth);
    drawLoop(reflection, "#888888", p.lineWidth);
  }
  for (const handle of handles) displayPoint(handle, "#d00000");
} // end drawIt


export const scriptInfo = {
  title: "Reflect and Stitch",
  interactive: true,                // true: show the drag handles (params.points)
  elements: {},

  params: {
    curve: "lissajous",
    number: 3,
    size: 120,
    nails: 60,
    offset: 0,
    showTies: true,
    showCurves: true,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    curve: "Which curve is reflected.",
    number: "Petals of a rose, lobes of an epicycloid, cusps of a hypocycloid, across waves of a Lissajous (up waves are one fewer). A cardioid and a limacon ignore it.",
    size: "The size of the curve, in pixels.",
    nails: "How many nails are spaced evenly round the curve, and round its reflection.",
    offset: "Joins each nail to the mirror nail this many places along. 0 joins each nail to its own mirror image.",
    showTies: "Draws the threads between the curve and its reflection.",
    showCurves: "Draws the curve and its reflection, in grey."
  }, // end help

  controls: {
    curve: { widget: "select", label: "Curve", options: CURVES },
    number: { label: "Number", widget: "range", min: 1, max: 9, step: 1 },
    size: { label: "Size", widget: "range", min: 30, max: 300, step: 5 },
    nails: { label: "Nails", widget: "range", min: 6, max: 200, step: 1 },
    offset: { label: "Offset", widget: "range", min: -8, max: 8, step: 1 },
    showTies: { label: "Ties", widget: "checkbox" },
    showCurves: { label: "Curve and reflection", widget: "checkbox" },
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
