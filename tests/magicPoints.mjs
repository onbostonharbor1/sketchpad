/* tests/magicPoints.mjs
   ============================================================
   Tests for draw/magicPoints.js and what the curve library says about itself (Node only, no browser)
   ============================================================
   Names, places, crossings found by search and made exact, which nail each falls on,
   and that curvePoints still gives the points it always gave.
   Run: npm run test:magic
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const M = await import(pathToFileURL(path.join(root, "draw/magicPoints.js")).href);
const C = await import(pathToFileURL(path.join(root, "draw/curves.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol;
const kind = (list, k) => list.filter((m) => m.kind === k);
const at = (curve, share, s) => C.curveAt(curve, 2 * Math.PI * share * (curve.turns ? curve.turns(s) : 1), s);

test("a rose with k = 5: five tips named tip 1 to tip 5, one crossing in the middle, nothing else", () => {
  const list = M.magicPoints(C.rose, 60, { k: 5 });
  assert.deepEqual(kind(list, "tip").map((m) => m.name), ["tip 1", "tip 2", "tip 3", "tip 4", "tip 5"]);
  kind(list, "tip").forEach((m, i) => assert.ok(near(m.share, i / 10)));
  assert.equal(kind(list, "cusp").length, 0);
  const crossings = kind(list, "crossing");
  assert.equal(crossings.length, 1);
  assert.ok(near(crossings[0].shares[0], 0.05) && near(crossings[0].shares[1], 0.15));
});
test("every tip of a rose is at radius 1 and a crossing's two places are the same point", () => {
  for (const k of [2, 3, 4, 5, 7]) {
    const list = M.magicPoints(C.rose, 120, { k });
    kind(list, "tip").forEach((m) => assert.ok(near(Math.hypot(at(C.rose, m.share, { k }).x, at(C.rose, m.share, { k }).y), 1)));
    kind(list, "crossing").forEach((m) => {
      const a = at(C.rose, m.shares[0], { k }), b = at(C.rose, m.shares[1], { k });
      assert.ok(near(a.x, b.x) && near(a.y, b.y), "k " + k);
    });
  }
});
test("a rose goes round twice for odd k, and has k tips then, 2k for even k", () => {
  assert.equal(kind(M.magicPoints(C.rose, 60, { k: 3 }), "tip").length, 3);
  assert.equal(kind(M.magicPoints(C.rose, 60, { k: 4 }), "tip").length, 8);
  assert.equal(M.magicPoints(C.rose, 60, { k: 2.5 }).filter((m) => m.kind === "tip").length, 0);
});
test("the odd rose does not cross itself where it runs over itself: one crossing, not hundreds", () => {
  for (const k of [3, 5, 7, 9]) assert.equal(kind(M.magicPoints(C.rose, 60, { k }), "crossing").length, 1, "k " + k);
});
test("an epicycloid has cusps and tips between them, a hypocycloid cusps only, an astroid four cusps", () => {
  const epi = M.magicPoints(C.epicycloid, 60, { lobes: 3 });
  assert.deepEqual([kind(epi, "cusp").length, kind(epi, "tip").length, kind(epi, "crossing").length], [3, 3, 0]);
  assert.ok(near(kind(epi, "cusp")[0].share, 0) && near(kind(epi, "tip")[0].share, 1 / 6));
  const hypo = M.magicPoints(C.hypocycloid, 60, { cusps: 5 });
  assert.deepEqual([kind(hypo, "cusp").length, kind(hypo, "tip").length], [5, 0]);
  assert.deepEqual(M.magicPoints(C.astroid, 60).map((m) => m.name), ["cusp 1", "cusp 2", "cusp 3", "cusp 4"]);
});
test("a cardioid has a tip and a cusp; a limacon's near end is a cusp only when loop is 1", () => {
  assert.deepEqual(M.magicPoints(C.cardioid, 60).map((m) => m.name), ["tip 1", "cusp 1"]);
  assert.deepEqual(M.magicPoints(C.limacon, 60, { loop: 1 }).map((m) => m.name), ["tip 1", "cusp 1"]);
  assert.deepEqual(M.magicPoints(C.limacon, 60, { loop: 0.5 }).map((m) => m.name), ["tip 1", "tip 2"]);
});
test("a limacon with an inner loop crosses itself once, the two places mirrored about the start", () => {
  const crossing = kind(M.magicPoints(C.limacon, 60, { loop: 1.5 }), "crossing");
  assert.equal(crossing.length, 1);
  assert.ok(near(crossing[0].shares[0] + crossing[0].shares[1], 1));
});
test("a Lissajous 3 and 2 has 10 tips and 7 crossings; 1 and 2 with no phase has one, at the start and half way", () => {
  const pretzel = M.magicPoints(C.lissajous, 60, { a: 3, b: 2, phase: 90 });
  assert.deepEqual([kind(pretzel, "tip").length, kind(pretzel, "crossing").length], [10, 7]);
  const eight = kind(M.magicPoints(C.lissajous, 60, { a: 1, b: 2, phase: 0 }), "crossing");
  assert.equal(eight.length, 1);
  assert.ok(near(eight[0].shares[0], 0) && near(eight[0].shares[1], 0.5));
});
test("a curve with no magic points says so: the spiral gives an empty list; a squircle has tips, a star cusps", () => {
  assert.deepEqual(M.magicPoints(C.archimedeanSpiral, 60, { turns: 3 }), []);
  assert.deepEqual(kind(M.magicPoints(C.superellipse, 60, { power: 4 }), "tip").length, 4);
  assert.deepEqual(kind(M.magicPoints(C.superellipse, 60, { power: 0.5 }), "cusp").length, 4);
  assert.deepEqual(M.magicPoints({ x: () => 0, y: () => 0 }, 10), []);
});
test("a crossing is the same crossing when Steps changes: its places do not move, only its nail does", () => {
  const a = kind(M.magicPoints(C.lissajous, 60, { a: 3, b: 2, phase: 90 }), "crossing");
  const b = kind(M.magicPoints(C.lissajous, 91, { a: 3, b: 2, phase: 90 }), "crossing");
  assert.deepEqual(a.map((m) => m.shares), b.map((m) => m.shares));
  assert.notDeepEqual(a.map((m) => m.index), b.map((m) => m.index));
});
test("at a Steps that is a multiple, every rose magic point is on a nail; at one that is not, most are not; Even spacing keeps it", () => {
  assert.ok(M.magicPoints(C.rose, 60, { k: 5 }).every((m) => m.onNail));
  assert.ok(M.magicPoints(C.rose, 60, { k: 5, evenSpacing: 1 }).every((m) => m.onNail));
  assert.ok(M.magicPoints(C.rose, 62, { k: 5 }).filter((m) => !m.onNail).length >= 4);
  const tip3 = M.magicPoints(C.rose, 60, { k: 5 }).find((m) => m.name === "tip 3");
  assert.equal(tip3.index, 12);
});
test("on an open curve a share of 1 is the last nail and does not wrap to the first", () => {
  const open = { r: (t) => t / (2 * Math.PI), open: true, magic: () => ({ tip: [1] }), crossings: false };
  assert.equal(M.magicPoints(open, 11, {})[0].index, 10);
});
test("curvePoints still gives the same points: the nails are where nailShares says", () => {
  const { shares, turns } = C.nailShares(C.rose, 24, { k: 5, evenSpacing: 0.5 });
  const points = C.curvePoints(C.rose, { x: 5, y: 7 }, 100, 24, { k: 5, evenSpacing: 0.5 });
  points.forEach((p, i) => { const here = at(C.rose, shares[i], { k: 5 }); assert.ok(near(p.x, 5 + 100 * here.x) && near(p.y, 7 + 100 * here.y)); });
  assert.equal(turns, 1);
  assert.equal(C.nailShares(C.archimedeanSpiral, 5, { turns: 3 }).shares.at(-1), 1);
});

console.log(passed + " magic point tests passed.");
