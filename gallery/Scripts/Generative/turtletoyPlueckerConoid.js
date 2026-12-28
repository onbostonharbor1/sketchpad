/* gallery/Scripts/Generative/turtletoyPlueckerConoid.js
   ============================================================
   TURTLETOY: PLÜCKER'S CONOID
   ============================================================
   A wireframe surface after the Plücker conoid. One parameter goes round a full circle and the other across a short range; each
   pair gives a 3D point, which is turned about three axes and flattened the isometric way.

   The surface here: x = v cos u, y = v sin u, z = sin(Folds u), a flat disc folded up and down Folds times round the edge.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Pluecker´s Conoid (somewhat)" by nimets123,
   https://turtletoy.net/turtle/d3804aeb4e (created 2025/08/02),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Stretch X, Y, Z    scale along each axis
   Rotate X, Y, Z     the turn about each axis, in degrees
   Scale              the overall size
   Folds              how many times the surface folds round the edge
   Lines              how many lines each way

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


/* rotated: a 3D point turned about the x axis, then the y axis, then the z axis, each by an angle in degrees. */
function rotated(v, ax, ay, az) {
  const rad = Math.PI / 180;
  let { x, y, z } = v;
  let c = Math.cos(ax * rad), s = Math.sin(ax * rad);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay * rad);
  s = Math.sin(ay * rad);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(az * rad);
  s = Math.sin(az * rad);
  [x, y] = [x * c - y * s, x * s + y * c];
  return { x, y, z };
} // end rotated


/* isometric: a 3D point flattened to the page the isometric way (x and y at 30 degrees either side of across, z up). */
function isometric(v) {
  return { x: (v.x - v.y) * 0.866, y: (v.x + v.y) * 0.5 - v.z };
} // end isometric


/* drawIt: the drawing, from the settings p. */
function drawIt(p) {
  const place = (u, v) => {
    const point = { x: p.nx * v * Math.cos(u), y: p.ny * v * Math.sin(u), z: p.nz * Math.sin(p.folds * u) };
    const flat = isometric(rotated(point, p.rotatex, p.rotatey, p.rotatez));
    return { x: flat.x * p.scale, y: flat.y * p.scale };
  };
  const pieces = 200;
  for (let line = 0; line <= p.lines; line++) {
    const radius = -1 + (2 * line) / p.lines;
    const angle = (line / p.lines) * Math.PI * 2;
    const roundEdge = [];
    const acrossDisc = [];
    for (let k = 0; k <= pieces; k++) {
      roundEdge.push(place((k / pieces) * Math.PI * 2, radius));
      acrossDisc.push(place(angle, -1 + (2 * k) / pieces));
    }
    stroke(roundEdge, p);
    stroke(acrossDisc, p);
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Pl\u00fccker's Conoid",

  params: {
    nx: 1,
    ny: 1,
    nz: 1,
    rotatex: 50,
    rotatey: 50,
    rotatez: 50,
    scale: 30,
    folds: 2,
    lines: 30,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    nx: "Scale along the x axis.",
    ny: "Scale along the y axis.",
    nz: "Scale along the z axis.",
    rotatex: "The turn about the x axis, in degrees.",
    rotatey: "The turn about the y axis, in degrees.",
    rotatez: "The turn about the z axis, in degrees.",
    scale: "The overall size.",
    folds: "How many times the surface folds up and down round its edge.",
    lines: "How many lines are drawn each way.",
  }, // end help

  controls: {
    nx: { label: "Stretch X", widget: "range", min: 0, max: 10, step: 0.1 },
    ny: { label: "Stretch Y", widget: "range", min: 0, max: 10, step: 0.1 },
    nz: { label: "Stretch Z", widget: "range", min: 0, max: 10, step: 0.1 },
    rotatex: { label: "Rotate X", widget: "range", min: 0, max: 360, step: 1 },
    rotatey: { label: "Rotate Y", widget: "range", min: 0, max: 360, step: 1 },
    rotatez: { label: "Rotate Z", widget: "range", min: 0, max: 360, step: 1 },
    scale: { label: "Scale", widget: "range", min: 5, max: 100, step: 1 },
    folds: { label: "Folds", widget: "range", min: 1, max: 8, step: 1 },
    lines: { label: "Lines", widget: "range", min: 4, max: 80, step: 1 },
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
