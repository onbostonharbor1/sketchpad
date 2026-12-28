/* tests/flowField.mjs
   ============================================================
   Tests for gallery/Scripts/Generative/lib/flowFieldEngine.js (Node only, no browser)
   ============================================================
   Determinism, the edge, the minimum spacing, the fields and the perturbations.
   Run: npm run test:flow
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const F = await import(pathToFileURL(path.join(root, "gallery/Scripts/Generative/lib/flowFieldEngine.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}
const base = { field: "smooth", seed: 1, width: 400, height: 400, lines: 600, step: 2, length: 200, minSpacing: 8, scale: 120, quantSteps: 8, impulse: null, well: null };

test("the same settings give the same paths, for every field", () => {
  for (const field of ["smooth", "quantized", "radial", "spiral", "waves", "curl"]) {
    assert.deepEqual(F.traceFlowField({ ...base, field }), F.traceFlowField({ ...base, field }), field);
  }
});

test("another seed gives other paths", () => {
  assert.notDeepEqual(F.traceFlowField(base), F.traceFlowField({ ...base, seed: 2 }));
});

test("every field gives some paths, none longer than Length steps, all inside the canvas", () => {
  for (const field of ["smooth", "quantized", "radial", "spiral", "waves", "curl"]) {
    const paths = F.traceFlowField({ ...base, field });
    assert.ok(paths.length > 10, field + " gave " + paths.length);
    for (const line of paths) {
      assert.ok(line.length <= base.length + 1);
      assert.ok(line.every((p) => p.x >= 0 && p.x <= 400 && p.y >= 0 && p.y <= 400));
    }
  }
});

test("lines keep their minimum spacing: no point is nearer than the spacing to a point of another line, apart from the step that ended it", () => {
  const paths = F.traceFlowField(base);
  let closest = Infinity;
  for (let a = 0; a < paths.length; a++) {
    for (let b = a + 1; b < paths.length; b++) {
      for (const p of paths[a]) for (const q of paths[b]) closest = Math.min(closest, Math.hypot(p.x - q.x, p.y - q.y));
    }
  }
  assert.ok(closest >= base.minSpacing - 1e-9, "closest " + closest);
});

test("a bigger minimum spacing gives fewer lines", () => {
  assert.ok(F.traceFlowField({ ...base, minSpacing: 30 }).length < F.traceFlowField({ ...base, minSpacing: 6 }).length);
});

test("radial: lines run straight out from the middle", () => {
  const line = F.traceFlowField({ ...base, field: "radial" })[0];
  const first = line[0], last = line[line.length - 1];
  const a = Math.atan2(first.y - 200, first.x - 200), b = Math.atan2(last.y - 200, last.x - 200);
  assert.ok(Math.abs(a - b) < 0.05);
});

test("quantized: the angle takes only quantSteps values", () => {
  const angle = F.fieldAngle({ ...base, field: "quantized", quantSteps: 4 });
  const seen = new Set();
  for (let x = 0; x < 400; x += 7) for (let y = 0; y < 400; y += 7) seen.add(Math.round(angle(x, y) * 1000));
  assert.ok(seen.size <= 5, "values " + seen.size);
});

test("perturbations: a well pulls toward its place, an impulse pushes away, and two add", () => {
  const flat = () => 0;
  const pulled = F.perturbedAngle(flat, null, { x: 50, y: 100, radius: 100, strength: 2 })(50, 50);
  assert.ok(pulled > 0, "toward a point below turns the angle positive");
  const pushed = F.perturbedAngle(flat, { x: 50, y: 100, radius: 100, strength: 2 }, null)(50, 50);
  assert.ok(pushed < 0);
  assert.equal(F.perturbedAngle(flat, { x: 50, y: 100, radius: 100, strength: 2 }, { x: 50, y: 100, radius: 100, strength: 2 })(50, 50), 0);
  assert.equal(F.perturbedAngle(flat, null, { x: 50, y: 100, radius: 100, strength: 2 })(500, 500), 0);
});

test("smoothNoise: between 0 and 1, and the same each time", () => {
  for (let i = 0; i < 100; i++) {
    const v = F.smoothNoise(i * 0.37, i * 0.91, 3);
    assert.ok(v >= 0 && v <= 1 && v === F.smoothNoise(i * 0.37, i * 0.91, 3));
  }
});

console.log(passed + " flow field tests passed");
