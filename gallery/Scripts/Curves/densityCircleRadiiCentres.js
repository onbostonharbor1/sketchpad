/* ============================================================
   Density Two Circles, Radii and Centres (Fig 7d) — Gallery Script (Interactive)
   ============================================================
   Figure 7(d) of John Nicholson, "Curve Stitching Density Plots",
   Bridges 2019 (pp. 351-354): a density plot of the curve stitching of
   two circles with different radii and different centres.

   A density plot does not draw the stitch lines. It scatters a great
   many points along them and shades each pixel by how many points
   landed in it, so the envelope shows as a smooth gradient. How, and
   where this differs from the paper, is in draw/densityPlot.js, which
   all the density scripts share. They draw pixels, not lines, so
   Final mode and stepping have nothing to act on; Show the curve
   draws the outline through drawLine.

   The paper gives no settings for this figure except k = 17/13 for
   Figure 7. The starting values here were chosen by eye.

   CONTROLS
   --------
     Radius of circle A, Radius of circle B
     Centres apart, across / up
                     the two radii and how far circle B's centre is from circle A's,
                     all as fractions of the full size
     k          the second end of each line is on the curve at k times the angle
                of the first. A whole number gives a smooth edge to the
                picture; a fraction such as 17/13 gives a sharp edge
                where the angle wraps round.
     Size       how much of the canvas the curve fills
     Samples (millions)
                more samples give a smoother picture and take longer
     Exposure, Gamma
                how counts become brightness (see paintDensity)
     Palette, Show the curve

   Try: The starting settings, then Radius B 0.7, then Centres apart across 0.9.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { circlePoint, curveTable, densityCounts, paintDensity, densityControls, densityParams, densitySettings, drawCurveOutline } from "/draw/densityPlot.js";


/* ------------------------------------------------------------
   init()
   Nothing to make beforehand: the picture is worked out on each draw.
------------------------------------------------------------ */
function init() {
  scriptInfo.elements = { settings: null };
  update(scriptInfo.params);
} // end init


/* ------------------------------------------------------------
   update(params)
   The settings as numbers.
------------------------------------------------------------ */
function update(params) {
  const settings = densitySettings(params);
  settings.radiusA = parseFloat(params.radiusA);
  settings.radiusB = parseFloat(params.radiusB);
  settings.offsetX = parseFloat(params.offsetX);
  settings.offsetY = parseFloat(params.offsetY);
  scriptInfo.elements.settings = settings;
} // end update


/* ------------------------------------------------------------
   draw()
   The curves placed on the canvas, the counts, the colours.
------------------------------------------------------------ */
function draw() {
  const settings = scriptInfo.elements.settings;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const centreX = width / 2;
  const centreY = height / 2;
  const half = 0.5 * Math.min(width, height) * settings.size;

  // Circle A is moved half the offset one way and circle B half the other way,
  // so the pair stays centred on the canvas.
  const aCentreX = centreX - settings.offsetX * half / 2;
  const aCentreY = centreY + settings.offsetY * half / 2;
  const bCentreX = centreX + settings.offsetX * half / 2;
  const bCentreY = centreY - settings.offsetY * half / 2;
  const curve = curveTable(circlePoint, aCentreX, aCentreY, half * settings.radiusA);
  const curveB = curveTable(circlePoint, bCentreX, bCentreY, half * settings.radiusB);

  const counts = densityCounts(width, height, curve, curveB, settings.k, settings.samples * 1000000);
  paintDensity(ctx, counts, width, height, settings.palette, settings.exposure, settings.gamma);

  if (settings.showCurve) {
    drawCurveOutline(curve, "#c00000");
    if (curveB !== curve) {
      drawCurveOutline(curveB, "#0060c0");
    }
  }
} // end draw


/* ------------------------------------------------------------
   scriptInfo
------------------------------------------------------------ */
export const scriptInfo = {
  title: "Density Two Circles, Radii and Centres (Fig 7d)",

  help: {
    radiusA: "How big circle A is, as a fraction of the full size.",
    radiusB: "How big circle B is, as a fraction of the full size.",
    offsetX: "How far circle B's centre is to the right of A's. Negative puts it to the left.",
    offsetY: "How far circle B's centre is above A's. Negative puts it below.",
  },
  controls: {
    radiusA: { label: "Radius of circle A", widget: "range", min: 0.1, max: 1, step: 0.01 },
    radiusB: { label: "Radius of circle B", widget: "range", min: 0.1, max: 1, step: 0.01 },
    offsetX: { label: "Centres apart, across", widget: "range", min: -1, max: 1, step: 0.01 },
    offsetY: { label: "Centres apart, up", widget: "range", min: -1, max: 1, step: 0.01 },
    ...densityControls()
  }, // end controls

  params: {
    radiusA: 0.75,
    radiusB: 0.45,
    offsetX: 0.5,
    offsetY: 0.2,
    ...densityParams(17 / 13)
  }, // end params

  elements: null,
  init,
  update,
  draw,

  // parameterControls compatibility
  parameters: null,
  redrawHandler() {
    this.update(this.params);
    this.draw();
  } // end redrawHandler
}; // end scriptInfo


/* ------------------------------------------------------------
   runPattern()
------------------------------------------------------------ */
export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.init();
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
