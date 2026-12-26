/* tests/stages/build534.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build534).
   Build 534 (23 December), worklist item 56; rewritten 25 December for the one-mechanism wedges (item 130):
     - Slide: after a slide ring is dragged along the bisector, the Slide slider shows the new value; a sideways drag does
       nothing; the slide never goes below zero;
     - a wedge that is copied (Duplicate) still passes the file check, so Save accepts it.
   Starts on the Figures tab; ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 534: Slide ring drag, a copied wedge saves";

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
    return ts.figure.layers.filter((l) => l.wedge && !l.deleted).map((l) => ({ slide: l.wedge.slide || 0, angle: l.transform.angle || 0, scale: l.transform.scale ?? 1 }));
  });

  // The group row chooses every wedge; Slide 60 from the slider.
  await page.locator(".figure-group-row .figure-layer-name").click();
  await page.waitForTimeout(400);
  await page.locator("#tab-draw-slide").evaluate((input) => { input.value = "60"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForTimeout(400);

  // Drag a slide ring outward by 40 px, along the bisector.
  const ring = () => page.evaluate(async () => {
    const slide = await import("/ui/figures/figureSlide.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const canvas = window.drawCanvas;
    const box = canvas.getBoundingClientRect();
    const first = slide.slideHandles(ts)[0];
    return { x: box.left + first.x * box.width / canvas.width, y: box.top + first.y * box.height / canvas.height, k: box.width / canvas.width, direction: slide.outwardOf(ts.figure.layers[first.layer]) };
  });
  let handle = await ring();
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.direction.x * 40 * handle.k, handle.y + handle.direction.y * 40 * handle.k, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const afterDrag = await wedges();
  if (!(afterDrag[0].slide > 90)) say("the ring drag did not widen the slide: " + JSON.stringify(afterDrag[0]));
  if (new Set(afterDrag.map((w) => w.slide.toFixed(3))).size !== 1) say("the wedges did not take the same slide: " + JSON.stringify(afterDrag));
  if (afterDrag.some((w) => w.angle !== 0 || w.scale !== 1)) say("a slide turned or sized a wedge: " + JSON.stringify(afterDrag[0]));
  const shown = await page.locator("#tab-draw-slide").inputValue();
  if (Math.abs(Number(shown) - afterDrag[0].slide) > 1) say("the Slide slider shows " + shown + ", the wedges are at " + afterDrag[0].slide);

  // A sideways pull on the ring does nothing.
  handle = await ring();
  const sideways = { x: -handle.direction.y, y: handle.direction.x };
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x + sideways.x * 40 * handle.k, handle.y + sideways.y * 40 * handle.k, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const afterSideways = await wedges();
  if (Math.abs(afterSideways[0].slide - afterDrag[0].slide) > 1) say("a sideways pull changed the slide: " + afterDrag[0].slide + " became " + afterSideways[0].slide);

  // Back past zero stays at zero.
  handle = await ring();
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x - handle.direction.x * 600 * handle.k, handle.y - handle.direction.y * 600 * handle.k, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const atZero = await wedges();
  if (atZero.some((w) => w.slide !== 0)) say("a drag back past the centre went below zero: " + JSON.stringify(atZero[0]));

  // A copied wedge passes the file check.
  const problemsFound = await page.evaluate(async () => {
    const { duplicateLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { checkFigureFormat, rootFigureOf } = await import("/ui/figures/figureModel.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];
    const first = ts.figure.layers.findIndex((l) => l.wedge && !l.deleted);
    selectLayer(tab, first);
    duplicateLayer(tab);
    return { afterCopy: checkFigureFormat(rootFigureOf(ts)) };
  });
  if (problemsFound.afterCopy.length) say("a copied wedge fails the file check: " + problemsFound.afterCopy.join(" | "));

  for (const i of issues) problems.push(i);
} // end run
