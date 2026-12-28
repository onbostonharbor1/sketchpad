/* gallery/Scripts/Generative/differentialGrowthEngine.js
   ============================================================
   DIFFERENTIAL GROWTH ENGINE
   ============================================================
   A shared helper, not a script of its own, used by differentialGrowth.js, differentialGrowthStitch.js
   and differentialGrowthNails.js.

   growDifferentially(loop, settings, iterations) takes a closed loop of points and grows it the way a
   leaf edge or a coral grows: the edge lengthens faster than the space it sits in, so it ruffles and
   folds without crossing itself. It gives back a list of generations, one for every iteration (the
   first is the loop as it began), each an array of { x, y, root }. root is the number of the
   starting node the point comes from; a node added in the middle of a long edge takes the root of the
   nearer of the two nodes it sits between, which is how the stitch script keeps their identity.

   One iteration does four things, in this order:
     1. neighbours along the loop that are further apart than springLength pull together;
     2. nodes closer than repulsionRadius push apart, whatever their place along the loop (repulsion.js),
        except the two neighbours each node already has;
     3. the loop is smoothed: each node moves a share, smoothing, of the way to the middle of its neighbours;
     4. an edge longer than splitDistance gets a node put in its middle.

   settings: springLength, repulsionRadius, splitDistance, smoothing (0 to 1), strength, seed
   Deterministic: the same loop, settings, seed and iteration count always give the same generations. The
   seed only shakes the starting nodes by a small amount (less than a tenth of springLength), so a
   perfect circle does not stay perfectly round. A cap of 1500 nodes stops it growing without end.
   growthCached(store, loop, settings, iterations) keeps the last result in store (an object the
   caller owns), keyed by those inputs, so a slider that changes none of them does not replay the run.
   cornerRing and loopFromCorners make the starting loop for the scripts: corners (their handles) joined and spaced out.

   ATTRIBUTION
   -----------
   Differential growth is a known method; the description read here was Jason Webb's and Anders Hoff's
   (inconvergent.net) accounts of it: edge springs, repulsion between close nodes, smoothing and splitting a
   long edge. Only those descriptions of the idea were used. This code is written independently: the
   force balance, the ordering, the root bookkeeping and the cache are mine.
   ============================================================ */
import { repelled } from "./repulsion.js";

const MAX_NODES = 1500;


/* seededRandom: a function giving the same sequence of numbers from 0 to 1 for the same seed (mulberry32). */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end seededRandom


/* springStep: neighbours along the loop pulled together when they are further apart than springLength (never pushed apart). */
function springStep(nodes, springLength, strength) {
  const count = nodes.length;
  const moves = nodes.map(() => ({ x: 0, y: 0 }));
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    const dx = nodes[next].x - nodes[i].x;
    const dy = nodes[next].y - nodes[i].y;
    const length = Math.hypot(dx, dy) || 1e-6;
    const pull = (Math.max(0, length - springLength) / length) * 0.5 * strength;
    moves[i].x += dx * pull;
    moves[i].y += dy * pull;
    moves[next].x -= dx * pull;
    moves[next].y -= dy * pull;
  }
  return nodes.map((node, i) => ({ ...node, x: node.x + moves[i].x, y: node.y + moves[i].y }));
} // end springStep


/* smoothStep: each node moved a share of the way to the middle of its two neighbours. */
function smoothStep(nodes, share) {
  const count = nodes.length;
  return nodes.map((node, i) => {
    const before = nodes[(i + count - 1) % count];
    const after = nodes[(i + 1) % count];
    return { ...node, x: node.x + share * ((before.x + after.x) / 2 - node.x), y: node.y + share * ((before.y + after.y) / 2 - node.y) };
  });
} // end smoothStep


/* splitStep: a node put in the middle of every edge longer than splitDistance (up to the node cap). */
function splitStep(nodes, splitDistance) {
  const out = [];
  const count = nodes.length;
  let total = count;
  for (let i = 0; i < count; i++) {
    const node = nodes[i];
    const next = nodes[(i + 1) % count];
    out.push(node);
    if (total < MAX_NODES && Math.hypot(next.x - node.x, next.y - node.y) > splitDistance) {
      out.push({ x: (node.x + next.x) / 2, y: (node.y + next.y) / 2, root: node.root });
      total++;
    }
  }
  return out;
} // end splitStep


/* growDifferentially: the generations (an array of loops) from the starting loop. */
export function growDifferentially(loop, settings, iterations) {
  const random = seededRandom(Math.round(settings.seed) || 1);
  const shake = settings.springLength * 0.1;
  let nodes = loop.map((point, index) => ({ x: point.x + (random() - 0.5) * shake, y: point.y + (random() - 0.5) * shake, root: index }));
  const generations = [nodes.map((node) => ({ ...node }))];
  for (let step = 0; step < iterations; step++) {
    nodes = springStep(nodes, settings.springLength, settings.strength);
    const count = nodes.length;
    nodes = repelled(nodes, settings.repulsionRadius, settings.strength * 2, {
      maxMove: settings.springLength * 0.25,
      ignore: (i, j) => (i - j + count) % count === 1 || (j - i + count) % count === 1
    });
    nodes = smoothStep(nodes, settings.smoothing);
    nodes = splitStep(nodes, settings.splitDistance);
    generations.push(nodes.map((node) => ({ ...node })));
  }
  return generations;
} // end growDifferentially


/* cornerRing: count corners evenly round a circle about (centreX, centreY), the starting handles. */
export function cornerRing(count, centreX, centreY, radius) {
  return Array.from({ length: count }, (_, i) => ({
    x: centreX + radius * Math.cos((2 * Math.PI * i) / count - Math.PI / 2),
    y: centreY + radius * Math.sin((2 * Math.PI * i) / count - Math.PI / 2)
  }));
} // end cornerRing


/* loopFromCorners: a closed loop through the corners, with a node about every spacing along it
   (spacing at least 1, and at least 3 nodes whatever the size). */
export function loopFromCorners(corners, spacing) {
  const loop = [];
  for (let i = 0; i < corners.length; i++) {
    const from = corners[i];
    const to = corners[(i + 1) % corners.length];
    const pieces = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / Math.max(1, spacing)));
    for (let k = 0; k < pieces; k++) loop.push({ x: from.x + ((to.x - from.x) * k) / pieces, y: from.y + ((to.y - from.y) * k) / pieces });
  }
  return loop;
} // end loopFromCorners


/* growthKey: text that is the same exactly when the loop, the settings and the iteration count are the same. */
export function growthKey(loop, settings, iterations) {
  const loopText = loop.map((point) => point.x.toFixed(2) + "," + point.y.toFixed(2)).join(";");
  return [loopText, settings.springLength, settings.repulsionRadius, settings.splitDistance, settings.smoothing, settings.strength, settings.seed, iterations].join("|");
} // end growthKey


/* growthCached: the generations, replayed only if the inputs differ from those stored in store. */
export function growthCached(store, loop, settings, iterations) {
  const key = growthKey(loop, settings, iterations);
  if (store.growthKey !== key) {
    store.generations = growDifferentially(loop, settings, iterations);
    store.growthKey = key;
  }
  return store.generations;
} // end growthCached
