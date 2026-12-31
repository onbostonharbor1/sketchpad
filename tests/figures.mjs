// tests/figures.mjs
// ============================================================
// Browser tests of the Figures tab and templates (17 December). Each
// check starts from a new figure and is independent of the others.
// Needs the app running (Vite on 5173, the Node service on 5174).
//   npm run test:figures
// Containers are tested separately (npm run test:containers and
// npm run test:stage -- containers). Pure Node figure checks:
// npm run test:figures-fast.
// ============================================================

import { createRequire } from "node:module";
import { pickTemplate } from "./stages/figurePickers.mjs";
import { pinCanvas } from "./testCanvas.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const started = Date.now();
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok, detail });

const browser = await chromium.launch({ headless: true, executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pinCanvas(page);
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));

await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

// A new empty figure, in the Figures tab's Categories subtab.
async function newFigure() {
  await page.click("#tabs button:has-text('Figures'), button:has-text('Figures')").catch(() => {});
  await page.locator("#subtabs button", { hasText: "Categories" }).click().catch(() => {});
  await page.waitForTimeout(300);
  await page.click("#createFigureButton");
  await page.waitForTimeout(400);
}

const state = () => page.evaluate(() => {
  const t = uiState.figures.tabs[uiState.figures.activeSubtab];
  return { layers: t.figure.layers.map((l) => ({ kind: l.kind, id: l.id, role: l.role, visible: l.visible })),
           active: t.figure.activeLayer, welds: (t.figure.welds || []).length };
});

const insertLine = () => page.evaluate(async () => {
  const m = await import("/ui/figures/figureLayers.js");
  m.insertLayer(uiState.figures.activeSubtab, "drawLine", { params: { points: [{ x: 100, y: 100 }, { x: 300, y: 300 }], steps: 1 } });
});

const formatProblems = () => page.evaluate(async () => {
  const { checkFigureFormat } = await import("/ui/figures/figureModel.js");
  return checkFigureFormat(uiState.figures.tabs[uiState.figures.activeSubtab].figure);
});

// 1. A new figure starts empty and is in the saved-file layout.
await newFigure();
let s = await state();
check("new figure starts with no layers", s.layers.length === 0, JSON.stringify(s));
check("new figure passes the format check", (await formatProblems()).length === 0, JSON.stringify(await formatProblems()));

// 2. Inserting a line adds one stitch layer, active.
await insertLine();
s = await state();
check("inserting a line adds one stitch layer", s.layers.length === 1 && s.layers[0].role === "stitch", JSON.stringify(s));
check("the new layer is the active layer", s.active === 0, "active=" + s.active);

// 3. Undo removes the layer again.
await page.evaluate(async () => { const u = await import("/ui/figures/figureUndo.js"); u.undoFigure(uiState.figures.activeSubtab); });
await page.waitForTimeout(200);
s = await state();
check("undo removes the inserted layer", s.layers.length === 0, JSON.stringify(s));

// 4. The Ruler is a guide: grey, with an X that hides it; inserting again shows it.
await newFigure();
await insertLine();
await pickTemplate(page, "guideRuler");
await page.waitForTimeout(300);
s = await state();
const ruler = s.layers.findIndex((l) => l.id === "guideRuler");
check("Ruler inserts as a guide layer", ruler >= 0 && s.layers[ruler].role === "guide", JSON.stringify(s));
await page.locator("#figure-sidebar .figure-guide-x").first().click().catch(() => {});
await page.waitForTimeout(250);
s = await state();
check("the guide X hides the Ruler", ruler >= 0 && s.layers[ruler].visible === false, JSON.stringify(s));
await pickTemplate(page, "guideRuler");
await page.waitForTimeout(250);
s = await state();
check("inserting the Ruler again shows the hidden one and adds no layer", s.layers.length === 2 && s.layers[ruler].visible === true, JSON.stringify(s));

// 5. The rectangle is a template artifact, not a guide (17 December).
await newFigure();
await pickTemplate(page, "artifact:templateRectangle");
await page.waitForTimeout(300);
s = await state();
check("the rectangle artifact inserts with role template", s.layers.length === 1 && s.layers[0].role === "template", JSON.stringify(s));
// The Template panel's Guides frame lists the guides only (figureTemplatePanel.js makeFrame).
const inGuides = await page.evaluate(async () => {
  const { openTemplatePanel } = await import("/ui/figures/figureTemplatePanel.js");
  const { uiState } = await import("/ui/uiState.js");
  openTemplatePanel(uiState.figures.activeSubtab);
  const frames = [...document.querySelectorAll(".template-frame")];
  const guides = frames.find((f) => f.firstChild && f.firstChild.textContent === "Guides");
  return guides ? [...guides.querySelectorAll("button")].map((b) => b.title) : [];
});
check("the rectangle is not in the Guides group", inGuides.length > 0 && !inGuides.some((t) => /rectangle/i.test(t)), JSON.stringify(inGuides));
// The check opened the Template panel over Categories; leave it so Create Figure shows again.
await page.locator("#subtabs button", { hasText: "Categories" }).click().catch(() => {});
await page.keyboard.press("Escape").catch(() => {});
await page.waitForTimeout(300);

// 6. Templates are never welded to each other: two artifacts add no welds.
await newFigure();
await pickTemplate(page, "artifact:templateRectangle");
await page.waitForTimeout(250);
await pickTemplate(page, "artifact:templateEllipse");
await page.waitForTimeout(250);
s = await state();
check("two template artifacts add no welds", s.welds === 0, "welds=" + s.welds);

// 7. A saved figure is in the format the format check accepts.
await newFigure();
await insertLine();
check("a figure with a line is in the saved-file layout", (await formatProblems()).length === 0, JSON.stringify(await formatProblems()));

// 7b. R2 (18 December, b9e190d): a rectangle with Rectangular unticked becomes a polygon with its four corners (one-way).
await newFigure();
await page.evaluate(async () => { const m = await import("/ui/figures/figureLayers.js");
  m.insertLayer(uiState.figures.activeSubtab, "rectangle", { params: { points: [{x:250,y:250},{x:550,y:250},{x:550,y:430},{x:250,y:430}], rotate: 0, rectangular: true, square: false, steps: 10, color: "#0044cc" } }); });
await page.waitForTimeout(300);
await page.click("#action .ctrl-tab[data-tab=shape]");   // Rect. is the object's own control (Build 539)
await page.locator("#action label", { hasText: "Rect." }).click().catch(() => {});
await page.waitForTimeout(400);
const r2 = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; return { id: t.figure.layers[0].id }; });
check("R2: unticked Rectangular turns the rectangle into a polygon", r2.id === "polygon", JSON.stringify(r2));

// 7c. C-weld and C-move (17 December): a point on a container's box stays welded to a line's end when the
// container moves, and the line end moves with it.
await newFigure();
const cm = await page.evaluate(async () => {
  const L = await import("/ui/figures/figureLayers.js");
  const P = await import("/ui/figures/figurePoints.js");
  const W = await import("/ui/figures/figureWeldModel.js");
  const M = await import("/ui/figures/figureWeldMove.js");
  const { redrawFigure } = await import("/ui/figures/figureDraw.js");
  const tab = uiState.figures.activeSubtab;
  L.insertLayer(tab, "drawLine", { params: { points: [{ x: 100, y: 100 }, { x: 300, y: 300 }], steps: 1 } });
  const inner = JSON.parse(JSON.stringify(uiState.figures.tabs[tab].figure));
  L.insertContainer(tab, inner, "inner");
  const t = uiState.figures.tabs[tab];
  redrawFigure(tab);
  const ci = t.figure.layers.length - 1;
  const bp = P.addBoxPoint(t.figure, ci, 0, 50);
  const lp = { n: t.figure.nextPoint++, kind: "handle", layer: 0, h: 1, x: bp.x, y: bp.y, dx: 0, dy: 0 };
  t.figure.points.push(lp);
  W.createOrJoinWeld(t.figure, bp.n, lp.n);
  const snap = M.snapshotWeldMembers(t.figure, ci);
  t.figure.layers[ci].transform.tx += 40;
  redrawFigure(tab);
  M.propagateAfterChange(tab, ci, snap);
  P.refreshPoints(t);
  // The line's end in figure coordinates: its object point with the layer transform applied (the object point stays put).
  const end = t.figure.points.find((q) => q.n === lp.n);
  return { weldMet: W.weldIsMet(t.figure, t.figure.welds[0]), endX: Math.round(end.x), boxX: Math.round(bp.x) };
});
check("C-weld/C-move: a box point stays welded when the container moves, and the line end moves with it", cm.weldMet && cm.endX === 240 && cm.boxX === 240, JSON.stringify(cm));

// 7d. C-follow (17 December): a change to a container's contents moves its box, and the box point with it.
await newFigure();
const cf = await page.evaluate(async () => {
  const L = await import("/ui/figures/figureLayers.js");
  const P = await import("/ui/figures/figurePoints.js");
  const C = await import("/ui/figures/figureContainers.js");
  const { redrawFigure } = await import("/ui/figures/figureDraw.js");
  const tab = uiState.figures.activeSubtab;
  L.insertLayer(tab, "drawLine", { params: { points: [{ x: 100, y: 100 }, { x: 300, y: 300 }], steps: 1 } });
  const inner = JSON.parse(JSON.stringify(uiState.figures.tabs[tab].figure));
  L.insertContainer(tab, inner, "inner");
  const t = uiState.figures.tabs[tab];
  redrawFigure(tab);
  const ci = t.figure.layers.length - 1;
  const bp = P.addBoxPoint(t.figure, ci, 0, 50);
  const innerFig = t.figure.layers[ci].figure;
  const inst = C.embeddedInstances(innerFig)[0];
  inst.params.points[1] = { x: 400, y: 300 };
  innerFig.layers[0].params.points[1] = { x: 400, y: 300 };
  redrawFigure(tab);
  P.refreshPoints(t);
  const now = t.figure.points.find((p) => p.n === bp.n);
  return { x: now ? Math.round(now.x) : null, y: now ? Math.round(now.y) : null };
});
check("C-follow: a change to the contents moves the box point with the box (side point 50 of the top side: x 250)", cf.x === 250 && cf.y === 100, JSON.stringify(cf));

// 8. No uncaught errors while doing all of the above.
check("no uncaught page errors", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));

await browser.close();

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log((r.ok ? "ok   " : "FAIL ") + r.name + (r.ok ? "" : "\n     " + r.detail));
}
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`${results.length - failed} of ${results.length} passed in ${seconds} s`);
process.exitCode = failed ? 1 : 0;
