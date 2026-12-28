/* gallery/Scripts/Generative/repulsion.js
   ============================================================
   REPULSION: points pushed apart by an inverse-square force
   ============================================================
   A shared helper, not a script of its own. It is used by the differential growth engine
   (differentialGrowthEngine.js) and by the flow field engine's line spacing (flowFieldEngine.js).

   repelled(points, radius, strength, options) gives back new points, each pushed away from every
   other point within radius of it. The push from one neighbour at distance d is strength * (1/d^2 - 1/radius^2),
   so it is strong close up and fades to nothing at the radius. Points at the same place are pushed
   apart along a fixed direction, so nothing divides by zero. Pure and deterministic: the same points
   always give the same result. A spatial hash (cells one radius wide) finds the neighbours, so a few
   hundred to a few thousand points stay quick.

   options.ignore(i, j)   true for a pair that must not push each other (a loop's own neighbours, say)
   options.maxMove        the most one point may move in one call (default radius / 2), so a very close pair does not fly off

   ATTRIBUTION
   -----------
   The idea of a path or point repulsion step comes from ToledoEM's "Flow Field Art Creator"
   (https://github.com/ToledoEM/field_generation), whose pipeline of generate, colour, perturb has a
   path repulsion. Only a description of it was read here; none of its code is used. This file is
   written independently: the force law, the spatial hash and the move limit are mine.

   Every other property of a point (an id, a root) is kept on the point returned.
   ============================================================ */


/* repelled: the points, each pushed away from its neighbours within radius, as new points. */
export function repelled(points, radius, strength, options = {}) {
  const { ignore = null, maxMove = radius / 2 } = options;
  const moves = points.map(() => ({ x: 0, y: 0 }));
  if (radius <= 0 || strength === 0) return points.map((point) => ({ ...point }));

  const cells = new Map();
  points.forEach((point, index) => {
    const key = Math.floor(point.x / radius) + "," + Math.floor(point.y / radius);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(index);
  });

  const limit = 1 / (radius * radius);
  points.forEach((point, i) => {
    const column = Math.floor(point.x / radius);
    const row = Math.floor(point.y / radius);
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        const there = cells.get((column + dc) + "," + (row + dr));
        if (!there) continue;
        for (const j of there) {
          if (j === i || (ignore && ignore(i, j))) continue;
          let dx = point.x - points[j].x;
          let dy = point.y - points[j].y;
          let distance = Math.hypot(dx, dy);
          if (distance >= radius) continue;
          if (distance < 1e-6) {           // the same place: split them along a direction that depends on the pair
            const sign = i < j ? 1 : -1;
            dx = sign * 0.7071;
            dy = sign * 0.7071;
            distance = 1e-3;
          }
          const push = strength * (1 / (distance * distance) - limit);
          moves[i].x += (dx / Math.max(distance, 1e-6)) * push;
          moves[i].y += (dy / Math.max(distance, 1e-6)) * push;
        }
      }
    }
  });

  return points.map((point, i) => {
    const size = Math.hypot(moves[i].x, moves[i].y);
    const scale = size > maxMove ? maxMove / size : 1;
    return { ...point, x: point.x + moves[i].x * scale, y: point.y + moves[i].y * scale };
  });
} // end repelled
