/* gallery/Scripts/Generative/turtletoyGraforth.js
   ============================================================
   TURTLETOY: ADOLESCENCE WITH GRAFORTH (LISSAJOUS)
   ============================================================
   A Lissajous-style curve. Each point comes from sine functions of the step number, the x and y frequencies being fractions of
   the step count. A high number of steps blurs the lines into a solid block; lowering it shows the separate lines.

   The curve here: step i is at x = sin(2 pi * Across * i), y = sin(2 pi * Up * i), joined step to step.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Fork: Adolecência com o GraFORTH" by nummy (a fork of "Adolecência com o GraFORTH" by nfw),
   https://turtletoy.net/turtle/e3a2d68432,
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Steps          how many points (300 to 8192); fewer shows the separate lines
   Across, Up     the x and y frequencies, as fractions of a turn per step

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
  const places = [];
  for (let i = 0; i <= p.steps; i++) {
    places.push({ x: 90 * Math.sin(Math.PI * 2 * p.across * i), y: 90 * Math.sin(Math.PI * 2 * p.up * i) });
  }
  stroke(places, p);
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Adolescence with GraFORTH (Lissajous)",

  params: {
    steps: 2000,
    across: 0.3517,
    up: 0.4823,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    steps: "How many points the curve has. Fewer shows the separate lines; many blur into a block.",
    across: "The x frequency, as a fraction of a turn per step.",
    up: "The y frequency, as a fraction of a turn per step.",
  }, // end help

  controls: {
    steps: { label: "Steps", widget: "range", min: 300, max: 8192, step: 1 },
    across: { label: "Across", widget: "range", min: 0, max: 1, step: 0.0001 },
    up: { label: "Up", widget: "range", min: 0, max: 1, step: 0.0001 },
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
