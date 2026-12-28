/* gallery/Scripts/Generative/turtletoyHelicoid.js
   ============================================================
   TURTLETOY: HYPERBOLIC HELICOID
   ============================================================
   A wireframe of a hyperbolic helicoid, a twisted surface built from hyperbolic sine and cosine. A grid of u and v from -4 to 4
   is mapped to 3D, turned about the three axes and flattened to the page the isometric way. (The page points to a tutorial at
   3d-meier.de, which is where the surface's equations are from.)

   The surface here, with s = 1 + cosh u cosh v: x = sinh v cos(a u) / s, y = sinh v sin(a u) / s, z = cosh v sinh u / s.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Hyperbolic Helicoid" by nimets123,
   https://turtletoy.net/turtle/57997a98ee (created 2025/08/02),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Rotate X, Y, Z    the turn about each axis, in degrees
   Scale             the overall size
   A                 the twist of the helicoid
   Lines            how many grid lines each way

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
    const s = 1 + Math.cosh(u) * Math.cosh(v);
    const point = { x: Math.sinh(v) * Math.cos(p.a * u) / s, y: Math.sinh(v) * Math.sin(p.a * u) / s, z: Math.cosh(v) * Math.sinh(u) / s };
    const flat = isometric(rotated(point, p.rotatex, p.rotatey, p.rotatez));
    return { x: flat.x * p.scale, y: flat.y * p.scale };
  };
  const pieces = 200;
  for (let line = 0; line <= p.lines; line++) {
    const fixed = -4 + (8 * line) / p.lines;
    const alongV = [];
    const alongU = [];
    for (let k = 0; k <= pieces; k++) {
      const moving = -4 + (8 * k) / pieces;
      alongV.push(place(fixed, moving));
      alongU.push(place(moving, fixed));
    }
    stroke(alongV, p);
    stroke(alongU, p);
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Hyperbolic Helicoid",

  params: {
    rotatex: 240,
    rotatey: 170,
    rotatez: 150,
    scale: 74,
    a: 2.8,
    lines: 40,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    rotatex: "The turn about the x axis, in degrees.",
    rotatey: "The turn about the y axis, in degrees.",
    rotatez: "The turn about the z axis, in degrees.",
    scale: "The overall size.",
    a: "The twist of the helicoid.",
    lines: "How many grid lines are drawn each way.",
  }, // end help

  controls: {
    rotatex: { label: "Rotate X", widget: "range", min: 0, max: 360, step: 1 },
    rotatey: { label: "Rotate Y", widget: "range", min: 0, max: 360, step: 1 },
    rotatez: { label: "Rotate Z", widget: "range", min: 0, max: 360, step: 1 },
    scale: { label: "Scale", widget: "range", min: 10, max: 100, step: 1 },
    a: { label: "A", widget: "range", min: -10, max: 10, step: 0.1 },
    lines: { label: "Lines", widget: "range", min: 5, max: 100, step: 1 },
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
