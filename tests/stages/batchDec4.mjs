/* tests/stages/batchDec4.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test, kept in its own file so it can
   run alone (npm run test:stage -- batch) as well as within the full
   run (npm run test:tabs). The 4 December batch:
     S19  the canvas's handle layer sits below the side panels
     S20  the layer menu has no Keep this layer on top
     S22  (gone with points mode in Phase A4)
     S24  a card of pictures scrolls after about six rows
     S26  Insert Object is a grouped menu with pull-offs
     S27  the Curve artifact: its nails are where things attach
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
             note: document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "" }; });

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

  // S22 (a points-mode click welds and joins) went with points mode in Phase A4;
  // tests/stages/interaction.mjs tests right-click welding instead.

  // S27: the Curve artifact; a handle dragged near one of its nails attaches
  // there by right-click (Phase A4).
  await newFigure();
  await page.selectOption("#figureTemplateSelect", "artifact:templateCurve"); await page.waitForTimeout(400);
  // The nails are the "curve" arm the template notes when it draws (noteArm); collectArms draws nothing.
  const nails = await page.evaluate(async () => {
    const { collectArms } = await import("/draw/infrastructure.js");
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const arms = collectArms(() => t.instances[0].draw());
    return arms.find((a) => a.id === "curve").points;
  });
  const gaps = nails.slice(1).map((p, k) => Math.hypot(p.x - nails[k].x, p.y - nails[k].y));
  if (nails.length !== 12 || Math.max(...gaps) - Math.min(...gaps) > 0.5) issues.push("S27 nails " + JSON.stringify({ n: nails.length, gaps }));
  await insertWith("drawLine", [{ x: 100, y: 100 }, { x: 150, y: 120 }]);
  await pull(150, 120, nails[5].x + 2, nails[5].y - 2);
  await page.mouse.click(...await at(nails[5].x + 2, nails[5].y - 2), { button: "right" }); await page.waitForTimeout(300);
  const curved = await fig();
  if (curved.welds !== 1 || !/Welded/.test(curved.note) || Math.hypot(curved.h[1][1].x - nails[5].x, curved.h[1][1].y - nails[5].y) > 0.6) {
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
