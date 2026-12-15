// tests/welds.mjs
// ============================================================
// Tests for the one solver (ui/figures/figureSolver.js): welds, pulls,
// sealed points, and broken welds. Pure Node, no browser.
// Run: npm run test:welds
// ============================================================

import assert from "node:assert/strict";
import { solveWelds } from "../ui/figures/figureSolver.js";
import { lengthenRectangleSide } from "../ui/figures/figureRectangleSide.js";

const at = (x, y, extra = {}) => ({ x, y, ...extra });
const spotOf = (result, id) => result.points.get(id);
const same = (a, b, tol = 1e-6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;

const cases = [];
const test = (name, fn) => cases.push({ name, fn });

test("a pull moves its weld partner onto it", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(10, 0)]]),
    welds: [["a", "b"]],
    pull: { id: "a", x: 30, y: 5 },
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "a"), { x: 30, y: 5 }), "pulled point stays at its target");
  assert.ok(same(spotOf(r, "b"), { x: 30, y: 5 }), "partner follows onto the pulled spot");
  assert.deepEqual(r.broken, []);
});

test("a pull moves a whole chain of welds", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(5, 0)], ["c", at(9, 0)], ["d", at(20, 0)]]),
    welds: [["a", "b"], ["b", "c"], ["c", "d"]],
    pull: { id: "a", x: 100, y: 0 },
  };
  const r = solveWelds(model);
  for (const id of ["b", "c", "d"]) {
    assert.ok(same(spotOf(r, id), { x: 100, y: 0 }), id + " follows the chain");
  }
  assert.deepEqual(r.broken, []);
});

test("handle movement takes precedence: the pulled point is not moved by its weld", () => {
  // Two points welded; the second is pulled. The first must follow, not hold its place.
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(10, 0)]]),
    welds: [["a", "b"]],
    pull: { id: "b", x: 50, y: 50 },
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "b"), { x: 50, y: 50 }), "pulled point stays on its target");
  assert.ok(same(spotOf(r, "a"), { x: 50, y: 50 }), "the other point moves onto the pulled point");
});

test("a sealed point is fixed: the free point moves onto it", () => {
  const model = {
    points: new Map([["s", at(40, 40, { fixed: true })], ["f", at(0, 0)]]),
    welds: [["s", "f"]],
    pull: null,
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "s"), { x: 40, y: 40 }), "sealed point does not move");
  assert.ok(same(spotOf(r, "f"), { x: 40, y: 40 }), "free point moves onto the sealed point");
  assert.deepEqual(r.broken, []);
});

test("a pull that would move a sealed point leaves it fixed and shows the weld broken", () => {
  // The free point is pulled away from the sealed point. The sealed point must not move.
  const model = {
    points: new Map([["s", at(40, 40, { fixed: true })], ["f", at(40, 40)]]),
    welds: [["s", "f"]],
    pull: { id: "f", x: 90, y: 90 },
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "s"), { x: 40, y: 40 }), "sealed point stays where it is");
  assert.deepEqual(r.broken, [0], "the weld is reported broken, not refused");
});

test("two sealed points that disagree are reported broken and neither moves", () => {
  const model = {
    points: new Map([["s1", at(0, 0, { fixed: true })], ["s2", at(7, 0, { fixed: true })]]),
    welds: [["s1", "s2"]],
    pull: null,
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "s1"), { x: 0, y: 0 }));
  assert.ok(same(spotOf(r, "s2"), { x: 7, y: 0 }));
  assert.deepEqual(r.broken, [0]);
});

test("a weld already met within tolerance is not broken", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(0.5, 0)]]),
    welds: [["a", "b"]],
    pull: null,
  };
  const r = solveWelds(model, { tolerance: 1 });
  assert.deepEqual(r.broken, []);
});

test("a weld 2 px apart with a 1 px tolerance is broken after solving", () => {
  // Two fixed points 2 px apart: nothing can move, so the weld is reported.
  const model = {
    points: new Map([["a", at(0, 0, { fixed: true })], ["b", at(2, 0, { fixed: true })]]),
    welds: [["a", "b"]],
    pull: null,
  };
  const r = solveWelds(model, { tolerance: 1 });
  assert.deepEqual(r.broken, [0]);
});

test("a closed loop of welds with a pull settles onto one spot", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(10, 0)], ["c", at(0, 10)]]),
    welds: [["a", "b"], ["b", "c"], ["c", "a"]],
    pull: { id: "a", x: 20, y: 20 },
  };
  const r = solveWelds(model, { tolerance: 1 });
  for (const id of ["b", "c"]) {
    assert.ok(same(spotOf(r, id), { x: 20, y: 20 }, 1), id + " settles onto the pulled spot");
  }
  assert.deepEqual(r.broken, []);
});

test("a loop that contains a fixed point and a pull on its other side is reported", () => {
  // Sealed s holds at (0,0). Free f is pulled to (30,0) and must be welded to s,
  // so the weld s-f cannot be met. The loop back through g must not hide that.
  const model = {
    points: new Map([["s", at(0, 0, { fixed: true })], ["f", at(0, 0)], ["g", at(0, 0)]]),
    welds: [["s", "f"], ["f", "g"]],
    pull: { id: "f", x: 30, y: 0 },
  };
  const r = solveWelds(model, { tolerance: 1 });
  assert.ok(same(spotOf(r, "s"), { x: 0, y: 0 }), "sealed point fixed");
  assert.ok(r.broken.includes(0), "the weld to the sealed point is reported broken");
});

test("a free point welded to two anchors that disagree takes the pulled spot; the other weld is broken", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["s", at(10, 0, { fixed: true })], ["f", at(5, 0)]]),
    welds: [["a", "f"], ["f", "s"]],
    pull: { id: "a", x: 0, y: 0 },
  };
  const r = solveWelds(model, { tolerance: 1 });
  assert.ok(same(spotOf(r, "f"), { x: 0, y: 0 }), "f takes the pulled spot first");
  assert.ok(same(spotOf(r, "s"), { x: 10, y: 0 }), "the sealed point does not move");
  assert.deepEqual(r.broken, [1], "only the weld to the sealed point is broken");
});

test("no welds: a pull moves only the pulled point", () => {
  const model = {
    points: new Map([["a", at(0, 0)], ["b", at(10, 0)]]),
    welds: [],
    pull: { id: "a", x: 3, y: 4 },
  };
  const r = solveWelds(model);
  assert.ok(same(spotOf(r, "a"), { x: 3, y: 4 }));
  assert.ok(same(spotOf(r, "b"), { x: 10, y: 0 }), "an unwelded point does not move");
  assert.deepEqual(r.broken, []);
});

test("the same model gives the same result every time", () => {
  const make = () => ({
    points: new Map([["a", at(0, 0)], ["b", at(10, 2)], ["c", at(4, 9)]]),
    welds: [["a", "b"], ["b", "c"]],
    pull: { id: "c", x: 50, y: 50 },
  });
  const r1 = solveWelds(make());
  const r2 = solveWelds(make());
  for (const id of ["a", "b", "c"]) {
    assert.ok(same(spotOf(r1, id), spotOf(r2, id), 0), id + " is identical on a second run");
  }
});

test("the caller's points are not changed by solving", () => {
  const points = new Map([["a", at(0, 0)], ["b", at(10, 0)]]);
  solveWelds({ points, welds: [["a", "b"]], pull: { id: "a", x: 30, y: 0 } });
  assert.deepEqual(points.get("b"), { x: 10, y: 0, }, "input point b is untouched");
});

test("an empty figure solves without error", () => {
  const r = solveWelds({ points: new Map(), welds: [], pull: null });
  assert.equal(r.points.size, 0);
  assert.deepEqual(r.broken, []);
});

let failed = 0;
for (const c of cases) {
  try {
    c.fn();
    console.log("ok   " + c.name);
  } catch (err) {
    failed++;
    console.log("FAIL " + c.name + "\n     " + err.message.split("\n").join("\n     "));
  }
}
// Rectangle side lengthened by a welded point (figureRectangleSide.js).
const SQUARE = [at(0, 0), at(100, 0), at(100, 50), at(0, 50)];
cases.push({ name: "rectangle: ticked, side end pulled out keeps a rectangle", run() {
  const r = lengthenRectangleSide(SQUARE, 0, { x: 140, y: 0 }, true);
  assert.deepEqual(r, [at(0, 0), at(140, 0), at(140, 50), at(0, 50)]);
} });
cases.push({ name: "rectangle: unticked, only the moving corner moves", run() {
  const r = lengthenRectangleSide(SQUARE, 0, { x: 140, y: 0 }, false);
  assert.deepEqual(r, [at(0, 0), at(140, 0), at(100, 50), at(0, 50)]);
} });
cases.push({ name: "rectangle: ticked, the start side pulled back keeps a rectangle", run() {
  const r = lengthenRectangleSide(SQUARE, 0, { x: -30, y: 0 }, true);
  assert.deepEqual(r, [at(-30, 0), at(100, 0), at(100, 50), at(-30, 50)]);
} });
cases.push({ name: "rectangle: a target inside the side changes nothing", run() {
  const r = lengthenRectangleSide(SQUARE, 0, { x: 40, y: 0 }, true);
  assert.deepEqual(r, SQUARE);
} });
cases.push({ name: "rectangle: input corners are not changed", run() {
  const before = JSON.stringify(SQUARE);
  lengthenRectangleSide(SQUARE, 0, { x: 140, y: 0 }, true);
  assert.equal(JSON.stringify(SQUARE), before);
} });

console.log(failed ? failed + " of " + cases.length + " failed" : "all " + cases.length + " passed");
process.exitCode = failed ? 1 : 0;
