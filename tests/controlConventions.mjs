/* tests/controlConventions.mjs
   ============================================================
   Tests for controls by name alone (ui/controls/builders/conventions.js)
   and their use by the control data builder. Node only, no browser.
   Run: npm run test:controls
   ============================================================ */
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const C = await import(pathToFileURL(path.join(root, "ui/controls/builders/conventions.js")).href);
const D = await import(pathToFileURL(path.join(root, "ui/controls/builders/dataBuilder.js")).href);

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (err) { console.log("FAIL " + name + ": " + err.message); process.exitCode = 1; }
}

// A macro control takes the table's control named by type, with its own fields laid over it;
// the table itself is not changed, and a type not in the table is refused.
test("explicit macros expand without mutating the shared table", () => {
  const schema = C.expandSchema({
    rays:  { widget: "macro", type: "guide", label: "Rays", kind: "sample" },
    count: { widget: "macro", type: "steps", min: 4 }
  });
  assert.deepEqual(schema.rays, { widget: "checkbox", default: false, label: "Rays", kind: "sample", help: "Shows the guide lines." });
  assert.equal(schema.count.min, 4);
  assert.equal(C.expandSchema({ rigid: { widget: "macro", type: "rigid" } }).rigid.default, true);
  assert.equal(C.CONVENTIONS.steps.min, 3);
  assert.equal(C.CONVENTIONS.guide.label, "Bisector guide");
  assert.throws(() => C.expandSchema({ x: { widget: "macro", type: "unknown" } }));
});

test("a name alone gets the whole control", () => {
  const s = C.expandSchema({ lineWidth: true });
  assert.equal(s.lineWidth.widget, "range");
  assert.equal(s.lineWidth.max, 3);
});
test("a name with one change keeps the rest", () => {
  const s = C.expandSchema({ lineWidth: { max: 3 } });
  assert.equal(s.lineWidth.max, 3);
  assert.equal(s.lineWidth.min, 0.25);
});
test("a control written in full is left exactly as it is", () => {
  const full = { widget: "range", label: "Width", min: 1, max: 2, step: 1 };
  assert.deepEqual(C.expandSchema({ lineWidth: full }).lineWidth, full);
});
test("an unknown name is left alone", () => {
  assert.equal(C.expandSchema({ wobble: true }).wobble, true);
});
test("the data builder uses the table (a script declaring names only)", () => {
  const items = D.buildScriptParameterData({ controls: { color: true, lineWidth: true, alpha: true, steps: true }, parameters: { steps: 40 } });
  assert.deepEqual(items.map((i) => i.key + ":" + i.widget), ["color:color", "lineWidth:range", "alpha:range", "steps:range"]);
  assert.equal(items.find((i) => i.key === "steps").value, 40);
  assert.equal(items.find((i) => i.key === "lineWidth").value, 1);    // the table's default
});

// Control Macro Defaults may change only a macro's numbers (here max; the widget and label given are
// ignored); a control's own fields still win; numbers that cannot be used are refused; applyMacro with
// no numbers puts the macro back as written.
test("macro parameters reset and explicit fields take precedence", () => {
  C.applyMacro("lineWidth", { max: 4, widget: "text", label: "bad" });
  const out = C.expandSchema({
    a: { widget: "macro", type: "lineWidth" },
    b: { widget: "macro", type: "lineWidth", max: 2, overrides: { widget: "number" } }
  });
  assert.deepEqual([out.a.max, out.a.label, out.a.widget], [4, "Line wid.", "range"]);
  assert.deepEqual([out.b.max, out.b.widget], [2, "number"]);
  assert.throws(() => C.applyMacro("steps", { step: 0 }));
  C.applyMacro("lineWidth");
  assert.equal(C.CONVENTIONS.lineWidth.max, 3);
});
test("Move X, Move Y, Scale and Rotate are macros, and an object's own range wins", () => {
  const out = C.expandSchema({
    translateX: { widget: "macro", type: "translateX" },
    translateY: { widget: "macro", type: "translateY" },
    scale:      { widget: "macro", type: "scale" },
    rotate:     { widget: "macro", type: "rotate", min: 0, max: 360, step: 5 }
  });
  assert.deepEqual([out.translateX.min, out.translateY.max, out.scale.default], [-600, 600, 100]);
  assert.deepEqual([out.rotate.min, out.rotate.max, out.rotate.step, out.rotate.label], [0, 360, 5, "Rotate"]);
  for (const name of ["translateX", "translateY", "scale", "rotate"]) assert.ok(C.macros.includes(name), name);
});
// Item 94: every entry of a help area names a control of the same object or script.
/* topKeys: the names set directly inside an object literal's text, several to a line included: strings and
   comments are taken out, then whatever is inside a bracket, and what is left before each colon is a name. */
function topKeys(body) {
  let text = body.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, '""').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  let inner;
  do {
    inner = text;
    text = text.replace(/\([^()\[\]{}]*\)|\[[^()\[\]{}]*\]|\{[^()\[\]{}]*\}/g, "0");
  } while (text !== inner);
  return [...text.matchAll(/(?:^|,)\s*(\w+)\s*:/g)].map((m) => m[1]);
} // end topKeys

test("every help entry has a control", () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "archive" ? [] : walk(path.join(dir, e.name))) : e.name.endsWith(".js") ? [path.join(dir, e.name)] : []);
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  const stray = [];
  let areas = 0;
  for (const file of [...walk(path.join(root, "drawRegistry")), ...walk(path.join(root, "gallery"))]) {
    const source = fs.readFileSync(file, "utf8");
    if (!/^\s*help:\s*\{/m.test(source)) continue;
    areas++;
    const block = (name) => {
      const found = source.match(new RegExp("^([ \\t]*)" + name + "\\s*:\\s*\\{([\\s\\S]*?)^\\1\\}", "m"));
      return found ? topKeys(found[2]) : [];
    };
    const controls = block("controls");
    for (const key of block("help")) if (!controls.includes(key)) stray.push(path.relative(root, file) + " " + key);
  }
  assert.ok(areas >= 25, "only " + areas + " files have a help area");
  assert.deepEqual(stray, []);
});

console.log((process.exitCode ? "FAILED. " : "") + passed + " control convention tests passed.");
