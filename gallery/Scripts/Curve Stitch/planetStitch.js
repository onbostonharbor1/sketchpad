/* gallery/Scripts/Curve Stitch/planetStitch.js
   ============================================================
   PLANET STITCH
   ============================================================
   Two planets move round the same centre, one on an inner ring and one on an outer ring. At equal steps of time a
   thread is stretched from the place of one planet to the place of the other. After enough threads the lines
   gather into a rose: the pattern the two planets draw between them, and not the path either planet takes.

   Both rings carry the same number of nails (Nails). At each thread the inner planet moves on by Inner steps nails and
   the outer planet by Outer steps nails, and the thread joins their nails. Thread k joins the inner ring's nail
   k * Inner steps to the outer ring's nail k * Outer steps (counting round, so past the last nail comes the first).

   The pairs are worked out from the planets' years, which are about 88 days (Mercury), 225 (Venus), 365 (Earth)
   and 687 (Mars). In 8 Earth years Venus goes round 13 times, so Earth and Venus are 8 and 13; Earth and Mars are
   15 and 8; Earth and Mercury are 7 and 29; Venus and Mercury are 9 and 23. The faster planet is on the inner ring.
   Choose Custom to set the two numbers yourself.

   The pattern closes when the threads have used each planet's steps a whole number of times round. With 8 and 13 and
   365 nails (about one thread a day over the 8 years), 365 threads do it, and the Earth and Venus rose shows. Few
   nails give only a lattice, because each planet then visits only a few of them. Other pairs close at other
   counts; set Nails and Threads to try. This many nails is for looking at, not for a template.

   Drift turns the whole pattern a little more at every thread, in degrees, so the threads no longer end exactly on
   nails (and the pattern does not close).

   The outer ring is a fixed 1.5 times the size of the inner one. Every line goes through drawLine, so Final mode and
   stepping see it. The picture is static. There are no handles.

   ATTRIBUTION
   -----------
   The idea of drawing a thread between two planets at equal steps of time, and the Earth and Venus 8 to 13 pattern
   that comes from it, is from the Wooden Books "Planets" app, https://woodenbooks.com/en/apps/planets, and
   John Martineau, "A Little Book of Coincidence in the Solar System". Idea only: only a description of the app was
   read. No code of the app is used. The nails, the pairs, the drift and this script are written independently.

   Exports:
     scriptInfo     the script's title, settings, controls, help and redraw
     runPattern()   the entry point the gallery calls
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";

const RING_RATIO = 1.5;        // the outer ring is this many times the inner ring

/* PAIRS: the planet pairs, as the inner planet's steps and the outer planet's steps per thread. */
const PAIRS = {
  "Earth and Venus":   { inner: 13, outer: 8 },
  "Earth and Mars":    { inner: 15, outer: 8 },
  "Earth and Mercury": { inner: 29, outer: 7 },
  "Venus and Mercury": { inner: 23, outer: 9 }
};


/* numbers: the settings as numbers, with the two step counts from the pair chosen (or from the sliders for Custom). */
function numbers(params) {
  const p = {
    planets: params.planets,
    color: params.color,
    lineWidth: parseFloat(params.lineWidth)
  };
  for (const key of ["innerSteps", "outerSteps", "innerRadius", "nails", "threads", "drift"]) {
    p[key] = parseFloat(params[key]);
  }
  if (PAIRS[p.planets]) {
    p.innerSteps = PAIRS[p.planets].inner;
    p.outerSteps = PAIRS[p.planets].outer;
  }
  p.centre = { x: ctx.canvas.width / 2, y: ctx.canvas.height / 2 };
  return p;
} // end numbers


/* nailAt: the point on a ring at a nail number, plus an extra turn in degrees. */
function nailAt(p, radius, nailNumber, extraDegrees) {
  const turn = 2 * Math.PI * nailNumber / p.nails + extraDegrees * Math.PI / 180;
  return { x: p.centre.x + radius * Math.cos(turn), y: p.centre.y + radius * Math.sin(turn) };
} // end nailAt


/* drawIt: one thread for each step of time, from the inner planet's place to the outer planet's. */
function drawIt(p) {
  const outerRadius = p.innerRadius * RING_RATIO;
  const threads = Math.max(1, Math.round(p.threads));

  for (let k = 0; k < threads; k++) {
    const extra = k * p.drift;
    const inner = nailAt(p, p.innerRadius, k * p.innerSteps, extra);
    const outer = nailAt(p, outerRadius, k * p.outerSteps, extra);
    drawLine(inner, outer, p.color, p.lineWidth);
  }
} // end drawIt


export const scriptInfo = {
  title: "Planet Stitch",
  elements: {},

  params: {
    planets: "Earth and Venus",
    innerSteps: 13,
    outerSteps: 8,
    innerRadius: 160,
    nails: 365,
    threads: 365,
    drift: 0,
    color: "#7a2e8e",
    lineWidth: 0.5
  }, // end params

  help: {
    planets: "Which two planets. The faster one is on the inner ring. Custom uses the two step numbers below; the other choices set them.",
    innerSteps: "For Custom: how many nails the inner planet moves on at each thread.",
    outerSteps: "For Custom: how many nails the outer planet moves on at each thread.",
    innerRadius: "The size of the inner ring, in pixels. The outer ring is 1.5 times as big.",
    nails: "How many nails each ring has.",
    threads: "How many threads are drawn. Earth and Venus close their pattern at 365 threads with 365 nails.",
    drift: "Turns the pattern a little more at every thread, in degrees. Small amounts make the threads miss the nails and the pattern spiral."
  }, // end help

  controls: {
    planets: { widget: "select", label: "Planets", options: ["Earth and Venus", "Earth and Mars", "Earth and Mercury", "Venus and Mercury", "Custom"] },
    innerSteps: { label: "Inner steps (Custom)", widget: "range", min: 1, max: 40, step: 1 },
    outerSteps: { label: "Outer steps (Custom)", widget: "range", min: 1, max: 40, step: 1 },
    innerRadius: { label: "Inner ring radius", widget: "range", min: 40, max: 260, step: 5 },
    nails: { label: "Nails per ring", widget: "range", min: 20, max: 600, step: 1 },
    threads: { label: "Threads", widget: "range", min: 10, max: 800, step: 1 },
    drift: { label: "Drift (degrees per thread)", widget: "range", min: 0, max: 1, step: 0.02 },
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
