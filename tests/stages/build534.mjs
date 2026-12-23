/* tests/stages/build534.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build534).
   Build 534 (23 December), worklist item 56:
     - Spread: after a spread handle is dragged, another slider of the panel (Move X) changes the wedges by its own
       amount and does not put Spread back to what the slider said before the drag;
     - a wedge that is copied (Duplicate) or taken out of its group still passes the file check, so Save accepts it.
   Starts on the Figures tab; ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 534: Spread after a handle drag, a loose wedge saves";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems }) {
  const issues = [];
  const say = (msg) => issues.push("build534 " + msg);

  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  await page.locator("#subtabs button", { hasText: "Categories" }).click();
  await page.waitForTimeout(300);
  await page.click("#createFigureButton");
  await page.waitForTimeout(500);
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "circularParabola");
  });
  await page.waitForTimeout(300);
  await page.evaluate(async () => {
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    breakApartLayer(uiState.figures.activeSubtab);
  });
  await page.waitForTimeout(700);

  const wedges = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    return ts.figure.layers.filter((l) => l.wedge && !l.deleted).map((l) => ({ spread: l.wedge.spread || 0, tx: l.transform.tx || 0 }));
  });

  // The group row chooses the family; Spread 60 from the slider.
  await page.locator(".figure-group-row .figure-layer-name").click();
  await page.waitForTimeout(400);
  await page.locator("#tab-draw-spread").evaluate((input) => { input.value = "60"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForTimeout(400);

  // Drag a spread handle outward by 40 px.
  const handle = await page.evaluate(async () => {
    const spread = await import("/ui/figures/figureSpread.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const canvas = window.drawCanvas;
    const box = canvas.getBoundingClientRect();
    const first = spread.spreadHandles(ts)[0];
    return { x: box.left + first.x * box.width / canvas.width, y: box.top + first.y * box.height / canvas.height, k: box.width / canvas.width, direction: spread.outwardOf(ts.figure.layers[first.layer]) };
  });
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.direction.x * 40 * handle.k, handle.y + handle.direction.y * 40 * handle.k, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const afterDrag = await wedges();
  if (!(afterDrag[0].spread > 80)) say("the handle drag did not widen the spread: " + JSON.stringify(afterDrag[0]));

  // Touch Move X: the spread stays where the handle left it, and the wedges move over.
  await page.locator("#tab-draw-translateX").evaluate((input) => { input.value = String(Number(input.value) + 10); input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForTimeout(400);
  const afterSlider = await wedges();
  if (Math.abs(afterSlider[0].spread - afterDrag[0].spread) > 1) say("Move X put Spread back: " + afterDrag[0].spread + " became " + afterSlider[0].spread);
  if (Math.abs(afterSlider[0].tx - afterDrag[0].tx - 10) > 1) say("Move X did not move the wedges by 10: " + afterDrag[0].tx + " became " + afterSlider[0].tx);

  // A copied wedge and a loose wedge pass the file check.
  const problemsFound = await page.evaluate(async () => {
    const { duplicateLayer, setWedgeGroup, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { checkFigureFormat, rootFigureOf } = await import("/ui/figures/figureModel.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];
    const first = ts.figure.layers.findIndex((l) => l.wedge && !l.deleted);
    selectLayer(tab, first);
    duplicateLayer(tab);
    const afterCopy = checkFigureFormat(rootFigureOf(ts));
    const second = ts.figure.layers.findIndex((l, i) => i !== first && l.wedge && !l.deleted && l.group !== undefined);
    setWedgeGroup(tab, second, null);
    const afterLoose = checkFigureFormat(rootFigureOf(ts));
    return { afterCopy, afterLoose };
  });
  if (problemsFound.afterCopy.length) say("a copied wedge fails the file check: " + problemsFound.afterCopy.join(" | "));
  if (problemsFound.afterLoose.length) say("a loose wedge fails the file check: " + problemsFound.afterLoose.join(" | "));

  for (const i of issues) problems.push(i);
} // end run
