/* controls/scripts/phyllotaxisSpiralTracing.js
   ============================================================
   PHYLLOTAXIS SPIRAL (CIRCULAR LATTICE MODE)
   ============================================================
   By setting the angle based on a fixed 'Points Per Ring',
   we can control the exact number of radial arms or spirals.

   Transparency: an Alpha slider (0.1 to 1.0, default 0.5) sets the opacity of the dots.
   ============================================================ */

import { Point } from "/classes/classes.js";
import { drawLine, printText, drawCircle } from "/draw/drawUtilities.js";
import { buildParameterControls } from "/ui/parameterControls.js";

export const scriptInfo = {
  title: "Phyllotaxis Spiral Tracing",

  params: {
    dotCount: 800,
    pointsPerRing: 50,
    spacing: 8,
    dotSize: 3,
    color: "#00bbff",
    offset: 50,
    showDots: true,
    showLines: true,
    alpha: 0.5
  },

  help: {
    dotCount: "How many seeds are placed. More makes a bigger head.",
    pointsPerRing: "Sets the angle between one seed and the next (360 divided by this). Tiny changes rearrange the spiral arms.",
    spacing: "How far apart the seeds are, which sets the overall size.",
    offset: "Each seed is joined to the one this many before it. Used with Show Spiral Lines.",
    dotSize: "Size of the dots; 0 hides them.",
    showDots: "Shows or hides the seed dots.",
    showLines: "Shows or hides the lines joining seeds.",
  },
  controls: {
    dotCount: { widget: "range", label: "Seed Count", min: 10, max: 2000, step: 10 },
    pointsPerRing: { widget: "range", label: "Points Per Ring", min: 1, max: 200, step: 0.1 },
    spacing: { widget: "range", label: "Spacing", min: 1, max: 30, step: 0.5 },
    offset: { widget: "range", label: "Spiral Offset (k)", min: 1, max: 200, step: 1 },
    dotSize: { widget: "range", label: "Dot Size", min: 0, max: 20, step: 1 },
    color: { widget: "macro", type: "color" },
    alpha: { widget: "macro", type: "alpha" },
    showDots: { widget: "checkbox", label: "Show Dots" },
    showLines: { widget: "checkbox", label: "Show Spiral Lines" }
  }
};

scriptInfo.parameters = scriptInfo.params;

/**
 * redrawHandler
 * Renders seeds using a calculated angle based on points per ring.
 * Corrected the lexical initialization error for cy.
 */
scriptInfo.redrawHandler = function() {
  const p = scriptInfo.params;

  const count = Number(p.dotCount);
  // Angle is derived from the user's "Points Per Ring"
  const angleRad = (360 / Number(p.pointsPerRing)) * (Math.PI / 180);
  const c = Number(p.spacing);
  const dSize = Number(p.dotSize);
  const opacity = Number(p.alpha);
  const k = Math.floor(Number(p.offset));


  const cx = ctx.canvas.width / 2;
  const cy = ctx.canvas.height / 2; // Fixed initialization error

  const points = [];

  for (let n = 0; n < count; n++) {
    // Standard Phyllotaxis radius growth
    const r = c * Math.sqrt(n);
    const theta = n * angleRad;

    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    const currPt = new Point(x, y);
    points.push(currPt);

    ctx.globalAlpha = opacity;

    // Use drawCircle for the seeds
    if (p.showDots && dSize > 0) {
      drawCircle(currPt, dSize, p.color, 1);
    }

    // Connect points based on the offset k
    if (p.showLines && n >= k) {
      const prevPt = points[n - k];
      if (prevPt) {
        drawLine(prevPt, currPt, p.color, 1);
      }
    }
  }

  ctx.globalAlpha = 1.0;
  const currentAngle = (360 / Number(p.pointsPerRing)).toFixed(3);
  printText(`Points Per Ring: ${p.pointsPerRing} | Angle: ${currentAngle}°`, new Point(10, 10));
};

export function runPattern() {
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
}
