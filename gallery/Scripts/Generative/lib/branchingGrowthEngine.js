/* gallery/Scripts/Generative/branchingGrowthEngine.js
   ============================================================
   BRANCHING GROWTH ENGINE (a shared helper, not a script of its own)
   ============================================================
   Branches that grow in small steps, fork now and then, and never cross or touch another branch: the way the threads of a mould
   (hyphae) spread. Used by branchingGrowth.js. It computes and draws nothing.

   How it works. Every node is a circle with a place, a radius, a direction of travel and the node it grew from (its parent).
   Each round the engine picks one live node at random and tries to add a child circle just outside the parent's edge, in the
   direction the parent was travelling, turned a little by chance (Wobble) and smaller by the Shrink factor. With the Branch
   chance the child instead heads off to one side of the parent's direction, by 90 degrees give or take Branch spread. The child is
   refused if its circle would overlap any other circle (not its parent), or leave the canvas; a refusal counts as a failed try
   against the parent, and a parent with Max tries failed tries stops growing. A child smaller than Min radius is never made, and
   its parent stops. Growth ends when no node is alive, when the number of nodes reaches Max nodes, or after Rounds rounds.

   Because every node knows its parent, the result is a tree. The engine returns the nodes and also the paths: a path is a run of
   points from where a branch left its parent to its tip. The first child a node gets (when not a side branch) carries on the
   parent's path; every other child starts a new path from the parent's place. Drawn together the paths show the whole tree
   without drawing any trunk twice.

   growBranches(seeds, settings) -> { nodes, paths }
     seeds     [{ x, y }] where the branches start; each starts in a direction picked from the seed
     settings  { seed, width, height, radius, shrink, wobble, branchChance, branchSpread, minRadius, maxTries, maxNodes, rounds }
               (angles in degrees; chances 0 to 1)
     nodes     [{ x, y, r, angle, parent, depth, tries, alive }]  parent is the node's number, or -1 for a seed
     paths     [[{x, y}, ...], ...]
   branchingKey(seeds, settings) and branchingCached(store, seeds, settings) keep the last result for the same inputs, so a slider
   that changes nothing here does not run the growth again; store is an object the caller owns.

   Pure and deterministic: the same seeds and settings always give the same tree.

   ATTRIBUTION
   -----------
   The method follows Anders Hoff's (inconvergent) description of his "hyphae" piece (https://github.com/inconvergent/hyphae):
   circles that grow outward from a parent, are refused where they would overlap another, and fork. Only a description of that
   project was read; none of its code is used. The rules above (the wobble, the side-branch chance, the failed-try count, the
   paths) are written here independently, and they are this project's reading of the description, not a copy of his.
   ============================================================ */
import { makeRandom } from "../../../../draw/shapers.js";

const DEGREES = Math.PI / 180;


/* branchingKey: a text that is the same for the same seeds and settings, so a cached result can be recognised. */
export function branchingKey(seeds, settings) {
  return JSON.stringify([seeds.map((s) => [Math.round(s.x * 100) / 100, Math.round(s.y * 100) / 100]), settings]);
} // end branchingKey


/* cellOf: the grid square (as one number) a place falls in, for the spatial hash. */
function cellOf(grid, x, y) {
  return Math.floor(x / grid.size) * 100003 + Math.floor(y / grid.size);
} // end cellOf


/* addToGrid: note node number `index` in the grid square of its place. */
function addToGrid(grid, nodes, index) {
  const key = cellOf(grid, nodes[index].x, nodes[index].y);
  if (!grid.cells.has(key)) grid.cells.set(key, []);
  grid.cells.get(key).push(index);
} // end addToGrid


/* overlapsAny: true when a circle at (x, y) with radius r would overlap a node other than `except`. Only the nodes in the nine
   squares round it are tried; the square size is the biggest possible sum of two radii, so none that matters is missed. */
function overlapsAny(grid, nodes, x, y, r, except) {
  const column = Math.floor(x / grid.size);
  const row = Math.floor(y / grid.size);
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      const list = grid.cells.get((column + dc) * 100003 + (row + dr));
      if (!list) continue;
      for (const index of list) {
        if (index === except) continue;
        const other = nodes[index];
        const gap = Math.hypot(other.x - x, other.y - y);
        if (gap < other.r + r - 1e-6) return true;
      }
    }
  }
  return false;
} // end overlapsAny


/* growBranches: grow the tree from the seeds, as the header describes. */
export function growBranches(seeds, settings) {
  const random = makeRandom(Math.round(settings.seed) || 1);
  const maxNodes = Math.max(seeds.length, Math.round(settings.maxNodes));
  const rounds = Math.round(settings.rounds);
  const grid = { size: Math.max(1, settings.radius * 2), cells: new Map() };
  const nodes = [];
  const paths = [];
  const pathOf = [];               // for each node, the number of the path it ends, or -1 if none yet
  const alive = [];                // numbers of nodes that may still grow

  for (const seed of seeds) {
    const angle = random() * 360;
    nodes.push({ x: seed.x, y: seed.y, r: settings.radius, angle, parent: -1, depth: 0, tries: 0, alive: true, children: 0 });
    paths.push([{ x: seed.x, y: seed.y }]);
    pathOf.push(paths.length - 1);
    addToGrid(grid, nodes, nodes.length - 1);
    alive.push(nodes.length - 1);
  }

  for (let round = 0; round < rounds && alive.length > 0 && nodes.length < maxNodes; round++) {
    const slot = Math.floor(random() * alive.length);
    const parentIndex = alive[slot];
    const parent = nodes[parentIndex];
    const side = random() < settings.branchChance;
    const wobble = (random() * 2 - 1) * settings.wobble;
    const turn = side ? (random() < 0.5 ? -1 : 1) * (90 + (random() * 2 - 1) * settings.branchSpread) : wobble;
    const angle = parent.angle + turn;
    const r = parent.r * settings.shrink;
    let retire = false;
    if (r < settings.minRadius) {
      retire = true;
    } else {
      const distance = parent.r + r;
      const x = parent.x + Math.cos(angle * DEGREES) * distance;
      const y = parent.y + Math.sin(angle * DEGREES) * distance;
      const inside = x - r >= 0 && y - r >= 0 && x + r <= settings.width && y + r <= settings.height;
      if (inside && !overlapsAny(grid, nodes, x, y, r, parentIndex)) {
        nodes.push({ x, y, r, angle, parent: parentIndex, depth: parent.depth + 1, tries: 0, alive: true, children: 0 });
        const childIndex = nodes.length - 1;
        addToGrid(grid, nodes, childIndex);
        alive.push(childIndex);
        if (!side && parent.children === 0 && pathOf[parentIndex] >= 0) {
          paths[pathOf[parentIndex]].push({ x, y });
          pathOf.push(pathOf[parentIndex]);
          pathOf[parentIndex] = -1;
        } else {
          paths.push([{ x: parent.x, y: parent.y }, { x, y }]);
          pathOf.push(paths.length - 1);
        }
        parent.children++;
      } else {
        parent.tries++;
        if (parent.tries >= settings.maxTries) retire = true;
      }
    }
    if (retire) {
      parent.alive = false;
      alive[slot] = alive[alive.length - 1];
      alive.pop();
    }
  }
  return { nodes: nodes.map(({ children, ...node }) => node), paths };
} // end growBranches


/* branchingCached: growBranches, with the last result kept in `store` and handed back when the seeds and settings are the same. */
export function branchingCached(store, seeds, settings) {
  const key = branchingKey(seeds, settings);
  if (store.key !== key) {
    store.result = growBranches(seeds, settings);
    store.key = key;
  }
  return store.result;
} // end branchingCached

// end branchingGrowthEngine.js
