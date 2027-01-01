/* tests/stages/templateArtifacts.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- templateArtifacts) as well as within the
   full run (npm run test:tabs). Self-contained: it starts from a new
   figure and leaves nothing behind.
   ------------------------------------------------------------ */

import { pickTemplate } from "./figurePickers.mjs";
/* Phase A1 (2026-12-03), as changed by Phase A4 (2026-12-06): template
   artifacts. Template... has Guides and Artifacts; a handle dropped on a
   template's corner welds (ends are weld points); elsewhere on a template
   it attaches by right-click; moving or resizing the template carries
   what is attached; a weld part way along a side slides along it when
   dragged; Alt-drag pulls a handle loose; a weld is clicked and deleted
   with Delete; a tied Parabola corner travels together; a weld on a grid
   point slides along its row; changing a polygon's sides warns;
   Utilities > Artifacts lists and shows them; artifacts stay out of Draw,
   Insert and Patterns. */

export const title = "template artifacts";

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure, plainParabola }) {
  const box = () => page.evaluate(() => { const b = document.getElementById("interaction-layer").getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
  const at  = async (x, y) => { const r = await box(); return [r[0] + x * r[2] / 800, r[1] + y * r[3] / 800]; };
  const pull = async (x0, y0, x1, y1, alt = false) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    if (alt) await page.keyboard.down("Alt");
    await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 8 }); await page.mouse.up();
    if (alt) await page.keyboard.up("Alt");
    await page.waitForTimeout(250);
  };
  const pick = async (i) => { await page.locator(`#figure-sidebar .figure-layer-row[data-layer="${i}"] .figure-layer-number`).click(); await page.waitForTimeout(300); };
  // h: each layer's handles where they are on the canvas (TP2: a layer welded
  // to a frame rides it by its transform, its own numbers unchanged).
  const state = () => page.evaluate(async () => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return { roles: t.figure.layers.map((l) => l.role),
             h: t.instances.map((i, k) => i.params.points.map((p) => applyTransform(t.figure.layers[k].transform || null, p))),
             welds: (t.figure.welds || []).length,
             points: t.figure.points.map((p) => ({ n: p.n, kind:p.kind, welded:t.figure.welds?.some(w=>w.members.some(m=>m.n===p.n)), layer: p.layer, slide: !!p.slide, auto: !!p.auto, x: p.x, y: p.y })),
             note: document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "" };
  });
  const slider = (value) => page.evaluate((v) => { const r = document.querySelector("#action input[type=range]");
    r.value = v; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); }, value);
  const near = (a, b, tol = 0.6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;
  const issues = [];

  await newFigure();
  // The Template... panel (19 December): groups Guides and Artifacts, the artifacts in the second.
  await page.click("#figureTemplateButton"); await page.waitForTimeout(400);
  const groups = await page.evaluate(() => [...document.querySelectorAll("#libraryPanel .library-label")].map((l) => { l.click(); return l.textContent.replace(/\s*\u25B8$/, "").trim() + ":" + [...document.querySelectorAll("#libraryFlyout button.insert-cell")].map((b) => b.getAttribute("aria-label")).join(","); }));
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  if (groups.length < 2 || !groups[0].startsWith("Guides:") || !/Rectangle.*Grid.*Bounding box/.test(groups[1])) issues.push("template groups " + JSON.stringify(groups));

  // Rectangle + Parabola: weld at a corner, follow, resize, attach to a side by
  // right-click, slide along it, Alt, Delete.
  const rightClick = async (x, y) => { const p = await at(x, y); await page.mouse.click(...p, { button: "right" }); await page.waitForTimeout(300); };
  await pickTemplate(page, "artifact:templateRectangle"); await page.waitForTimeout(400);
  await plainParabola(); await page.waitForTimeout(400);
  await pull(50, 50, 255, 247);
  let s1 = await state();
  if (s1.roles.join() !== "template,stitch" || s1.welds !== 1 || s1.note !== "Welded." || !near(s1.h[1][0], { x: 250, y: 250 })) issues.push("attach corner " + JSON.stringify(s1));
  await pull(350, 350, 548, 453);
  await pick(0); await pull(550, 450, 600, 500);
  let s2 = await state();
  if (!near(s2.h[1][4], s2.h[0][2])) issues.push("rectangle corner carries the parabola " + JSON.stringify(s2.h));
  await slider(50); await page.waitForTimeout(400);
  let s3 = await state();
  if (!near(s3.h[1][0], s3.h[0][0]) || !near(s3.h[1][4], s3.h[0][2])) issues.push("size slider carries the parabola " + JSON.stringify(s3.h));
  await pick(1);
  const left = { x: (s3.h[0][0].x + s3.h[0][3].x) / 2, y: (s3.h[0][0].y + s3.h[0][3].y) / 2 };
  await pull(s3.h[1][1].x, s3.h[1][1].y, left.x + 6, left.y);
  await rightClick(left.x + 6, left.y);
  let s4 = await state();
  if (s4.welds !== s3.welds + 1 || !/^Welded/.test(s4.note) || !near(s4.h[1][1], left, 1)) issues.push("attach to a side " + JSON.stringify({ note: s4.note, h: s4.h[1][1], left }));
  // Drag the weld down the side: it slides along the side (the drag's direction),
  // the parabola's corner handle follows, the rectangle stays.
  await pull(left.x, left.y, left.x + 2, left.y + 40);
  let s5 = await state();
  if (Math.abs(s5.h[1][1].x - left.x) > 0.6 || !(s5.h[1][1].y > left.y + 10) || JSON.stringify(s5.h[0]) !== JSON.stringify(s4.h[0])) {
    issues.push("weld slides along the side " + JSON.stringify({ h: s5.h[1][1], left, rect: s5.h[0] }));
  }
  await pull(s5.h[1][0].x, s5.h[1][0].y, s5.h[1][0].x - 60, s5.h[1][0].y - 60, true);
  let s6 = await state();
  // Pulling loose is gone (12 December): Alt-drag on a weld slides it, so the weld stays.
  if (s6.welds !== s5.welds || !/^Weld/.test(s6.note) || s6.points.length !== s5.points.length) issues.push("alt-drag on a weld slides it " + JSON.stringify({ before: s5.welds, after: s6.welds, note: s6.note }));
  // The side weld: a click selects it, Delete removes it.
  const mark = s6.points.find((p) => p.layer === 0 && p.welded && p.kind === "anchored");
  const m = await at(mark.x, mark.y); await page.mouse.click(...m); await page.waitForTimeout(250);
  await page.keyboard.press("Delete"); await page.waitForTimeout(300);
  let s7 = await state();
  if (s7.welds !== s6.welds - 1 || s7.note !== "Weld removed.") issues.push("Delete removes a weld " + JSON.stringify({ before: s6.welds, after: s7.welds, note: s7.note }));

  // Circle / Ellipse: attach to the rim by right-click, then slide round it: the
  // parabola's end stays on the rim.
  await newFigure();
  await pickTemplate(page, "artifact:templateEllipse"); await page.waitForTimeout(400);
  await plainParabola(); await page.waitForTimeout(400);
  // The ellipse is centred on (200, 200), half-width 150, half-height 90: (350, 200) is on its rim.
  await pull(350, 350, 350, 200);
  await rightClick(350, 200);
  const w0 = (await state()).points.find((p) => p.layer === 0);
  if (w0) await pull(w0.x, w0.y, 200, 110);
  const e = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; const p = t.instances[0].params; return { c: p.midpoint, rx: p.size, ry: p.size * p.ratio, h: t.instances[1].params.points[4], welds: (t.figure.welds || []).length }; });
  const onRim = Math.abs(((e.h.x - e.c.x) / e.rx) ** 2 + ((e.h.y - e.c.y) / e.ry) ** 2 - 1);
  if (!w0 || e.welds !== 1 || onRim > 0.02 || e.h.y > 395) issues.push("ellipse rim slide " + JSON.stringify({ e, onRim }));

  // A tied Parabola corner travels together (fixed with this phase).
  await newFigure();
  await plainParabola(); await page.waitForTimeout(400);
  await pull(50, 350, 52, 349);
  await pull(50, 350, 120, 300);
  const tie = (await state()).h[0];
  if (!near(tie[1], tie[3])) issues.push("tied corner splits " + JSON.stringify(tie));

  // Grid: both ends of a Line attached by right-click; dragging one along its row
  // slides it to the next grid point, the grid and the other end stay.
  await newFigure();
  await pickTemplate(page, "artifact:templateGrid"); await page.waitForTimeout(400);
  await page.click("#figureInsert_drawLine"); await page.waitForTimeout(400);
  await pull(200, 200, 352, 348); await rightClick(352, 348);
  await pull(400, 400, 451, 452); await rightClick(451, 452);
  const g0 = (await state()).h[1];
  const grid0 = (await state()).h[0];
  await pull(g0[0].x, g0[0].y, g0[0].x - 95, g0[0].y);     // grid points are 100 apart
  const g1 = (await state()).h[1];
  const grid1 = (await state()).h[0];
  if (!near(g0[0], { x: 350, y: 350 }, 1) || !near(g1[0], { x: 250, y: 350 }, 1) || !near(g1[1], { x: 450, y: 450 }, 1) || JSON.stringify(grid0) !== JSON.stringify(grid1)) {
    issues.push("grid row slide " + JSON.stringify({ g0, g1 }));
  }

  // Polygon: changing the sides warns. Bounding box (artifact): a template rectangle.
  await newFigure();
  await pickTemplate(page, "artifact:templatePolygon"); await page.waitForTimeout(400);
  // The template polygon has no Sides control now (its controls are Scale, Translate and Rotate),
  // so the re-form warning cannot be reached from it. Checked here: Scale keeps five corners, no warning.
  await slider(120); await page.waitForTimeout(400);
  const p7 = await state();
  if (p7.h[0].length !== 5 || /re-formed/.test(p7.note)) issues.push("polygon scale " + JSON.stringify({ n: p7.h[0].length, note: p7.note }));
  await plainParabola(); await page.waitForTimeout(300);
  await pickTemplate(page, "artifact:boundingBox"); await page.waitForTimeout(400);
  const bb = await state();
  if (bb.roles[2] !== "template" || bb.h[2].length !== 4 || !near(bb.h[2][0], { x: 50, y: 50 }) || !near(bb.h[2][2], { x: 350, y: 350 })) issues.push("bounding box artifact " + JSON.stringify({ roles: bb.roles, h: bb.h[2] }));

  // Kept out of Draw, Insert and Patterns.
  const kept = await page.evaluate(async () => {
    const { listInsertableObjects } = await import("/ui/figures/figureLayers.js");
    const { drawCategories } = await import("/ui/patterns/patternCategories.js");
    return { insert: listInsertableObjects().filter((o) => o.key.startsWith("template")).length,
             categories: drawCategories(window.drawRegistry).includes("artifacts") };
  });
  if (kept.insert || kept.categories) issues.push("artifacts leak into lists " + JSON.stringify(kept));

  // Utilities > Artifacts: one card, seven pictures (Radials since 25 December); clicking one shows it with its controls.
  await page.click("#utilities-tab"); await page.waitForTimeout(800);
  await page.locator("#subtabs button", { hasText: "Templates" }).click(); await page.waitForTimeout(1500);
  const list = await page.evaluate(() => ({ frames: document.querySelectorAll("#text .frame, #text .category-frame").length,
    items: document.querySelectorAll("#text .item").length, pictures: [...document.querySelectorAll("#text img")].filter((i) => i.src.startsWith("data:image/png")).length }));
  await page.locator('#text .item[data-key="Rectangle"]').click(); await page.waitForTimeout(800);
  const shown = await page.evaluate(() => ({ text: document.getElementById("text").innerText, sliders: document.querySelectorAll("#action input[type=range]").length,
    canvasShown: !!document.querySelector("#sketchpad canvas") }));
  await page.click("#artifactsBack"); await page.waitForTimeout(800);
  const back = await page.evaluate(() => document.querySelectorAll("#text .item").length);
  if (list.items < 7 || list.pictures !== 7 || !/templateRectangle/.test(shown.text) || shown.sliders < 1 || !shown.canvasShown || back !== list.items) {
    issues.push("utilities artifacts " + JSON.stringify({ list, shown: { ...shown, text: shown.text.slice(0, 80) }, back }));
  }
  await page.click("#figures-tab"); await page.waitForTimeout(800);

  if (issues.length) problems.push("[template artifacts] " + issues.join(" | "));
}
