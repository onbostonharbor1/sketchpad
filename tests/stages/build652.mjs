/* tests/stages/build652.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build652).
   Undo and Redo at the right of the tab bar (Barry, 29 December, item 234): grey on Home, live on a figure after
   a change, Undo takes the change back and lights Redo, Redo puts it back; the buttons sit inside the tab bar's box,
   to the right of the tabs. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "Undo and Redo beside the tabs";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build652 " + msg);
  const state = () => page.evaluate(() => [document.getElementById("undoButton").disabled, document.getElementById("redoButton").disabled]);
  const layers = () => page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.length);

  await newFigure();
  await page.waitForTimeout(300);
  let s = await state();
  if (!s[0] || !s[1]) say("Undo and Redo should be grey on a new figure: " + s);

  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(400);
  s = await state();
  if (s[0] || !s[1]) say("after a change Undo should be live and Redo grey: " + s);

  await page.click("#undoButton");
  await page.waitForTimeout(400);
  s = await state();
  if ((await layers()) !== 0) say("Undo did not take the layer back");
  if (!s[0] || s[1]) say("after Undo, Undo should be grey and Redo live: " + s);
  await page.click("#redoButton");
  await page.waitForTimeout(400);
  if ((await layers()) !== 1) say("Redo did not put the layer back");

  const box = await page.evaluate(() => {
    const bar = document.getElementById("tabs").getBoundingClientRect();
    const tabs = document.getElementById("mainTabs").getBoundingClientRect();
    const area = document.getElementById("undoArea").getBoundingClientRect();
    return { barRight: bar.right, barBottom: bar.bottom, barTop: bar.top, tabsRight: tabs.right, left: area.left, right: area.right, top: area.top, bottom: area.bottom };
  });
  if (box.left < box.tabsRight - 1) say("the buttons are not to the right of the tabs: " + JSON.stringify(box));
  if (box.right > box.barRight + 1 || box.top < box.barTop || box.bottom > box.barBottom) say("the buttons are outside the tab bar: " + JSON.stringify(box));

  await page.click("#home-tab");
  await page.waitForTimeout(400);
  s = await state();
  if (!s[0] || !s[1]) say("Undo and Redo should be grey on Home: " + s);
  await page.click("#figures-tab");
  await page.waitForTimeout(400);

  problems.push(...issues);
  return issues;
}
