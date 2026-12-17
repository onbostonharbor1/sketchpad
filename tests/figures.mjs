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
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const started = Date.now();
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok, detail });

const browser = await chromium.launch({ headless: true, executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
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
  m.insertLayer(uiState.figures.activeSubtab, "drawLine", { params: { pt1: { x: 100, y: 100 }, pt2: { x: 300, y: 300 }, steps: 1 } });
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
await page.selectOption("#figureTemplateSelect", "guideRuler");
await page.waitForTimeout(300);
s = await state();
const ruler = s.layers.findIndex((l) => l.id === "guideRuler");
check("Ruler inserts as a guide layer", ruler >= 0 && s.layers[ruler].role === "guide", JSON.stringify(s));
await page.locator("#figure-sidebar .figure-guide-x").first().click().catch(() => {});
await page.waitForTimeout(250);
s = await state();
check("the guide X hides the Ruler", ruler >= 0 && s.layers[ruler].visible === false, JSON.stringify(s));
await page.selectOption("#figureTemplateSelect", "guideRuler");
await page.waitForTimeout(250);
s = await state();
check("inserting the Ruler again shows the hidden one and adds no layer", s.layers.length === 2 && s.layers[ruler].visible === true, JSON.stringify(s));

// 5. The rectangle is a template artifact, not a guide (17 December).
await newFigure();
await page.selectOption("#figureTemplateSelect", "artifact:templateRectangle");
await page.waitForTimeout(300);
s = await state();
check("the rectangle artifact inserts with role template", s.layers.length === 1 && s.layers[0].role === "template", JSON.stringify(s));
const inGuides = await page.evaluate(() => [...document.querySelectorAll("#figureTemplateSelect optgroup[label='Guides'] option")].map((o) => o.value));
check("the rectangle is not in the Guides group", !inGuides.includes("guide:templateRectangle") && !inGuides.includes("templateRectangle"), JSON.stringify(inGuides));

// 6. Templates are never welded to each other: two artifacts add no welds.
await newFigure();
await page.selectOption("#figureTemplateSelect", "artifact:templateRectangle");
await page.waitForTimeout(250);
await page.selectOption("#figureTemplateSelect", "artifact:templateEllipse");
await page.waitForTimeout(250);
s = await state();
check("two template artifacts add no welds", s.welds === 0, "welds=" + s.welds);

// 7. A saved figure is in the format the format check accepts.
await newFigure();
await insertLine();
check("a figure with a line is in the saved-file layout", (await formatProblems()).length === 0, JSON.stringify(await formatProblems()));

// 7b. R2: a rectangle with Rectangular unticked becomes a quadrilateral with the same four corners.
await newFigure();
await page.evaluate(async () => { const m = await import("/ui/figures/figureLayers.js");
  m.insertLayer(uiState.figures.activeSubtab, "rectangle", { params: { points: [{x:250,y:250},{x:550,y:250},{x:550,y:430},{x:250,y:430}], rotate: 0, rectangular: true, square: false, steps: 10, color: "#0044cc" } }); });
await page.waitForTimeout(300);
await page.locator("#action label", { hasText: "Rectangular" }).click().catch(() => {});
await page.waitForTimeout(400);
const r2 = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; return { id: t.figure.layers[0].id, corners: t.instances[0].params.points.map((q) => [Math.round(q.x), Math.round(q.y)]) }; });
check("R2: unticked Rectangular makes a quadrilateral with the same corners", r2.id === "quadrilateral" && JSON.stringify(r2.corners) === "[[250,250],[550,250],[550,430],[250,430]]", JSON.stringify(r2));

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
