// tests/weldMovement.mjs
// ============================================================
// Browser tests for welds and movements in Figures (15 December 2026).
// Each case makes a fresh figure: a Rectangle (templateRectangle, layer 0)
// and a Parabola (layer 1), joined at the corner (250, 250). Drags use the
// mouse, as a person would. Pure geometry is in tests/welds.mjs.
// 20 December (worklist item 21): five more cases on straight lines, each
// checking where every line ends up, not just that nothing failed: two
// welds on one object, a chain of three, a closed cycle, a locked and a
// free layer sharing a weld, and undo after a move that spread.
// Run: npm run test:weld-moves   (needs the dev server on port 5173)
// ============================================================

import { createRequire } from "module";
import assert from "node:assert/strict";
import { pinCanvas } from "./testCanvas.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const CORNER = { x: 250, y: 250 };          // the welded corner (rectangle corner 0, parabola end)
const CORNERS_AT_START = [[250, 250], [550, 250], [550, 450], [250, 450]];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pinCanvas(page);
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));

async function freshFigure() {
  await page.goto(process.env.SKETCHPAD_URL || "http://localhost:5173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.click("#figures-tab"); await page.waitForTimeout(600);
  await page.locator("#subtabs button", { hasText: "Categories" }).click(); await page.waitForTimeout(250);
  await page.click("#createFigureButton"); await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    insertLayer(tab, "templateRectangle");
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
  // Read the actual display transform. The backing canvas remains in logical pixels.
  const {left,top,sx,sy} = await page.locator("#sharedCanvas").evaluate(c => {
    const r = c.getBoundingClientRect();
    return {left:r.left,top:r.top,sx:r.width/c.width,sy:r.height/c.height};
  });
  await page.mouse.move(left + x0*sx, top + y0*sy); await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(left + x0*sx, top + (y0 + dy * i / 10)*sy);
    await page.waitForTimeout(30);
  }
  await page.mouse.up(); await page.waitForTimeout(350);
}

// nearly: the corners within a pixel of where they are wanted. The canvas is shown at less than its own size, so a
// mouse drag lands a pixel short or long depending on where the canvas sits on the page.
function nearly(corners, wanted) {
  const off = corners.length !== wanted.length || corners.some(([x, y], i) => Math.abs(x - wanted[i][0]) > 1 || Math.abs(y - wanted[i][1]) > 1);
  assert.ok(!off, "corners " + JSON.stringify(corners) + ", wanted " + JSON.stringify(wanted));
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
  nearly(after.corners, CORNERS_AT_START.map(([x, y]) => [x, y + 40]));
  assert.equal(after.welds, 1);
});

test("corner drag, Rectangular unticked: only the welded corner moves", async () => {
  await freshFigure();
  await page.evaluate(() => { uiState.figures.tabs[uiState.figures.activeSubtab].instances[0].params.rectangular = false; });
  await drag(CORNER.x, CORNER.y, 40);
  const after = await state();
  nearly(after.corners, [[250, 290], [550, 250], [550, 450], [250, 450]]);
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

test("a weld the solver cannot meet is marked broken and reported as news (no Tick); nothing is refused", async () => {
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
  assert.ok(result.note.startsWith("Moved."), "the note says the move happened: " + result.note);
  const ticked = await page.evaluate(async (note) => {
    const { isErrorNote } = await import("/ui/figures/figurePointer.js");
    return isErrorNote(note);
  }, result.note);
  assert.equal(ticked, false, "news, so no Tick");
  assert.deepEqual(result.keys, [result.expected], "the weld is recorded as broken");
  assert.equal(result.welds, 1, "nothing is refused: the weld is still there");
});

// ---- Straight lines (20 December, worklist item 21) ----------------------
// freshLines: a new figure of Lines (drawLine, 10 steps), each given as its two ends; a right-click weld
// at each joint; then the chosen layer. Returns what each weld said.
async function freshLines(ends, joints, chosen) {
  await page.goto(process.env.SKETCHPAD_URL || "http://localhost:5173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.click("#figures-tab"); await page.waitForTimeout(600);
  await page.locator("#subtabs button", { hasText: "Categories" }).click(); await page.waitForTimeout(250);
  await page.click("#createFigureButton"); await page.waitForTimeout(400);
  return page.evaluate(async ([ends, joints, chosen]) => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab; const ts = uiState.figures.tabs[tab];
    for (const pair of ends) {
      insertLayer(tab, "drawLine", { params: { points: pair.map(([x, y]) => ({ x, y })), steps: 10 } });
    }
    refreshPoints(ts);
    const said = joints.map(([x, y]) => weldAtClick(tab, x, y, 12)?.message || "");
    refreshPoints(ts);
    selectLayer(tab, chosen);
    return said;
  }, [ends, joints, chosen]);
}

// lineEnds: where each line's two ends are on the canvas (through its layer's transform), and
// whether each weld is met (its members on one spot).
const lineEnds = () => page.evaluate(async () => {
  const { weldIsMet } = await import("/ui/figures/figureWeldModel.js");
  const { applyTransform } = await import("/draw/drawTransform.js");
  const { refreshPoints } = await import("/ui/figures/figurePoints.js");
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  refreshPoints(ts);
  const ends = ts.instances.map((instance, i) => instance.params.points.slice(0, 2).map((p) => {
    const at = applyTransform(ts.figure.layers[i].transform || null, p);
    return [at.x, at.y];
  }));
  return { ends, met: (ts.figure.welds || []).map((weld) => weldIsMet(ts.figure, weld, 0.5)) };
});

// dragFromTo: a mouse drag in ten steps from one canvas spot to another.
async function dragFromTo(x0, y0, x1, y1) {
  const { left, top, sx, sy } = await page.locator("#sharedCanvas").evaluate((c) => {
    const r = c.getBoundingClientRect();
    return { left: r.left, top: r.top, sx: r.width / c.width, sy: r.height / c.height };
  });
  await page.mouse.move(left + x0 * sx, top + y0 * sy); await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(left + (x0 + (x1 - x0) * i / 10) * sx, top + (y0 + (y1 - y0) * i / 10) * sy);
    await page.waitForTimeout(30);
  }
  await page.mouse.up(); await page.waitForTimeout(350);
}

// near: each end within 2 px of where it should be (the mouse lands on whole screen pixels).
function assertEnds(actual, expected, what) {
  actual.forEach((line, i) => line.forEach(([x, y], k) => {
    const [ex, ey] = expected[i][k];
    assert.ok(Math.abs(x - ex) <= 2 && Math.abs(y - ey) <= 2,
      what + ": line " + (i + 1) + " end " + (k + 1) + " at (" + x.toFixed(1) + ", " + y.toFixed(1) + "), expected (" + ex + ", " + ey + ")");
  }));
}

// A line with a weld at each end: dragging one partner moves that end only; the other end, and the
// line welded there, stay; both welds hold.
const TWO_WELDS = [[[200, 200], [400, 200]], [[200, 200], [200, 400]], [[400, 200], [400, 400]]];
test("two welds on one line: the dragged weld's end follows, the other end and its partner stay", async () => {
  await freshLines(TWO_WELDS, [[200, 200], [400, 200]], 1);
  await dragFromTo(200, 200, 230, 170);
  const after = await lineEnds();
  assertEnds(after.ends, [[[230, 170], [400, 200]], [[230, 170], [200, 400]], [[400, 200], [400, 400]]], "after the drag");
  assert.deepEqual(after.met, [true, true], "both welds hold");
});

test("undo after a move that spread to another layer puts every line back, welds held", async () => {
  await freshLines(TWO_WELDS, [[200, 200], [400, 200]], 1);
  await dragFromTo(200, 200, 230, 170);
  await page.keyboard.press("Control+z"); await page.waitForTimeout(300);
  const undone = await lineEnds();
  assertEnds(undone.ends, TWO_WELDS, "after Ctrl+Z");
  assert.deepEqual(undone.met, [true, true], "both welds hold");
});

// Three lines in a row, welded end to end: the weld that is dragged moves; the next one along stays.
test("a chain of three: the dragged joint moves, the far joint and the last line stay", async () => {
  await freshLines([[[100, 300], [200, 300]], [[200, 300], [300, 300]], [[300, 300], [400, 300]]], [[200, 300], [300, 300]], 0);
  await dragFromTo(200, 300, 200, 250);
  const after = await lineEnds();
  assertEnds(after.ends, [[[100, 300], [200, 250]], [[200, 250], [300, 300]], [[300, 300], [400, 300]]], "after the drag");
  assert.deepEqual(after.met, [true, true], "both welds hold");
});

// A triangle of three lines welded at its three corners: one corner moves; the two lines that meet
// there follow it; the other two corners stay.
test("a closed cycle: one corner of a welded triangle moves, the other two stay, all three welds hold", async () => {
  await freshLines([[[200, 200], [400, 200]], [[400, 200], [300, 380]], [[300, 380], [200, 200]]], [[200, 200], [400, 200], [300, 380]], 0);
  await dragFromTo(200, 200, 180, 150);
  const after = await lineEnds();
  assertEnds(after.ends, [[[180, 150], [400, 200]], [[400, 200], [300, 380]], [[300, 380], [180, 150]]], "after the drag");
  assert.deepEqual(after.met, [true, true, true], "all three welds hold");
});

// A locked layer never moves. Its free partner moves as it is dragged: by its far end the weld holds;
// by the welded end the weld cannot be kept, so it breaks (nothing refused, the weld stays).
test("a locked and a free layer sharing a weld: the locked one never moves; the weld breaks rather than move it", async () => {
  await freshLines([[[200, 300], [400, 300]], [[400, 300], [400, 450]]], [[400, 300]], 1);
  await page.evaluate(() => { uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers[0].locked = true; });
  await dragFromTo(400, 450, 450, 450);
  const farEnd = await lineEnds();
  assertEnds(farEnd.ends, [[[200, 300], [400, 300]], [[400, 300], [450, 450]]], "after dragging the free line's far end");
  assert.deepEqual(farEnd.met, [true], "the weld holds");
  await dragFromTo(400, 300, 420, 260);
  const weldEnd = await lineEnds();
  assertEnds(weldEnd.ends, [[[200, 300], [400, 300]], [[420, 260], [450, 450]]], "after dragging the welded end");
  assert.deepEqual(weldEnd.met, [false], "the weld is broken, not kept by moving the locked line");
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
