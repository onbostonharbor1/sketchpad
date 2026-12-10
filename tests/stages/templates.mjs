/* tests/stages/templates.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- templates) as well as within the
   full run (npm run test:tabs). Self-contained: it starts from a new
   figure and leaves nothing behind.
   ------------------------------------------------------------ */
/* 2026-12-04: templates. The Figures Parabola button's parabola has
   three handles, its corner one of them (9 December); the alignment grid
   snaps a dragged handle to an intersection (or a line), Shift drags
   freely, the corner snaps too, and there is one grid per figure; Save as template... (TP10, which
   replaced Flatten into artifact...) saves the figure into the template
   catalog, offered in Template... > Templates and Utilities > Templates,
   and inserts as one template group with its welds. */

import fs from "node:fs";
import path from "node:path";

export const title = "templates: parabola button, alignment grid, save as template";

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

  // The Parabola button's parabola: three handles, the corner one handle (9 December), no weld needed.
  await newFigure();
  await page.click("#figureInsert_parabola"); await page.waitForTimeout(400);
  const welds0 = await page.evaluate(() => (uiState.figures.tabs[uiState.figures.activeSubtab].figure.welds || []).length);
  await pull(50, 350, 120, 300);
  const p1 = await handles(0);
  if (welds0 !== 0 || p1.length !== 3 || !near(p1[1], { x: 120, y: 300 })) issues.push("parabola button " + JSON.stringify({ welds0, p1 }));

  // Alignment grid (50 px, origin 400,400): intersection snap, Shift free, the corner, one per figure.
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
  if (!near(g1[2], { x: 250, y: 200 })) issues.push("grid snap " + JSON.stringify(g1[2]));
  if (near(g2[2], { x: 250, y: 200 }) || near(g2[2], { x: 250, y: 250 })) issues.push("shift drags freely " + JSON.stringify(g2[2]));
  if (!near(g3[1], { x: 100, y: 250 })) {
    const why = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      const grid = t.figure.layers.find((l) => l.id === "alignmentGrid");
      return { grid: grid && { ...grid.params, points: undefined }, welds: t.figure.welds, active: t.figure.activeLayer,
               points: t.figure.points.map((p) => [p.n, p.layer, p.kind, p.arm, p.t, p.h]), canvas: window.drawCanvas.width,
               note: document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "" }; });
    issues.push("corner snaps " + JSON.stringify([g2[1], g3[1]]) + " " + JSON.stringify(why));
  }
  if (grids !== 1) issues.push("one grid per figure: " + grids);

  // Save as template: a rectangle with a line across its middle, top to bottom.
  await newFigure();
  await page.selectOption("#figureTemplateSelect", "artifact:scaffoldRectangle"); await page.waitForTimeout(400);
  await page.click("#figureInsert_drawLine"); await page.waitForTimeout(400);
  // The two-point Line this test was written for (a new Line has 16 since 8 December).
  await page.evaluate(async () => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    t.instances[1].params.steps = 1; t.instances[1].update(t.instances[1].params);
    const { redrawFigure } = await import("/ui/figures/figureDraw.js"); redrawFigure(uiState.figures.activeSubtab); });
  const l0 = await handles(1);
  // Each end dragged near a side and attached there by right-click (Phase A4:
  // only a corner welds on a drop).
  const rightClick = async (x, y) => { const p = await at(x, y); await page.mouse.click(...p, { button: "right" }); await page.waitForTimeout(300); };
  await pull(l0[0].x, l0[0].y, 400, 252); await rightClick(400, 252);
  await pull(l0[1].x, l0[1].y, 400, 448); await rightClick(400, 448);
  // TP10: Save as template (it replaced Flatten into artifact), then the
  // template inserted into a new figure as one template group.
  const answers = ["TestTemplates", "Test box"];
  const answer = (d) => d.type() === "prompt" ? d.accept(answers.shift() || "") : d.accept();
  page.on("dialog", answer);
  await page.locator("#caption .caption-buttons button", { hasText: /^v$/ }).click(); await page.waitForTimeout(300);
  await page.locator(".caption-menu-item", { hasText: "Save as template..." }).click(); await page.waitForTimeout(2000);
  page.off("dialog", answer);
  const option = await page.evaluate(() => [...document.querySelectorAll("#figureTemplateSelect optgroup[label='Templates'] option")].map((o) => o.value).find((v) => v === "tpl:TestTemplates/Test box.json"));
  if (!option) issues.push("save as template: no Template... > Templates entry");
  else {
    await newFigure();
    await page.selectOption("#figureTemplateSelect", option); await page.waitForTimeout(1200);
    const tg = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; const f = t.figure;
      return { roles: f.layers.map((l) => l.role), groups: f.layers.map((l) => l.group), welds: (f.welds || []).length,
               strip: document.querySelectorAll("#figure-sidebar .figure-layer-row").length, chosen: [f.activeLayer, ...t.groupLayers] }; });
    if (tg.roles.length !== 2 || tg.roles.some((r) => r !== "scaffold") || tg.groups.some((g) => g !== tg.groups[0] || !g) ||
        tg.welds !== 2 || tg.strip !== 1 || tg.chosen.length !== 2) issues.push("catalog template inserted " + JSON.stringify(tg));

    await page.click("#utilities-tab"); await page.waitForTimeout(800);
    await page.locator("#subtabs button", { hasText: "Templates" }).click(); await page.waitForTimeout(2000);
    const cards = await page.evaluate(() => [...document.querySelectorAll("#text .category-frame, #text .frame")].map((f) => f.innerText.split("\n")[0].trim()));
    if (!cards.some((c) => /TestTemplates/i.test(c))) issues.push("no TestTemplates card " + JSON.stringify(cards));
    await page.click("#figures-tab"); await page.waitForTimeout(800);
  }
  // The test's own template goes again (its folder, picture and the line in directoryRegistry.json).
  fs.rmSync(path.resolve("templates/TestTemplates"), { recursive: true, force: true });
  const registryFile = path.resolve("templates/directoryRegistry.json");
  try {
    const registry = JSON.parse(fs.readFileSync(registryFile, "utf8")).filter((c) => c !== "TestTemplates");
    fs.writeFileSync(registryFile, JSON.stringify(registry, null, 2) + "\n");
  } catch (e) { /* no registry: nothing to take out */ }

  if (issues.length) problems.push("[templates] " + issues.join(" | "));
}
