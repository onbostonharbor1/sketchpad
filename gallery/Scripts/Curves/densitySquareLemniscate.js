/* ============================================================
   Density Square and Lemniscate (Fig 8b) — Gallery Script (Interactive)
   ============================================================
   Figure 8(b) of John Nicholson, "Curve Stitching Density Plots",
   Bridges 2019 (pp. 351-354): a density plot of the curve stitching of
   a square (the first end of each line) and a lemniscate (the second end).

   A density plot does not draw the stitch lines. It scatters a great
   many points along them and shades each pixel by how many points
   landed in it, so the envelope shows as a smooth gradient. How, and
   where this differs from the paper, is in gallery/Scripts/Curves/lib/densityPlot.js, which
   all the density scripts share. They draw pixels, not lines, so
   Final mode and stepping have nothing to act on; Show the curve
   draws the outline through drawLine.

   The paper gives no settings for this figure except k = 17/13 for
   Figure 7. The starting values here were chosen by eye.

   CONTROLS
   --------
     Size of the square, Size of the lemniscate
                     as fractions of the full size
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

   Try: k 2, then 3, then 17/13 (1.31). Size of the square 0.7.
   ============================================================ */

import { buildParameterControls } from "/ui/parameterControls.js";
import { lemniscatePoint, squarePoint, curveTable, densityCounts, paintDensity, drawCurveOutline } from "/gallery/Scripts/Curves/lib/densityPlot.js";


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
  const settings = {
    k: parseFloat(params.k),
    size: parseFloat(params.size),
    samples: parseFloat(params.samples),
    exposure: parseFloat(params.exposure),
    gamma: parseFloat(params.gamma),
    palette: params.palette,
    showCurve: !!params.showCurve
  };
  settings.squareSize = parseFloat(params.squareSize);
  settings.lemniscateSize = parseFloat(params.lemniscateSize);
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

  const curve = curveTable(squarePoint, centreX, centreY, half * settings.squareSize);
  const curveB = curveTable(lemniscatePoint, centreX, centreY, half * settings.lemniscateSize);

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
  title: "Density Square and Lemniscate (Fig 8b)",

  help: {
    squareSize: "Size of the square, where each line starts, as a fraction of full size.",
    lemniscateSize: "Size of the figure eight, where each line ends, as a fraction of full size.",
  },
  controls: {
    squareSize:    { label: "Size of the square", widget: "range", min: 0.1, max: 1, step: 0.01 },
    lemniscateSize: { label: "Size of the lemniscate", widget: "range", min: 0.1, max: 1, step: 0.01 },
    k: { label: "k", widget: "range", min: -6, max: 6, step: 0.01, help: "The second end of each line is at k times the angle of the first. A whole number gives a smooth edge, a fraction a sharp one." },
    size: { label: "Size", widget: "range", min: 0.3, max: 1, step: 0.01, help: "How much of the canvas the curve fills." },
    samples: { label: "Samples (millions)", widget: "range", min: 0.5, max: 40, step: 0.5, help: "How many points are scattered, in millions. More is smoother and slower." },
    exposure: { label: "Exposure", widget: "range", min: 0.1, max: 6, step: 0.1, help: "How bright the picture is: higher brings up the faint parts." },
    gamma: { label: "Gamma", widget: "range", min: 0.3, max: 2.5, step: 0.05, help: "Shifts the middle tones without moving black or full brightness." },
    palette: {
      label: "Palette",
      widget: "select",
      options: [
        { value: "ink", label: "Ink on white" },
        { value: "ember", label: "Ember on white" },
        { value: "violet", label: "Violet on white" },
        { value: "fire", label: "Fire on black" },
        { value: "ocean", label: "Ocean on black" }
      ],
      help: "The colours used, from empty to most crowded."
    },
    showCurve: { label: "Show the curve", widget: "checkbox", help: "Draws the curve itself over the density picture." }
  }, // end controls

  params: {
    squareSize: 1,
    lemniscateSize: 1,
    k: 2,
    size: 0.9,
    samples: 6,
    exposure: 0.5,
    gamma: 1,
    palette: "ink",
    showCurve: false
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
