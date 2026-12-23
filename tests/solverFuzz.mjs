// tests/solverFuzz.mjs
// ============================================================
// Random-case test of the weld solver (ui/figures/figureSolver.js).
// Makes thousands of random figures (points, welds, pulls, sealed points)
// from a seeded generator, so a failure can be run again, and checks facts
// that must hold for every one of them. Pure Node, no browser.
// The facts: a pulled point lands on its target; a sealed point never
// moves; a point with no weld path to a pulled or sealed point does not
// move; every weld not reported broken is within tolerance and every
// weld reported broken is not; no spot is NaN; the caller's points are
// not changed; solving the answer again changes nothing.
// Run: npm run test:solver-fuzz [-- <seed> <cases>]
// ============================================================

import assert from "node:assert/strict";
import { solveWelds } from "../ui/figures/figureSolver.js";

const seed = Number(process.argv[2] ?? 20261223);
const caseCount = Number(process.argv[3] ?? 5000);
const TOLERANCE = 0.5;


/* makeRandom: a small seeded random number generator (mulberry32), so a run can be repeated. */
function makeRandom(startSeed) {
  let state = startSeed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end makeRandom


/* makeCase: one random model, drawn from the generator. Welds hold 2 to 4 distinct points; some points are sealed; some are pulled. */
function makeCase(random) {
  const pointCount = 2 + Math.floor(random() * 10);
  const points = new Map();
  for (let i = 0; i < pointCount; i++) {
    const spot = { x: Math.round(random() * 400), y: Math.round(random() * 400) };
    if (random() < 0.15) spot.fixed = true;
    points.set("p" + i, spot);
  }
  const ids = [...points.keys()];
  const welds = [];
  const weldCount = Math.floor(random() * 8);
  for (let w = 0; w < weldCount; w++) {
    const size = 2 + Math.floor(random() * 3);
    const members = new Set();
    while (members.size < Math.min(size, ids.length)) members.add(ids[Math.floor(random() * ids.length)]);
    welds.push([...members]);
  }
  const pulls = [];
  const pullCount = Math.floor(random() * 3);
  const pulled = new Set();
  for (let k = 0; k < pullCount; k++) {
    const id = ids[Math.floor(random() * ids.length)];
    if (pulled.has(id)) continue;
    pulled.add(id);
    pulls.push({ id, x: Math.round(random() * 400), y: Math.round(random() * 400) });
  }
  return { points, welds, pulls };
} // end makeCase


/* reachable: the ids with a weld path to any anchor (a pulled point that is not sealed, or a sealed point). */
function reachable(model) {
  const anchors = [];
  for (const pull of model.pulls) if (!model.points.get(pull.id).fixed) anchors.push(pull.id);
  for (const [id, point] of model.points) if (point.fixed) anchors.push(id);
  const seen = new Set(anchors);
  const queue = [...anchors];
  for (let k = 0; k < queue.length; k++) {
    for (const weld of model.welds) {
      if (!weld.includes(queue[k])) continue;
      for (const id of weld) {
        if (!seen.has(id)) {
          seen.add(id);
          queue.push(id);
        }
      }
    }
  }
  return seen;
} // end reachable


/* near: true when two spots are within the tolerance of each other. */
function near(a, b, tolerance = 1e-9) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= tolerance;
} // end near


/* checkCase: run the solver on one model and assert every fact. Throws with the case number. */
function checkCase(model, number) {
  const before = JSON.stringify([...model.points]);
  const result = solveWelds(model, { tolerance: TOLERANCE });
  const where = "case " + number + " (seed " + seed + ")";

  assert.equal(JSON.stringify([...model.points]), before, where + ": the caller's points were changed");
  assert.equal(result.points.size, model.points.size, where + ": a point was lost or added");
  for (const [id, spot] of result.points) {
    assert.ok(Number.isFinite(spot.x) && Number.isFinite(spot.y), where + ": " + id + " is not finite");
  }
  for (const [id, point] of model.points) {
    if (point.fixed) assert.ok(near(result.points.get(id), point), where + ": sealed point " + id + " moved");
  }
  for (const pull of model.pulls) {
    if (!model.points.get(pull.id).fixed) {
      assert.ok(near(result.points.get(pull.id), pull), where + ": pulled point " + pull.id + " is not at its target");
    }
  }
  const connected = reachable(model);
  const pulledIds = new Set(model.pulls.map((pull) => pull.id));
  for (const [id, point] of model.points) {
    if (!connected.has(id) && !pulledIds.has(id)) {
      assert.ok(near(result.points.get(id), point), where + ": " + id + " moved with no weld path to an anchor");
    }
  }
  const brokenSet = new Set(result.broken);
  model.welds.forEach((weld, w) => {
    let widest = 0;
    for (let a = 0; a < weld.length; a++) {
      for (let b = a + 1; b < weld.length; b++) {
        widest = Math.max(widest, Math.hypot(
          result.points.get(weld[a]).x - result.points.get(weld[b]).x,
          result.points.get(weld[a]).y - result.points.get(weld[b]).y));
      }
    }
    if (brokenSet.has(w)) assert.ok(widest > TOLERANCE, where + ": weld " + w + " reported broken but its points agree");
    else assert.ok(widest <= TOLERANCE, where + ": weld " + w + " not reported broken but its points are " + widest + " apart");
  });

  // Solving the answer again, with the same pulls, must change nothing.
  const again = new Map();
  for (const [id, spot] of result.points) again.set(id, { ...model.points.get(id), x: spot.x, y: spot.y });
  const second = solveWelds({ points: again, welds: model.welds, pulls: model.pulls }, { tolerance: TOLERANCE });
  for (const [id, spot] of second.points) {
    assert.ok(near(spot, result.points.get(id), 1e-9), where + ": solving twice moved " + id);
  }
  assert.deepEqual(second.broken, result.broken, where + ": solving twice changed the broken list");
} // end checkCase


const random = makeRandom(seed);
let failures = 0;
for (let n = 0; n < caseCount; n++) {
  try {
    checkCase(makeCase(random), n);
  } catch (error) {
    failures++;
    if (failures <= 5) console.log("FAIL  " + error.message.split("\n")[0]);
  }
}
console.log("solver fuzz: " + caseCount + " cases, " + failures + " failed (seed " + seed + ")");
process.exit(failures ? 1 : 0);
