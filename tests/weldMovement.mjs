// tests/weldMovement.mjs
// ============================================================
// Browser tests for welds and movements in Figures (15 December 2026).
// Each case makes a fresh figure: a Rectangle (scaffoldRectangle, layer 0)
// and a Parabola (layer 1), joined at the corner (250, 250). Drags use the
// mouse, as a person would. Pure geometry is in tests/welds.mjs.
// Run: npm run test:weld-moves   (needs the dev server on port 5173)
// ============================================================

import { createRequire } from "module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ORIGIN = { x: 360, y: 150.16 };       // canvas offset on the page
const CORNER = { x: 250, y: 250 };          // the welded corner (rectangle corner 0, parabola end)
const CORNERS_AT_START = [[250, 250], [550, 250], [550, 450], [250, 450]];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));

async function freshFigure() {
  await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.click("#figures-tab"); await page.waitForTimeout(600);
  await page.locator("#subtabs button", { hasText: "Categories" }).click(); await page.waitForTimeout(250);
  await page.click("#createFigureButton"); await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    insertLayer(tab, "scaffoldRectangle");
    insertLayer(tab, "parabola", { params: { line1_pt1: { x: 450, y: 250 }, line1_pt2: { x: 250, y: 250 }, line2_pt1: { x: 250, y: 250 }, line2_pt2: { x: 250, y: 420 }, steps: 10, truncate: 0, shorten: 0, color: "#008800", lineWidth: 1 } });
    refreshPoints(ts);
    weldAtClick(tab, 250, 250, 12);
    refreshPoints(ts);
    selectLayer(tab, 0);                      // the rectangle is active: its handles, not the parabola's, are pressed
  });
  await page.waitForTimeout(200);
}

const state = () => page.evaluate(() => {
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  const inst = ts.instances[0];
  const t = ts.figure.layers[0].transform || { tx: 0, ty: 0 };
  return {
    rectangular: inst.params.rectangular,
    corners: inst.params.points.map((p) => [Math.round(t.tx + p.x), Math.round(t.ty + p.y)]),
    welds: ts.figure.welds.length,
  };
});

async function drag(x0, y0, dy) {
  await page.mouse.move(ORIGIN.x + x0, ORIGIN.y + y0); await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(ORIGIN.x + x0, ORIGIN.y + y0 + dy * i / 10);
    await page.waitForTimeout(30);
  }
  await page.mouse.up(); await page.waitForTimeout(350);
}

const cases = [];
const test = (name, run) => cases.push({ name, run });

test("corner drag, Rectangular ticked: the whole rectangle moves and the weld holds", async () => {
  await freshFigure();
  const before = await state();
  assert.deepEqual(before.corners, CORNERS_AT_START);
  assert.equal(before.welds, 1);
  await drag(CORNER.x, CORNER.y, 40);
  const after = await state();
  assert.deepEqual(after.corners, CORNERS_AT_START.map(([x, y]) => [x, y + 40]));
  assert.equal(after.welds, 1);
});

test("corner drag, Rectangular unticked: only the welded corner moves", async () => {
  await freshFigure();
  await page.evaluate(() => { uiState.figures.tabs[uiState.figures.activeSubtab].instances[0].params.rectangular = false; });
  await drag(CORNER.x, CORNER.y, 40);
  const after = await state();
  assert.deepEqual(after.corners, [[250, 290], [550, 250], [550, 450], [250, 450]]);
});

test("join: a right-click weld on the corner keeps the weld", async () => {
  await freshFigure();
  const welds = await page.evaluate(async () => {
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    weldAtClick(tab, 340, 250, 12); refreshPoints(ts);
    return ts.figure.welds.length;
  });
  assert.equal(welds, 2);
});

let failed = 0;
for (const c of cases) {
  try { await c.run(); console.log("ok   " + c.name); }
  catch (err) { failed++; console.log("FAIL " + c.name + "\n     " + err.message.split("\n").join("\n     ")); }
}
assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
await browser.close();
console.log(failed ? failed + " of " + cases.length + " failed" : "all " + cases.length + " passed");
process.exitCode = failed ? 1 : 0;
