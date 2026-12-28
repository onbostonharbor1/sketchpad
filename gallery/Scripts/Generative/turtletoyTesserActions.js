/* gallery/Scripts/Generative/turtletoyTesserActions.js
   ============================================================
   TURTLETOY: TESSERACTIONS
   ============================================================
   Up to four nested cubes, with the cubes joined by ruled "string-art" surfaces: each edge of one cube is stitched to the same edge
   of the next. Each cube can be sized, moved and turned, with the angles free or snapped. An edge is drawn as a tight bundle of
   close lines so that it reads as a heavier stroke.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "TesserActions" by meetloaf13,
   https://turtletoy.net/turtle/0291e0a6dc (created 2026/09/30),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Cubes, Size, Shrink      how many cubes, the first one's size, and the share each next one keeps
   Spin X, Y, Z, Twist     the first cube's turn about each axis (degrees), and the extra turn each next cube gets
   Snap                    0 turns freely; above 0 each angle is rounded to a multiple of this many degrees
   Offset                  how far each next cube is moved along x
   Strings                 how many strings between one cube's edge and the next
   Edge lines, Gap         how many lines make an edge, and how far apart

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
  const corners = [];
  for (let i = 0; i < 8; i++) corners.push({ x: (i & 1) ? 1 : -1, y: (i & 2) ? 1 : -1, z: (i & 4) ? 1 : -1 });
  const edges = [];
  for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) edges.push([i, i | bit]);
  const snapped = (angle) => (p.snap > 0 ? Math.round(angle / p.snap) * p.snap : angle);
  const cubes = [];
  for (let c = 0; c < p.cubes; c++) {
    const size = p.size * Math.pow(p.shrink, c);
    const turned = corners.map((corner) => {
      const big = { x: corner.x * size + c * p.offset, y: corner.y * size, z: corner.z * size };
      return isometric(rotated(big, snapped(p.spinX + c * p.twist), snapped(p.spinY + c * p.twist), snapped(p.spinZ + c * p.twist)));
    });
    cubes.push(turned);
  }
  for (const cube of cubes) {
    for (const [from, to] of edges) {
      const a = cube[from], b = cube[to];
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const sideX = -(b.y - a.y) / length, sideY = (b.x - a.x) / length;
      for (let k = 0; k < p.edgeLines; k++) {
        const shift = (k - (p.edgeLines - 1) / 2) * p.gap;
        stroke([{ x: a.x + sideX * shift, y: a.y + sideY * shift }, { x: b.x + sideX * shift, y: b.y + sideY * shift }], p);
      }
    }
  }
  for (let c = 0; c + 1 < cubes.length; c++) {
    for (const [from, to] of edges) {
      for (let k = 0; k <= p.strings; k++) {
        const t = p.strings ? k / p.strings : 0;
        const near = { x: cubes[c][from].x + (cubes[c][to].x - cubes[c][from].x) * t, y: cubes[c][from].y + (cubes[c][to].y - cubes[c][from].y) * t };
        const far = { x: cubes[c + 1][from].x + (cubes[c + 1][to].x - cubes[c + 1][from].x) * t, y: cubes[c + 1][from].y + (cubes[c + 1][to].y - cubes[c + 1][from].y) * t };
        stroke([near, far], p);
      }
    }
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: TesserActions",

  params: {
    cubes: 3,
    size: 42,
    shrink: 0.6,
    spinX: 25,
    spinY: 35,
    spinZ: 10,
    twist: 20,
    snap: 0,
    offset: 0,
    strings: 12,
    edgeLines: 3,
    gap: 0.4,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    cubes: "How many nested cubes.",
    size: "Half the side of the first cube.",
    shrink: "The share of its size each next cube keeps.",
    spinX: "The first cube's turn about the x axis, in degrees.",
    spinY: "The first cube's turn about the y axis, in degrees.",
    spinZ: "The first cube's turn about the z axis, in degrees.",
    twist: "The extra turn each next cube gets, in degrees.",
    snap: "0 turns freely. Above 0 each angle is rounded to a multiple of this many degrees.",
    offset: "How far each next cube is moved along x.",
    strings: "How many strings join one cube's edge to the same edge of the next.",
    edgeLines: "How many close lines make up an edge.",
    gap: "How far apart the lines of an edge are.",
  }, // end help

  controls: {
    cubes: { label: "Cubes", widget: "range", min: 1, max: 4, step: 1 },
    size: { label: "Size", widget: "range", min: 10, max: 60, step: 1 },
    shrink: { label: "Shrink", widget: "range", min: 0.3, max: 1, step: 0.01 },
    spinX: { label: "Spin X", widget: "range", min: 0, max: 360, step: 1 },
    spinY: { label: "Spin Y", widget: "range", min: 0, max: 360, step: 1 },
    spinZ: { label: "Spin Z", widget: "range", min: 0, max: 360, step: 1 },
    twist: { label: "Twist", widget: "range", min: 0, max: 90, step: 1 },
    snap: { label: "Snap", widget: "range", min: 0, max: 90, step: 5 },
    offset: { label: "Offset", widget: "range", min: -20, max: 20, step: 1 },
    strings: { label: "Strings", widget: "range", min: 0, max: 40, step: 1 },
    edgeLines: { label: "Edge lines", widget: "range", min: 1, max: 8, step: 1 },
    gap: { label: "Gap", widget: "range", min: 0.1, max: 1.5, step: 0.05 },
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
