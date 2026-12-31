/* tests/stages/build666.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build666).
   Barry, 31 December 2026 (Build 666, newGUI): with the layers' names switched off the Inspector is narrower,
   and it is wide again when the names are switched on.
   ------------------------------------------------------------ */

export const title = "Build 666: Inspector narrows with the names off";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build666] " + msg);
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(500);
  const width = () => page.evaluate(() => Math.round(document.getElementById("inspector").getBoundingClientRect().width));
  const wide = await width();
  await page.click(".figure-names-key");
  await page.waitForTimeout(400);
  const narrow = await width();
  await page.click(".figure-names-key");
  await page.waitForTimeout(400);
  const again = await width();
  if (!(narrow < wide - 100)) say("the Inspector did not narrow with the names off: " + wide + " then " + narrow);
  if (again !== wide) say("the Inspector did not return to its width with the names on: " + wide + " then " + again);
  const fits = await page.evaluate(() => { const i = document.getElementById("inspector"); return i.scrollWidth <= i.clientWidth + 1; });
  if (!fits) say("something in the narrow Inspector is wider than it");
}
