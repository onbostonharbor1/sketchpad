// tests/containers.mjs
// ============================================================
// Tests for containers (17 December): the format check for a figure
// that holds a container, and the nested solver (inside first, then
// outside, a container a rigid frame from outside).
// Pure Node, no browser. Run: npm run test:containers
// ============================================================

import assert from "node:assert/strict";
import { solveNested } from "../common/solveNested.js";   // kept, not used by the app (20 December)
import { checkFigureFormat } from "../ui/figures/figureModel.js";

const at = (x, y, extra = {}) => ({ x, y, ...extra });
const same = (a, b, tol = 1e-6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;
const cases = [];
const test = (name, fn) => cases.push({ name, fn });

const plainFigure = () => ({
  format: 1, createdBy: "sketchpad-v1", name: "inner", category: null, units: "px",
  scale: null, nail: { diameter: 2, clearance: 3 }, nextPoint: 1, points: [],
  layers: [{ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch",
             includeInOutput: true, visible: true, color: "#000", params: {points:[at(0,0),at(10,10)]},
             transform: { angle: 0, tx: 0, ty: 0 } }],
  drawOrder: [0], activeLayer: 0,
});

test("a figure with a container passes the format check", () => {
  const outer = plainFigure();
  outer.layers.push({ kind: "container", id: "container", lid: "L2", objectVersion: 1,
    role: "stitch", includeInOutput: true, visible: true, color: "#000", params: {},
    transform: { angle: 0, tx: 0, ty: 0 }, sealed: true, figure: plainFigure() });
  outer.drawOrder = [1, 0];
  const problems = checkFigureFormat(outer);
  assert.deepEqual(problems, [], "problems: " + problems.join("; "));
  outer.layers[1].role = "template";
  outer.layers[1].letter = "a";
  assert.deepEqual(checkFigureFormat(outer), []);
  outer.layers[1].role = "guide";
  assert.ok(checkFigureFormat(outer).some(s=>s.includes("invalid container role")));
});

test("a container without its figure is reported", () => {
  const outer = plainFigure();
  outer.layers.push({ kind: "container", id: "container", lid: "L2", objectVersion: 1,
    role: "stitch", includeInOutput: true, visible: true, color: "#000", params: {},
    transform: { angle: 0, tx: 0, ty: 0 } });
  outer.drawOrder = [1, 0];
  assert.ok(checkFigureFormat(outer).some((p) => /container has no figure/.test(p)));
});

test("a problem inside a container is reported with the container's layer", () => {
  const outer = plainFigure();
  const inner = plainFigure();
  inner.units = "inches";
  outer.layers.push({ kind: "container", id: "container", lid: "L2", objectVersion: 1,
    role: "stitch", includeInOutput: true, visible: true, color: "#000", params: {},
    transform: { angle: 0, tx: 0, ty: 0 }, sealed: true, figure: inner });
  outer.drawOrder = [1, 0];
  const problems = checkFigureFormat(outer);
  assert.ok(problems.some((p) => /layer 2: container: units/.test(p)), problems.join("; "));
});

test("inside is solved first: an inner pull moves the outer point welded to the container", () => {
  // Inner: A (pulled to 50,0) welded to B. Outer: P welded to B's port.
  const inner = { points: new Map([["A", at(0, 0)], ["B", at(10, 0)]]),
                  welds: [["A", "B"]], pulls: [{ id: "A", x: 50, y: 0 }] };
  const outer = { points: new Map([["P", at(10, 0)]]), welds: [] };
  const r = solveNested(outer, [{ inner, ports: new Map([["P", "B"]]) }]);
  assert.ok(same(r.points.get("P"), { x: 50, y: 0 }), "the outer point follows the inside");
  assert.deepEqual(r.innerBroken, [[]]);
});

test("a container is a rigid frame from outside: an outside pull on its point is dropped", () => {
  // Outer: Q is free, welded to the container's port P. Pulling Q to 99,0 must not move P.
  const inner = { points: new Map([["B", at(10, 0)]]), welds: [] };
  const outer = { points: new Map([["P", at(10, 0)], ["Q", at(20, 0)]]),
                  welds: [["P", "Q"]], pulls: [{ id: "P", x: 99, y: 0 }] };
  const r = solveNested(outer, [{ inner, ports: new Map([["P", "B"]]) }]);
  assert.ok(same(r.points.get("P"), { x: 10, y: 0 }), "the container's point stays put");
  assert.ok(same(r.points.get("Q"), { x: 10, y: 0 }), "the free point moves onto it");
  assert.deepEqual(r.broken, [], "the free point moves onto the fixed one, so the weld is met");
});

test("a weld between two container points that sit apart is reported broken, and nothing is refused", () => {
  // Two containers: each port is fixed where its inside leaves it. P is at 0,0; S at 100,0.
  // A weld joins P and S, so it cannot be met: it is reported broken.
  const inA = { points: new Map([["B", at(0, 0)]]), welds: [] };
  const inB = { points: new Map([["C", at(100, 0)]]), welds: [] };
  const outer = { points: new Map([["P", at(0, 0)], ["S", at(100, 0)]]), welds: [["P", "S"]] };
  const r = solveNested(outer, [{ inner: inA, ports: new Map([["P", "B"]]) },
                                { inner: inB, ports: new Map([["S", "C"]]) }]);
  assert.deepEqual(r.broken, [0]);
  assert.ok(same(r.points.get("P"), { x: 0, y: 0 }));
  assert.ok(same(r.points.get("S"), { x: 100, y: 0 }));
});

test("a container's weldTarget must be none, translate or full", () => {
  const outer = plainFigure();
  outer.layers.push({ kind: "container", id: "container", lid: "L2", objectVersion: 1,
    role: "stitch", includeInOutput: true, visible: true, color: "#000", params: {},
    transform: { angle: 0, tx: 0, ty: 0 }, sealed: true, weldTarget: "sideways", figure: plainFigure() });
  outer.drawOrder = [1, 0];
  assert.ok(checkFigureFormat(outer).some((p) => /weldTarget is not one of/.test(p)));
  outer.layers[1].weldTarget = "full";
  assert.deepEqual(checkFigureFormat(outer), []);
});

const failures = [];
for (const c of cases) {
  try { c.fn(); console.log("ok   " + c.name); }
  catch (err) { failures.push(c.name); console.log("FAIL " + c.name + "\n     " + err.message.split("\n").slice(0, 4).join("\n     ")); }
}
console.log(failures.length ? failures.length + " failed" : "all " + cases.length + " passed");
process.exit(failures.length ? 1 : 0);
