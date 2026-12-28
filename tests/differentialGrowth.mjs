/* tests/differentialGrowth.mjs
   ============================================================
   Tests for gallery/Scripts/Generative/repulsion.js and differentialGrowthEngine.js (Node only, no browser)
   ============================================================
   Determinism, no crossings, the cache and the node cap.
   Run: npm run test:growth
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "gallery/Scripts/Generative/lib");
const R = await import(pathToFileURL(path.join(folder, "repulsion.js")).href);
const G = await import(pathToFileURL(path.join(folder, "differentialGrowthEngine.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const P = (x, y) => ({ x, y });
const settings = { springLength: 8, repulsionRadius: 30, splitDistance: 5, smoothing: 0.005, strength: 1.9, seed: 1 };
const corners = G.cornerRing(5, 400, 400, 96);
const start = G.loopFromCorners(corners, 4);

/* crossings: how many pairs of non-neighbouring edges of the closed loop cross. */
function crossings(loop) {
  const turn = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  let count = 0;
  for (let i = 0; i < loop.length; i++) {
    for (let j = i + 2; j < loop.length; j++) {
      if (i === 0 && j === loop.length - 1) continue;
      const a = loop[i], b = loop[(i + 1) % loop.length], c = loop[j], d = loop[(j + 1) % loop.length];
      if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) count++;
    }
  }
  return count;
} // end crossings

test("repelled: two close points move apart, along the line joining them, and equally", () => {
  const out = R.repelled([P(0, 0), P(4, 0)], 10, 1);
  assert.ok(out[0].x < 0 && out[1].x > 4);
  assert.ok(Math.abs(out[0].x + (out[1].x - 4)) < 1e-9);
  assert.equal(out[0].y, 0);
});

test("repelled: points further apart than the radius do not move", () => {
  const out = R.repelled([P(0, 0), P(20, 0)], 10, 1);
  assert.deepEqual(out, [P(0, 0), P(20, 0)]);
});

test("repelled: the same call twice gives the same answer; the input is not changed", () => {
  const points = Array.from({ length: 200 }, (_, i) => P((i * 37) % 101, (i * 53) % 97));
  const copy = JSON.stringify(points);
  assert.deepEqual(R.repelled(points, 12, 1), R.repelled(points, 12, 1));
  assert.equal(JSON.stringify(points), copy);
});

test("repelled: two points at one place are split, not turned to NaN", () => {
  const out = R.repelled([P(5, 5), P(5, 5)], 10, 1);
  assert.ok(Number.isFinite(out[0].x) && out[0].x !== out[1].x);
});

test("repelled: no point moves further than maxMove", () => {
  const out = R.repelled([P(0, 0), P(0.01, 0)], 10, 100, { maxMove: 1 });
  assert.ok(Math.hypot(out[0].x, out[0].y) <= 1 + 1e-9);
});

test("repelled: ignore keeps a pair from pushing each other", () => {
  const out = R.repelled([P(0, 0), P(2, 0)], 10, 1, { ignore: () => true });
  assert.deepEqual(out, [P(0, 0), P(2, 0)]);
});

test("growDifferentially: one generation for the start and one for each iteration", () => {
  assert.equal(G.growDifferentially(start, settings, 10).length, 11);
});

test("growDifferentially: the same loop, settings, seed and count give the same generations", () => {
  assert.deepEqual(G.growDifferentially(start, settings, 60), G.growDifferentially(start, settings, 60));
});

test("growDifferentially: another seed gives another picture", () => {
  const other = G.growDifferentially(start, { ...settings, seed: 2 }, 60);
  assert.notDeepEqual(other.at(-1), G.growDifferentially(start, settings, 60).at(-1));
});

test("growDifferentially: the loop grows (more nodes) and does not cross itself", () => {
  const generations = G.growDifferentially(start, settings, 180);
  assert.ok(generations.at(-1).length > start.length * 2);
  for (const g of [60, 120, 180]) assert.equal(crossings(generations[g]), 0, "generation " + g);
});

test("growDifferentially: every node has the root of a starting node, and every root is still there", () => {
  const last = G.growDifferentially(start, settings, 120).at(-1);
  const roots = new Set(last.map((node) => node.root));
  assert.ok(last.every((node) => node.root >= 0 && node.root < start.length));
  assert.equal(roots.size, start.length);
});

test("growDifferentially: never more than 1500 nodes", () => {
  const generations = G.growDifferentially(G.loopFromCorners(G.cornerRing(5, 400, 400, 200), 4), { ...settings, splitDistance: 3 }, 60);
  assert.ok(generations.at(-1).length <= 1500);
});

test("growthCached: the same inputs replay nothing; a changed input does", () => {
  const store = {};
  const first = G.growthCached(store, start, settings, 20);
  assert.equal(G.growthCached(store, start, settings, 20), first);
  assert.notEqual(G.growthCached(store, start, { ...settings, seed: 5 }, 20), first);
});

test("loopFromCorners and cornerRing: a node about every spacing, the corners among them", () => {
  const loop = G.loopFromCorners([P(0, 0), P(10, 0), P(10, 10)], 5);
  assert.deepEqual(loop[0], P(0, 0));
  assert.ok(loop.some((point) => point.x === 10 && point.y === 0));
  assert.equal(G.cornerRing(6, 0, 0, 10).length, 6);
});

console.log(passed + " growth tests passed");
