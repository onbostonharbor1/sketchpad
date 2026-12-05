/* tests/stages/batchDec4.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- batch) as well as within the full
   run (npm run test:tabs). The 4 December batch:
     S19  the canvas's handle layer sits below the side panels
     S20  the layer menu has no Keep this layer on top
     S22  a points-mode click within the hit radius welds and joins;
          Shift-click does not
     S24  a card of pictures scrolls after about six rows
     S26  Insert Object is a grouped menu with pull-offs
     S27  the Curve artifact: its nails are attach points
   S25's hint-script overlay is tested in test:ideabook; S21's reading
   places and S15's spacing by hand (Home > To Do, sections on them).
   ------------------------------------------------------------ */

export const title = "4 December batch";

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const box = () => page.evaluate(() => { const b = document.getElementById("interaction-layer").getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
  const at  = async (x, y) => { const r = await box(); return [r[0] + x * r[2] / 800, r[1] + y * r[3] / 800]; };
  const pull = async (x0, y0, x1, y1) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(250);
  };
  const pick = async (i) => { await page.locator(`#figure-sidebar .figure-layer-row[data-layer="${i}"] .figure-layer-number`).click(); await page.waitForTimeout(300); };
  const insertWith = (key, points) => page.evaluate(async ([key, points]) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, key, { params: { ...structuredClone(window.drawRegistry[key].params), points } });
  }, [key, points]);
  const fig = () => page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return { welds: (t.figure.welds || []).length, layers: t.figure.layers.map((l) => l.id),
             h: t.instances.map((i) => i.params.points.map((p) => ({ x: p.x, y: p.y }))),
             note: document.getElementById("figureWeldNotice")?.textContent || "" }; });

  // S19: the handle layer is below the side panels.
  const z = await page.evaluate(() => Number(getComputedStyle(document.getElementById("interaction-layer")).zIndex));
  if (!(z < 1040)) issues.push("S19 handle layer z-index " + z);

  // S26: the grouped menu.
  await newFigure();
  await page.click("#figureInsertMenu"); await page.waitForTimeout(300);
  const top = await page.evaluate(() => [...document.querySelector(".caption-menu").children]
    .filter((e) => e.classList.contains("caption-menu-item")).map((e) => e.firstChild.textContent.trim()));
  if (top[0] !== "Shapes  ▸" || top[1] !== "Curves  ▸" || top.length > 12) issues.push("S26 menu top level " + JSON.stringify(top));
  await page.locator(".caption-menu > .caption-menu-item.has-submenu").nth(1).hover(); await page.waitForTimeout(200);
  await page.locator(".caption-submenu:visible .caption-menu-item", { hasText: "Astroid" }).click(); await page.waitForTimeout(400);
  const afterMenu = await fig();
  if (afterMenu.layers.at(-1) !== "astroid") issues.push("S26 menu inserted " + JSON.stringify(afterMenu.layers));

  // S20: the layer menu.
  await page.locator('#figure-sidebar .figure-layer-row[data-layer="0"] .figure-layer-number').click({ button: "right" }); await page.waitForTimeout(300);
  const menu = await page.evaluate(() => [...document.querySelectorAll(".caption-menu-item")].map((e) => e.textContent.trim()));
  await page.keyboard.press("Escape");
  if (menu.includes("Keep this layer on top")) issues.push("S20 layer menu " + JSON.stringify(menu));

  // S22: points-mode click welds and joins; Shift-click does not.
  await newFigure();
  await insertWith("drawLine", [{ x: 100, y: 400 }, { x: 300, y: 400 }]);
  await insertWith("drawLine", [{ x: 303, y: 403 }, { x: 500, y: 600 }]);
  await insertWith("drawLine", [{ x: 103, y: 397 }, { x: 100, y: 200 }]);
  await pick(0);
  await page.check("#figureModeCheck"); await page.waitForTimeout(300);
  await page.mouse.click(...await at(300, 400)); await page.waitForTimeout(250);
  await page.mouse.click(...await at(100, 400)); await page.waitForTimeout(250);
  await pick(1);
  await page.mouse.click(...await at(303, 403)); await page.waitForTimeout(300);
  const joined = await fig();
  if (joined.welds !== 1 || joined.note !== "Welded." || Math.hypot(joined.h[1][0].x - 300, joined.h[1][0].y - 400) > 0.5) issues.push("S22 click weld " + JSON.stringify({ welds: joined.welds, note: joined.note, h: joined.h[1][0] }));
  await pick(2);
  const shiftAt = await at(103, 397);
  await page.keyboard.down("Shift"); await page.mouse.click(...shiftAt); await page.keyboard.up("Shift"); await page.waitForTimeout(300);
  const shifted = await fig();
  if (shifted.welds !== 1 || Math.hypot(shifted.h[2][0].x - 103, shifted.h[2][0].y - 397) > 0.5) issues.push("S22 shift-click " + JSON.stringify({ welds: shifted.welds, h: shifted.h[2][0] }));
  await page.uncheck("#figureModeCheck"); await page.waitForTimeout(300);

  // S27: the Curve artifact; a handle dropped on one of its nails attaches.
  await newFigure();
  await page.selectOption("#figureTemplateSelect", "artifact:scaffoldCurve"); await page.waitForTimeout(400);
  const nails = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab]; return t.instances[0].nailPoints(); });
  const gaps = nails.slice(1).map((p, k) => Math.hypot(p.x - nails[k].x, p.y - nails[k].y));
  if (nails.length !== 12 || Math.max(...gaps) - Math.min(...gaps) > 0.5) issues.push("S27 nails " + JSON.stringify({ n: nails.length, gaps }));
  await insertWith("drawLine", [{ x: 100, y: 100 }, { x: 150, y: 120 }]);
  await pull(150, 120, nails[5].x + 2, nails[5].y - 2);
  const curved = await fig();
  if (curved.welds !== 1 || !/Attached/.test(curved.note) || Math.hypot(curved.h[1][1].x - nails[5].x, curved.h[1][1].y - nails[5].y) > 0.6) {
    issues.push("S27 attach to a nail " + JSON.stringify({ welds: curved.welds, note: curved.note, h: curved.h[1][1], nail: nails[5] }));
  }

  // S24: picture cards stop at about six rows (Gallery > Ideabook has long ones).
  await page.click("#gallery-tab"); await page.waitForTimeout(800);
  await page.locator("#subtabs button", { hasText: "Ideabook" }).first().click(); await page.waitForTimeout(2000);
  const cards = await page.evaluate(() => [...document.querySelectorAll("#text .category-content.thumb-grid")].map((c) => [c.clientHeight, c.scrollHeight]));
  if (!cards.length || !cards.some(([h, sh]) => sh > h + 20) || cards.some(([h]) => h > 500)) issues.push("S24 cards " + JSON.stringify(cards.slice(0, 4)));
  await page.click("#figures-tab"); await page.waitForTimeout(800);

  if (issues.length) problems.push("[4 December batch] " + issues.join(" | "));
}
