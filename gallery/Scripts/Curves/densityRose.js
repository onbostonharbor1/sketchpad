/* ============================================================
   Density Rose (Fig 6c) — Gallery Script (Interactive)
   ============================================================
   Figure 6(c) of John Nicholson, "Curve Stitching Density Plots",
   Bridges 2019 (pp. 351-354): a density plot of the curve stitching of
   a rose curve.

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
     Petals factor   the rose is r = cos(factor * angle): an odd factor gives that many
                     petals, an even one twice as many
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

   Try: Petals factor 3 with k 2, then factor 5 with k 2, then factor 4 with k 3.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { rosePoint, curveTable, densityCounts, paintDensity, densityControls, densityParams, densitySettings, drawCurveOutline } from "/draw/densityPlot.js";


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
  settings.petals = Math.max(1, Math.round(parseFloat(params.petals)));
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

  const curve = curveTable(rosePoint(settings.petals), centreX, centreY, half);
  const curveB = curve;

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
  title: "Density Rose (Fig 6c)",

  help: {
    petals: "Sets the rose's petals: an odd number gives that many, an even number twice as many.",
  },

  controls: {
    petals: { label: "Petals factor", widget: "range", min: 1, max: 12, step: 1 },
    ...densityControls()
  }, // end controls

  params: {
    petals: 3,
    ...densityParams(2)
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
