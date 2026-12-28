/* gallery/Scripts/Generative/turtletoyFlock.js
   ============================================================
   TURTLETOY: FLOCK
   ============================================================
   A swirling, flock-like pattern of curved strokes. Each layer has its own centre. Within a layer every ray runs from a wavy
   inner radius to a wavy outer radius, curving as it goes, and each layer is turned by Twist, so the rays fan out in staggered arcs.

   ATTRIBUTION
   -----------
   After the Turtletoy turtle "Flock" by Tortoiseboy,
   https://turtletoy.net/turtle/af536cd7fd (dated 2026/07/23),
   licence: CC BY-NC-SA 4.0 (Creative Commons Attribution-NonCommercial-ShareAlike 4.0).
   What was used: the idea only, that is what the turtle's page says it draws and which controls it has. Only that description
   was read: the turtle's own source code was not available to read, and none of it is copied. The formulas and the code here
   are written independently from the description, so this is an interpretation of it and will not match the original line for
   line. Shared on the same terms as the original (CC BY-NC-SA 4.0: credit the author, non-commercial use, share alike).

   CONTROLS
   --------
   Layers, Rays per layer   how many fans, and how many rays in each
   Twist                   how far each layer is turned from the one before (radians)
   Curl                    how far a ray bends between its inner and outer end (radians)
   Scale, Waviness         the size, and how much the inner and outer radii wander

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
  for (let layer = 0; layer < p.layers; layer++) {
    const away = layer * 2.4;
    const centreX = Math.cos(away) * p.scale * 12;
    const centreY = Math.sin(away) * p.scale * 12;
    for (let ray = 0; ray < p.rays; ray++) {
      const angle = (ray / p.rays) * Math.PI * 2 + layer * p.twist;
      const inner = p.scale * 20 * (1 + p.waviness * Math.sin(5 * angle + layer));
      const outer = p.scale * 70 * (1 + p.waviness * Math.sin(3 * angle + 2 * layer));
      const places = [];
      for (let k = 0; k <= 12; k++) {
        const along = k / 12;
        const radius = inner + (outer - inner) * along;
        const bent = angle + p.curl * along;
        places.push({ x: centreX + radius * Math.cos(bent), y: centreY + radius * Math.sin(bent) });
      }
      stroke(places, p);
    }
  }
} // end drawIt


export const scriptInfo = {
  title: "Turtletoy: Flock",

  params: {
    layers: 3,
    rays: 60,
    twist: 0.3,
    curl: 0.6,
    scale: 1,
    waviness: 0.2,
    color: "#8800ff",
    lineWidth: 0.5
  }, // end params

  help: {
    layers: "How many fans of rays are drawn, each with its own centre.",
    rays: "How many rays each layer has.",
    twist: "How far each layer is turned from the one before, in radians.",
    curl: "How far a ray bends on its way from the inner to the outer end, in radians.",
    scale: "Makes the whole drawing bigger or smaller.",
    waviness: "How much the inner and outer radii wander round the circle.",
  }, // end help

  controls: {
    layers: { label: "Layers", widget: "range", min: 1, max: 6, step: 1 },
    rays: { label: "Rays per layer", widget: "range", min: 20, max: 150, step: 1 },
    twist: { label: "Twist", widget: "range", min: 0, max: 3.14, step: 0.01 },
    curl: { label: "Curl", widget: "range", min: -2, max: 2, step: 0.05 },
    scale: { label: "Scale", widget: "range", min: 0.3, max: 1.5, step: 0.05 },
    waviness: { label: "Waviness", widget: "range", min: 0, max: 0.6, step: 0.01 },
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
