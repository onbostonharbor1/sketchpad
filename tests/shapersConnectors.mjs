/* tests/shapersConnectors.mjs
   ============================================================
   Tests for draw/shapers.js and draw/connectors.js
   ============================================================
   Both files are plain functions on arrays of points with no imports
   from the page, so they are tested here in Node, without a browser.
   Run: npm run test:shapers
   ============================================================ */

import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const S = await import(pathToFileURL(path.join(root, "draw/shapers.js")).href);
const C = await import(pathToFileURL(path.join(root, "draw/connectors.js")).href);
const K = await import(pathToFileURL(path.join(root, "draw/curves.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; }
  catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const P = (x, y, z) => (z === undefined ? { x, y } : { x, y, z });
const near = (a, b) => Math.abs(a - b) < 1e-9;
const xs = (pts) => pts.map((p) => Math.round(p.x * 1000) / 1000);

// ---------- shapers ----------
test("linePoints gives steps+1 points, ends included", () => {
  const pts = S.linePoints(P(0, 0), P(10, 0), 5);
  assert.deepEqual(xs(pts), [0, 2, 4, 6, 8, 10]);
});
test("every shaper keeps z", () => {
  const A = [P(0, 0, 7), P(10, 0, 7), P(10, 10, 7)];
  const all = [S.translated(A, 1, 1), S.rotated(A, P(0, 0), 30), S.scaled(A, P(0, 0), 2),
               S.mirrored(A, P(0, 0), P(0, 1)), S.resampled(A, 5), S.simplified(A, 0.1), S.respaced(A, 0.4, 0.5),
               S.linePoints(A[0], A[1], 3), S.arcPoints(P(0, 0, 7), 5, 0, 90, 3)];
  for (const pts of all) for (const p of pts) assert.equal(p.z, 7);
});
test("a Point stays a Point (class kept)", () => {
  class Pt { constructor(x, y) { this.x = x; this.y = y; } }
  const out = S.translated([new Pt(1, 2)], 1, 1);
  assert.ok(out[0] instanceof Pt);
  assert.equal(out[0].x, 2);
});
test("shapers never change their input", () => {
  const A = [P(0, 0), P(1, 0), P(2, 0)];
  const copy = JSON.stringify(A);
  S.reversed(A); S.rotated(A, P(0, 0), 90); S.rotateStart(A, 1); S.everyNth(A, 2);
  assert.equal(JSON.stringify(A), copy);
});
test("part, everyNth, rotateStart", () => {
  const A = [0, 1, 2, 3, 4, 5].map((x) => P(x, 0));
  assert.deepEqual(xs(S.part(A, 1, 3)), [1, 2]);
  assert.deepEqual(xs(S.part(A, -2)), [4, 5]);
  assert.deepEqual(xs(S.everyNth(A, 2)), [0, 2, 4]);
  assert.deepEqual(xs(S.everyNth(A, 0)), [0, 1, 2, 3, 4, 5]);        // 0 counts as 1
  assert.deepEqual(xs(S.rotateStart(A, 2)), [2, 3, 4, 5, 0, 1]);
  assert.deepEqual(xs(S.rotateStart(A, -1)), [5, 0, 1, 2, 3, 4]);
});
test("mirrored across the y axis", () => {
  const out = S.mirrored([P(3, 4)], P(0, 0), P(0, 1));
  assert.ok(near(out[0].x, -3) && near(out[0].y, 4));
});
// S15 (2026-12-04): respaced and spacingFractions.
test("spacingFractions at strength 0 is equal spacing, closed and open", () => {
  assert.deepEqual(S.spacingFractions(4, 0, 0.5, true), [0, 0.25, 0.5, 0.75]);
  assert.deepEqual(S.spacingFractions(3, 0, 0.5, false), [0, 0.5, 1]);
});
test("spacingFractions crowds points at the centre and spreads them opposite", () => {
  const f = S.spacingFractions(40, 0.6, 0.5, true);
  assert.equal(f.length, 40);
  assert.equal(f[0], 0);
  const gaps = f.map((u, k) => (k + 1 < f.length ? f[k + 1] : 1) - u);
  const nearCentre = gaps[19], nearStart = gaps[0];
  assert.ok(nearCentre < nearStart / 2, "closest at the centre: " + nearCentre + " vs " + nearStart);
  for (let k = 1; k < 20; k++) assert.ok(gaps[k] <= gaps[k - 1] + 1e-9, "gaps shrink smoothly toward the centre");
});
test("spacingFractions on an open path keeps both ends", () => {
  const f = S.spacingFractions(10, 0.5, 0.3, false);
  assert.equal(f[0], 0);
  assert.ok(near(f[9], 1));
});
test("respaced keeps the count and the points on the path", () => {
  const square = [P(0, 0), P(10, 0), P(10, 10), P(0, 10)];
  const ring = S.resampled([...square, P(0, 0)], 41).slice(0, 40);
  const out = S.respaced(ring, 0.5, 0.5, true);
  assert.equal(out.length, 40);
  for (const p of out) assert.ok(near(p.x, 0) || near(p.x, 10) || near(p.y, 0) || near(p.y, 10), "on the square: " + p.x + "," + p.y);
  const even = S.respaced(ring, 0, 0.5, true);
  for (let k = 0; k < 40; k++) assert.ok(near(even[k].x, ring[k].x) && near(even[k].y, ring[k].y), "strength 0 changes nothing");
});

test("resampled spaces points evenly along a bent path", () => {
  const out = S.resampled([P(0, 0), P(10, 0), P(10, 10)], 5);   // length 20, every 5
  assert.deepEqual(out.map((p) => [Math.round(p.x), Math.round(p.y)]), [[0, 0], [5, 0], [10, 0], [10, 5], [10, 10]]);
});
test("simplified drops points on a straight line, keeps a corner", () => {
  const out = S.simplified([P(0, 0), P(5, 0), P(10, 0), P(10, 10)], 0.1);
  assert.deepEqual(out.map((p) => [p.x, p.y]), [[0, 0], [10, 0], [10, 10]]);
});
test("empty arrays give empty arrays", () => {
  for (const f of [S.reversed, S.part, S.everyNth, S.rotateStart, S.simplified]) assert.deepEqual(f([]), []);
});

test("inside and outside a square; a shape of two points has no inside", () => {
  const square = [P(0, 0), P(10, 0), P(10, 10), P(0, 10)];
  const pts = [P(5, 5), P(15, 5), P(-1, 3), P(9, 9)];
  assert.deepEqual(S.inside(pts, square).map((p) => p.x), [5, 9]);
  assert.deepEqual(S.outside(pts, square).map((p) => p.x), [15, -1]);
  assert.equal(S.isInside(P(1, 1), [P(0, 0), P(5, 5)]), false);
});
test("inside a concave shape (an L)", () => {
  const L = [P(0, 0), P(10, 0), P(10, 4), P(4, 4), P(4, 10), P(0, 10)];
  assert.equal(S.isInside(P(2, 8), L), true);
  assert.equal(S.isInside(P(8, 8), L), false);
});

// ---------- connectors ----------
test("pairwise joins i to i", () => {
  const A = S.linePoints(P(0, 0), P(0, 10), 2), B = S.linePoints(P(10, 0), P(10, 10), 2);
  const pairs = C.pairwise(A, B);
  assert.equal(pairs.length, 3);
  assert.equal(pairs[1][0], A[1]);
  assert.equal(pairs[1][1], B[1]);
});
test("pairwise with unequal arms: stops at the shorter, or spreads", () => {
  const A = S.linePoints(P(0, 0), P(0, 10), 4), B = S.linePoints(P(10, 0), P(10, 10), 2);   // 5 and 3
  assert.equal(C.pairwise(A, B).length, 3);
  const spread = C.pairwise(A, B, { spread: true });
  assert.equal(spread.length, 5);
  assert.equal(spread[4][1], B[2]);                     // last joins last
});
test("pairwise offset stops or wraps", () => {
  const A = [0, 1, 2].map((x) => P(x, 0)), B = [0, 1, 2].map((x) => P(x, 9));
  assert.equal(C.pairwise(A, B, { offset: 1 }).length, 2);
  assert.equal(C.pairwise(A, B, { offset: 1, wrap: true }).length, 3);
  assert.equal(C.pairwise(A, B, { offset: 1, wrap: true })[2][1], B[0]);
});
test("a rule reads as a line: pairwise(part(A), reversed(B))", () => {
  const A = [0, 1, 2, 3].map((x) => P(x, 0)), B = [0, 1, 2, 3].map((x) => P(x, 9));
  const pairs = C.pairwise(S.part(A, 0, 2), S.reversed(B));
  assert.deepEqual(pairs.map(([a, b]) => [a.x, b.x]), [[0, 3], [1, 2]]);
});
test("corner: steps+1 lines, first from a, last to b", () => {
  const pairs = C.corner(P(0, 0), P(0, 10), P(10, 10), 10);
  assert.equal(pairs.length, 11);
  assert.deepEqual([pairs[0][0].x, pairs[0][0].y], [0, 0]);
  assert.deepEqual([pairs[10][1].x, pairs[10][1].y], [10, 10]);
});
test("chords wrap or stop", () => {
  const pts = [0, 1, 2, 3].map((x) => P(x, 0));
  assert.equal(C.chords(pts, { skip: 1 }).length, 4);
  assert.equal(C.chords(pts, { skip: 1, wrap: false }).length, 3);
});
test("timesTable leaves out a point joined to itself; negative factors wrap", () => {
  const pts = S.arcPoints(P(0, 0), 10, 0, 350, 35);   // 36 points
  assert.equal(C.timesTable(pts, { factor: 1 }).length, 0);
  assert.ok(C.timesTable(pts, { factor: -2 }).length > 0);
});
test("allPairs: n(n-1)/2 lines", () => {
  assert.equal(C.allPairs([0, 1, 2, 3, 4].map((x) => P(x, 0))).length, 10);
});
test("polyline and close", () => {
  const pts = [0, 1, 2].map((x) => P(x, 0));
  assert.equal(C.polyline(pts).length, 2);
  assert.equal(C.polyline(pts, { close: true }).length, 3);
});
test("mesh joins right and down; ragged rows join as far as both go", () => {
  const rows = [[P(0, 0), P(1, 0), P(2, 0)], [P(0, 1), P(1, 1)]];
  assert.equal(C.mesh(rows).length, 2 + 2 + 1);        // row 1: 2 across, 2 down; row 2: 1 across
});
test("connectors never throw on empty arrays", () => {
  for (const f of [C.pairwise, C.chords, C.growingChords, C.timesTable, C.allPairs, C.polyline]) f([], []);
  C.mesh([]);
});

// ---------- curves and shapes (draw/curves.js) ----------
test("every curve and shape gives n points, finite, within about r of the centre", () => {
  const c = { x: 300, y: 300 };
  for (const name of Object.keys(K).filter((k) => k.endsWith("Points"))) {
    const pts = K[name](c, 100, 60, {});
    assert.equal(pts.length, 60, name);
    for (const p of pts) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), name + " gives a number");
      assert.ok(Math.hypot(p.x - c.x, p.y - c.y) <= 100 * 1.5 + 1e-9, name + " stays near r");
    }
  }
});
test("a circle-like curve reaches r: the ellipse's first point is r to the right", () => {
  const pts = K.ellipsePoints({ x: 0, y: 0 }, 50, 8, { ratio: 1 });
  assert.ok(near(pts[0].x, 50) && near(pts[0].y, 0));
});
test("a rose with k = 4 has 8 petals: 8 points at full length over a fine ring", () => {
  const pts = K.rosePoints({ x: 0, y: 0 }, 1, 800, { k: 4 });
  const tips = pts.filter((p) => Math.hypot(p.x, p.y) > 0.9999).length;
  assert.equal(tips, 8);
});
test("the polygon's points start at its top corner and lie on its sides", () => {
  const pts = K.polygonPoints({ x: 0, y: 0 }, 10, 12, { sides: 4 });
  assert.ok(near(pts[0].x, 0) && near(pts[0].y, -10));
  assert.equal(pts.length, 12);
});
test("odd settings are not refused (rose k = 0, superellipse power 0.2)", () => {
  assert.equal(K.rosePoints({ x: 0, y: 0 }, 10, 20, { k: 0 }).length, 20);
  assert.equal(K.superellipsePoints({ x: 0, y: 0 }, 10, 20, { power: 0.2 }).length, 20);
});

console.log((process.exitCode ? "FAILED. " : "") + passed + " shaper, connector and curve tests passed.");
