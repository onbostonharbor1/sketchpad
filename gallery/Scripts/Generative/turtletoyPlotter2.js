/* gallery/Scripts/Generative/turtletoyPlotter2.js
   ============================================================
   TURTLETOY: PLOTTER2
   ============================================================
   Three nested wavy closed loops. Each loop is a sine-modulated circle that travels along the x axis, so it forms a looping, coiled
   pattern, and each inner loop is drawn Factor times the size of the one before, its wave scaled the same way.

   The loop here: x runs from the start across Width and back, y is a radius that goes from Border size at the ends to Middle size
   in the middle times the sine of the angle, plus a wave of Amplitude. Depthness sets how many waves fit across Width.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Plotter2" by jomathbal,
   https://turtletoy.net/turtle/20a9688e43 (created 2026/05/05),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Border size, Middle size   the radius at the ends of the loop, and in the middle
   Amplitude                 how strong the wave is
   Width, Depthness          the horizontal span, and how many waves fit across it
   Factor                    the scale of each next loop (also scales its wave)
   Start X, Start Y          where the first loop begins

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


/* drawIt: the drawing, from the settings p. */
function drawIt(p) {
  const waves = Math.max(1, Math.round(p.depthness * p.width / 10));
  for (let loop = 0; loop < 3; loop++) {
    const scale = Math.pow(p.factor, loop);
    const middleX = p.startX + p.width / 2;
    const places = [];
    for (let k = 0; k <= 360; k++) {
      const angle = (k / 360) * Math.PI * 2;
      const across = p.startX + p.width * (1 - Math.cos(angle)) / 2;
      const radius = p.borderSize + (p.middleSize - p.borderSize) * Math.sin(angle / 2);
      const down = p.startY + radius * Math.sin(angle) + p.amplitude * scale * Math.sin(waves * angle);
      places.push({ x: middleX + (across - middleX) * scale, y: p.startY + (down - p.startY) * scale });
    }
    stroke(places, p);
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Plotter2",

  params: {
    borderSize: 23.4,
    middleSize: 27.7,
    amplitude: 1.8,
    width: 95,
    depthness: 1.42,
    factor: 1.43,
    startX: -47.5,
    startY: -7.1,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    borderSize: "The radius at the ends of the loop.",
    middleSize: "The radius in the middle of the loop.",
    amplitude: "How strong the wave is.",
    width: "The horizontal span of the pattern.",
    depthness: "How many waves fit across the width.",
    factor: "The scale of each next loop; its wave scales the same way.",
    startX: "Where the first loop begins across.",
    startY: "Where the first loop begins down.",
  }, // end help

  controls: {
    borderSize: { label: "Border size", widget: "range", min: 0.1, max: 50, step: 0.1 },
    middleSize: { label: "Middle size", widget: "range", min: 0.1, max: 100, step: 0.1 },
    amplitude: { label: "Amplitude", widget: "range", min: -10, max: 10, step: 0.1 },
    width: { label: "Width", widget: "range", min: 10, max: 200, step: 1 },
    depthness: { label: "Depthness", widget: "range", min: 0.1, max: 3, step: 0.01 },
    factor: { label: "Factor", widget: "range", min: 0.5, max: 2, step: 0.01 },
    startX: { label: "Start X", widget: "range", min: -100, max: 100, step: 0.5 },
    startY: { label: "Start Y", widget: "range", min: -100, max: 100, step: 0.5 },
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
