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
               S.mirrored(A, P(0, 0), P(0, 1)), S.resampled(A, 5), S.simplified(A, 0.1),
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
test("allPairs: defaults and an empty options object give every pair, closed or not", () => {
  const pts = Array.from({ length: 12 }, (_, x) => P(x, 0));
  assert.deepEqual(C.allPairs(pts, {}), C.allPairs(pts));
  assert.deepEqual(C.allPairs(pts, { least: 1, greatest: 0, closed: true }), C.allPairs(pts));
});
test("allPairs: gap counts, closed list (shorter way round) and open list (plain difference)", () => {
  const pts = Array.from({ length: 120 }, (_, x) => P(x, 0));
  assert.equal(C.allPairs(pts, { least: 10, closed: true }).length, 7140 - 9 * 120);
  assert.equal(C.allPairs(pts, { greatest: 10, closed: true }).length, 10 * 120);
  assert.equal(C.allPairs(pts, { least: 50, closed: true }).length, 10 * 120 + 60);
  assert.equal(C.allPairs(pts, { least: 10 }).length, 7140 - (9 * 120 - 45));
  assert.equal(C.allPairs(pts, { greatest: 10 }).length, 10 * 120 - 55);
  const first = C.allPairs(pts, { greatest: 1, closed: true });
  assert.ok(first.some(([a, b]) => a.x === 0 && b.x === 119));   // first and last are 1 apart on a closed list
  assert.ok(!C.allPairs(pts, { greatest: 1 }).some(([a, b]) => a.x === 0 && b.x === 119));
});
test("allPairs: least above greatest gives no lines", () => {
  const pts = Array.from({ length: 30 }, (_, x) => P(x, 0));
  assert.equal(C.allPairs(pts, { least: 11, greatest: 10 }).length, 0);
  assert.equal(C.allPairs(pts, { least: 11, greatest: 10, closed: true }).length, 0);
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
  for (const name of Object.keys(K).filter((k) => k.endsWith("Points") && k !== "curvePoints")) {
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

// ---------- variation and spacing ----------
const ring = (n, r) => Array.from({ length: n }, (_, i) => P(r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n)));
test("wavedRadial moves points only along the line from the centre, by at most amp", () => {
  const out = S.wavedRadial(ring(40, 100), P(0, 0), 5, 3);
  out.forEach((p, i) => {
    const d = Math.hypot(p.x, p.y);
    assert.ok(Math.abs(d - 100) <= 5 + 1e-9);
    const a = Math.atan2(ring(40, 100)[i].y, ring(40, 100)[i].x);
    assert.ok(near(Math.atan2(p.y, p.x), a));
  });
});
test("wavedRadial with amp 0 changes nothing, and the input is not changed", () => {
  const A = ring(10, 50);
  const before = JSON.stringify(A);
  assert.equal(JSON.stringify(S.wavedRadial(A, P(0, 0), 0, 2)), before);
  S.wavedRadial(A, P(0, 0), 9, 2);
  assert.equal(JSON.stringify(A), before);
});
test("wavedAlong keeps a straight line straight", () => {
  const out = S.wavedAlong(S.linePoints(P(0, 0), P(100, 0), 20), 3, 2);
  for (const p of out) assert.ok(near(p.y, 0));
  assert.ok(out.some((p, i) => Math.abs(p.x - i * 5) > 0.5));
});
test("smoothNoised: same seed same result, different seed different, sideways only, within amp", () => {
  const line = S.linePoints(P(0, 0), P(100, 0), 50);
  const a = S.smoothNoised(line, 4, 7, 5);
  const b = S.smoothNoised(line, 4, 7, 5);
  const c = S.smoothNoised(line, 4, 8, 5);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  a.forEach((p, i) => { assert.ok(near(p.x, line[i].x)); assert.ok(Math.abs(p.y) <= 4 + 1e-9); });
});
test("smoothNoised neighbours move together (smooth, not jitter)", () => {
  const line = S.linePoints(P(0, 0), P(100, 0), 100);
  const out = S.smoothNoised(line, 6, 3, 10);
  for (let i = 1; i < out.length; i++) assert.ok(Math.abs(out[i].y - out[i - 1].y) < 2.5);
});
test("makeRandom: same seed same numbers, all from 0 up to 1", () => {
  const r1 = S.makeRandom(4), r2 = S.makeRandom(4);
  for (let i = 0; i < 50; i++) { const v = r1(); assert.equal(v, r2()); assert.ok(v >= 0 && v < 1); }
});
test("spacedAtLeast: no two kept points closer than the minimum, the first kept, order kept", () => {
  const out = S.spacedAtLeast(ring(200, 100), 10);
  assert.deepEqual(out[0], ring(200, 100)[0]);
  assert.equal(S.closePairs(out, 10).length, 0);
  assert.ok(out.length < 200 && out.length > 30);
});
test("spacedAtLeast also thins two parts of a curve that pass close together", () => {
  const A = [P(0, 0), P(50, 0), P(100, 0), P(2, 1), P(50, 50)];
  const out = S.spacedAtLeast(A, 5);
  assert.deepEqual(out.map((p) => [p.x, p.y]), [[0, 0], [50, 0], [100, 0], [50, 50]]);
});
test("closePairs lists the pairs and nothing else", () => {
  assert.deepEqual(S.closePairs([P(0, 0), P(1, 0), P(50, 0), P(50.5, 0)], 2), [[0, 1], [2, 3]]);
  assert.deepEqual(S.closePairs([], 2), []);
});
test("odd settings are not refused (empty array, minDist 0)", () => {
  assert.deepEqual(S.spacedAtLeast([], 5), []);
  assert.equal(S.spacedAtLeast([P(0, 0), P(0, 0)], 0).length, 2);
  assert.deepEqual(S.smoothNoised([], 3, 1, 4), []);
  assert.deepEqual(S.wavedAlong([P(1, 1)], 3, 1), [P(1, 1)]);
});

test("jittered: seeded, amount 0 changes nothing, no point moves more than amount", () => {
  const A = ring(200, 100);
  const a = S.jittered(A, 3, "xy", 5, true);
  assert.deepEqual(a, S.jittered(A, 3, "xy", 5, true));
  assert.notDeepEqual(a, S.jittered(A, 3, "xy", 6, true));
  assert.deepEqual(S.jittered(A, 0, "xy", 5, true), A);
  a.forEach((p, i) => { assert.ok(Math.abs(p.x - A[i].x) <= 3 + 1e-9); assert.ok(Math.abs(p.y - A[i].y) <= 3 + 1e-9); });
});
test("jittered: tangent moves along the path, radial across it, on a straight line", () => {
  const line = S.linePoints(P(0, 0), P(100, 0), 20);
  S.jittered(line, 4, "tangent", 2, false).forEach((p) => assert.ok(near(p.y, 0)));
  S.jittered(line, 4, "radial", 2, false).forEach((p, i) => assert.ok(near(p.x, line[i].x)));
});
test("jittered: a closed loop's first point has the last point as its neighbour, an open path's does not", () => {
  const A = ring(8, 100);                                    // point 0 is at (100, 0); on the loop the path runs straight up there
  const closedOut = S.jittered(A, 5, "tangent", 3, true);
  const openOut = S.jittered(A, 5, "tangent", 3, false);
  assert.ok(near(closedOut[0].x, 100));
  assert.ok(!near(openOut[0].x, 100));
});
test("jittered smooth: seeded, across the path, never more than amount, neighbours move together", () => {
  const A = ring(200, 100);
  const a = S.jittered(A, 3, "smooth", 5, true, 4);
  assert.deepEqual(a, S.jittered(A, 3, "smooth", 5, true, 4));
  assert.notDeepEqual(a, S.jittered(A, 3, "smooth", 6, true, 4));
  assert.deepEqual(S.jittered(A, 0, "smooth", 5, true, 4), A);
  a.forEach((p, i) => { assert.ok(Math.abs(Math.hypot(p.x, p.y) - Math.hypot(A[i].x, A[i].y)) <= 3 + 1e-6); });
  const offsets = a.map((p) => Math.hypot(p.x, p.y) - 100);
  for (let i = 1; i < offsets.length; i++) assert.ok(Math.abs(offsets[i] - offsets[i - 1]) < 0.3, "a step of " + (offsets[i] - offsets[i - 1]) + " at " + i);
  assert.ok(Math.abs(offsets[0] - offsets[offsets.length - 1]) < 0.3, "the end meets the start");
});
test("jittered smooth: the same wobbles on a straight line move it across, and detail sets how many", () => {
  const line = S.linePoints(P(0, 0), P(100, 0), 100);
  const out = S.jittered(line, 4, "smooth", 2, false, 5);
  out.forEach((p, i) => assert.ok(near(p.x, line[i].x)));
  const turns = (list) => { let n = 0; for (let i = 2; i < list.length; i++) if ((list[i].y - list[i - 1].y) * (list[i - 1].y - list[i - 2].y) < 0) n++; return n; };
  assert.ok(turns(S.jittered(line, 4, "smooth", 2, false, 12)) > turns(S.jittered(line, 4, "smooth", 2, false, 2)));
});
test("jittered bell: uniform is the default, a bell curve keeps most points nearer and none past the amount", () => {
  const A = ring(2000, 100);
  assert.deepEqual(S.jittered(A, 3, "xy", 5, true, 4, "uniform"), S.jittered(A, 3, "xy", 5, true));
  const bell = S.jittered(A, 3, "xy", 5, true, 4, "bell");
  assert.deepEqual(bell, S.jittered(A, 3, "xy", 5, true, 4, "bell"));
  assert.notDeepEqual(bell, S.jittered(A, 3, "xy", 5, true));
  const meanMove = (list) => list.reduce((sum, p, i) => sum + Math.abs(p.x - A[i].x), 0) / list.length;
  bell.forEach((p, i) => assert.ok(Math.abs(p.x - A[i].x) <= 3 + 1e-9 && Math.abs(p.y - A[i].y) <= 3 + 1e-9));
  assert.ok(meanMove(bell) < 0.7 * meanMove(S.jittered(A, 3, "xy", 5, true)));
  assert.ok(Math.max(...bell.map((p, i) => Math.abs(p.x - A[i].x))) > 2, "an occasional point still strays");
  S.jittered(A, 3, "smooth", 5, true, 4, "bell").forEach((p, i) => assert.ok(Math.abs(Math.hypot(p.x, p.y) - 100) <= 3 + 1e-6));
});
test("pulledToward: a point moves toward the centre, more when nearer, and not at or past the radius", () => {
  const out = S.pulledToward([P(10, 0), P(50, 0), P(100, 0), P(150, 0)], P(0, 0), 0.5, 100);
  assert.ok(out[0].x < 10 && out[0].x > 0);
  assert.ok(out[1].x < 50 && out[1].x > 0);
  assert.ok(10 - out[0].x > 0 && (10 - out[0].x) / 10 > (50 - out[1].x) / 50);
  assert.equal(out[2].x, 100);
  assert.equal(out[3].x, 150);
});

test("pulledToward: a strength of 1 does not carry a point past the centre; negative pushes away; 0 changes nothing", () => {
  assert.ok(S.pulledToward([P(1, 0)], P(0, 0), 1, 100)[0].x >= 0);
  assert.ok(S.pulledToward([P(10, 0)], P(0, 0), -0.5, 100)[0].x > 10);
  assert.deepEqual(S.pulledToward([P(10, 5)], P(0, 0), 0, 100), [P(10, 5)]);
});

test("pulledToward: depends only on where a point is: the same place in two lists moves the same way; z rides along", () => {
  const a = S.pulledToward([P(3, 4), P(30, 40)], P(20, 20), 0.6, 80);
  const b = S.pulledToward([P(30, 40), P(9, 9), P(3, 4)], P(20, 20), 0.6, 80);
  assert.deepEqual(a[0], b[2]);
  assert.deepEqual(a[1], b[0]);
  assert.equal(S.pulledToward([P(3, 4, 7)], P(20, 20), 0.6, 80)[0].z, 7);
});

test("pulledToward: the input is not changed", () => {
  const pts = [P(3, 4)];
  S.pulledToward(pts, P(20, 20), 0.6, 80);
  assert.deepEqual(pts, [P(3, 4)]);
});

test("biased: 0 gives the points unchanged; a bias moves them along the path, not off it", () => {
  const A = ring(60, 100);
  assert.deepEqual(S.biased(A, 0, true), A);
  const out = S.biased(A, 0.2, true);
  assert.equal(out.length, A.length);
  out.forEach((p) => assert.ok(Math.abs(Math.hypot(p.x, p.y) - 100) < 1.2));
  assert.deepEqual(out[0], A[0]);
});
test("biased: a positive bias crowds the points toward the start, a negative one toward the end", () => {
  const line = S.linePoints(P(0, 0), P(100, 0), 20);
  const up = S.biased(line, 0.25, false), down = S.biased(line, -0.1, false);
  assert.ok(up[10].x < line[10].x);
  assert.ok(down[10].x > line[10].x);
  assert.ok(near(up[20].x, 100) && near(up[0].x, 0));
});

console.log((process.exitCode ? "FAILED. " : "") + passed + " shaper, connector and curve tests passed.");
