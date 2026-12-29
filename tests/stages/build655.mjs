/* tests/stages/build655.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build655).
   newGUI: the tool palette, the Library (now the Insert panel), Undo and the Inspector's Layers; the controls are in the left column again (item 241).
   Checks: the Library inserts a layer; the layer strip and the controls are in the Inspector on a figure and back
   in the left column on Draw; Undo in the top bar takes the insert back; with the Nail tool a drag does not move a
   handle, with Move it does, with Pan it moves the view and not the handle. Starts and ends on Figures.
   ------------------------------------------------------------ */

import { insertObject } from "../insertHelper.mjs";

export const title = "newGUI: tools, Library, top bar, Inspector";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build655 " + msg);
  await newFigure();

  await insertObject(page, "ellipse");
  await page.waitForTimeout(200);
  const where = await page.evaluate(() => ({
    layers: uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.length,
    actionIn: document.getElementById("action").closest("#control") !== null,
    stripIn: document.getElementById("figure-sidebar").closest("#inspector") !== null,
    undoLive: !document.getElementById("undoButton").disabled
  }));
  if (where.layers !== 1) say("the Library did not insert a layer: " + where.layers);
  if (!where.actionIn || !where.stripIn) say("the controls are not in the left column, or the layer strip is not in the Inspector: " + JSON.stringify(where));
  if (!where.undoLive) say("Undo in the top bar is grey after an insert");
  await page.click("#undoButton");
  await page.waitForTimeout(400);
  const afterUndo = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.length);
  if (afterUndo !== 0) say("Undo in the top bar left " + afterUndo + " layers");

  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(500);
  const spot = () => page.evaluate(async () => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const l = t.figure.activeLayer;
    const at = applyTransform(t.figure.layers[l].transform, t.instances[l].params.points[0]);
    const box = window.drawCanvas.getBoundingClientRect();
    const k = box.width / window.drawCanvas.width;
    return { x: box.left + at.x * k, y: box.top + at.y * k, hx: t.instances[l].params.points[0].x, view: JSON.stringify(uiState.canvasView.views) };
  });
  const drag = async (from, dx, dy) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + dx, from.y + dy, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(300);
  };
  const s0 = await spot();
  await page.click("#toolNail");
  await drag(s0, 40, 30);
  const s1 = await spot();
  if (s1.hx !== s0.hx) say("a drag with the Nail tool moved the handle");
  await page.click("#toolMove");
  await drag(s0, 40, 30);
  const s2 = await spot();
  if (s2.hx === s0.hx) say("a drag with the Move tool did not move the handle");
  await page.click("#toolPan");
  await drag({ x: 700, y: 600 }, 60, 40);
  const s3 = await spot();
  if (s3.view === s2.view) say("a drag with the Pan tool did not move the view");
  if (s3.hx !== s2.hx) say("a drag with the Pan tool moved the handle");
  await page.click("#toolMove");

  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  const back = await page.evaluate(() => document.getElementById("action").parentElement.id);
  if (back !== "control") say("the controls did not go back to the left column on Draw: " + back);
  await page.click("#figures-tab");
  await page.waitForTimeout(400);

  problems.push(...issues);
  return issues;
}
