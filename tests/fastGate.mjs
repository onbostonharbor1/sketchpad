// tests/fastGate.mjs
// ============================================================
// The fast gate (29 December 2026, Build 647): every check that needs no browser
// and no running server, run together, a few at a time, so the whole gate takes
// about 15 seconds. It is what the pre-push hook and the GitHub push workflow run.
//   npm run test:fast
//
// Not here, on purpose: the browser suites, the stage tests, test:tabs and
// test:regression. They take minutes. They run once a night, and only when there
// has been a check-in (the scheduled nightly test, not this gate).
//
// To add a check: add a line to CHECKS. Keep the whole gate under one minute: if it
// grows past that, take the slowest check out and let the nightly run have it.
//
// Exit code: 0 when every check passed, 1 otherwise. A failed check's last lines are printed.
//
// Exports: none (run as a script).
// ============================================================

import { spawn } from "node:child_process";

// How many checks run at once. Four is enough to keep the gate short without starving a small machine.
const AT_ONCE = 4;

// How many lines of a failed check's output are shown.
const SHOWN_LINES = 15;

// The checks, the slowest first so that the gate ends soon after the slowest one does.
const CHECKS = [
  "test:service-bad-requests",
  "lint:globals",
  "test:controls",
  "test:mesh",
  "test:node",
  "test:growth",
  "test:flow",
  "test:labels",
  "test:shapers",
  "test:units",
  "test:branching",
  "test:intersections",
  "test:solver-fuzz",
  "test:crossings",
  "test:cells",
  "test:magic",
  "test:registry",
  "test:figures-fast",
  "test:welds",
  "test:containers",
  "check:types",
  "check:imports",
  "check:ids",
  "check:guide"
];


/* runCheck: runs one npm script and answers { name, ok, seconds, output }. */
function runCheck(name) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn("npm", ["run", "-s", name], { shell: process.platform === "win32" });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    child.on("error", (err) => resolve({ name, ok: false, seconds: 0, output: String(err.message) }));
    child.on("close", (code) => resolve({ name, ok: code === 0, seconds: (Date.now() - started) / 1000, output }));
  });
} // end runCheck


/* runAll: runs CHECKS, AT_ONCE at a time, and answers the results in the order the checks finished. */
async function runAll() {
  const waiting = [...CHECKS];
  const results = [];

  async function worker() {
    while (waiting.length) {
      const name = waiting.shift();
      const result = await runCheck(name);
      results.push(result);
      console.log((result.ok ? "ok    " : "FAIL  ") + result.name + "  " + result.seconds.toFixed(1) + " s");
    }
  } // end worker

  const workers = [];
  for (let i = 0; i < AT_ONCE; i++) workers.push(worker());
  await Promise.all(workers);
  return results;
} // end runAll


const started = Date.now();
const results = await runAll();
const failed = results.filter((result) => !result.ok);

for (const result of failed) {
  console.log("\n---- " + result.name + " (last lines)");
  console.log(result.output.trim().split("\n").slice(-SHOWN_LINES).join("\n"));
}

const total = ((Date.now() - started) / 1000).toFixed(1);
console.log("\nfast gate: " + (results.length - failed.length) + " of " + results.length + " passed in " + total + " s");
process.exit(failed.length ? 1 : 0);
