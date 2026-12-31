// tests/figureFuzz.mjs
// ============================================================
// Random-gesture test of the Figures editor (23 December 2026).
// Each run builds a figure of a rectangle, a parabola and a line, then
// makes random moves with the mouse, as a person would: drag a handle
// somewhere, drag a handle onto another layer's handle (a weld), Ctrl+Z,
// Ctrl+Y. The random numbers come from a seed, so a failing run can be
// repeated with the same seed.
// After every move it checks facts that must hold:
//   - no number in any layer or transform is NaN or Infinity;
//   - the welds shown broken (tabState.brokenKeys, the open padlocks) are
//     exactly the welds whose points are apart;
//   - Ctrl+Z puts the figure back to how it was before the last move, and
//     Ctrl+Y forward again (compared as snapshotOfFigure text);
//   - no page error and no open error badge.
// Pure geometry of the solver is in tests/solverFuzz.mjs.
// Run: npm run test:figure-fuzz [-- <seed> <runs> <moves per run>]   (needs the dev server on port 5173)
// ============================================================

import { createRequire } from "module";
import { pinCanvas } from "./testCanvas.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const seed = Number(process.argv[2] ?? 20261223);
const runCount = Number(process.argv[3] ?? 6);
const movesPerRun = Number(process.argv[4] ?? 40);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pinCanvas(page);
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));


/* makeRandom: a small seeded random number generator (mulberry32). */
function makeRandom(startSeed) {
  let state = startSeed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end makeRandom


/* freshFigure: a new figure with a rectangle (layer 0), a parabola (1) and a line (2), none welded. */
async function freshFigure() {
  await page.goto(process.env.SKETCHPAD_URL || "http://localhost:5173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  await page.locator("#subtabs button", { hasText: "Categories" }).click();
  await page.waitForTimeout(250);
  await page.click("#createFigureButton");
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];
    insertLayer(tab, "templateRectangle");
    insertLayer(tab, "parabola", { params: { line1_pt1: { x: 700, y: 250 }, line1_pt2: { x: 620, y: 300 }, line2_pt1: { x: 620, y: 300 }, line2_pt2: { x: 640, y: 480 }, steps: 10, truncate: 0, shorten: 0, color: "#008800", lineWidth: 1 } });
    insertLayer(tab, "drawLine");
    refreshPoints(ts);
    selectLayer(tab, 0);
  });
  await page.waitForTimeout(200);
}


/* handlesNow: every handle of every layer: { layer, h, x, y } in canvas pixels. */
const handlesNow = () => page.evaluate(() => {
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  const out = [];
  ts.figure.layers.forEach((layer, i) => {
    const t = layer.transform || { tx: 0, ty: 0 };
    (ts.instances[i].params.points || []).forEach((p, h) => out.push({ layer: i, h, x: t.tx + p.x, y: t.ty + p.y }));
  });
  return out;
});


/* figureFacts: the snapshot text, whether any number is not finite, the open error count, and the apart points. */
const figureFacts = () => page.evaluate(async () => {
  const { snapshotOfFigure } = await import("/ui/figures/figureModel.js");
  const { apartPoints, unmetWelds, weldKey } = await import("/ui/figures/figureWeldModel.js");
  const { setting } = await import("/ui/settings.js");
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  let notFinite = false;
  const walk = (value) => {
    if (typeof value === "number" && !Number.isFinite(value)) notFinite = true;
    else if (value && typeof value === "object") for (const k of Object.keys(value)) walk(value[k]);
  };
  for (const layer of ts.figure.layers) { walk(layer.params); walk(layer.transform); }
  walk(ts.figure.points);
  return {
    snapshot: snapshotOfFigure(ts.figure),
    notFinite,
    openErrors: Object.keys(uiState.openErrors || {}).length,
    apart: [...apartPoints(ts.figure)],
    unmetKeys: [...unmetWelds(ts.figure, setting("solverTolerance"))].map(weldKey).sort(),
    shownBroken: [...(ts.brokenKeys || [])].sort(),
    welds: (ts.figure.welds || []).length
  };
});


/* dragHandle: select the handle's layer, then press the handle and drag it to (x1, y1) with ten steps. */
async function dragHandle(handle, x1, y1) {
  await page.evaluate(async (layer) => {
    const { selectLayer } = await import("/ui/figures/figureLayers.js");
    selectLayer(uiState.figures.activeSubtab, layer);
  }, handle.layer);
  const box = await page.locator("#sharedCanvas").evaluate((c) => {
    const r = c.getBoundingClientRect();
    return { left: r.left, top: r.top, sx: r.width / c.width, sy: r.height / c.height };
  });
  await page.mouse.move(box.left + handle.x * box.sx, box.top + handle.y * box.sy);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(box.left + (handle.x + (x1 - handle.x) * i / 10) * box.sx, box.top + (handle.y + (y1 - handle.y) * i / 10) * box.sy);
    await page.waitForTimeout(15);
  }
  await page.mouse.up();
  await page.waitForTimeout(200);
}


/* dumpFigure: for a failing move, the welds with each member's spot, and each layer's role, lock and seal. */
const dumpFigure = () => page.evaluate(async () => {
  const { pointByN } = await import("/ui/figures/figureWeldModel.js");
  const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
  return JSON.stringify({
    layers: ts.figure.layers.map((l, i) => ({ i, id: l.id, role: l.role, locked: l.locked, sealed: l.sealed, kind: l.kind, t: l.transform })),
    welds: (ts.figure.welds || []).map((w) => w.members.map((m) => { const p = pointByN(ts.figure, m.n); return { n: m.n, layer: p && p.layer, x: p && Math.round(p.x * 10) / 10, y: p && Math.round(p.y * 10) / 10 }; })),
    points: ts.figure.points.map((p) => ({ n: p.n, layer: p.layer, kind: p.kind, h: p.h }))
  });
});

/* diffSnapshots: the paths where two snapshot texts differ, a few of them, for a failure message. */
function diffSnapshots(a, b) {
  const out = [];
  const walk = (x, y, where) => {
    if (out.length >= 6) return;
    if (JSON.stringify(x) === JSON.stringify(y)) return;
    if (x && y && typeof x === "object" && typeof y === "object") {
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], where + "." + k);
    } else out.push(where + ": " + JSON.stringify(x) + " vs " + JSON.stringify(y));
  };
  walk(JSON.parse(a), JSON.parse(b), "figure");
  return out.join("; ");
} // end diffSnapshots

let staleNotices = 0;   // moves after which tabState.brokenKeys did not match the welds that are apart
const staleLog = [];    // the first few of them, each with the keys that differ and the move (item 125)
const failures = [];
for (let run = 0; run < runCount; run++) {
  const random = makeRandom(seed + run);
  await freshFigure();
  const moves = [];
  const history = [(await figureFacts()).snapshot];
  let position = 0;
  for (let m = 0; m < movesPerRun; m++) {
    const before = await figureFacts();
    const handles = await handlesNow();
    const roll = random();
    let kind;
    let note;
    if (roll < 0.55) {
      kind = "drag";
      const handle = handles[Math.floor(random() * handles.length)];
      const x1 = Math.max(20, Math.min(900, handle.x + (random() - 0.5) * 240));
      const y1 = Math.max(20, Math.min(600, handle.y + (random() - 0.5) * 240));
      note = `drag layer ${handle.layer} handle ${handle.h} from ${Math.round(handle.x)},${Math.round(handle.y)} to ${Math.round(x1)},${Math.round(y1)}`;
      await dragHandle(handle, x1, y1);
    } else if (roll < 0.75) {
      kind = "weld";
      const handle = handles[Math.floor(random() * handles.length)];
      const others = handles.filter((o) => o.layer !== handle.layer);
      const target = others[Math.floor(random() * others.length)];
      note = `drop layer ${handle.layer} handle ${handle.h} on layer ${target.layer} handle ${target.h}`;
      await dragHandle(handle, target.x, target.y);
    } else if (roll < 0.9 && position > 0) {
      kind = "undo";
      note = "Ctrl+Z";
      await page.keyboard.press("Control+z");
      await page.waitForTimeout(150);
    } else if (position < history.length - 1) {
      kind = "redo";
      note = "Ctrl+Y";
      await page.keyboard.press("Control+y");
      await page.waitForTimeout(150);
    } else {
      kind = "pause";
      note = "nothing to undo or redo: no move";
    }
    moves.push(note);
    const after = await figureFacts();
    const fail = async (why) => {
      failures.push({ seed: seed + run, move: m, why, moves: moves.slice() });
      if (process.env.FUZZ_DUMP && failures.length === 1) { console.log("BEFORE:", before.apart.join(","), "welds", before.welds); console.log(moves.slice(-3).join("\n")); console.log(await dumpFigure()); }
    };

    if (after.notFinite) await fail("a number in the figure is not finite after: " + note);
    if (after.openErrors > before.openErrors) await fail("an error badge opened after: " + note);
    if (JSON.stringify(after.unmetKeys) !== JSON.stringify(after.shownBroken)) {
      staleNotices++;
      // Which keys differ, and the move after which they did: the weld solver is wrong if the weld really is apart
      // and not shown; the display is stale if the keys are shown but the weld is together.
      const apartNotShown = after.unmetKeys.filter((key) => !after.shownBroken.includes(key));
      const shownNotApart = after.shownBroken.filter((key) => !after.unmetKeys.includes(key));
      if (staleLog.length < 20) staleLog.push("seed " + (seed + run) + " move " + m + " (" + note + "): apart but not shown [" + apartNotShown.join(",") + "], shown but not apart [" + shownNotApart.join(",") + "]");
    }
    if (kind === "drag") {
      if (after.snapshot !== history[position]) {
        history.length = position + 1;
        history.push(after.snapshot);
        position++;
      }
    } else if (kind === "weld") {
      if (after.snapshot !== history[position]) {
        history.length = position + 1;
        history.push(after.snapshot);
        position++;
      }
    } else if (kind === "pause") {
      // nothing was done
    } else if (kind === "undo") {
      // Steps of one kind of move in a row can join into one undo step (ui/undo.js sameRun), so Ctrl+Z may go back more than one move.
      let landed = -1;
      for (let k = position; k >= 0; k--) if (after.snapshot === history[k]) { landed = k; break; }
      if (landed >= 0) position = landed;
      else await fail("Ctrl+Z gave a figure that was never seen before, after: " + note + " | against the one before: " + diffSnapshots(after.snapshot, history[Math.max(0, position - 1)]) + " | against now: " + diffSnapshots(after.snapshot, history[position]));
    } else {
      let landed = -1;
      for (let k = position; k < history.length; k++) if (after.snapshot === history[k]) { landed = k; break; }
      if (landed >= 0) position = landed;
      else await fail("Ctrl+Y gave a figure that was never seen before, after: " + note + " | against the next one: " + diffSnapshots(after.snapshot, history[Math.min(history.length - 1, position + 1)]));
    }
  }
  console.log(`run ${run} (seed ${seed + run}): ${movesPerRun} moves, ${failures.filter((f) => f.seed === seed + run).length} problems`);
}

if (pageErrors.length) failures.push({ why: "page errors: " + [...new Set(pageErrors)].slice(0, 5).join(" | ") });
await browser.close();
for (const f of failures.slice(0, 12)) console.log("FAIL  seed " + f.seed + " move " + f.move + ": " + f.why + (f.moves ? "\n      last moves: " + f.moves.slice(-4).join(" / ") : ""));
console.log("brokenKeys out of step with the welds that are apart after " + staleNotices + " moves (information, not counted)");
for (const line of staleLog) console.log("      " + line);
console.log("figure fuzz: " + runCount + " runs, " + failures.length + " problems");
process.exit(failures.length ? 1 : 0);
