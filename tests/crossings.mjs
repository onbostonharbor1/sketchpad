/* tests/crossings.mjs
   ============================================================
   Tests for draw/crossings.js (Node only, no browser)
   ============================================================
   Two lines, two rings, a layer crossing itself, a stitched layer, the
   filters, the order and the angle.
   Run: npm run test:crossings
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const C = await import(pathToFileURL(path.join(root, "draw/crossings.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const P = (x, y) => ({ x, y });
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol;
const ring = (n, r, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => P(cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)));

test("two lines crossing square on: one entry, with both layers, the place and a 90 degree angle", () => {
  const set = C.crossingSet([{ name: "A", points: [P(0, 0), P(10, 0)] }, { name: "B", points: [P(5, -5), P(5, 5)] }]);
  assert.equal(set.length, 1);
  assert.deepEqual(set[0].layers, ["A", "B"]);
  assert.ok(near(set[0].x, 5) && near(set[0].y, 0) && near(set[0].angle, 90));
  assert.ok(near(set[0].along[0], 0.5) && near(set[0].along[1], 0.5));
});
test("the angle is the acute one, whichever way the lines run", () => {
  assert.ok(near(C.crossingAngle(P(0, 0), P(10, 0), P(0, 0), P(10, 10)), 45));
  assert.ok(near(C.crossingAngle(P(0, 0), P(10, 0), P(10, 10), P(0, 0)), 45));
  assert.ok(near(C.crossingAngle(P(0, 0), P(10, 0), P(5, 1), P(25, 1)), 0));
  assert.equal(C.crossingAngle(P(1, 1), P(1, 1), P(0, 0), P(1, 0)), 0);
});
test("two rings, offset, cross twice; the list is the same whichever order the layers are given in, but for the names", () => {
  const A = { name: "A", points: ring(120, 100), closed: true }, B = { name: "B", points: ring(120, 100, 60, 0), closed: true };
  const ab = C.crossingSet([A, B]), ba = C.crossingSet([B, A]);
  assert.equal(ab.length, 2);
  assert.equal(ba.length, 2);
  assert.ok(ab.every((e) => near(e.x, 30, 0.5)));
  assert.deepEqual(ab.map((e) => e.layers), [["A", "B"], ["A", "B"]]);
  assert.deepEqual(ba.map((e) => e.layers), [["B", "A"], ["B", "A"]]);
});
test("the same layers always give the same list", () => {
  const A = { name: "A", points: ring(90, 100), closed: true }, B = { name: "B", points: ring(90, 100, 40, 20), closed: true };
  assert.deepEqual(C.crossingSet([A, B]), C.crossingSet([A, B]));
});
test("one layer crosses itself: a figure of eight has one crossing, in self mode by default", () => {
  const eight = Array.from({ length: 200 }, (_, i) => { const t = 2 * Math.PI * (i + 0.37) / 200; return P(100 * Math.sin(t), 50 * Math.sin(2 * t)); });
  const set = C.crossingSet([{ name: "eight", points: eight, closed: true }]);
  assert.equal(set.length, 1);
  assert.deepEqual(set[0].layers, ["eight", "eight"]);
  assert.ok(near(set[0].x, 0, 0.5) && near(set[0].y, 0, 0.5));
});
test("between mode leaves out a layer's own crossings; both mode keeps them", () => {
  const eight = Array.from({ length: 200 }, (_, i) => { const t = 2 * Math.PI * (i + 0.37) / 200; return P(100 * Math.sin(t), 50 * Math.sin(2 * t)); });
  const layers = [{ name: "eight", points: eight, closed: true }, { name: "line", points: [P(-150, 20), P(150, 20)] }];
  assert.ok(C.crossingSet(layers).every((e) => e.layers[0] !== e.layers[1]));
  assert.ok(C.crossingSet(layers, { mode: "both" }).length > C.crossingSet(layers).length);
});
test("a stitched layer: its strings are separate lines, and the crossings are where strings cross", () => {
  const strings = [[P(0, 0), P(10, 10)], [P(0, 10), P(10, 0)], [P(20, 0), P(30, 10)]];
  const set = C.crossingSet([{ name: "stitch", paths: strings }]);
  assert.equal(set.length, 1);
  assert.deepEqual([set[0].a.path, set[0].b.path], [0, 1]);
  assert.ok(near(set[0].angle, 90));
});
test("keep and the helpers choose crossings: angle, pair of layers, box", () => {
  const A = { name: "A", points: [P(0, 0), P(100, 0)] };
  const B = { name: "B", points: [P(20, -10), P(20, 10)] };           // square on, at x 20
  const D = { name: "D", points: [P(60, -1), P(90, 1)] };             // shallow, at x 75
  const all = C.crossingSet([A, B, D]);
  assert.equal(all.length, 2);
  assert.equal(C.crossingSet([A, B, D], { keep: C.crossingsAbove(45) }).length, 1);
  assert.equal(C.crossingSet([A, B, D], { keep: C.crossingsBetween("D", "A") }).length, 1);
  assert.equal(C.crossingsWhere(all, C.crossingsInside(0, -5, 50, 5)).length, 1);
  assert.deepEqual(C.crossingPoints(all).map((p) => Object.keys(p)), [["x", "y"], ["x", "y"]]);
});
test("nothing to cross gives an empty list", () => {
  assert.deepEqual(C.crossingSet([]), []);
  assert.deepEqual(C.crossingSet([{ name: "A", points: [] }, { name: "B", points: [P(0, 0)] }]), []);
});

console.log(passed + " crossings tests passed.");
