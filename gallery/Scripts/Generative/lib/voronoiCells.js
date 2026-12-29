/* ============================================================
   voronoiCells.js (gallery/Scripts/Generative/lib)
   ============================================================
   The Voronoi cells of a set of points, worked out with no outside
   library, shared by the Voronoi scripts in Gallery > Scripts > Generative
   (voronoiV2.js, voronoiStitch.js).

   A Voronoi cell is the part of the canvas nearer to one site than to any
   other site. A cell starts as the whole canvas. For every other site it
   is cut by the straight line halfway between the two sites, keeping the
   side nearer its own site (clipToNearSide). What is left is the cell. For
   200 sites that is 200 x 199 cuts: quick enough to redo on every slider
   move.

   Evenness (Lloyd's method): each site is moved to the centre of its cell
   and the cells are made again, as many times as asked. More passes give
   cells of more even size and shape.

   A cell is a list of corners {x, y}, in order round the cell. A site is
   a point {x, y}.

   Functions
     seededRandom(seed)               a repeatable run of random numbers
     clipToNearSide(cell, site, other)  a cell cut by the line halfway to another site
     voronoiCells(sites, width, height) one cell per site
     cellCentre(cell)                 the centre of a cell's area
     polygonArea(cell)                a cell's area
     evenCells(count, seed, evenness, width, height)  scattered sites, relaxed, with their cells
   ============================================================ */


/* ------------------------------------------------------------
   seededRandom(seed)
   A function giving a new number from 0 up to 1 on each call, the same
   run of numbers for the same seed (the "mulberry32" routine).
------------------------------------------------------------ */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
} // end seededRandom


/* ------------------------------------------------------------
   clipToNearSide(cell, site, other)
   The part of the polygon cell nearer to site than to other: the cell
   cut by the line halfway between them. A corner is kept when it is on
   site's side; where an edge crosses the halfway line, the crossing
   point is added.
------------------------------------------------------------ */
export function clipToNearSide(cell, site, other) {
  // A point p is on site's side when (p - middle) . (other - site) <= 0.
  const towardX = other.x - site.x;
  const towardY = other.y - site.y;
  const middleX = (site.x + other.x) / 2;
  const middleY = (site.y + other.y) / 2;
  const sideOf = (p) => (p.x - middleX) * towardX + (p.y - middleY) * towardY;

  const kept = [];
  for (let i = 0; i < cell.length; i++) {
    const from = cell[i];
    const to   = cell[(i + 1) % cell.length];
    const fromSide = sideOf(from);
    const toSide   = sideOf(to);
    if (fromSide <= 0) kept.push(from);
    if ((fromSide < 0 && toSide > 0) || (fromSide > 0 && toSide < 0)) {
      const along = fromSide / (fromSide - toSide);          // where the edge meets the line
      kept.push({ x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along });
    }
  }
  return kept;
} // end clipToNearSide


/* ------------------------------------------------------------
   voronoiCells(sites, width, height)
   One polygon (a list of corners) per site: its Voronoi cell within the
   canvas.
------------------------------------------------------------ */
export function voronoiCells(sites, width, height) {
  const canvasCorners = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }];
  return sites.map((site, i) => {
    let cell = canvasCorners;
    for (let j = 0; j < sites.length && cell.length; j++) {
      if (j !== i) cell = clipToNearSide(cell, site, sites[j]);
    }
    return cell;
  });
} // end voronoiCells


/* ------------------------------------------------------------
   cellCentre(cell)
   The centre of a polygon's area (its centroid), from the shoelace sums.
   A cell too thin to have an area gives the average of its corners.
------------------------------------------------------------ */
export function cellCentre(cell) {
  let twiceArea = 0, sumX = 0, sumY = 0;
  for (let i = 0; i < cell.length; i++) {
    const a = cell[i];
    const b = cell[(i + 1) % cell.length];
    const cross = a.x * b.y - b.x * a.y;
    twiceArea += cross;
    sumX += (a.x + b.x) * cross;
    sumY += (a.y + b.y) * cross;
  }
  if (Math.abs(twiceArea) < 1e-9) {
    return {
      x: cell.reduce((total, p) => total + p.x, 0) / cell.length,
      y: cell.reduce((total, p) => total + p.y, 0) / cell.length
    };
  }
  return { x: sumX / (3 * twiceArea), y: sumY / (3 * twiceArea) };
} // end cellCentre


/* ------------------------------------------------------------
   polygonArea(cell)
   The area of a polygon (the shoelace sum), always positive.
------------------------------------------------------------ */
export function polygonArea(cell) {
  let twiceArea = 0;
  for (let i = 0; i < cell.length; i++) {
    const a = cell[i];
    const b = cell[(i + 1) % cell.length];
    twiceArea += a.x * b.y - b.x * a.y;
  }
  return Math.abs(twiceArea) / 2;
} // end polygonArea


/* ------------------------------------------------------------
   evenCells(count, seed, evenness, width, height)
   The sites and their cells: count sites scattered by the seed, then
   moved to their cells' centres evenness times (Lloyd's method).
   Returns { sites, cells }.
------------------------------------------------------------ */
export function evenCells(count, seed, evenness, width, height) {
  const random = seededRandom(seed);

  let sites = [];
  for (let i = 0; i < count; i++) sites.push({ x: random() * width, y: random() * height });

  let cells = voronoiCells(sites, width, height);
  for (let pass = 0; pass < evenness; pass++) {
    sites = cells.map((cell, i) => (cell.length ? cellCentre(cell) : sites[i]));
    cells = voronoiCells(sites, width, height);
  }
  return { sites, cells };
} // end evenCells
