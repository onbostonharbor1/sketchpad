/* tests/tabStage.mjs
   ------------------------------------------------------------
   Runs one stage of the tab-switch test on its own, in about a minute
   rather than the whole run's nine (Barry, 2026-12-04):

     npm run test:stage -- templates
     npm run test:stage                 (lists the stages)

   The name is any part of a stage file's name in tests/stages/
   (stageList.mjs), case ignored; every stage that matches runs. Only
   the stages kept in their own files can run alone: the older ones in
   tests/tabSwitch.mjs depend on the ones before them. The full run
   (npm run test:tabs) still runs every stage before a commit.

   Needs the app running, as for test:tabs (Vite on 5173, the Node
   service on 5174). PW_CHROMIUM and SKETCHPAD_URL work the same.
   ------------------------------------------------------------ */

import { createRequire } from "node:module";
import { STAGE_FILES } from "./stages/stageList.mjs";
import { installFixtures } from "./stages/savedFixtures.mjs";
import { pinCanvas } from "./testCanvas.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const URL  = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const want = (process.argv[2] || "").toLowerCase();

if (!want) {
  console.log("Stages that can run alone (npm run test:stage -- <part of a name>):");
  for (const file of STAGE_FILES) console.log("  " + file.replace(/\.mjs$/, ""));
  process.exit(0);
}
const chosen = STAGE_FILES.filter((file) => file.toLowerCase().includes(want));
if (!chosen.length) {
  console.log("No stage matches \"" + want + "\". Stages: " + STAGE_FILES.map((f) => f.replace(/\.mjs$/, "")).join(", "));
  process.exit(1);
}

installFixtures();   // the saved figures and template the test opens by name
const problems = [];
let stage = "load";

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page    = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pinCanvas(page);
page.on("pageerror", (e) => problems.push(`[${stage}] pageerror: ${e.message}`));
page.on("console", (m) => {
  if (m.type() !== "error") return;
  if (/Failed to load resource|ERR_/.test(m.text())) return;      // network notes, as in the full run
  problems.push(`[${stage}] console.error: ${m.text()}`);
});

// The same helpers the full run hands the stages (tests/tabSwitch.mjs).
const newFigure = async () => {
  await page.locator("#subtabs button", { hasText: "Categories" }).click();
  await page.waitForTimeout(300);
  await page.click("#createFigureButton");
  await page.waitForTimeout(500);
};
const plainParabola = () => page.evaluate(async () => {
  const { insertLayer } = await import("/ui/figures/figureLayers.js");
  insertLayer(uiState.figures.activeSubtab, "parabola");
});

await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.click("#figures-tab");
await page.waitForTimeout(800);

for (const file of chosen) {
  const stageModule = await import("./stages/" + file);
  stage = stageModule.title;
  const started = Date.now();
  await stageModule.run({ page, problems, newFigure, plainParabola });
  console.log("ran: " + stageModule.title + " (" + Math.round((Date.now() - started) / 1000) + " s)");
}
await browser.close();

if (problems.length) {
  console.log("\nFAIL");
  for (const p of problems) console.log("  " + p);
  process.exit(1);
}
console.log("\nPASS: " + chosen.map((f) => f.replace(/\.mjs$/, "")).join(", "));
