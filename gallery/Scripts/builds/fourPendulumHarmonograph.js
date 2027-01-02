/* gallery/Scripts/Envelopes/fourPendulumHarmonograph.js
   ============================================================
   FOUR-PENDULUM HARMONOGRAPH (TWO PENDULA FOR EACH DIRECTION)
   ============================================================
   A real lateral harmonograph has two pendulums swinging the pen from
   side to side and two swinging it up and down. Each pendulum is a sine
   wave that dies away with time, and the two on one axis add:

     x(t) = scale * [ Ax1 sin(fx1 t + px1) e^(-dx1 t) + Ax2 sin(fx2 t + px2) e^(-dx2 t) ]
     y(t) = scale * [ Ay1 sin(fy1 t + py1) e^(-dy1 t) + Ay2 sin(fy2 t + py2) e^(-dy2 t) ]

   This is the richer figure the one-pendulum-a-side script (harmonograph.js,
   beside this file) cannot make: two nearly equal frequencies on one axis beat
   against each other and the figure swells and thins as it winds in. The formula
   is the standard one for a lateral harmonograph; the code is written here.

   SHOWING IT
   ----------
   The end goal is a template of nails, so the trace can be shown three ways:
     Pen line   the path the pen draws, as the other harmonograph scripts do
     Nails      only the nails: Nails points spaced evenly by distance along the
                trace (the pen slows as it decays, so spacing in time would
                crowd them toward the centre)
     Chords     strings between the nails: each nail to the one Skip further on
                (not joined round, since the trace does not come back to its start).
                The trace winds round many times, so many nails and a small Skip follow
                the figure, and few nails with a large Skip give a scatter of lines.

   CONTROLS
   --------
     Pendulum 1 and 2 on X, and on Y     Freq, Phase, Amp and Damping each
     Duration, Step                      how long the pen runs, and the time between points
     Scale                               the size on the canvas
     Show, Nails, Skip                   how it is shown (Nails and Skip only when they apply)
     Color, Line width

   Every line goes through drawLine (draw/drawUtilities.js), so Final mode and
   stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, drawPairs, displayPoint } from "/draw/drawUtilities.js";
import { resampled } from "/draw/shapers.js";
import { chords } from "/draw/connectors.js";


/* swing: how far one pair of pendulums has moved the pen at time t: the sum of two sine waves, each dying away. */
function swing(t, first, second) {
  const one = first.amp * Math.sin(first.freq * t + first.phase) * Math.exp(-first.damping * t);
  const two = second.amp * Math.sin(second.freq * t + second.phase) * Math.exp(-second.damping * t);
  return one + two;
} // end swing


/* pendulum: the four settings of one pendulum, as numbers, from the parameters whose names start with the
   axis letter and end with the pendulum's number (xFreq1, yDamping2 ...). */
function pendulum(params, axis, number) {
  return {
    freq:    parseFloat(params[axis + "Freq" + number]),
    phase:   parseFloat(params[axis + "Phase" + number]),
    amp:     parseFloat(params[axis + "Amp" + number]),
    damping: parseFloat(params[axis + "Damping" + number])
  };
} // end pendulum


/* tracePoints: the pen's path, one point every step of time from 0 to duration, centred on the canvas. */
function tracePoints(settings) {
  const centreX = ctx.canvas.width / 2;
  const centreY = ctx.canvas.height / 2;
  const points = [];
  const count = Math.floor(settings.duration / settings.step);
  for (let i = 0; i <= count; i++) {
    const t = i * settings.step;
    points.push({
      x: centreX + settings.scale * swing(t, settings.x1, settings.x2),
      y: centreY + settings.scale * swing(t, settings.y1, settings.y2)
    });
  }
  return points;
} // end tracePoints


/* init: a cold start. */
function init() {
  scriptInfo.elements = { settings: null, trace: [] };
  update(scriptInfo.params);
} // end init


/* update: the settings as numbers, and the pen's path made again from them. */
function update(params) {
  const settings = {
    x1: pendulum(params, "x", 1),
    x2: pendulum(params, "x", 2),
    y1: pendulum(params, "y", 1),
    y2: pendulum(params, "y", 2),
    duration: Math.max(1, parseFloat(params.duration)),
    step:     Math.max(0.002, parseFloat(params.step)),
    scale:    parseFloat(params.scale),
    show:     params.show,
    nails:    Math.max(2, parseInt(params.nails, 10)),
    skip:     Math.max(1, parseInt(params.skip, 10)),
    color:    params.color,
    lineWidth: parseFloat(params.lineWidth)
  };
  scriptInfo.elements.settings = settings;
  scriptInfo.elements.trace = tracePoints(settings);
} // end update


/* draw: the pen line, or the nails, or the chords between the nails, as Show says. */
function draw() {
  const { settings, trace } = scriptInfo.elements;
  if (settings.show === "pen") {
    for (let i = 1; i < trace.length; i++) drawLine(trace[i - 1], trace[i], settings.color, settings.lineWidth);
    return;
  }
  const nails = resampled(trace, settings.nails);
  if (settings.show === "nails") {
    for (const nail of nails) displayPoint(nail, settings.color);
    return;
  }
  drawPairs(chords(nails, { skip: settings.skip, wrap: false }), settings.color, settings.lineWidth);
} // end draw


/* freqControl, phaseControl, ampControl, dampingControl: the slider for one setting of a pendulum, each with its own
   label (the number says which pendulum). */
const freqControl    = (label) => ({ label, widget: "range", min: 0.1, max: 10, step: 0.01 });
const phaseControl   = (label) => ({ label, widget: "range", unit: "radians", min: 0, max: 360, step: 1 });
const ampControl     = (label) => ({ label, widget: "range", min: 0, max: 1, step: 0.01 });
const dampingControl = (label) => ({ label, widget: "range", min: 0, max: 0.05, step: 0.0005 });


export const scriptInfo = {
  title: "Four-Pendulum Harmonograph",

  help: {
    xFreq1: "How fast the first side-to-side pendulum swings. Near the second one's gives a figure that swells and thins.",
    xPhase1: "Where in its swing the first side-to-side pendulum starts.",
    xAmp1: "How far the first side-to-side pendulum swings, as a share of Scale.",
    xDamping1: "How quickly the first side-to-side swing dies away. 0 never dies.",
    xFreq2: "How fast the second side-to-side pendulum swings.",
    xPhase2: "Where in its swing the second side-to-side pendulum starts.",
    xAmp2: "How far the second side-to-side pendulum swings.",
    xDamping2: "How quickly the second side-to-side swing dies away.",
    yFreq1: "How fast the first up-and-down pendulum swings.",
    yPhase1: "Where in its swing the first up-and-down pendulum starts.",
    yAmp1: "How far the first up-and-down pendulum swings.",
    yDamping1: "How quickly the first up-and-down swing dies away.",
    yFreq2: "How fast the second up-and-down pendulum swings.",
    yPhase2: "Where in its swing the second up-and-down pendulum starts.",
    yAmp2: "How far the second up-and-down pendulum swings.",
    yDamping2: "How quickly the second up-and-down swing dies away.",
    duration: "How long the pen keeps drawing. Longer fills in more of the curve.",
    step: "The time between points. Small gives smooth curves; large gives straight-edged ones.",
    scale: "Makes the whole drawing bigger or smaller.",
    show: "The pen line, only the nails along it, or strings between the nails.",
    nails: "How many nails, spaced evenly by distance along the trace.",
    skip: "Each nail is stitched to the one this many places on. The trace winds round many times, so a small skip with many nails follows the figure; a large skip with few nails scatters."
  },
  controls: {
    xFreq1: freqControl("X freq 1"),       xPhase1: phaseControl("X phase 1 (°)"),
    xAmp1: ampControl("X amp 1"),          xDamping1: dampingControl("X damping 1"),
    xFreq2: freqControl("X freq 2"),       xPhase2: phaseControl("X phase 2 (°)"),
    xAmp2: ampControl("X amp 2"),          xDamping2: dampingControl("X damping 2"),
    yFreq1: freqControl("Y freq 1"),       yPhase1: phaseControl("Y phase 1 (°)"),
    yAmp1: ampControl("Y amp 1"),          yDamping1: dampingControl("Y damping 1"),
    yFreq2: freqControl("Y freq 2"),       yPhase2: phaseControl("Y phase 2 (°)"),
    yAmp2: ampControl("Y amp 2"),          yDamping2: dampingControl("Y damping 2"),
    duration: { label: "Duration", widget: "range", min: 10, max: 400, step: 10 },
    step: { label: "Step (Δt)", widget: "range", min: 0.005, max: 0.2, step: 0.005 },
    scale: { label: "Scale", widget: "range", min: 50, max: 400, step: 10 },
    show: {
      label: "Show", widget: "select", showsGroup: true,
      options: [{ value: "pen", label: "Pen line" }, { value: "nails", label: "Nails" }, { value: "chords", label: "Chords" }]
    },
    nails: { label: "Nails", widget: "range", min: 10, max: 400, step: 1, belongsToGroup: ["nails", "chords"] },
    skip:  { label: "Skip", widget: "range", min: 1, max: 100, step: 1, belongsToGroup: "chords" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 5, step: 0.5 }
  }, // end controls

  params: {
    xFreq1: 2.0,  xPhase1: 0,    xAmp1: 0.5, xDamping1: 0.004,
    xFreq2: 3.0,  xPhase2: 1.57, xAmp2: 0.5, xDamping2: 0.004,
    yFreq1: 3.01, yPhase1: 0,    yAmp1: 0.5, yDamping1: 0.004,
    yFreq2: 2.0,  yPhase2: 3.14, yAmp2: 0.5, yDamping2: 0.004,
    duration: 100,
    step: 0.02,
    scale: 180,
    show: "pen",
    nails: 300,
    skip: 3,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  elements: null,
  init,
  update,
  draw,

  // parameterControls compatibility
  parameters: null,
  redrawHandler() {
    this.update(this.params);
    this.draw();
  } // end redrawHandler
}; // end scriptInfo


/* runPattern: the entry point the gallery calls. */
export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.init();
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
