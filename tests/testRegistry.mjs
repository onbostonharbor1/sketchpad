/* tests/testRegistry.mjs
   ------------------------------------------------------------
   Every test file is run by an npm script, and every tab-test stage is registered
   (added 19 December, worklist item 3 of the 1.0 run). Catches a stage or test
   file that exists but never runs, and a registered stage whose file is missing.
   Helper modules are listed below on purpose; add a file here only when it is a
   helper, never a test.

   Run: npm run -s test:registry
   ------------------------------------------------------------ */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

// Helpers that are imported by other tests and are not tests themselves.
const HELPERS = new Set(["scriptList.mjs", "regression", "stages", "stages/figurePickers.mjs", "stages/insertHelper.mjs", "stages/savedFixtures.mjs", "stages/stageList.mjs"]);

// 1. Every .mjs directly under tests/ runs from an npm script, or is a helper.
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const scriptText = Object.values(pkg.scripts).join("\n");
for (const f of fs.readdirSync(path.join(root, "tests"))) {
  if (!f.endsWith(".mjs")) continue;
  if (HELPERS.has(f)) continue;
  check(scriptText.includes("tests/" + f), `tests/${f} is not run by any npm script in package.json`);
}

// 2. Every stage file is registered, and every registered stage exists.
const listText = fs.readFileSync(path.join(root, "tests/stages/stageList.mjs"), "utf8");
const registered = [...listText.matchAll(/"([^"]+\.mjs)"/g)].map((m) => m[1]);
for (const f of fs.readdirSync(path.join(root, "tests/stages"))) {
  if (!f.endsWith(".mjs") || f === "stageList.mjs" || f === "figurePickers.mjs" || f === "insertHelper.mjs" || f === "savedFixtures.mjs") continue;
  check(registered.includes(f), `stage tests/stages/${f} is not in stageList.mjs`);
}
for (const f of registered) {
  check(fs.existsSync(path.join(root, "tests/stages", f)), `stageList.mjs names ${f}, which does not exist`);
}

// 3. Every npm script that runs a test file points at a file that exists.
for (const [name, cmd] of Object.entries(pkg.scripts)) {
  for (const m of cmd.matchAll(/tests\/([\w.\/-]+\.mjs)/g)) {
    check(fs.existsSync(path.join(root, "tests", m[1])), `npm script ${name} runs tests/${m[1]}, which does not exist`);
  }
}

if (failures.length) {
  console.log("FAIL test registry:");
  for (const f of failures) console.log("  " + f);
  process.exit(1);
}
console.log("PASS: every test file runs from an npm script, and every stage is registered.");
