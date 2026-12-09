/* tests/stages/templates.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- templates) as well as within the
   full run (npm run test:tabs). Self-contained: it starts from a new
   figure and leaves nothing behind.
   ------------------------------------------------------------ */
/* 2026-12-04: templates. The Figures Parabola button's parabola has its
   corner joined; the alignment grid snaps a dragged handle to an
   intersection (or a line), Shift drags freely, a joined corner snaps
   too, and there is one grid per figure; Flatten into artifact... saves
   the figure as one artifact, offered in Template... and Utilities >
   Artifacts, whose corners reshape it with a bisector staying a bisector. */

import fs from "node:fs";
import path from "node:path";

export const title = "templates: joined parabola, alignment grid, flatten";

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure, plainParabola }) {
  const box = () => page.evaluate(() => { const b = document.getElementById("interaction-layer").getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
  const at  = async (x, y) => { const r = await box(); return [r[0] + x * r[2] / 800, r[1] + y * r[3] / 800]; };
  const pull = async (x0, y0, x1, y1, shift = false) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    await page.mouse.move(...a); await page.mouse.down();
    if (shift) await page.keyboard.down("Shift");
    await page.mouse.move(...b, { steps: 8 });
    if (shift) await page.keyboard.up("Shift");
    await page.mouse.up(); await page.waitForTimeout(250);
  };
  const pick = async (i) => { await page.locator(`#figure-sidebar .figure-layer-row[data-layer="${i}"] .figure-layer-number`).click(); await page.waitForTimeout(300); };
  const handles = (i) => page.evaluate((i) => uiState.figures.tabs[uiState.figures.activeSubtab].instances[i].params.points.map((p) => ({ x: p.x, y: p.y })), i);
  const near = (a, b, tol = 0.6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;
  const issues = [];

  // Joined parabola.
  await newFigure();
  await page.click("#figureInsert_parabola"); await page.waitForTimeout(400);
  const welds0 = await page.evaluate(() => (uiState.figures.tabs[uiState.figures.activeSubtab].figure.welds || []).length);
  await pull(50, 350, 120, 300);
  const p1 = await handles(0);
  if (welds0 !== 1 || !near(p1[1], p1[3]) || near(p1[1], { x: 50, y: 350 })) issues.push("joined parabola " + JSON.stringify({ welds0, p1 }));

  // Alignment grid (50 px, origin 400,400): intersection snap, Shift free, joined corner, one per figure.
  await page.selectOption("#figureTemplateSelect", "alignmentGrid"); await page.waitForTimeout(400);
  await pick(0);
  await pull(350, 350, 247, 204);
  const g1 = await handles(0);
  await pull(250, 200, 253, 227, true);
  const g2 = await handles(0);
  await pull(120, 300, 104, 246);
  const g3 = await handles(0);
  await page.selectOption("#figureTemplateSelect", "alignmentGrid"); await page.waitForTimeout(400);
  const grids = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.filter((l) => l.id === "alignmentGrid").length);
  if (!near(g1[4], { x: 250, y: 200 })) issues.push("grid snap " + JSON.stringify(g1[4]));
  if (near(g2[4], { x: 250, y: 200 }) || near(g2[4], { x: 250, y: 250 })) issues.push("shift drags freely " + JSON.stringify(g2[4]));
  if (!near(g3[1], { x: 100, y: 250 }) || !near(g3[3], { x: 100, y: 250 })) {
    const why = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      const grid = t.figure.layers.find((l) => l.id === "alignmentGrid");
      return { grid: grid && { ...grid.params, points: undefined }, welds: t.figure.welds, active: t.figure.activeLayer,
               points: t.figure.points.map((p) => [p.n, p.layer, p.kind, p.arm, p.t, p.h]), canvas: window.drawCanvas.width,
               note: document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "" }; });
    issues.push("joined corner snaps " + JSON.stringify([g2[1], g3[1], g3[3]]) + " " + JSON.stringify(why));
  }
  if (grids !== 1) issues.push("one grid per figure: " + grids);

  // Flatten: a rectangle with a line across its middle, top to bottom.
  await newFigure();
  await page.selectOption("#figureTemplateSelect", "artifact:scaffoldRectangle"); await page.waitForTimeout(400);
  await page.click("#figureInsert_drawLine"); await page.waitForTimeout(400);
  // The two-point Line this test was written for (a new Line has 16 since 8 December).
  await page.evaluate(async () => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    t.instances[1].params.numPoints = 2; t.instances[1].update(t.instances[1].params);
    const { redrawFigure } = await import("/ui/figures/figureDraw.js"); redrawFigure(uiState.figures.activeSubtab); });
  const l0 = await handles(1);
  // Each end dragged near a side and attached there by right-click (Phase A4:
  // only a corner welds on a drop).
  const rightClick = async (x, y) => { const p = await at(x, y); await page.mouse.click(...p, { button: "right" }); await page.waitForTimeout(300); };
  await pull(l0[0].x, l0[0].y, 400, 252); await rightClick(400, 252);
  await pull(l0[1].x, l0[1].y, 400, 448); await rightClick(400, 448);
  const answer = (d) => d.type() === "prompt" ? d.accept("Test flattened box") : d.accept();
  page.on("dialog", answer);
  await page.locator("#caption .caption-buttons button", { hasText: /^v$/ }).click(); await page.waitForTimeout(300);
  await page.locator(".caption-menu-item", { hasText: "Flatten into artifact..." }).click(); await page.waitForTimeout(1500);
  page.off("dialog", answer);
  const option = await page.evaluate(() => [...document.querySelectorAll("#figureTemplateSelect option.flat")].map((o) => o.value).find((v) => v === "flat:Test_flattened_box.json"));
  if (!option) issues.push("flatten: no Template... entry");
  else {
    await newFigure();
    await page.selectOption("#figureTemplateSelect", option); await page.waitForTimeout(500);
    const flat = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; const i = t.instances.at(-1);
      return { id: t.figure.layers.at(-1).id, role: t.figure.layers.at(-1).role, segments: i.params.segments.length, attach: i.params.attach.length, c: i.params.points.map((p) => ({ x: p.x, y: p.y })) }; });
    if (flat.id !== "flatArtifact" || flat.role !== "scaffold" || flat.segments !== 5 || flat.attach < 6) issues.push("flattened layer " + JSON.stringify(flat));
    await pull(flat.c[2].x, flat.c[2].y, flat.c[2].x + 100, flat.c[2].y + 60);
    // The middle line still runs from the top edge's midpoint to the bottom edge's.
    const mid = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; const i = t.instances.at(-1);
      const c = i.params.points;
      const m = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const top = m(c[0], c[1]), bottom = m(c[3], c[2]);
      const close = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) <= 1.5;
      return { top, bottom, found: i.placedSegments().some((s) => (close(s.a, top) && close(s.b, bottom)) || (close(s.b, top) && close(s.a, bottom))) }; });
    if (!mid.found) issues.push("bisector stays a bisector " + JSON.stringify(mid));

    await page.click("#utilities-tab"); await page.waitForTimeout(800);
    await page.locator("#subtabs button", { hasText: "Artifacts" }).click(); await page.waitForTimeout(2000);
    const cards = await page.evaluate(() => [...document.querySelectorAll("#text .category-frame, #text .frame")].map((f) => f.innerText.split("\n")[0].trim()));
    if (!cards.some((c) => /FLATTENED/i.test(c))) issues.push("no Flattened card " + JSON.stringify(cards));
    await page.click("#figures-tab"); await page.waitForTimeout(800);
  }
  // The test's own artifact goes again.
  fs.rmSync(path.resolve("utilities/artifacts/flat/Test_flattened_box.json"), { force: true });
  try { fs.rmdirSync(path.resolve("utilities/artifacts/flat")); } catch (e) { /* other artifacts are there */ }

  if (issues.length) problems.push("[templates] " + issues.join(" | "));
}
