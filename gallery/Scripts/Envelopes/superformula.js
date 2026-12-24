/* controls/scripts/superformulaSandbox.js
   ============================================================
   SUPERFORMULA SANDBOX
   ============================================================
   Formula: r(theta) = [ |cos(m*theta/4)/a|^n2 + |sin(m*theta/4)/b|^n3 ]^(-1/n1)

   A single equation capable of modeling everything from
   simple circles to complex flower and starfish geometries.

   Transparency: an Opacity slider (0.1 to 1.0, default 0.9) is set as ctx.globalAlpha when the
   curve is drawn.
   ============================================================ */

import { Point } from "/classes/classes.js";
import { drawLine, printText, drawCircle } from "/draw/drawUtilities.js";
import { buildParameterControls } from "/ui/parameterControls.js";

export const scriptInfo = {
  title: "Superformula Sandbox",

  params: {
    m: 5,
    n1: 1,
    n2: 1,
    n3: 1,
    a: 1,
    b: 1,
    steps: 500,
    scale: 150,
    color: "#ff33aa",
    lineWidth: 2,
    alpha: 0.9,
    showPoints: false
  },

  help: {
    m: "Sets how many corners or lobes go round. Whole numbers close best; others can leave a join or kink.",
    n1: "Changes how strongly the lobes show: low values exaggerate them, high values round the shape toward a circle.",
    n2: "Changes how the sides bulge or pinch. It works on one half of the formula; n3 works on the other.",
    n3: "Changes how the sides bulge or pinch. Set it different from n2 for a lopsided shape.",
    a: "One of the two size numbers inside the formula. With m at 4 it reads as width; at other values it changes the shape too.",
    b: "The other size number inside the formula. With m at 4 it reads as height; at other values it changes the shape too.",
    scale: "Makes the whole shape bigger or smaller.",
    showPoints: "Puts a small circle on each point of the outline.",
  },
  controls: {
    m: { widget: "range", label: "Symmetry (m)", min: 0, max: 20, step: 0.1 },
    n1: { widget: "range", label: "Sharpness (n1)", min: 0.1, max: 10, step: 0.1 },
    n2: { widget: "range", label: "Concavity (n2)", min: 0.1, max: 10, step: 0.1 },
    n3: { widget: "range", label: "Concavity (n3)", min: 0.1, max: 10, step: 0.1 },
    a: { widget: "range", label: "Width (a)", min: 0.1, max: 2, step: 0.1 },
    b: { widget: "range", label: "Height (b)", min: 0.1, max: 2, step: 0.1 },
    steps: { widget: "macro", type: "steps", label: "Resolution", max: 2000, step: 50 },
    scale: { widget: "range", label: "Scale", min: 10, max: 400, step: 10 },
    color: { widget: "macro", type: "color" },
    alpha: { widget: "macro", type: "alpha" },
    showPoints: { widget: "checkbox", label: "Show Stitches (Points)" }
  }
};

scriptInfo.parameters = scriptInfo.params;

/**
 * superformula(theta, m, n1, n2, n3, a, b)
 * Calculates the radius for a given angle.
 */
function superformula(theta, m, n1, n2, n3, a, b) {
  const t1 = Math.pow(Math.abs(Math.cos((m * theta) / 4) / a), n2);
  const t2 = Math.pow(Math.abs(Math.sin((m * theta) / 4) / b), n3);
  const r = Math.pow(t1 + t2, -1 / n1);
  return r;
}

/**
 * redrawHandler
 * Renders the supershape by iterating from 0 to 2*PI.
 */
scriptInfo.redrawHandler = function() {
  const p = scriptInfo.params;
  const m = Number(p.m);
  const n1 = Number(p.n1);
  const n2 = Number(p.n2);
  const n3 = Number(p.n3);
  const a = Number(p.a);
  const b = Number(p.b);
  const steps = Math.floor(Number(p.steps));
  const scale = Number(p.scale);


  const cx = ctx.canvas.width / 2;
  const cy = ctx.canvas.height / 2;

  ctx.globalAlpha = Number(p.alpha);

  let prevPt = null;
  let firstPt = null;

  // We loop to 2*PI to close the shape
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = superformula(theta, m, n1, n2, n3, a, b);

    const x = cx + r * Math.cos(theta) * scale;
    const y = cy + r * Math.sin(theta) * scale;
    const currPt = new Point(x, y);

    if (i === 0) firstPt = currPt;

    if (prevPt) {
      drawLine(prevPt, currPt, p.color, p.lineWidth);
    }

    if (p.showPoints) {
      drawCircle(currPt, 2, p.color, 1);
    }

    prevPt = currPt;
  }

  // Ensure the shape is perfectly closed
  if (prevPt && firstPt) {
    drawLine(prevPt, firstPt, p.color, p.lineWidth);
  }

  ctx.globalAlpha = 1.0;
  printText(`m: ${m.toFixed(1)} | n1: ${n1}`, new Point(10, 10));
};

export function runPattern() {
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
}
