/* gallery/Scripts/Generative/differentialMeshEngine.js
   ============================================================
   DIFFERENTIAL MESH ENGINE
   ============================================================
   A shared helper, not a script of its own, used by differentialMesh.js.

   growMesh(mesh, settings, iterations) takes a triangle mesh (meshes.js) and grows it: every vertex is pulled toward the
   vertices it shares an edge with, and pushed away from vertices that come close, so the mesh swells and the
   triangles that get too big are cut. It gives back a list of generations, one for every iteration (the first is the
   mesh as it began), each a mesh { vertices, triangles }.

   One iteration does these things, in this order:
     1. springs along every edge pull the two ends toward springLength apart (verlet.js: one step, no momentum kept);
     2. vertices closer than repulsionRadius push apart, except the vertices they share an edge with (repulsion.js);
     3. each vertex is moved a share, smoothing, of the way to the middle of its neighbours;
     4. if any triangle came out turned inside out (a negative area), the vertices of it keep their old places, and this is
        repeated until none is, so a mesh never folds over itself;
     5. an edge longer than splitDistance is split in the middle (meshes.js splitEdge), the longest first, at most a tenth of
        the edges in one iteration.

   settings: springLength, repulsionRadius, splitDistance, smoothing (0 to 1), strength, seed
   Deterministic: the same mesh, settings, seed and iteration count always give the same generations. The seed only shakes the
   starting vertices by a small amount (less than a tenth of springLength), so a perfect grid does not stay perfectly regular.
   A cap of 1200 vertices stops it growing without end. growthCached(store, mesh, settings, iterations) keeps the last result
   in store (an object the caller owns), keyed by those inputs, so a slider that changes none of them does not replay the run.

   ATTRIBUTION
   -----------
   Differential mesh is Anders Hoff's (inconvergent.net): a mesh of triangles that grows by splitting edges while its vertices pull
   together along edges and push apart when close. Only that description of the idea was read; none of his code is used. The ordering of the
   forces, the flip guard and the splitting rule are written here independently.
   ============================================================ */
import { repelled } from "./repulsion.js";
import { particle, spring, push, stepParticles } from "./verlet.js";
import { edgesOf, neighboursOf, splitEdge, triangleArea } from "./meshes.js";

const MAX_VERTICES = 1200;


/* seededRandom: the same sequence of numbers from 0 to 1 for the same seed. */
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


/* flippedVertices: the vertex numbers of the triangles whose area is not positive. */
function flippedVertices(mesh) {
  const bad = new Set();
  mesh.triangles.forEach((t, n) => {
    if (triangleArea(mesh, n) <= 0) t.forEach((v) => bad.add(v));
  });
  return bad;
} // end flippedVertices


/* relaxed: the mesh's vertices after the springs, the repulsion and the smoothing, before any guard. */
function relaxed(mesh, settings) {
  const around = neighboursOf(mesh);
  const particles = mesh.vertices.map((v) => particle(v.x, v.y));
  const springs = edgesOf(mesh).map(([i, j]) => spring(particles[i], particles[j], settings.springLength, 0.5 * settings.strength));
  stepParticles(particles, springs, 0);
  const pushed = repelled(particles.map((p) => ({ x: p.x, y: p.y })), settings.repulsionRadius, settings.strength * 2, {
    maxMove: settings.springLength * 0.25,
    ignore: (i, j) => around[i].includes(j)
  });
  return pushed.map((p, i) => {
    if (!around[i].length || !settings.smoothing) return { x: p.x, y: p.y };
    let sumX = 0;
    let sumY = 0;
    for (const j of around[i]) {
      sumX += particles[j].x;
      sumY += particles[j].y;
    }
    return { x: p.x + settings.smoothing * (sumX / around[i].length - p.x), y: p.y + settings.smoothing * (sumY / around[i].length - p.y) };
  });
} // end relaxed


/* guarded: the new vertex places, but with the old place kept for every vertex of a triangle that would be inside out. */
function guarded(mesh, places) {
  let vertices = places;
  for (let attempt = 0; attempt <= mesh.vertices.length; attempt++) {
    const bad = flippedVertices({ vertices, triangles: mesh.triangles });
    if (!bad.size) return vertices;
    vertices = vertices.map((v, i) => (bad.has(i) ? { x: mesh.vertices[i].x, y: mesh.vertices[i].y } : v));
  }
  return mesh.vertices.map((v) => ({ x: v.x, y: v.y }));
} // end guarded


/* splitLong: the longest edges over splitDistance split, at most a tenth of the edges, up to the vertex cap. */
function splitLong(mesh, splitDistance) {
  const edges = edgesOf(mesh).map(([i, j]) => ({ i, j, length: Math.hypot(mesh.vertices[i].x - mesh.vertices[j].x, mesh.vertices[i].y - mesh.vertices[j].y) }));
  const long = edges.filter((e) => e.length > splitDistance).sort((a, b) => b.length - a.length || a.i - b.i || a.j - b.j);
  let out = mesh;
  let splits = 0;
  const most = Math.max(1, Math.ceil(edges.length / 10));
  for (const edge of long) {
    if (splits >= most || out.vertices.length >= MAX_VERTICES) break;
    if (!out.triangles.some((t) => t.includes(edge.i) && t.includes(edge.j))) continue;
    out = splitEdge(out, edge.i, edge.j);
    splits++;
  }
  return out;
} // end splitLong


/* growMesh: the generations (an array of meshes) from the starting mesh. */
export function growMesh(mesh, settings, iterations) {
  const random = seededRandom(Math.round(settings.seed) || 1);
  const shake = settings.springLength * 0.1;
  let current = {
    vertices: mesh.vertices.map((v) => ({ x: v.x + (random() - 0.5) * shake, y: v.y + (random() - 0.5) * shake })),
    triangles: mesh.triangles.map((t) => [...t])
  };
  current = { vertices: guarded(mesh, current.vertices), triangles: current.triangles };
  const generations = [current];
  for (let step = 0; step < iterations; step++) {
    const moved = { vertices: guarded(current, relaxed(current, settings)), triangles: current.triangles };
    current = splitLong(moved, settings.splitDistance);
    generations.push(current);
  }
  return generations;
} // end growMesh


/* growthKey: text that is the same exactly when the mesh, the settings and the iteration count are the same. */
export function growthKey(mesh, settings, iterations) {
  const places = mesh.vertices.map((v) => v.x.toFixed(2) + "," + v.y.toFixed(2)).join(";");
  return [places, mesh.triangles.length, settings.springLength, settings.repulsionRadius, settings.splitDistance, settings.smoothing, settings.strength, settings.seed, iterations].join("|");
} // end growthKey


/* growthCached: the generations, replayed only if the inputs differ from those stored in store. */
export function growthCached(store, mesh, settings, iterations) {
  const key = growthKey(mesh, settings, iterations);
  if (store.meshKey !== key) {
    store.meshGenerations = growMesh(mesh, settings, iterations);
    store.meshKey = key;
  }
  return store.meshGenerations;
} // end growthCached
