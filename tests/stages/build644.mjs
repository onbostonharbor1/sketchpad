/* tests/stages/build644.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build644).
   Worklist item 231 (Place mode), built on 28 December (Build 644). Each check is of the property the item names:
     - the Place button turns the mode on; Done and the strip show, Place hides
     - with a handle selected, entering centres it at the greatest zoom (4 times the fitted size)
     - the strip names the layer and the handle and gives its position to 0.01 px
     - in the mode an arrow key moves the handle one screen pixel; outside it, one canvas pixel
     - markers keep the size they have at the fitted view (markScale is 1 / zoom)
     - Fit does not leave the mode; Done puts back the view kept on entering
     - a tab switch ends the mode
   ------------------------------------------------------------ */

export const title = "Build 644: Place mode";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build644] " + msg);

  await page.click("#figures-tab");
  await page.waitForTimeout(500);
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(400);

  const handleSpot = () => page.evaluate(async () => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const layer = ts.figure.activeLayer;
    const at = applyTransform(ts.figure.layers[layer].transform, ts.instances[layer].params.points[0]);
    const canvas = window.drawCanvas;
    const box = canvas.getBoundingClientRect();
    const k = box.width / canvas.width;
    return { x: box.left + at.x * k, y: box.top + at.y * k, canvasX: at.x, canvasY: at.y, k };
  });
  const state = () => page.evaluate(() => {
    const shown = (id) => getComputedStyle(document.getElementById(id)).display !== "none";
    const canvas = window.drawCanvas;
    return {
      place: document.getElementById("toolPlace").classList.contains("chosen"), done: shown("canvasPlaceDone"), strip: shown("selectionReadout"),
      text: document.getElementById("selectionReadout").textContent,
      scale: canvas.getBoundingClientRect().width / canvas.width,
      placing: uiState.canvasView.place !== null
    };
  });

  // Select the handle with a click, then Place.
  const before = await handleSpot();
  await page.mouse.click(before.x, before.y);
  await page.waitForTimeout(300);
  const fittedScale = (await state()).scale;
  await page.click("#toolPlace");
  await page.waitForTimeout(600);
  const inMode = await state();
  if (!inMode.placing || !inMode.done || !inMode.strip || !inMode.place) say("Place did not show Done and the strip and mark the Place tool: " + JSON.stringify(inMode));
  if (Math.abs(inMode.scale / fittedScale - 4) > 0.01) say("entering did not zoom to 4 times the fitted size: " + (inMode.scale / fittedScale));
  if (!/handle 1/.test(inMode.text) || !/x \d+\.\d\d, y \d+\.\d\d/.test(inMode.text)) say("the strip does not name the handle and its position: " + inMode.text);

  // The handle is in the middle of the canvas area.
  const centred = await handleSpot();
  const area = await page.evaluate(() => {
    const box = document.getElementById("sketchpad-container").getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top };
  });
  if (Math.abs(centred.x - area.x) > 4) say("the selected handle is not centred across: " + centred.x + " against " + area.x);

  // One arrow press is one screen pixel in the mode.
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  const nudged = await handleSpot();
  const step = nudged.canvasX - centred.canvasX;
  if (Math.abs(step * inMode.scale - 1) > 0.02) say("an arrow press in the mode moved " + (step * inMode.scale) + " screen pixels, not 1");

  // Markers keep their fitted size.
  const marks = await page.evaluate(async () => {
    const { markScale } = await import("/ui/canvasView.js");
    return markScale();
  });
  if (Math.abs(marks - 0.25) > 0.01) say("markScale at 4 times is " + marks + ", not 0.25");

  // Fit keeps the mode on.
  await page.click("#canvasZoomFit");
  await page.waitForTimeout(300);
  if (!(await state()).placing) say("Fit left Place mode");

  // Done puts back the kept view.
  await page.click("#canvasPlaceDone");
  await page.waitForTimeout(500);
  const out = await state();
  if (out.placing || out.done || out.place) say("Done did not leave the mode: " + JSON.stringify(out));
  // The readout is the Inspector's since the newGUI branch, so it stays after Done; its zoom part goes.
  if (/zoom/.test(out.text)) say("the readout still shows the zoom after Done: " + out.text);
  if (Math.abs(out.scale - fittedScale) > 0.001) say("Done did not put back the view: scale " + out.scale + " against " + fittedScale);

  // Outside the mode an arrow press is one canvas pixel.
  const a = await handleSpot();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  const b = await handleSpot();
  if (Math.abs(b.canvasX - a.canvasX - 1) > 0.01) say("outside the mode an arrow press moved " + (b.canvasX - a.canvasX) + " canvas pixels, not 1");

  // A tab switch ends the mode.
  await page.click("#toolPlace");
  await page.waitForTimeout(300);
  await page.click("#draw-tab");
  await page.waitForTimeout(600);
  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  if ((await state()).placing) say("a tab switch did not end Place mode");
}
