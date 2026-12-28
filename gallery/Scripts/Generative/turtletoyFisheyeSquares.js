/* gallery/Scripts/Generative/turtletoyFisheyeSquares.js
   ============================================================
   TURTLETOY: FISHEYE SQUARES
   ============================================================
   A grid of ellipses, the rows offset in a checkerboard, each ellipse drawn again and again turned through a range of angles.
   The turtle's page describes a function that draws ellipses and says the author found an interesting shape in it; the code shown is
   partly cut off, so the construction here is a reading of that description and of its list of settings (the page gives no author
   name and states no licence). Its setting "b" is not defined by the description and is not used; Squash stands in for the ellipse's
   second axis.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Fisheye Squares", https://turtletoy.net/turtle/7ea3a96f20. The page states no author and no licence.
   What was used: the idea only, that is what the page says it draws and the names and ranges of its settings (ellipse_steps, steps,
   step_size, a, draw_grid). Only that description was read: the turtle's code was cut off and none of it is copied. The code here
   is written independently, so it is an interpretation of the description. Because no licence is stated, the original's terms are
   unknown; this script stays in the gallery as Barry's playpen and should not be shared further until that is settled.

   CONTROLS
   --------
   Ellipse steps    how many points make up each ellipse
   Rotations        how many turned copies of each ellipse
   Rotation step     the angle between copies, in degrees
   Size (a)          the ellipse's long half-axis
   Squash           how much shorter the other half-axis is
   Grid             1 draws the checkerboard grid of ellipses, 0 a single one in the middle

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
  const centres = [];
  if (p.drawGrid >= 1) {
    for (let row = -2; row <= 2; row++) {
      for (let column = -2; column <= 2; column++) {
        if ((row + column) % 2 === 0) centres.push({ x: column * p.a * 1.6, y: row * p.a * 1.6 });
      }
    }
  } else {
    centres.push({ x: 0, y: 0 });
  }
  for (const centre of centres) {
    for (let copy = 0; copy < p.steps; copy++) {
      const turn = (copy * p.stepSize * Math.PI) / 180;
      const places = [];
      for (let k = 0; k <= p.ellipseSteps; k++) {
        const angle = (k / p.ellipseSteps) * Math.PI * 2;
        const across = p.a * Math.cos(angle);
        const down = p.a * (1 - p.squash) * Math.sin(angle);
        places.push({ x: centre.x + across * Math.cos(turn) - down * Math.sin(turn), y: centre.y + across * Math.sin(turn) + down * Math.cos(turn) });
      }
      stroke(places, p);
    }
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Fisheye Squares",

  params: {
    ellipseSteps: 25,
    steps: 15,
    stepSize: 1.3,
    a: 25,
    squash: 0.45,
    drawGrid: 1,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    ellipseSteps: "How many points make up each ellipse.",
    steps: "How many turned copies of each ellipse are drawn.",
    stepSize: "The angle between one copy and the next, in degrees.",
    a: "The ellipse's long half-axis.",
    squash: "How much shorter the ellipse's other half-axis is.",
    drawGrid: "1 draws the checkerboard grid of ellipses; 0 a single one in the middle.",
  }, // end help

  controls: {
    ellipseSteps: { label: "Ellipse steps", widget: "range", min: 3, max: 60, step: 1 },
    steps: { label: "Rotations", widget: "range", min: 1, max: 30, step: 1 },
    stepSize: { label: "Rotation step", widget: "range", min: 0.1, max: 10, step: 0.1 },
    a: { label: "Size (a)", widget: "range", min: 5, max: 60, step: 1 },
    squash: { label: "Squash", widget: "range", min: 0, max: 0.95, step: 0.01 },
    drawGrid: { label: "Grid", widget: "range", min: 0, max: 1, step: 1 },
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
