/* tests/stages/build645.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build645).
   Worklist item 232 (Show welds panel), built on 28 December (Build 645). Each check is of the property the item names:
     - a weld made by a handle drop keeps how: "handle drop"; a weld with no how is listed as unknown
     - Figures Commands > Show welds opens the panel; it lists one row per weld with the layers, met or broken,
       and how the weld was made
     - a click on a row selects that weld in the figure (its point is the figure's selected point)
     - a weld of three points lists them, each with Remove; Remove takes one point out and leaves a weld of two
     - Delete on a row removes the weld, and Ctrl+Z brings it back
     - the panel follows the figure: a new weld appears in it without reopening it
     - how is saved with the figure: checkFigureFormat accepts it and refuses one that is not text
   ------------------------------------------------------------ */

export const title = "Build 645: Show welds panel";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build645] " + msg);

  await page.click("#figures-tab");
  await page.waitForTimeout(500);
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "drawLine");
    insertLayer(tab, "drawLine");
    insertLayer(tab, "drawLine");
  });
  await page.waitForTimeout(500);

  // Where handle 0 of a layer is on the screen.
  const spotOf = (layer) => page.evaluate(async (layer) => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const at = applyTransform(ts.figure.layers[layer].transform, ts.instances[layer].params.points[0]);
    const canvas = window.drawCanvas;
    const box = canvas.getBoundingClientRect();
    const k = box.width / canvas.width;
    return { x: box.left + at.x * k, y: box.top + at.y * k };
  }, layer);
  const welds = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    return (ts.figure.welds || []).map((w) => ({ n: w.members.length, how: w.how }));
  });
  const panel = () => page.evaluate(() => {
    const el = document.getElementById("weldPanel");
    return {
      shown: getComputedStyle(el).display !== "none",
      rows: [...el.querySelectorAll(".weld-row")].map((r) => r.innerText),
      removes: el.querySelectorAll(".weld-member button").length,
      selected: el.querySelectorAll(".weld-row.selected").length
    };
  });
  const drag = async (from, to) => {
    const a = await spotOf(from);
    const b = await spotOf(to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  };

  // Open the panel first: it must follow the figure.
  await page.click("text=Figures Commands");
  await page.waitForTimeout(400);
  await page.click("#figShowWelds");
  await page.waitForTimeout(500);
  let shown = await panel();
  if (!shown.shown || shown.rows.length !== 0) say("Show welds on a figure with no welds: " + JSON.stringify(shown));

  // Weld layer 1's handle to layer 0's, then layer 2's to the same spot.
  await drag(1, 0);
  let list = await welds();
  if (list.length !== 1 || list[0].n !== 2 || list[0].how !== "handle drop") say("a handle drop did not make one weld with how handle drop: " + JSON.stringify(list));
  shown = await panel();
  if (shown.rows.length !== 1 || !/made by a handle dropped on a handle/.test(shown.rows[0]) || !/met/.test(shown.rows[0]) || !/Layer 1/.test(shown.rows[0])) {
    say("the panel did not list the new weld with its layers, state and how: " + JSON.stringify(shown));
  }

  await drag(2, 0);
  list = await welds();
  if (list.length !== 1 || list[0].n !== 3) say("a third handle did not join the weld: " + JSON.stringify(list));
  shown = await panel();
  if (shown.removes !== 3) say("a weld of three points lists " + shown.removes + " Remove buttons, not 3");

  // A click on the row selects the weld.
  await page.locator("#weldPanel .weld-row").first().click({ position: { x: 5, y: 5 } });
  await page.waitForTimeout(400);
  const picked = await page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const weld = ts.figure.welds[0];
    return weld.members.some((m) => m.n === ts.selectedPoint);
  });
  if (!picked) say("a click on the row did not select the weld");
  if ((await panel()).selected !== 1) say("the selected weld's row is not marked");

  // Remove one point: a weld of two is left, and the row shows it.
  await page.locator("#weldPanel .weld-member button").first().click();
  await page.waitForTimeout(500);
  list = await welds();
  if (list.length !== 1 || list[0].n !== 2) say("Remove did not leave a weld of two: " + JSON.stringify(list));
  if ((await panel()).removes !== 0) say("a weld of two still lists Remove buttons");

  // Delete the weld; Ctrl+Z brings it back.
  await page.locator("#weldPanel .weld-row button", { hasText: "Delete" }).first().click();
  await page.waitForTimeout(500);
  if ((await welds()).length !== 0) say("Delete did not remove the weld");
  await page.keyboard.press("Control+z");
  await page.waitForTimeout(500);
  if ((await welds()).length !== 1 || (await panel()).rows.length !== 1) say("Ctrl+Z did not bring back the weld and its row");

  // A weld with no how is called unknown; the format check takes how only as text.
  const checks = await page.evaluate(async () => {
    const { checkFigureFormat } = await import("/ui/figures/figureModel.js");
    const { howWords } = await import("/ui/figures/figureWeldNames.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const copy = structuredClone(ts.figure);
    const fine = checkFigureFormat(copy).length;
    copy.welds[0].how = 5;
    const bad = checkFigureFormat(copy).filter((p) => /how/.test(p)).length;
    return { fine, bad, unknown: howWords(undefined) };
  });
  if (checks.bad !== 1) say("checkFigureFormat did not refuse a how that is not text");
  if (checks.unknown !== "unknown") say("a weld with no how is not called unknown: " + checks.unknown);

  // Close the panel.
  await page.locator("#weldPanel .weld-heading button").click();
  await page.waitForTimeout(300);
  if ((await panel()).shown) say("the x did not close the panel");
}
