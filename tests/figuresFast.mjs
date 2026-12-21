// tests/figuresFast.mjs
// ============================================================
// Fast Figures tests (17 December): the figure data, the saved-file
// format check, the weld data and the weld solver. Pure Node, no
// browser, no servers. Runs in a few seconds.
//   npm run test:figures-fast
// Containers are NOT here: they have their own tests (test:containers).
// Browser checks of Figures and templates: test:figures.
// ============================================================

import assert from "node:assert/strict";
import { createEmptyFigure, checkFigureFormat, upgradeFigureV1 } from "../ui/figures/figureModel.js";
import { weldIsMet, createOrJoinWeld, weldOf, unmetWelds, removeFromWeld } from "../ui/figures/figureWeldModel.js";
import { solveWelds } from "../ui/figures/figureSolver.js";

const cases = [];
const test = (name, fn) => cases.push({ name, fn });
// Build 503: the format check refuses what could not be read again: a bad activeLayer, a null entry,
// objectVersion 0, a transform without tx and ty, a stretch that flattens (determinant 0), a drawOrder
// that leaves out a layer, a bad point number, handle or coordinate, and a weld member that names a
// layer that does not exist (counted once) or a point twice (counted once).
test("invalid references, incomplete transforms and singular maps cannot be saved", () => {
  const f = createEmptyFigure("bad");
  assert.ok(checkFigureFormat({ ...f, activeLayer: -2 }).length);
  for (const key of ["points", "welds", "layers"]) assert.ok(checkFigureFormat({ ...f, [key]: [null] }).length);
  f.layers.push({
    id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true,
    params: { points: [{ x: 0, y: 0 }, { x: 1, y: 2 }] },
    transform: { angle: 0, tx: 0, ty: 0 }
  });
  f.drawOrder = [0];
  f.nextPoint = 2;
  f.points = [{ kind: "handle", h: 0, x: 1, y: 2, n: 1, layer: 0 }];
  assert.deepEqual(checkFigureFormat(f), []);
  const flattening = { a: 1, b: 2, c: 2, d: 4 };                       // a*d - b*c = 0
  for (const change of [{ objectVersion: 0 }, { transform: { angle: 0 } }, { transform: { angle: 0, tx: 0, ty: 0, m: flattening } }]) {
    assert.ok(checkFigureFormat({ ...f, layers: [{ ...f.layers[0], ...change }] }).length, JSON.stringify(change));
  }
  assert.ok(checkFigureFormat({ ...f, drawOrder: [] }).length);
  for (const change of [{ n: -1 }, { h: -8 }, { x: Infinity }]) {
    assert.ok(checkFigureFormat({ ...f, points: [{ ...f.points[0], ...change }] }).length, JSON.stringify(change));
  }
  f.welds = [{ members: [{ n: 1, layer: 0 }, { n: 1, layer: 99 }] }];
  assert.equal(checkFigureFormat(f).length, 2);
});

// A weld is met only when every pair of its points is within the tolerance (0.5 px here).
test("realised weld spread uses every pair", () => {
  const points = [0, 0.3, -0.3].map((x, n) => ({ x, y: 0, n }));
  const met = () => weldIsMet({ points }, { members: points });
  assert.equal(met(), false, "0.3 and -0.3 are 0.6 apart");
  points.pop();
  for (const x of [0.49, 0.5, 0.51]) {
    points[1].x = x;
    assert.equal(met(), x <= 0.5, "x " + x);
  }
});

// The solver: a weld naming a point that is not there is broken; a negative tolerance, or two pulls on
// one point, are mistakes in the caller and throw.
test("missing members break a weld and invalid pulls are refused", () => {
  const model = { points: new Map([[1, { x: 0, y: 0 }]]), welds: [[1, 2]] };
  assert.deepEqual(solveWelds(model).broken, [0]);
  assert.throws(() => solveWelds(model, { tolerance: -1 }));
  assert.throws(() => solveWelds({ ...model, pulls: [{ id: 1, x: 1, y: 0 }, { id: 1, x: 2, y: 0 }] }));
});

// A figure with two points on different layers, not yet welded.
const twoPoints = () => {
  const f = createEmptyFigure("t");
  f.points = [{ n: 1, x: 10, y: 10, layer: 0 }, { n: 2, x: 10, y: 10, layer: 1 }];
  f.nextPoint = 3;
  return f;
};

test("a new figure has the saved-file layout and passes the format check", () => {
  assert.deepEqual(checkFigureFormat(createEmptyFigure("new")), []);
});

test("the format check reports a wrong units value", () => {
  const f = createEmptyFigure("bad"); f.units = "mm";
  assert.ok(checkFigureFormat(f).some((p) => /units/.test(p)));
});

test("the format check reports a missing nail", () => {
  const f = createEmptyFigure("bad"); f.nail = null;
  assert.ok(checkFigureFormat(f).some((p) => /nail/.test(p)));
});

test("an old figure without format fields is upgraded and then passes", () => {
  const f = createEmptyFigure("old");
  delete f.format; delete f.createdBy; delete f.units;
  const up = upgradeFigureV1(f);
  assert.deepEqual(checkFigureFormat(up), []);
});

test("nextPoint must be a whole number of at least 1", () => {
  const f = createEmptyFigure("bad"); f.nextPoint = 0;
  assert.ok(checkFigureFormat(f).some((p) => /nextPoint/.test(p)));
});

test("a weld joins two points and both are found in it", () => {
  const f = twoPoints();
  const w = createOrJoinWeld(f, 1, 2);
  assert.equal(f.welds.length, 1);
  assert.equal(weldOf(f, 1), w);
  assert.equal(weldOf(f, 2), w);
});

test("welding a point already in a weld merges the two groups", () => {
  const f = twoPoints();
  f.points.push({ n: 3, x: 50, y: 50, layer: 0 }, { n: 4, x: 50, y: 50, layer: 1 });
  createOrJoinWeld(f, 1, 2);
  createOrJoinWeld(f, 3, 4);
  createOrJoinWeld(f, 2, 3);
  assert.equal(f.welds.length, 1);
  assert.equal(f.welds[0].members.length, 4);
});

test("a weld whose points are apart is reported as unmet", () => {
  const f = twoPoints();
  createOrJoinWeld(f, 1, 2);
  f.points[1].x = 40;
  assert.equal(unmetWelds(f).size, 1);
});

test("a weld whose points coincide is met", () => {
  const f = twoPoints();
  createOrJoinWeld(f, 1, 2);
  assert.equal(unmetWelds(f).size, 0);
});

test("removing a point from a two-point weld dissolves the weld", () => {
  const f = twoPoints();
  createOrJoinWeld(f, 1, 2);
  assert.equal(removeFromWeld(f, 1), true);
  assert.equal(f.welds.length, 0);
});

test("the solver moves a welded point onto its fixed partner", () => {
  // a is fixed (an anchor); the solver walks the weld and moves b onto a.
  const model = { points: new Map([["a", { x: 0, y: 0, fixed: true }], ["b", { x: 3, y: 4 }]]), welds: [["a", "b"]] };
  const { points, broken } = solveWelds(model);
  const a = points.get("a"), b = points.get("b");
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-6, "welded points differ");
  assert.equal(broken.length, 0);
});

test("the solver does not change the caller's points", () => {
  const pts = new Map([["a", { x: 0, y: 0 }], ["b", { x: 3, y: 4 }]]);
  solveWelds({ points: pts, welds: [["a", "b"]] });
  assert.deepEqual(pts.get("b"), { x: 3, y: 4 });
});

// Background guides were once one name; upgrading makes a list, and leaves out none.
test("upgrade preserves single and multiple guides as arrays and omits off", () => {
  const figure = createEmptyFigure("guides");
  figure.layers = ["circle", ["circle", "axes"], false].map((guides) => ({ params: { guides } }));
  upgradeFigureV1(figure);
  assert.deepEqual(figure.layers.map((l) => l.params.guides), [["circle"], ["circle", "axes"], undefined]);
});

let failed = 0;
const started = Date.now();
for (const c of cases) {
  try { c.fn(); console.log("ok   " + c.name); }
  catch (e) { failed++; console.log("FAIL " + c.name + "\n     " + String(e.message).split("\n").slice(0, 4).join("\n     ")); }
}
console.log(`${cases.length - failed} of ${cases.length} passed in ${((Date.now() - started) / 1000).toFixed(2)} s`);
process.exitCode = failed ? 1 : 0;
