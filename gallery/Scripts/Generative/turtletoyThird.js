/* gallery/Scripts/Generative/turtletoyThird.js
   ============================================================
   TURTLETOY: 3 (BLUB42)
   ============================================================
   A set of straight strokes, one for each step, each from a point given by one pair of formulas to a point given by another pair.
   The formulas use sine and cosine with a frequency, a phase divisor, a power and an amplitude, so the strokes weave a lace-like
   pattern inside a square about 120 units across. (The original is titled just "3", "3rd exercise".)

   The formulas here: term k of step i is amplitude_k times the sine (terms 1 and 3) or cosine (terms 2 and 4) of
   frequency_k * theta + i / divisor_k, where theta is i / Steps round a full turn, raised to the power Exponent k (keeping its sign,
   and kept within 3 so a negative power cannot throw a stroke off the page). A stroke runs from (term 1, term 2) to (term 3, term 4).

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "3" by blub42,
   https://turtletoy.net/turtle/2818a86b45 (created 2026/05/05),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Steps, Step size       how many strokes, and the gap between the steps used (1 uses every step)
   Exponent 1 to 4        the power on each term
   Divisor 1 to 4         the phase divisor of each term
   Frequency 1 to 4       the frequency multiplier of each term
   Amplitude 1 to 4       the size of each term

   Every line goes through drawLine (draw/drawUtilities.js), so Final mode and stepping see it. A gallery script
   is Barry's playpen and is not promoted as-is.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { buildParameterControls } from "/ui/parameterControls.js";


/* pixel: a place given in Turtletoy's units (-100 to 100 across and down, y downward, the middle at 0, 0) as a point on the canvas. */
function pixel(x, y) {
  const unit = Math.min(ctx.canvas.width, ctx.canvas.height) / 200;
  return { x: ctx.canvas.width / 2 + x * unit, y: ctx.canvas.height / 2 + y * unit };
} // end pixel


/* stroke: a line through the given places (in Turtletoy's units), one drawLine for each piece. */
function stroke(places, p) {
  for (let i = 1; i < places.length; i++) {
    drawLine(pixel(places[i - 1].x, places[i - 1].y), pixel(places[i].x, places[i].y), p.color, p.lineWidth);
  }
} // end stroke


/* numbers: the settings as numbers (the colour stays text). */
function numbers(params) {
  const p = {};
  for (const key in params) p[key] = key === "color" ? params[key] : parseFloat(params[key]);
  return p;
} // end numbers


/* signedPower: v to the power e, keeping its sign, and no larger than 3 either way. */
function signedPower(v, e) {
  const size = Math.min(3, Math.pow(Math.abs(v), e));
  return v < 0 ? -size : size;
} // end signedPower


/* drawIt: the drawing, from the settings p. */
function drawIt(p) {
  const term = (k, i, wave) => {
    const theta = (i / p.n) * Math.PI * 2;
    const angle = p["vf" + k] * theta + i / p["add" + k];
    return p["vvf" + k] * signedPower(wave(angle), p["expo" + k]);
  };
  const reach = 30;
  for (let i = 0; i < p.n; i += p.stepsize) {
    const from = { x: reach * term(1, i, Math.sin), y: reach * term(2, i, Math.cos) };
    const to = { x: reach * term(3, i, Math.sin), y: reach * term(4, i, Math.cos) };
    stroke([from, to], p);
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: 3 (blub42)",

  params: {
    n: 500,
    stepsize: 1,
    expo1: 1,
    expo2: 1,
    expo3: 1,
    expo4: 1,
    add1: 5,
    add2: 6,
    add3: 7,
    add4: 8,
    vf1: 3,
    vf2: 5,
    vf3: 4,
    vf4: 7,
    vvf1: 1,
    vvf2: 1,
    vvf3: 1,
    vvf4: 1,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    n: "How many steps the pen takes round the pattern.",
    stepsize: "Strokes are drawn for every this-many steps.",
    expo1: "The power on term 1.",
    expo2: "The power on term 2.",
    expo3: "The power on term 3.",
    expo4: "The power on term 4.",
    add1: "The phase divisor of term 1.",
    add2: "The phase divisor of term 2.",
    add3: "The phase divisor of term 3.",
    add4: "The phase divisor of term 4.",
    vf1: "The frequency multiplier of term 1.",
    vf2: "The frequency multiplier of term 2.",
    vf3: "The frequency multiplier of term 3.",
    vf4: "The frequency multiplier of term 4.",
    vvf1: "The size of term 1.",
    vvf2: "The size of term 2.",
    vvf3: "The size of term 3.",
    vvf4: "The size of term 4.",
  }, // end help

  controls: {
    n: { label: "Steps", widget: "range", min: 100, max: 10000, step: 100 },
    stepsize: { label: "Step size", widget: "range", min: 1, max: 10, step: 1 },
    expo1: { label: "Exponent 1", widget: "range", min: -10, max: 10, step: 1 },
    expo2: { label: "Exponent 2", widget: "range", min: -10, max: 10, step: 1 },
    expo3: { label: "Exponent 3", widget: "range", min: -10, max: 10, step: 1 },
    expo4: { label: "Exponent 4", widget: "range", min: -10, max: 10, step: 1 },
    add1: { label: "Divisor 1", widget: "range", min: 1, max: 25, step: 1 },
    add2: { label: "Divisor 2", widget: "range", min: 1, max: 25, step: 1 },
    add3: { label: "Divisor 3", widget: "range", min: 1, max: 25, step: 1 },
    add4: { label: "Divisor 4", widget: "range", min: 1, max: 25, step: 1 },
    vf1: { label: "Frequency 1", widget: "range", min: 1, max: 25, step: 1 },
    vf2: { label: "Frequency 2", widget: "range", min: 1, max: 25, step: 1 },
    vf3: { label: "Frequency 3", widget: "range", min: 1, max: 25, step: 1 },
    vf4: { label: "Frequency 4", widget: "range", min: 1, max: 25, step: 1 },
    vvf1: { label: "Amplitude 1", widget: "range", min: -5, max: 5, step: 0.1 },
    vvf2: { label: "Amplitude 2", widget: "range", min: -5, max: 5, step: 0.1 },
    vvf3: { label: "Amplitude 3", widget: "range", min: -5, max: 5, step: 0.1 },
    vvf4: { label: "Amplitude 4", widget: "range", min: -5, max: 5, step: 0.1 },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 3, step: 0.25 }
  } // end controls
}; // end scriptInfo

scriptInfo.parameters = scriptInfo.params;


/* redrawHandler: draw from the settings. The app calls it after a control changes something, having wiped the canvas. */
scriptInfo.redrawHandler = function () {
  drawIt(numbers(scriptInfo.params));
}; // end redrawHandler


/* runPattern: the entry point the gallery calls. */
export function runPattern() {
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
