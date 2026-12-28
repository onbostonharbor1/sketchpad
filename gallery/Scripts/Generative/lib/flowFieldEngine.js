/* gallery/Scripts/Generative/flowFieldEngine.js
   ============================================================
   FLOW FIELD ENGINE
   ============================================================
   A shared helper, not a script of its own, used by flowField.js and flowFieldStitch.js.

   A flow field gives an angle at every point of the canvas. A line is traced by starting at a seed point
   and taking small steps along the angle there, until it reaches the edge, reaches its length, or comes too
   close to a line already traced. Lines are kept a minimum distance apart.

   traceFlowField(settings) gives a list of paths, each an array of { x, y }. Pure and deterministic: the same
   settings always give the same paths.

   settings
     field            "smooth", "quantized", "radial", "spiral", "waves" or "curl" (see fieldAngle)
     seed             picks the noise and the seed points
     width, height    the canvas size (lines stop at the edge)
     lines            how many seed points to try (fewer lines come out where the spacing rules some out)
     step             the length of one tracing step, in pixels
     length           the most steps one line takes
     minSpacing       lines stay at least this far apart (pixels)
     scale            the size of the noise's features in pixels (bigger is smoother)
     quantSteps       for "quantized": how many directions the angle snaps to
     impulse, well    perturbations of the field, each { x, y, radius, strength } or null (see perturbedAngle)

   Fields (fieldAngle): each is a function from (x, y) to an angle in radians.
     smooth      value noise, two full turns across its range, so lines wander
     quantized   the same noise with the angle snapped to quantSteps directions, so lines are straight runs between turns
     radial      straight out from the middle of the canvas
     spiral      out from the middle at a slant, so lines spiral
     waves       the sum of two sine waves, across and down
     curl        the curl of a noise potential: the lines run along its contours and never converge (pseudo-curl)

   Perturbations (perturbedAngle): applied to the field before tracing, and they add. The field's direction is
   a unit vector; a radial impulse adds strength * falloff pointing away from its place, a gravity well adds the same
   pointing toward it, where falloff is (1 - distance / radius) squared, and the angle is that of the sum.

   Lines keep apart by a spatial hash: every point of every accepted line is put in a grid of minSpacing cells. A step that lands
   within minSpacing of a point of another line ends the line (points of its own last few steps do not count). A seed that
   starts that close to a line is skipped.

   ATTRIBUTION
   -----------
   The method follows ToledoEM's "Flow Field Art Creator" (https://github.com/ToledoEM/field_generation): a field
   gives an angle at every point, lines are traced from seed points by following it, and the pipeline is generate, colour,
   then perturb, with path repulsion between lines. Only a description of that project was read; none of its code is used,
   and the colour step is not used. The fields, the perturbations, the tracer, the noise (a seeded value noise written here)
   and the spacing rule are written independently. (A closing pass with repulsion.js could push close lines apart further;
   it is not used.)
   ============================================================ */

const TWO_PI = Math.PI * 2;


/* hashed: a number from 0 to 1 for a lattice place and a seed; the same inputs always give the same number. */
function hashed(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
} // end hashed


/* smoothNoise: value noise from 0 to 1: lattice values blended with a smooth curve. */
export function smoothNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const top = hashed(ix, iy, seed) * (1 - ux) + hashed(ix + 1, iy, seed) * ux;
  const bottom = hashed(ix, iy + 1, seed) * (1 - ux) + hashed(ix + 1, iy + 1, seed) * ux;
  return top * (1 - uy) + bottom * uy;
} // end smoothNoise


/* fieldAngle: the field's function from (x, y) to an angle, for the settings. */
export function fieldAngle(settings) {
  const seed = Math.round(settings.seed) || 1;
  const scale = Math.max(1, settings.scale);
  const middleX = settings.width / 2;
  const middleY = settings.height / 2;
  const noiseAt = (x, y) => smoothNoise(x / scale, y / scale, seed);
  switch (settings.field) {
    case "quantized": {
      const directions = Math.max(2, Math.round(settings.quantSteps));
      return (x, y) => Math.round(noiseAt(x, y) * directions) * (TWO_PI / directions);
    }
    case "radial":
      return (x, y) => Math.atan2(y - middleY, x - middleX);
    case "spiral":
      return (x, y) => Math.atan2(y - middleY, x - middleX) + 1.2;
    case "waves":
      return (x, y) => Math.PI * (Math.sin(x / scale * 0.8 + seed) + Math.sin(y / scale * 0.8 + seed * 0.7));
    case "curl": {
      const nudge = scale * 0.05;
      return (x, y) => {
        const slopeX = (noiseAt(x + nudge, y) - noiseAt(x - nudge, y)) / (2 * nudge);
        const slopeY = (noiseAt(x, y + nudge) - noiseAt(x, y - nudge)) / (2 * nudge);
        return Math.atan2(-slopeX, slopeY);
      };
    }
    default:
      return (x, y) => noiseAt(x, y) * 2 * TWO_PI;
  }
} // end fieldAngle


/* perturbedAngle: the field's angle at (x, y) with the impulse and the well added as vectors. */
export function perturbedAngle(baseAngle, impulse, well) {
  return (x, y) => {
    const angle = baseAngle(x, y);
    let vx = Math.cos(angle);
    let vy = Math.sin(angle);
    for (const [kind, spot] of [["push", impulse], ["pull", well]]) {
      if (!spot || !spot.strength || !(spot.radius > 0)) continue;
      const dx = spot.x - x;
      const dy = spot.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance >= spot.radius || distance === 0) continue;
      const falloff = (1 - distance / spot.radius) * (1 - distance / spot.radius);
      const sign = kind === "push" ? -1 : 1;
      vx += sign * spot.strength * falloff * (dx / distance);
      vy += sign * spot.strength * falloff * (dy / distance);
    }
    return Math.atan2(vy, vx);
  };
} // end perturbedAngle


/* seededPlaces: the places seeds are tried, in an order that depends only on the seed. */
function seededPlaces(count, width, height, seed) {
  let state = (seed * 2654435761) >>> 0;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: count }, () => ({ x: next() * width, y: next() * height }));
} // end seededPlaces


/* traceFlowField: the paths followed from the seed points. */
export function traceFlowField(settings) {
  const angleAt = perturbedAngle(fieldAngle(settings), settings.impulse, settings.well);
  const spacing = Math.max(0.5, settings.minSpacing);
  const step = Math.max(0.25, settings.step);
  const cells = new Map();
  const keyOf = (x, y) => Math.floor(x / spacing) + "," + Math.floor(y / spacing);

  /* tooClose: whether (x, y) is within spacing of a point of another line (own is the line being traced, whose recent points are ignored). */
  const tooClose = (x, y, own) => {
    const column = Math.floor(x / spacing);
    const row = Math.floor(y / spacing);
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        const there = cells.get((column + dc) + "," + (row + dr));
        if (!there) continue;
        for (const point of there) {
          if (point.line === own) continue;
          if (Math.hypot(point.x - x, point.y - y) < spacing) return true;
        }
      }
    }
    return false;
  };

  const paths = [];
  const seeds = seededPlaces(Math.round(settings.lines), settings.width, settings.height, Math.round(settings.seed) || 1);
  for (const seedPlace of seeds) {
    const line = paths.length;
    if (tooClose(seedPlace.x, seedPlace.y, -1)) continue;
    const path = [{ x: seedPlace.x, y: seedPlace.y }];
    let x = seedPlace.x;
    let y = seedPlace.y;
    for (let taken = 0; taken < settings.length; taken++) {
      const angle = angleAt(x, y);
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
      if (x < 0 || y < 0 || x > settings.width || y > settings.height) break;
      if (tooClose(x, y, line)) break;
      path.push({ x, y });
    }
    if (path.length < 3) continue;
    for (const point of path) {
      const key = keyOf(point.x, point.y);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push({ x: point.x, y: point.y, line });
    }
    paths.push(path);
  }
  return paths;
} // end traceFlowField
