/* tests/cells.mjs
   ============================================================
   Tests for draw/cells.js (Node only, no browser)
   ============================================================
   The cells of a closed curve that crosses itself: how many, their colours (phase), their neighbours, the open and
   no-crossing cases, the notes, and that the same layer gives the same list.
   Run: npm run test:cells
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { cells } = await import(pathToFileURL(path.join(root, "draw/cells.js")).href);
const { curveLibrary, curveAt } = await import(pathToFileURL(path.join(root, "draw/curves.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}

/* ring: points of a curve over a share of the way round (span 1: all of it; 0.5: one period of an odd rose), offset by
   a fraction of a step so that no crossing falls exactly on a point unless a test wants it to. */
function ring(curve, s, count, span = 1, offset = 0.37) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const here = curveAt(curve, 2 * Math.PI * span * (i + offset) / count, s);
    out.push({ x: 300 + 200 * here.x, y: 300 + 200 * here.y });
  }
  return out;
}
const layerOf = (points) => ({ name: "curve", points, closed: true });
const lissajous = (a, b, phase = 90, count = 720, offset) => ring(curveLibrary.lissajous, { a, b, phase }, count, 1, offset);

test("a figure eight (Lissajous 1 and 2): 1 crossing, 2 cells, one arc each, the same phase", () => {
  const result = cells(layerOf(lissajous(1, 2)));
  assert.equal(result.cells.length, 2);
  assert.deepEqual(result.notes, []);
  assert.ok(result.cells.every((cell) => cell.arcs.length === 1 && cell.corners.length === 1));
  // the two loops touch at the crossing only, so they are not neighbours and may share a colour (they do: 1 and 1)
  assert.deepEqual(result.cells.map((cell) => cell.neighbours), [[], []]);
  assert.deepEqual(result.cells.map((cell) => cell.phase), [1, 1]);
});
test("a crossing exactly on a point of the curve is found", () => {
  assert.equal(cells(layerOf(lissajous(1, 2, 90, 360, 0))).cells.length, 2);
});
test("Lissajous 3 and 2 (7 crossings): n + 1 = 8 cells; neighbours are mutual and differ in phase", () => {
  const result = cells(layerOf(lissajous(3, 2)));
  assert.equal(result.cells.length, 8);
  assert.deepEqual(result.notes, []);
  for (const cell of result.cells) {
    for (const other of cell.neighbours) {
      assert.ok(result.cells[other].neighbours.includes(cell.number));
      assert.notEqual(result.cells[other].phase, cell.phase);
    }
  }
});
test("more Lissajous figures: 2ab - a - b crossings, one more cell", () => {
  for (const [a, b] of [[3, 4], [5, 4]]) assert.equal(cells(layerOf(lissajous(a, b))).cells.length, 2 * a * b - a - b + 1);
});
test("a rose with k = 3 (one period of it): 3 cells; with k = 2: 4 cells", () => {
  assert.equal(cells(layerOf(ring(curveLibrary.rose, { k: 3 }, 720, 0.5))).cells.length, 3);
  assert.equal(cells(layerOf(ring(curveLibrary.rose, { k: 2 }, 720))).cells.length, 4);
  assert.equal(cells(layerOf(ring(curveLibrary.rose, { k: 4 }, 1000))).cells.length, 8);
  assert.deepEqual(cells(layerOf(ring(curveLibrary.rose, { k: 2 }, 720))).notes, []);
});
test("a curve with no crossing has one cell, the whole curve, with phase 1", () => {
  const result = cells(layerOf(ring(curveLibrary.lissajous, { a: 1, b: 1, phase: 90 }, 200, 1, 0)));
  assert.equal(result.cells.length, 1);
  assert.equal(result.cells[0].arcs.length, 1);
  assert.equal(result.cells[0].phase, 1);
});
test("an open curve gives no cells and a note", () => {
  const result = cells({ name: "open", points: [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }], closed: false });
  assert.deepEqual(result.cells, []);
  assert.equal(result.notes.length, 1);
});
test("the same layer always gives the same list, and each cell's arcs start at its lowest arc", () => {
  const layer = layerOf(lissajous(3, 2));
  assert.deepEqual(cells(layer), cells(layer));
  for (const cell of cells(layer).cells) assert.equal(cell.arcs[0].arc, Math.min(...cell.arcs.map((arc) => arc.arc)));
});
test("nothing is refused: empty and two-point layers", () => {
  assert.deepEqual(cells({ points: [], closed: true }).cells, []);
  assert.deepEqual(cells({ points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], closed: true }).cells, []);
});

console.log((process.exitCode ? "FAILED. " : "") + passed + " cells tests passed.");
