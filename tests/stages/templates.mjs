/* tests/stages/templates.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- templates) as well as within the
   full run (npm run test:tabs). Self-contained: it starts from a new
   figure and leaves nothing behind.
   ------------------------------------------------------------ */

import { pickTemplate, catalogOption } from "./figurePickers.mjs";
/* 2026-12-04: templates. The Figures Parabola button's parabola has its
   corner joined; the alignment grid snaps a dragged handle to an
   intersection (or a line), Shift drags freely, a joined corner snaps
   too, and there is one grid per figure; Save as template... (TP10, which
   replaced Flatten into artifact...) saves the figure into the template
   catalog, offered in Template... > Templates and Utilities > Templates,
   and inserts as one template group with its welds. */

import fs from "node:fs";
import path from "node:path";

export const title = "templates: joined parabola, alignment grid, save as template";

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
  await pickTemplate(page, "alignmentGrid"); await page.waitForTimeout(400);
  await pick(0);
  await pull(350, 350, 247, 204);
  const g1 = await handles(0);
  await pull(250, 200, 253, 227, true);
  const g2 = await handles(0);
  await pull(120, 300, 104, 246);
  const g3 = await handles(0);
  await pickTemplate(page, "alignmentGrid"); await page.waitForTimeout(400);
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

  // Save as template: a rectangle with a line across its middle, top to bottom.
  await newFigure();
  await pickTemplate(page, "artifact:templateRectangle"); await page.waitForTimeout(400);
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
  const answer = (d) => d.accept();       // a confirm box, should one come
  page.on("dialog", answer);
  // Save as template is a button in the Figures Commands panel (12 December; it left the caption).
  // It asks in the two-line Save As form (#saveFigureDialog; 21 December), not in prompt boxes.
  await page.click("#commandsButton"); await page.waitForTimeout(400);
  await page.click("#figSaveTemplate");
  await page.waitForSelector("#saveFigureDialog[open]");
  const heading = await page.textContent("#saveFigureTitle");
  if (heading !== "Save as template") issues.push("save as template: the form's heading is " + heading);
  await page.evaluate(([category, name]) => {
    const list = document.getElementById("saveFigureCategory");
    list.value = category;
    if (list.value !== category) {                 // not a category yet: type it as a new one
      list.value = "";
      list.dispatchEvent(new Event("change"));
      document.getElementById("saveFigureNew").value = category;
    }
    document.getElementById("saveFigureName").value = name;
  }, ["TestTemplates", "Test box"]);
  await page.click("#saveFigureSave"); await page.waitForTimeout(2000);
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  page.off("dialog", answer);
  const option = await catalogOption(page, "TestTemplates", "Test box.json");
  if (!option) issues.push("save as template: no Template... > Templates entry");
  else {
    await newFigure();
    await pickTemplate(page, option); await page.waitForTimeout(1200);
    const tg = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; const f = t.figure;
      return { roles: f.layers.map((l) => l.role), groups: f.layers.map((l) => l.group), welds: (f.welds || []).length,
               strip: document.querySelectorAll("#figure-sidebar .figure-layer-row").length, chosen: [f.activeLayer, ...t.groupLayers] }; });
    if (tg.roles.length !== 2 || tg.roles.some((r) => r !== "template") || tg.groups.some((g) => g !== tg.groups[0] || !g) ||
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
