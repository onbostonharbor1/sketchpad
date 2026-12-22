/* tests/stages/build524.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build524).
   Build 524 (22 December), worklist items 37 and 38:
     37  Break apart of a Circular Parabola leaves a radial guide layer
     38  the wedges of a break apart share one group: the group row chooses all of them and a Scale change
         reaches every wedge; with the group open, a chosen wedge is changed alone
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 524: radial guide after Break apart, wedge groups";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build524 " + msg);

  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "circularParabola");
    breakApartLayer(tab);
  });
  await page.waitForTimeout(500);

  const state = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const wedges = ts.figure.layers.filter((l) => l.wedge && !l.deleted);
    return {
      guide: ts.figure.layers.some((l) => l.id === "guideBisectors" && l.role === "guide" && !l.deleted),
      groups: [...new Set(wedges.map((l) => l.group))],
      chosen: 1 + ts.groupLayers.length,
      scales: wedges.map((l) => +(l.transform.scale || 1).toFixed(2))
    };
  });
  const setScale = (value) => page.evaluate((v) => {
    const input = document.getElementById("tab-draw-scale");
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);

  let s = await state();
  if (!s.guide) say("no radial guide layer after Break apart of a Circular Parabola");
  if (s.groups.length !== 1 || !(s.groups[0] > 0)) say("the wedges are not one group: " + JSON.stringify(s.groups));
  if (s.chosen !== s.scales.length) say("the group row does not choose every wedge: " + s.chosen + " of " + s.scales.length);

  await setScale("150");
  await page.waitForTimeout(300);
  s = await state();
  if (!s.scales.every((v) => v === 1.5)) say("a Scale change on the group did not reach every wedge: " + JSON.stringify(s.scales));

  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator("#figure-sidebar .figure-layer-row").nth(2).click();
  await page.waitForTimeout(300);
  s = await state();
  if (s.chosen !== 1) say("with the group open, a wedge was not chosen alone: " + s.chosen);
  await setScale("80");
  await page.waitForTimeout(300);
  s = await state();
  if (s.scales.filter((v) => v === 0.8).length !== 1 || s.scales.filter((v) => v === 1.5).length !== s.scales.length - 1) {
    say("a Scale change on one wedge did not stay on that wedge: " + JSON.stringify(s.scales));
  }

  for (const i of issues) problems.push(i);
} // end run
