/* gallery/Scripts/Generative/swirlFlowStitch.js
   ============================================================
   SWIRL FLOW STITCH
   ============================================================
   A few draggable swirls bend a steady flow. Curves start along a line or a circle, follow the flow, and are
   stitched to each other: the strings join neighbouring curves, nail to nail, so the stitching follows the swirls.

   Handles (drag the red dots): the first two set the start, a line from one to the other, or, if Start is Circle,
   a circle round the first one that passes through the second. The rest are the swirls (one to three, set by Swirls).
   A swirl turns the flow round its handle. Peak speed is Swirl strength divided by two, at Swirl reach pixels from the
   handle, and it fades beyond that. The steady flow has speed 1 and runs in the Drift direction; Drift scales it.
   With Alternate spin ticked, each swirl turns the opposite way to the one before it.

   Each curve is traced in steps of 3 pixels until it reaches its Length or leaves the canvas. Nails are spaced evenly
   along each curve (resampled, draw/shapers.js). Neighbouring curves are stitched with pairwise (draw/connectors.js):
   nail i of one curve to nail i + Offset of the next. Reverse turns every second curve end for end, which crosses the
   strings. Show flow lines also draws the curves themselves, in grey.

   There are no sinks or sources, and no noise: the field is a steady flow plus swirls. Nothing stops two curves
   coming close together; that is left until a template needs it.

   ATTRIBUTION
   -----------
   The idea of curves that follow a field started from points, as a way of making a drawing, is described in Tyler Hobbs,
   "Flow Fields", https://www.tylerxhobbs.com/words/flow-fields (idea and method only: a field gives a direction at
   each point and a line is traced by following it). None of its code is used. The swirl field, the tracing and the
   stitching are written independently here.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen.

   Exports:
     scriptInfo     the script's title, settings, controls, help and redraw
     runPattern()   the entry point the gallery calls
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { resampled } from "/draw/shapers.js";
import { pairwise } from "/draw/connectors.js";

const TRACE_STEP = 3;          // pixels moved at each step of a curve
const FIRST_SWIRL = 2;         // handles 0 and 1 are the start; the swirls follow


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = {
    start: params.start,
    alternate: !!params.alternate,
    reverse: !!params.reverse,
    showLines: !!params.showLines,
    color: params.color,
    lineWidth: parseFloat(params.lineWidth)
  };
  for (const key of ["curves", "swirls", "swirlStrength", "swirlReach", "drift", "driftAngle", "length", "nails", "offset"]) {
    p[key] = parseFloat(params[key]);
  }
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  return p;
} // end numbers


/* handleCount: how many handles there should be: two for the start and one for each swirl. */
function handleCount(p) {
  return FIRST_SWIRL + Math.max(1, Math.round(p.swirls));
} // end handleCount


/* defaultHandle: where handle number k starts, for this canvas size. */
function defaultHandle(k, p) {
  const spots = [
    { x: 0.3,  y: 0.5 },
    { x: 0.3,  y: 0.75 },
    { x: 0.65, y: 0.35 },
    { x: 0.7,  y: 0.7 },
    { x: 0.5,  y: 0.15 }
  ];
  const spot = spots[k % spots.length];
  return { x: p.width * spot.x, y: p.height * spot.y };
} // end defaultHandle


/* startHandles: lays the handles out the first time, for this canvas size, and again when Swirls changes how many there are. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = p.width + "," + p.height;
  const wanted = handleCount(p);
  let changed = false;

  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    scriptInfo.params.madeFor = layout;
    changed = true;
  }
  while (handles.length < wanted) {
    handles.push(defaultHandle(handles.length, p));
    changed = true;
  }
  if (handles.length > wanted) {
    handles.length = wanted;
    changed = true;
  }
  if (changed) armInteractor(scriptInfo);
  return handles;
} // end startHandles


/* flowAt: the flow's velocity at a point: the steady drift plus each swirl. */
function flowAt(point, swirls, p) {
  const angle = p.driftAngle * Math.PI / 180;
  let vx = p.drift * Math.cos(angle);
  let vy = p.drift * Math.sin(angle);

  swirls.forEach((swirl, index) => {
    const dx = point.x - swirl.x;
    const dy = point.y - swirl.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;
    const spin = (p.alternate && index % 2 === 1) ? -1 : 1;
    const speed = spin * p.swirlStrength * p.swirlReach * distance / (distance * distance + p.swirlReach * p.swirlReach);
    vx += speed * (-dy / distance);
    vy += speed * (dx / distance);
  });

  return { x: vx, y: vy };
} // end flowAt


/* traceCurve: from a start point, steps of TRACE_STEP along the flow, until the length is used or the canvas is left. */
function traceCurve(startPoint, swirls, p) {
  const path = [{ x: startPoint.x, y: startPoint.y }];
  const steps = Math.max(1, Math.round(p.length / TRACE_STEP));
  let current = path[0];

  for (let i = 0; i < steps; i++) {
    const flow = flowAt(current, swirls, p);
    const speed = Math.hypot(flow.x, flow.y);
    if (speed < 1e-9) break;
    const next = { x: current.x + TRACE_STEP * flow.x / speed, y: current.y + TRACE_STEP * flow.y / speed };
    if (next.x < 0 || next.x > p.width || next.y < 0 || next.y > p.height) break;
    path.push(next);
    current = next;
  }
  return path;
} // end traceCurve


/* startPoints: where the curves begin: evenly along the line from the first handle to the second, or round the circle. */
function startPoints(handles, p) {
  const count = Math.max(2, Math.round(p.curves));
  const a = handles[0];
  const b = handles[1];
  const points = [];

  if (p.start === "circle") {
    const radius = Math.hypot(b.x - a.x, b.y - a.y);
    const first = Math.atan2(b.y - a.y, b.x - a.x);
    for (let i = 0; i < count; i++) {
      const angle = first + 2 * Math.PI * i / count;
      points.push({ x: a.x + radius * Math.cos(angle), y: a.y + radius * Math.sin(angle) });
    }
    return points;
  }

  for (let i = 0; i < count; i++) {
    const share = i / (count - 1);
    points.push({ x: a.x + share * (b.x - a.x), y: a.y + share * (b.y - a.y) });
  }
  return points;
} // end startPoints


/* showHandles: a dot on each handle. */
function showHandles() {
  for (const handle of scriptInfo.params.points) displayPoint(handle, "#d00000");
} // end showHandles


/* drawIt: traces the curves, stitches neighbours and draws. */
function drawIt(p) {
  const handles = startHandles(p);
  const swirls = handles.slice(FIRST_SWIRL);
  const traced = startPoints(handles, p).map((point) => traceCurve(point, swirls, p));
  const curves = traced.filter((path) => path.length >= 2);       // a start off the canvas gives no curve
  const nailed = curves.map((path) => resampled(path, p.nails));

  for (let i = 0; i + 1 < nailed.length; i++) {
    const near = nailed[i];
    let far = nailed[i + 1];
    if (p.reverse && i % 2 === 0) far = [...far].reverse();
    for (const [a, b] of pairwise(near, far, { offset: p.offset })) {
      drawLine(a, b, p.color, p.lineWidth);
    }
  }

  if (p.showLines) {
    for (const path of curves) {
      for (let i = 1; i < path.length; i++) drawLine(path[i - 1], path[i], "#bbbbbb", p.lineWidth);
    }
  }
  showHandles();
} // end drawIt


export const scriptInfo = {
  title: "Swirl Flow Stitch",
  interactive: true,                // true: show the drag handles (params.points)
  elements: {},

  params: {
    curves: 16,
    start: "line",
    swirls: 2,
    swirlStrength: 2,
    swirlReach: 140,
    drift: 0.6,
    driftAngle: 0,
    alternate: true,
    length: 700,
    nails: 30,
    offset: 0,
    reverse: false,
    showLines: false,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    curves: "How many curves start along the start line or circle.",
    start: "Whether the curves start along a line (from the first handle to the second) or round a circle (centred on the first handle, through the second).",
    swirls: "How many swirl handles bend the flow.",
    swirlStrength: "How hard each swirl turns the flow. 0 leaves only the steady drift.",
    swirlReach: "The distance from a swirl, in pixels, where its push is greatest. Beyond it the push fades.",
    drift: "The speed of the steady flow. At 0 the curves are carried only by the swirls.",
    driftAngle: "The direction of the steady flow, in degrees: 0 runs to the right, 90 runs down.",
    alternate: "Each swirl turns the opposite way to the one before it.",
    length: "How far each curve runs, in pixels, if it does not leave the canvas first.",
    nails: "How many nails are spaced evenly along each curve.",
    offset: "Joins nail i of a curve to nail i plus this on the next curve. 0 joins matching nails.",
    reverse: "Turns every second curve end for end before stitching, so the strings cross.",
    showLines: "Also draws the curves themselves, in grey."
  }, // end help

  controls: {
    curves: { label: "Curves", widget: "range", min: 8, max: 30, step: 1 },
    start: { widget: "select", label: "Start", options: ["line", "circle"] },
    swirls: { label: "Swirls", widget: "range", min: 1, max: 3, step: 1 },
    swirlStrength: { label: "Swirl strength", widget: "range", min: 0, max: 4, step: 0.1 },
    swirlReach: { label: "Swirl reach", widget: "range", min: 40, max: 400, step: 5 },
    drift: { label: "Drift", widget: "range", min: 0, max: 2, step: 0.1 },
    driftAngle: { label: "Drift direction (degrees)", widget: "range", min: 0, max: 355, step: 5 },
    alternate: { label: "Alternate spin", widget: "checkbox" },
    length: { label: "Curve length", widget: "range", min: 100, max: 1500, step: 25 },
    nails: { label: "Nails per curve", widget: "range", min: 5, max: 80, step: 1 },
    offset: { label: "Offset", widget: "range", min: -10, max: 10, step: 1 },
    reverse: { label: "Reverse", widget: "checkbox" },
    showLines: { label: "Show flow lines", widget: "checkbox" },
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
