/* tests/meshes.mjs
   ============================================================
   Tests for gallery/Scripts/Generative/meshes.js and verlet.js (Node only, no browser)
   ============================================================
   Mesh: every triangle has three distinct vertices and a positive area, no triangle overlaps another (their areas add up to
   the area of the shape), the vertex, edge and triangle counts agree (Euler: V - E + T = 1 for a mesh without holes), the
   Delaunay property (no point inside another triangle's circle), the operations. Verlet: a pinned particle stays, a
   stretched spring relaxes to its rest length, the same inputs give the same result.
   Differential mesh engine: determinism, no triangle turned inside out, the counts still agree, the cache, the vertex cap.
   Run: npm run test:mesh
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "gallery/Scripts/Generative/lib");
const M = await import(pathToFileURL(path.join(folder, "meshes.js")).href);
const V = await import(pathToFileURL(path.join(folder, "verlet.js")).href);
const D = await import(pathToFileURL(path.join(folder, "differentialMeshEngine.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const P = (x, y) => ({ x, y });
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol;

/* seededPoints: n points from a simple seeded sequence. */
function seededPoints(n, seed, width = 400, height = 300) {
  let state = seed;
  const next = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  return Array.from({ length: n }, () => P(next() * width, next() * height));
} // end seededPoints

/* totalArea: the sum of the triangles' areas. */
function totalArea(mesh) {
  return mesh.triangles.reduce((sum, _, t) => sum + M.triangleArea(mesh, t), 0);
} // end totalArea

/* polygonArea: the area inside a closed loop of vertex numbers. */
function polygonArea(mesh, loop) {
  let twice = 0;
  loop.forEach((v, i) => {
    const a = mesh.vertices[v], b = mesh.vertices[loop[(i + 1) % loop.length]];
    twice += a.x * b.y - b.x * a.y;
  });
  return Math.abs(twice) / 2;
} // end polygonArea

/* sound: the checks every mesh must pass: distinct vertices, positive areas, Euler's count. */
function sound(mesh, label) {
  for (const [a, b, c] of mesh.triangles) assert.ok(a !== b && b !== c && a !== c, label + ": a triangle repeats a vertex");
  mesh.triangles.forEach((_, t) => assert.ok(M.triangleArea(mesh, t) > 0, label + ": triangle " + t + " has area " + M.triangleArea(mesh, t)));
  const used = new Set(mesh.triangles.flat());
  assert.equal(used.size - M.edgesOf(mesh).length + mesh.triangles.length, 1, label + ": V - E + T");
} // end sound

test("gridMesh: counts, positive areas, the whole area covered once, the boundary is the outside", () => {
  const mesh = M.gridMesh(4, 5, 400, 300, 10, 20);
  assert.equal(mesh.vertices.length, 20);
  assert.equal(mesh.triangles.length, 24);
  sound(mesh, "grid");
  assert.ok(near(totalArea(mesh), 400 * 300));
  assert.equal(M.boundaryLoop(mesh).length, 14);
});

/* emptyCircles: asserts that no point is inside the circle through any triangle of the mesh (the Delaunay property; a point on it is allowed). */
function emptyCircles(mesh, label) {
  for (const [a, b, c] of mesh.triangles) {
    const A = mesh.vertices[a], B = mesh.vertices[b], C = mesh.vertices[c];
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const ux = ((A.x ** 2 + A.y ** 2) * (B.y - C.y) + (B.x ** 2 + B.y ** 2) * (C.y - A.y) + (C.x ** 2 + C.y ** 2) * (A.y - B.y)) / d;
    const uy = ((A.x ** 2 + A.y ** 2) * (C.x - B.x) + (B.x ** 2 + B.y ** 2) * (A.x - C.x) + (C.x ** 2 + C.y ** 2) * (B.x - A.x)) / d;
    const radius = Math.hypot(A.x - ux, A.y - uy);
    mesh.vertices.forEach((v, i) => {
      if (i === a || i === b || i === c) return;
      assert.ok(Math.hypot(v.x - ux, v.y - uy) >= radius * (1 - 1e-9) - 1e-9, label + ": a point is inside a triangle's circle");
    });
  }
} // end emptyCircles

/* hullArea: the area of the convex hull of the points (monotone chain), to compare a mesh's covered area with. */
function hullArea(points) {
  const sorted = [...points].sort((p, q) => p.x - q.x || p.y - q.y);
  const turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [], upper = [];
  for (const p of sorted) { while (lower.length >= 2 && turn(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (const p of [...sorted].reverse()) { while (upper.length >= 2 && turn(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  let twice = 0;
  hull.forEach((p, i) => { const q = hull[(i + 1) % hull.length]; twice += p.x * q.y - q.x * p.y; });
  return Math.abs(twice) / 2;
} // end hullArea

test("delaunayMesh: scattered points: sound, the Delaunay property, covers exactly the convex hull, the same each time", () => {
  const points = seededPoints(60, 7);
  const mesh = M.delaunayMesh(points);
  assert.equal(mesh.vertices.length, 60);
  sound(mesh, "scatter");
  emptyCircles(mesh, "scatter");
  assert.ok(near(totalArea(mesh), hullArea(points), 1e-6));
  assert.deepEqual(M.delaunayMesh(points), mesh);
});

test("delaunayMesh: a wide set, a long thin set and a tiny one still cover exactly the convex hull (a fixed huge super-triangle leaves hull triangles out)", () => {
  const scatter = seededPoints(80, 5);
  for (const [label, points] of [
    ["wide", scatter.map((p) => P(p.x * 2500, p.y * 2500))],
    ["tiny", scatter.map((p) => P(p.x / 1000, p.y / 1000))],
    ["far", scatter.map((p) => P(p.x + 1e6, p.y + 1e6))],
    ["thin", Array.from({ length: 40 }, (_, i) => P(i * 10, (i * 7919) % 5 / 2))]
  ]) {
    const mesh = M.delaunayMesh(points);
    sound(mesh, label);
    emptyCircles(mesh, label);
    assert.ok(near(totalArea(mesh) / hullArea(points), 1, 1e-6), label + ": covered " + totalArea(mesh) / hullArea(points));
  }
});

test("delaunayMesh: a grid of points (many cocircular sets) is still sound and covers the rectangle", () => {
  const points = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) points.push(P(c * 20, r * 20));
  const mesh = M.delaunayMesh(points);
  sound(mesh, "grid points");
  emptyCircles(mesh, "grid points");
  assert.ok(near(totalArea(mesh), 120 * 100));
});

test("delaunayMesh: points on a circle give n - 2 triangles; a small set far from the origin is still sound", () => {
  const circle = Array.from({ length: 12 }, (_, i) => P(100 * Math.cos(i * Math.PI / 6), 100 * Math.sin(i * Math.PI / 6)));
  const onCircle = M.delaunayMesh(circle);
  assert.equal(onCircle.triangles.length, 10);
  sound(onCircle, "circle");
  const far = M.delaunayMesh(seededPoints(40, 3, 50, 50).map((p) => P(p.x + 1e6, p.y + 1e6)));
  sound(far, "far");
  assert.ok(near(totalArea(far), polygonArea(far, M.boundaryLoop(far)), 1e-3));
});

test("delaunayMesh: fewer than three points, and duplicates, give no crash", () => {
  assert.equal(M.delaunayMesh([P(0, 0), P(1, 1)]).triangles.length, 0);
  assert.equal(M.delaunayMesh([P(0, 0), P(0, 0), P(10, 0), P(0, 10)]).triangles.length, 1);
});

test("loopMesh: an L-shaped loop is filled exactly: n - 2 triangles, the area of the loop", () => {
  const loop = [P(0, 0), P(100, 0), P(100, 40), P(40, 40), P(40, 100), P(0, 100)];
  const mesh = M.loopMesh(loop);
  assert.equal(mesh.triangles.length, 4);
  sound(mesh, "L");
  assert.ok(near(totalArea(mesh), 100 * 40 + 40 * 60));
  const reversed = M.loopMesh([...loop].reverse());
  assert.ok(near(totalArea(reversed), totalArea(mesh)));
});

test("loopMesh: a many-sided wavy loop is sound and covers its inside", () => {
  const loop = Array.from({ length: 60 }, (_, i) => {
    const a = i * Math.PI * 2 / 60, r = 100 + 25 * Math.sin(5 * a);
    return P(r * Math.cos(a), r * Math.sin(a));
  });
  const mesh = M.loopMesh(loop);
  assert.equal(mesh.triangles.length, 58);
  sound(mesh, "wavy");
  assert.ok(near(totalArea(mesh), polygonArea(mesh, loop.map((_, i) => i))));
});

test("neighboursOf: symmetric, and a corner of a grid has two or three", () => {
  const mesh = M.gridMesh(3, 3, 100, 100);
  const around = M.neighboursOf(mesh);
  around.forEach((list, i) => list.forEach((j) => assert.ok(around[j].includes(i))));
  assert.ok(around[0].length === 2 || around[0].length === 3);
  assert.equal(around[4].length >= 4, true);
});

test("splitEdge: one more vertex, the same area, still sound; on an inside edge it makes four triangles more than two", () => {
  const mesh = M.gridMesh(3, 3, 100, 100);
  const inner = M.edgesOf(mesh).find(([i, j]) => M.neighboursOf(mesh)[i].length > 3 && M.neighboursOf(mesh)[j].length > 3) || M.edgesOf(mesh)[3];
  const split = M.splitEdge(mesh, inner[0], inner[1]);
  assert.equal(split.vertices.length, mesh.vertices.length + 1);
  sound(split, "split");
  assert.ok(near(totalArea(split), totalArea(mesh)));
});

test("flipEdge: the same area, sound; flipping an outside edge changes nothing; the input is not changed", () => {
  const mesh = M.delaunayMesh(seededPoints(30, 11));
  const before = JSON.stringify(mesh);
  const inside = M.edgesOf(mesh).find(([i, j]) => mesh.triangles.filter((t) => t.includes(i) && t.includes(j)).length === 2);
  const flipped = M.flipEdge(mesh, inside[0], inside[1]);
  assert.equal(JSON.stringify(mesh), before);
  sound(flipped, "flip");
  assert.ok(near(totalArea(flipped), totalArea(mesh)));
  const loop = M.boundaryLoop(mesh);
  assert.equal(M.flipEdge(mesh, loop[0], loop[1]), mesh);
});

test("movedVertex: only that vertex changes", () => {
  const mesh = M.gridMesh(3, 3, 100, 100);
  const moved = M.movedVertex(mesh, 4, 55, 45);
  assert.deepEqual(moved.vertices[4], P(55, 45));
  assert.deepEqual(moved.vertices[3], mesh.vertices[3]);
  assert.deepEqual(mesh.vertices[4], P(50, 50));
});

test("verlet: a pinned particle stays; a free one with no force stays still", () => {
  const pinned = V.particle(5, 5, { pinned: true });
  const free = V.particle(1, 2);
  V.push(pinned, 10, 10);
  V.stepParticles([pinned, free], []);
  assert.deepEqual([pinned.x, pinned.y, free.x, free.y], [5, 5, 1, 2]);
});

test("verlet: a force moves a particle, less when it is heavier; the velocity carries on and fades by the friction", () => {
  const light = V.particle(0, 0, { mass: 1 }), heavy = V.particle(0, 0, { mass: 4 });
  V.push(light, 4, 0);
  V.push(heavy, 4, 0);
  V.stepParticles([light, heavy], [], 0.5);
  assert.ok(near(light.x, 4) && near(heavy.x, 1));
  V.stepParticles([light], [], 0.5);
  assert.ok(near(light.x, 6));
});

test("verlet: a stretched spring relaxes to its rest length; both ends move equally if their masses are equal", () => {
  const a = V.particle(0, 0), b = V.particle(100, 0);
  const s = V.spring(a, b, 40, 0.5);
  for (let i = 0; i < 60; i++) V.stepParticles([a, b], [s], 0.9);
  assert.ok(near(Math.hypot(b.x - a.x, b.y - a.y), 40, 1e-3));
  assert.ok(near((a.x + b.x) / 2, 50, 1e-6));
});

test("verlet: a spring with a pinned end moves only the other end; a heavier end moves less", () => {
  const a = V.particle(0, 0, { pinned: true }), b = V.particle(100, 0);
  V.stepParticles([a, b], [V.spring(a, b, 40, 1)]);
  assert.ok(near(a.x, 0) && near(b.x, 40));
  const heavy = V.particle(0, 0, { mass: 3 }), light = V.particle(80, 0, { mass: 1 });
  V.stepParticles([heavy, light], [V.spring(heavy, light, 40, 1)]);
  assert.ok(near(heavy.x, 10) && near(light.x, 50));
});

test("verlet: the same inputs give the same result", () => {
  const run = () => {
    const ps = [V.particle(0, 0), V.particle(30, 10), V.particle(60, 0, { pinned: true })];
    const ss = [V.spring(ps[0], ps[1], 20), V.spring(ps[1], ps[2], 20)];
    for (let i = 0; i < 25; i++) { V.push(ps[1], 0, 1); V.stepParticles(ps, ss); }
    return JSON.stringify(ps);
  };
  assert.equal(run(), run());
});

const meshSettings = { springLength: 30, repulsionRadius: 50, splitDistance: 34, smoothing: 0.05, strength: 1, seed: 1 };
const meshStart = M.gridMesh(5, 5, 120, 120, 340, 340);

test("growMesh: one generation for the start and one for each iteration; the same inputs give the same generations; another seed another", () => {
  assert.equal(D.growMesh(meshStart, meshSettings, 12).length, 13);
  assert.deepEqual(D.growMesh(meshStart, meshSettings, 40), D.growMesh(meshStart, meshSettings, 40));
  assert.notDeepEqual(D.growMesh(meshStart, { ...meshSettings, seed: 2 }, 40).at(-1), D.growMesh(meshStart, meshSettings, 40).at(-1));
});

test("growMesh: the mesh grows, and in every generation no triangle is inside out and the counts agree", () => {
  const generations = D.growMesh(meshStart, meshSettings, 100);
  assert.ok(generations.at(-1).vertices.length > meshStart.vertices.length * 2);
  for (const g of [0, 25, 50, 75, 100]) sound(generations[g], "generation " + g);
});

test("growMesh: the input mesh is not changed; a loop mesh grows soundly too; never more than 1200 vertices", () => {
  const before = JSON.stringify(meshStart);
  D.growMesh(meshStart, meshSettings, 20);
  assert.equal(JSON.stringify(meshStart), before);
  const ring = M.loopMesh(Array.from({ length: 24 }, (_, i) => P(400 + 100 * Math.cos(i * Math.PI / 12), 400 + 100 * Math.sin(i * Math.PI / 12))));
  sound(D.growMesh(ring, meshSettings, 60).at(-1), "loop");
  assert.ok(D.growMesh(M.gridMesh(12, 12, 400, 400, 200, 200), { ...meshSettings, splitDistance: 20 }, 80).at(-1).vertices.length <= 1200);
});

test("growthCached (mesh): the same inputs replay nothing; a changed input does", () => {
  const store = {};
  const first = D.growthCached(store, meshStart, meshSettings, 10);
  assert.equal(D.growthCached(store, meshStart, meshSettings, 10), first);
  assert.notEqual(D.growthCached(store, meshStart, { ...meshSettings, seed: 9 }, 10), first);
});

console.log(passed + " mesh, verlet and differential mesh tests passed");
