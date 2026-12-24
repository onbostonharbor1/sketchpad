/* ============================================================
   densityPlot.js
   ============================================================
   Curve stitching as a density plot, after John Nicholson, "Curve
   Stitching Density Plots" (Bridges 2019, pp. 351-354). Shared by the
   nine scripts in Gallery > Scripts > Curves whose names begin with
   "density" (Figures 6, 7 and 8 of the paper).

   THE IDEA
   --------
   Ordinary curve stitching joins point i of a closed curve to point
   (k * i) mod N with a straight line. The envelope of those lines is
   the curve you see. With parametric curves the same thing is: join the
   point g(t) to the point g(k * t), for t going once round the curve.

   A density plot does not draw the lines. It takes a great many sample
   points on those lines and counts how many fall in each pixel. Where
   many lines cross or lie close together (along the envelope) the count
   is high; elsewhere it is low. The counts are then turned into colours.
   Because t is continuous there are no nails: the picture is what an
   infinite number of nails would give.

   With two curves A and B, one end of each line is on A, the other on B:
   the line joins A(t) to B(k * t). The two curves can differ in size and
   position, and can be different shapes.

   ONE SAMPLE
   ----------
     1. choose an angle t from 0 to 2 pi
     2. pA = A(t), pB = B(k * t)
     3. choose a fraction s from 0 to 1 and take pC = pA + s * (pB - pA)
     4. add 1 to the count of the pixel that contains pC

   WHERE THIS DIFFERS FROM THE PAPER
   ---------------------------------
   The paper chooses t and s at random. Here they come from a fixed
   sequence (the "R2" sequence: n times two constants, keeping the
   fraction) that spreads the samples evenly over the (t, s) square. It
   gives a smoother picture from fewer samples, and the same picture on
   every redraw. The paper does not say how counts become colours; here
   (see paintDensity) brightness is 1 - exp(-exposure * count / average
   count), then a gamma, then a palette.

   A curve is looked up from a table of its points (curveTable), not
   worked out for every sample, which is what makes millions of samples
   quick.

   Functions
     circlePoint(t)                       the unit circle
     hypocycloidPoint(cusps)              a function giving the hypocycloid with that many cusps
     lemniscatePoint(t)                   the figure eight (lemniscate of Bernoulli)
     rosePoint(petalFactor)               a function giving the rose r = cos(petalFactor * t)
     squarePoint(t)                       the outline of a square, t going once round
     curveTable(point, centreX, centreY, size, tableSize)   a curve placed on the canvas, as a table
     densityCounts(width, height, tableA, tableB, k, samples)   the count for each pixel
     paintDensity(ctx, counts, width, height, palette, exposure, gamma)   counts to colours on the canvas
     DENSITY_PALETTES, PALETTE_OPTIONS    the colour palettes and their names for a select control
     densityControls(), densityParams(), densitySettings(params)   the controls, starting values and numbers every density script shares
     drawCurveOutline(table, color)       the curve as a thin line through drawLine
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";

const TWO_PI = 2 * Math.PI;


/* ------------------------------------------------------------
   The curves. Each one takes an angle t in radians and gives a point
   {x, y} with x and y between -1 and 1, and repeats every 2 pi, so
   k * t can be any number.
------------------------------------------------------------ */

/* circlePoint(t): the circle of radius 1. */
export function circlePoint(t) {
  return { x: Math.cos(t), y: Math.sin(t) };
} // end circlePoint


/* hypocycloidPoint(cusps): a function for the hypocycloid with that many
   cusps (a circle of radius 1 rolling inside a circle of radius cusps),
   shrunk to fit in the unit circle. 3 cusps is the deltoid, 4 the astroid. */
export function hypocycloidPoint(cusps) {
  const n = cusps;
  return function point(t) {
    return {
      x: ((n - 1) * Math.cos(t) + Math.cos((n - 1) * t)) / n,
      y: ((n - 1) * Math.sin(t) - Math.sin((n - 1) * t)) / n
    };
  };
} // end hypocycloidPoint


/* lemniscatePoint(t): the lemniscate of Bernoulli (a figure eight lying
   on its side), reaching 1 on the x axis. */
export function lemniscatePoint(t) {
  const sine = Math.sin(t);
  const divisor = 1 + sine * sine;
  return { x: Math.cos(t) / divisor, y: sine * Math.cos(t) / divisor };
} // end lemniscatePoint


/* rosePoint(petalFactor): a function for the rose r = cos(petalFactor * t).
   An odd whole number gives that many petals, an even one twice as many.
   Keep it a whole number so the curve repeats every 2 pi. */
export function rosePoint(petalFactor) {
  return function point(t) {
    const radius = Math.cos(petalFactor * t);
    return { x: radius * Math.cos(t), y: radius * Math.sin(t) };
  };
} // end rosePoint


/* squarePoint(t): the outline of the square from -1 to 1, starting at the
   bottom left corner and going round once as t goes from 0 to 2 pi. The
   angle is only a way of saying how far round the outline: equal steps of
   t are equal steps of distance along it. */
export function squarePoint(t) {
  let round = (t / TWO_PI) % 1;
  if (round < 0) round += 1;
  const along = round * 4;
  const side = Math.floor(along);
  const part = along - side;
  if (side === 0) return { x: -1 + 2 * part, y: -1 };
  if (side === 1) return { x: 1, y: -1 + 2 * part };
  if (side === 2) return { x: 1 - 2 * part, y: 1 };
  return { x: -1, y: 1 - 2 * part };
} // end squarePoint


/* ------------------------------------------------------------
   curveTable(point, centreX, centreY, size, tableSize)
   The curve placed on the canvas: the unit curve is made size pixels
   big and centred on (centreX, centreY), turned so up is up on the
   screen. The result {xs, ys, tableSize} holds tableSize + 1 points, at
   t = 0, 2 pi / tableSize, ... 2 pi, in pixels.
------------------------------------------------------------ */
export function curveTable(point, centreX, centreY, size, tableSize = 16384) {
  const xs = new Float64Array(tableSize + 1);
  const ys = new Float64Array(tableSize + 1);
  for (let i = 0; i <= tableSize; i++) {
    const unit = point(TWO_PI * i / tableSize);
    xs[i] = centreX + unit.x * size;
    ys[i] = centreY - unit.y * size;
  }
  return { xs, ys, tableSize };
} // end curveTable


/* ------------------------------------------------------------
   densityCounts(width, height, tableA, tableB, k, samples)
   The density plot: a count for each pixel (a Uint32Array, row by row,
   width * height long). tableA and tableB come from curveTable; pass the
   same table twice for a single curve.
------------------------------------------------------------ */
export function densityCounts(width, height, tableA, tableB, k, samples) {
  const counts = new Uint32Array(width * height);
  const tableSize = tableA.tableSize;
  const aXs = tableA.xs;
  const aYs = tableA.ys;
  const bXs = tableB.xs;
  const bYs = tableB.ys;

  // The R2 sequence: two constants that spread the samples evenly.
  const stepT = 0.7548776662466927;
  const stepS = 0.5698402909980532;

  for (let n = 1; n <= samples; n++) {
    const angleFraction = (n * stepT) % 1;            // t / 2 pi
    const along = (n * stepS) % 1;                    // s, how far along the line

    // A(t): the table entry for t, blended with the next one.
    const aPlace = angleFraction * tableSize;
    const aIndex = Math.floor(aPlace);
    const aPart = aPlace - aIndex;
    const ax = aXs[aIndex] + (aXs[aIndex + 1] - aXs[aIndex]) * aPart;
    const ay = aYs[aIndex] + (aYs[aIndex + 1] - aYs[aIndex]) * aPart;

    // B(k * t): the same, for the angle k times as far round.
    let bFraction = (angleFraction * k) % 1;
    if (bFraction < 0) bFraction += 1;
    const bPlace = bFraction * tableSize;
    const bIndex = Math.floor(bPlace);
    const bPart = bPlace - bIndex;
    const bx = bXs[bIndex] + (bXs[bIndex + 1] - bXs[bIndex]) * bPart;
    const by = bYs[bIndex] + (bYs[bIndex + 1] - bYs[bIndex]) * bPart;

    // The sample point on the line from A(t) to B(k t).
    const column = Math.floor(ax + (bx - ax) * along);
    const row = Math.floor(ay + (by - ay) * along);
    if (column >= 0 && column < width && row >= 0 && row < height) {
      counts[row * width + column]++;
    }
  }
  return counts;
} // end densityCounts


/* ------------------------------------------------------------
   Palettes. Each is a list of colour stops from "no samples" (first) to
   "most samples" (last), as [red, green, blue].
------------------------------------------------------------ */
export const DENSITY_PALETTES = {
  ink:    [[255, 255, 255], [90, 110, 170], [20, 30, 90], [0, 0, 20]],
  ember:  [[255, 252, 245], [250, 200, 120], [215, 80, 40], [90, 15, 25], [20, 0, 10]],
  violet: [[255, 255, 255], [200, 170, 235], [110, 50, 170], [30, 0, 70]],
  fire:   [[0, 0, 0], [110, 20, 0], [240, 110, 0], [255, 240, 170]],
  ocean:  [[0, 6, 16], [0, 60, 100], [0, 165, 200], [230, 252, 255]]
};

export const PALETTE_OPTIONS = [
  { value: "ink",    label: "Ink on white" },
  { value: "ember",  label: "Ember on white" },
  { value: "violet", label: "Violet on white" },
  { value: "fire",   label: "Fire on black" },
  { value: "ocean",  label: "Ocean on black" }
];


/* paletteTable(stops): 256 colours blended from the palette's stops, each
   packed as one number in the order the canvas wants (red lowest). */
function paletteTable(stops) {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const place = (i / 255) * (stops.length - 1);
    const lower = Math.min(stops.length - 2, Math.floor(place));
    const part = place - lower;
    const from = stops[lower];
    const to = stops[lower + 1];
    const red = Math.round(from[0] + (to[0] - from[0]) * part);
    const green = Math.round(from[1] + (to[1] - from[1]) * part);
    const blue = Math.round(from[2] + (to[2] - from[2]) * part);
    table[i] = (255 << 24) | (blue << 16) | (green << 8) | red;
  }
  return table;
} // end paletteTable


/* ------------------------------------------------------------
   paintDensity(ctx, counts, width, height, palette, exposure, gamma)
   Counts to colours, put on the canvas as one image.
     average   the mean count over the pixels that have any
     brightness  1 - exp(-exposure * count / average): 0 for no samples,
                 rising smoothly toward 1; a bigger exposure reaches
                 the dark end sooner
     then brightness is raised to the power gamma (under 1 lifts the faint
     parts, over 1 hides them) and picks a colour from the palette.
------------------------------------------------------------ */
export function paintDensity(ctx, counts, width, height, palette, exposure, gamma) {
  let total = 0;
  let used = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) {
      total += counts[i];
      used++;
    }
  }
  const average = used > 0 ? total / used : 1;
  const table = paletteTable(DENSITY_PALETTES[palette] || DENSITY_PALETTES.ink);

  const image = ctx.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  const background = table[0];
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] === 0) {
      pixels[i] = background;
    } else {
      let brightness = 1 - Math.exp(-exposure * counts[i] / average);
      brightness = Math.pow(brightness, gamma);
      pixels[i] = table[Math.min(255, Math.round(brightness * 255))];
    }
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.putImageData(image, 0, 0);
  ctx.restore();
} // end paintDensity


/* ------------------------------------------------------------
   densityControls()
   The controls every density script has: k, size, how many samples,
   how the counts become colours, and whether to show the curve itself.
   A script puts its own controls before these.
------------------------------------------------------------ */
export function densityControls() {
  return {
    k:        { label: "k", widget: "range", min: -6, max: 6, step: 0.01, help: "The second end of each line is at k times the angle of the first. A whole number gives a smooth edge, a fraction a sharp one." },
    size:     { label: "Size", widget: "range", min: 0.3, max: 1, step: 0.01, help: "How much of the canvas the curve fills." },
    samples:  { label: "Samples (millions)", widget: "range", min: 0.5, max: 40, step: 0.5, help: "How many points are scattered, in millions. More is smoother and slower." },
    exposure: { label: "Exposure", widget: "range", min: 0.1, max: 6, step: 0.1, help: "How bright the picture is: higher brings up the faint parts." },
    gamma:    { label: "Gamma",    widget: "range", min: 0.3, max: 2.5, step: 0.05, help: "Shifts the middle tones without moving black or full brightness." },
    palette:  { label: "Palette",  widget: "select", options: PALETTE_OPTIONS, help: "The colours used, from empty to most crowded." },
    showCurve: { label: "Show the curve", widget: "checkbox", help: "Draws the curve itself over the density picture." }
  };
} // end densityControls


/* ------------------------------------------------------------
   densityParams(k)
   The starting values for those controls, with k as the script wants it.
------------------------------------------------------------ */
export function densityParams(k) {
  return { k, size: 0.9, samples: 6, exposure: 0.5, gamma: 1, palette: "ink", showCurve: false };
} // end densityParams


/* ------------------------------------------------------------
   densitySettings(params)
   The shared settings as numbers, from the script's params (the sliders
   may hand over text). A script adds its own settings to the result.
------------------------------------------------------------ */
export function densitySettings(params) {
  return {
    k:         parseFloat(params.k),
    size:      parseFloat(params.size),
    samples:   parseFloat(params.samples),
    exposure:  parseFloat(params.exposure),
    gamma:     parseFloat(params.gamma),
    palette:   params.palette,
    showCurve: !!params.showCurve
  };
} // end densitySettings


/* ------------------------------------------------------------
   drawCurveOutline(table, color)
   The curve as 256 short lines, through drawLine, so Final mode and
   stepping see them.
------------------------------------------------------------ */
export function drawCurveOutline(table, color) {
  const pieces = 256;
  const step = table.tableSize / pieces;
  for (let i = 0; i < pieces; i++) {
    const from = Math.round(i * step);
    const to = Math.round((i + 1) * step);
    drawLine({ x: table.xs[from], y: table.ys[from] }, { x: table.xs[to], y: table.ys[to] }, color, 0.8);
  }
} // end drawCurveOutline
