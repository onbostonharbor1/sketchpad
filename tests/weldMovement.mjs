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

// The parabola's end is joined to the rectangle's left side at (250, 420), then dragged
// down. The side lengthens to reach it (ticked: the opposite side too; unticked: the
// moving corner only), and the weld holds.
async function sideScene() {
  await freshFigure();
  await page.evaluate(async () => {
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const { selectLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    weldAtClick(tab, 250, 420, 12); refreshPoints(ts);
    selectLayer(tab, 1);                      // the parabola is active: its end handle is pressed
  });
  await page.waitForTimeout(200);
}

const sideWeld = () => page.evaluate(async () => {
  const { pointByN } = await import("/ui/figures/figureWeldModel.js");
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  const out = [];
  for (const weld of ts.figure.welds) {
    const spots = weld.members.map((m) => {
      const p = pointByN(ts.figure, m.n);
      return p ? [Math.round(p.x), Math.round(p.y)] : null;
    });
    out.push(spots);
  }
  return out;
});

// The end handle of the parabola, at its canvas spot now.
const parabolaEnd = () => page.evaluate(() => {
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  const inst = ts.instances[1];
  const t = ts.figure.layers[1].transform || { tx: 0, ty: 0 };
  const pts = inst.params.points;
  let best = null;
  for (const p of pts) {
    const at = [Math.round(t.tx + p.x), Math.round(t.ty + p.y)];
    if (Math.abs(at[0] - 250) < 1 && at[1] > 400) best = at;
  }
  return best;
});

test("parabola end on the rectangle side, Rectangular ticked: the side lengthens, the rectangle stays square, the weld holds", async () => {
  await sideScene();
  const end = await parabolaEnd();
  assert.ok(end, "parabola end found on the side");
  await drag(end[0], end[1], 80);
  const c = (await state()).corners;
  assert.equal(c[1][0], 550, "right side keeps its x");
  assert.equal(c[0][0], 250, "left side keeps its x");
  assert.ok(c[2][1] > 450 && c[2][1] === c[3][1], "bottom side grows, opposite side with it: " + JSON.stringify(c));
  const welds = await sideWeld();
  for (const spots of welds) {
    for (const s of spots) assert.ok(s === null || (Math.abs(s[0] - spots[0][0]) < 2 && Math.abs(s[1] - spots[0][1]) < 2), "weld apart: " + JSON.stringify(welds));
  }
});

test("parabola end on the rectangle side, Rectangular unticked: only the moving corner moves", async () => {
  await sideScene();
  await page.evaluate(() => { uiState.figures.tabs[uiState.figures.activeSubtab].instances[0].params.rectangular = false; });
  const end = await parabolaEnd();
  assert.ok(end, "parabola end found on the side");
  await drag(end[0], end[1], 80);
  const c = (await state()).corners;
  assert.deepEqual(c[0], [250, 250], "the top corner stays");
  assert.deepEqual(c[1], [550, 250], "the other top corner stays");
  assert.deepEqual(c[2], [550, 450], "the far bottom corner stays");
  assert.ok(c[3][1] > 450, "the moving corner moves: " + JSON.stringify(c));
});

test("endpoint welded to the side, Rectangular unticked: the weld holds at its nail after a box move and an endpoint drag", async () => {
  await freshFigure();
  // Box layer: unticked, the bottom-right corner is moved by hand.
  await page.evaluate(() => { const ts = uiState.figures.tabs[uiState.figures.activeSubtab]; ts.instances[0].params.rectangular = false; ts.instances[0].update(ts.instances[0].params); });
  await drag(550, 450, 0, 0);            // no-op press: keeps the layers as they are
  await page.evaluate(async () => {
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    weldAtClick(tab, 250, 420, 12); refreshPoints(ts);            // the parabola's second end joins the left side
    const { selectLayer } = await import("/ui/figures/figureLayers.js");
    selectLayer(tab, 1);
  });
  await page.waitForTimeout(200);
  // Parabola layer: drag its second end left, along its arm.
  await page.mouse.move(ORIGIN.x + 250, ORIGIN.y + 420); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(ORIGIN.x + 250 - 4 * i, ORIGIN.y + 420); await page.waitForTimeout(30); }
  await page.mouse.up(); await page.waitForTimeout(350);
  const w = await page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const spot = (n) => { const q = ts.figure.points.find((p) => p.n === n); return q && [q.x, q.y]; };
    const weld = ts.figure.welds.find((x) => x.members.some((m) => m.layer === 1 && m.n === 5));
    return { members: weld ? weld.members.map((m) => spot(m.n)) : null, broken: [...(ts.brokenKeys || [])].length };
  });
  assert.ok(w.members, "the endpoint is still welded");
  const [p, q] = w.members;
  assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) <= 1.5, "the welded nail and the endpoint agree: " + JSON.stringify(w.members));
});

test("a weld the solver cannot meet is marked broken and reported with a Tick; nothing is refused", async () => {
  await freshFigure();
  const result = await page.evaluate(async () => {
    const { weldDragStep } = await import("/ui/figures/figureWeldMove.js");
    const { weldKey } = await import("/ui/figures/figureWeldModel.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    // Both layers sealed; the rectangle is shifted 30 px, so its welded corner no longer meets the parabola's.
    ts.figure.layers[0].sealed = true;
    ts.figure.layers[1].sealed = true;
    ts.figure.layers[0].transform = { ...(ts.figure.layers[0].transform || { angle: 0, tx: 0, ty: 0 }), tx: (ts.figure.layers[0].transform?.tx || 0) + 30 };
    const weld = ts.figure.welds[0];
    const note = weldDragStep(tab, weld.members[0].n, 0, 0);
    return { note, keys: [...(ts.brokenKeys || [])], expected: weldKey(weld), welds: ts.figure.welds.length };
  });
  assert.ok(result.note.startsWith("Stopped:"), "a note that keeps its Tick: " + result.note);
  assert.deepEqual(result.keys, [result.expected], "the weld is recorded as broken");
  assert.equal(result.welds, 1, "nothing is refused: the weld is still there");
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
