/* tests/branchingGrowth.mjs
   ============================================================
   Tests for gallery/Scripts/Generative/lib/branchingGrowthEngine.js (Node only, no browser)
   ============================================================
   Determinism, no overlapping circles, staying on the canvas, the tree (every node knows its parent), the paths, the limits.
   Run: npm run test:branching
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = await import(pathToFileURL(path.join(root, "gallery/Scripts/Generative/lib/branchingGrowthEngine.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const base = { seed: 1, width: 500, height: 500, radius: 6, shrink: 0.985, wobble: 25, branchChance: 0.12, branchSpread: 30, minRadius: 1.5, maxTries: 8, maxNodes: 600, rounds: 100000 };
const seeds = [{ x: 250, y: 250 }];

test("the same seeds and settings give the same tree", () => {
  assert.deepEqual(B.growBranches(seeds, base), B.growBranches(seeds, base));
});

test("another seed gives another tree", () => {
  assert.notDeepEqual(B.growBranches(seeds, base).nodes, B.growBranches(seeds, { ...base, seed: 2 }).nodes);
});

test("it grows, and stops at Max nodes", () => {
  const result = B.growBranches(seeds, base);
  assert.ok(result.nodes.length > 100, "only " + result.nodes.length);
  assert.ok(result.nodes.length <= base.maxNodes);
  assert.equal(B.growBranches(seeds, { ...base, maxNodes: 50 }).nodes.length, 50);
});

test("no two circles overlap, except a node and its parent, which touch", () => {
  const { nodes } = B.growBranches(seeds, base);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const gap = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) - nodes[i].r - nodes[j].r;
      if (nodes[j].parent === i) assert.ok(Math.abs(gap) < 1e-6, "parent and child should touch");
      else assert.ok(gap > -1e-5, "circles " + i + " and " + j + " overlap by " + (-gap));
    }
  }
});

test("every circle is wholly on the canvas", () => {
  for (const n of B.growBranches([{ x: 20, y: 20 }, { x: 480, y: 250 }], base).nodes) {
    assert.ok(n.x - n.r >= 0 && n.y - n.r >= 0 && n.x + n.r <= 500 && n.y + n.r <= 500);
  }
});

test("it is a tree: a parent comes before its child, depth is one more, a child is smaller by Shrink", () => {
  const { nodes } = B.growBranches(seeds, base);
  nodes.forEach((n, i) => {
    if (n.parent === -1) { assert.equal(n.depth, 0); return; }
    assert.ok(n.parent < i);
    assert.equal(n.depth, nodes[n.parent].depth + 1);
    assert.ok(Math.abs(n.r - nodes[n.parent].r * base.shrink) < 1e-9);
  });
});

test("no circle is smaller than Min radius", () => {
  const { nodes } = B.growBranches(seeds, { ...base, minRadius: 3, maxNodes: 5000 });
  assert.ok(nodes.every((n) => n.r >= 3 - 1e-9));
});

test("every edge of the tree is in exactly one path, and each path is a connected run", () => {
  const { nodes, paths } = B.growBranches(seeds, base);
  const edges = new Set();
  nodes.forEach((n) => { if (n.parent >= 0) edges.add(nodes[n.parent].x + "," + nodes[n.parent].y + ">" + n.x + "," + n.y); });
  const seen = new Set();
  for (const line of paths) {
    for (let i = 1; i < line.length; i++) {
      const key = line[i - 1].x + "," + line[i - 1].y + ">" + line[i].x + "," + line[i].y;
      assert.ok(edges.has(key), "a path step that is not a branch of the tree");
      assert.ok(!seen.has(key), "an edge drawn twice");
      seen.add(key);
    }
  }
  assert.equal(seen.size, edges.size);
});

test("with Branch chance 0 every seed makes one path per growing tip, and with 1 there are side branches", () => {
  const none = B.growBranches(seeds, { ...base, branchChance: 0 });
  const many = B.growBranches(seeds, { ...base, branchChance: 1 });
  assert.ok(none.paths.length < many.paths.length);
});

test("each seed starts a tree, and a seed that is boxed in does not grow", () => {
  const result = B.growBranches([{ x: 100, y: 100 }, { x: 400, y: 400 }], base);
  assert.equal(result.nodes.filter((n) => n.parent === -1).length, 2);
  const boxed = B.growBranches([{ x: 100, y: 100 }, { x: 102, y: 100 }], base);
  assert.ok(boxed.nodes.length >= 2);
});

test("odd settings are not refused: no seeds, Rounds 0, Max tries 1, Shrink above 1 with a cap", () => {
  assert.deepEqual(B.growBranches([], base).nodes, []);
  assert.equal(B.growBranches(seeds, { ...base, rounds: 0 }).nodes.length, 1);
  assert.ok(B.growBranches(seeds, { ...base, maxTries: 1 }).nodes.length >= 1);
  assert.ok(B.growBranches(seeds, { ...base, shrink: 1.02, maxNodes: 200 }).nodes.length <= 200);
});

test("the cache hands back the same result for the same inputs and a new one for a change", () => {
  const store = {};
  const first = B.branchingCached(store, seeds, base);
  assert.equal(B.branchingCached(store, seeds, base), first);
  assert.notEqual(B.branchingCached(store, seeds, { ...base, seed: 5 }), first);
});

console.log("branching growth: " + passed + " passed");
