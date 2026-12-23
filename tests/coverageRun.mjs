// tests/coverageRun.mjs
// ============================================================
// Runs the test suite with coverage recording on (23 December 2026), then
// writes the report (tests/coverageReport.mjs). Browser tests record
// through tests/coverage/playwrightCoverage.cjs; Node tests through
// NODE_V8_COVERAGE. The tests themselves are not changed.
// The suite is the same list as npm run test:all, without the checks that
// do not run the app. It takes about 20 minutes; a failing test does not
// stop the run, it is listed at the end.
// Needs the dev server (port 5173) and the Node service (port 5174).
// Run: npm run test:coverage
// ============================================================

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const coverageDir = process.env.COVERAGE_DIR || "/tmp/sketchpad-coverage";
const TESTS = [
  "registry", "labels", "node", "scripts", "shapers", "controls", "intersections", "combinable", "history",
  "welds", "containers", "weld-moves", "figures-fast", "figures", "errors", "ideabook", "workspace", "503",
  "opening", "recent", "view-weld", "layers", "tabs", "regression", "solver-fuzz", "figure-fuzz"
];

fs.rmSync(coverageDir, { recursive: true, force: true });
fs.mkdirSync(coverageDir, { recursive: true });
const preload = path.resolve("tests/coverage/playwrightCoverage.cjs");
const environment = {
  ...process.env,
  COVERAGE_DIR: coverageDir,
  NODE_V8_COVERAGE: path.join(coverageDir, "node"),
  NODE_OPTIONS: "--require " + preload,
  TEST_LOCAL_BOOTSTRAP: "1"
};

const failed = [];
for (const name of TESTS) {
  const started = Date.now();
  const result = spawnSync("npm", ["run", "-s", "test:" + name], { env: environment, encoding: "utf8", timeout: 25 * 60 * 1000 });
  const seconds = Math.round((Date.now() - started) / 1000);
  fs.writeFileSync(path.join(coverageDir, "log-" + name + ".txt"), (result.stdout || "") + (result.stderr || ""));
  console.log((result.status === 0 ? "ok    " : "FAIL  ") + name + "  " + seconds + " s");
  if (result.status !== 0) failed.push(name);
}

spawnSync("node", ["tests/coverageReport.mjs"], { env: environment, stdio: "inherit" });
console.log(failed.length ? "Failed: " + failed.join(", ") + " (logs in " + coverageDir + ")" : "All tests passed.");

// end coverageRun.mjs
