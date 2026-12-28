/* gallery/Scripts/Generative/turtletoyPhyllotacticSpiral.js
   ============================================================
   TURTLETOY: PHYLLOTACTIC SPIRAL
   ============================================================
   A line joining successive points of a phyllotaxis spiral, the sunflower pattern: point i is at angle i times the Rotation, at a
   distance Scale times the square root of i from the middle. (The page also lists a dozen presets, Square, Hexagon, Star, Mandala
   and others, each the same turtle with other Rotation, Scale and Points values; they are not copied here, but the sliders reach them.)

   Nudge is read as a small extra turn added to every step (the page says it is a rotational offset added to the angle).

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Fork: Phyllotactic Spiral" by rupertxrussell (a fork of "Phyllotactic Spiral" by Samolevsky),
   https://turtletoy.net/turtle/9794ca3a64 (created 2024/02/08),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Rotation    the angle between successive points, in degrees (about 137.5 is the sunflower)
   Scale       the distance multiplier from the middle
   Points      how many points
   Nudge       a small extra turn per point, in degrees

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
  for (let i = 0; i < p.totalPoints; i++) {
    const angle = (i * (p.rotation + p.nudge) * Math.PI) / 180;
    const distance = p.scale * Math.sqrt(i);
    places.push({ x: distance * Math.cos(angle), y: distance * Math.sin(angle) });
  }
  stroke(places, p);
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Phyllotactic Spiral",

  params: {
    rotation: 65.5,
    scale: 3.26,
    totalPoints: 588,
    nudge: 0.4,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    rotation: "The angle between successive points, in degrees. About 137.5 is the sunflower.",
    scale: "How far from the middle the points go: Scale times the square root of the point number.",
    totalPoints: "How many points are joined.",
    nudge: "A small extra turn added to every step, in degrees.",
  }, // end help

  controls: {
    rotation: { label: "Rotation", widget: "range", min: 1, max: 360, step: 0.1 },
    scale: { label: "Scale", widget: "range", min: 0.01, max: 20, step: 0.01 },
    totalPoints: { label: "Points", widget: "range", min: 1, max: 1000, step: 1 },
    nudge: { label: "Nudge", widget: "range", min: -2, max: 2, step: 0.01 },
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
