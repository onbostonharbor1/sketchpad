/* tests/stages/polygonRegular.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- polygonRegular).
   Worklist item 5 (built 19 December): a Polygon has a Regular box, ticked at
   first. Checks, with real mouse drags on a figure layer:
     a  Regular starts ticked; a corner drag translates the whole polygon
     b  unticked, a corner drag moves only that corner; Sides is then greyed,
        and Regular is greyed and cannot be ticked again
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Polygon Regular box: translate, then free (worklist item 5)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("polygonRegular " + msg);

  await newFigure();

  // Canvas pixels to page pixels.
  const at = (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);

  // Spot of corner h of the newest layer, in canvas pixels (the layer's transform applied).
  const spotOf = (h) => page.evaluate(async (h) => {
    const st = (await import("/ui/uiState.js")).uiState;
    const { applyTransform } = await import("/draw/drawTransform.js");
    const t = st.figures.tabs[st.figures.activeSubtab], li = t.figure.layers.length - 1;
    const q = t.instances[li].params.points[h];
    return applyTransform(t.figure.layers[li].transform, q);
  }, h);

  const corners = () => page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const t = st.figures.tabs[st.figures.activeSubtab], li = t.figure.layers.length - 1;
    return t.instances[li].params.points.map((q) => ({ x: q.x, y: q.y }));
  });

  const drag = async (h, dx) => {
    const s = await spotOf(h);
    const p0 = await at(s.x, s.y), p1 = await at(s.x + dx, s.y);
    await page.mouse.move(p0[0], p0[1]);
    await page.mouse.down();
    await page.mouse.move(p1[0], p1[1], { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(300);
  };

  // Insert a polygon from Insert Object.
  await page.click("#figureInsertPictures");
  await page.waitForTimeout(300);
  await page.click("#offcanvasPanel .insert-cell[data-key='polygon']");
  await page.waitForTimeout(400);

  const start = await page.evaluate(() => {
    const box = document.querySelector("input[id$='-regular']");
    return { found: !!box, checked: box ? box.checked : null, disabled: box ? box.disabled : null };
  });
  if (!start.found) say("the Regular box is missing");
  if (start.found && start.checked !== true) say("Regular is not ticked at first");

  // a: a corner drag with Regular ticked translates the whole polygon.
  const before = await corners();
  await drag(1, 40);
  const afterA = await corners();
  const dxs = afterA.map((q, i) => Math.round(q.x - before[i].x));
  const dys = afterA.map((q, i) => Math.round(q.y - before[i].y));
  if (!dxs.every((d) => d === dxs[0] && d !== 0) || !dys.every((d) => d === dys[0]))
    say("a ticked Regular drag did not translate every corner the same way: dx " + JSON.stringify(dxs) + " dy " + JSON.stringify(dys) + " (a)");

  // b: untick Regular, then drag a corner: that corner alone moves.
  await page.click("#action .ctrl-tab[data-tab=shape]");   // Regular is the object's own control (Build 539)
  await page.uncheck("input[id$='-regular']");
  await page.waitForTimeout(300);
  const beforeB = await corners();
  await drag(2, 40);
  const afterB = await corners();
  const moved = afterB.map((q, i) => (Math.abs(q.x - beforeB[i].x) > 0.5 || Math.abs(q.y - beforeB[i].y) > 0.5) ? i : -1).filter((i) => i >= 0);
  if (moved.length !== 1 || moved[0] !== 2) say("an unticked drag moved corners " + JSON.stringify(moved) + ", expected only corner 2 (b)");

  const greyed = await page.evaluate(() => ({
    sides: document.querySelector("input[id$='-sides']")?.disabled ?? null,
    regular: document.querySelector("input[id$='-regular']")?.disabled ?? null
  }));
  if (greyed.sides !== true) say("Sides is not greyed while Regular is unticked (b)");
  if (greyed.regular !== true) say("Regular is not greyed after an unticked drag moved a corner (b)");

  await page.click("#action .ctrl-tab[data-tab=standard]");   // the chosen tab is kept: put it back

  for (const i of issues) problems.push("[polygonRegular] " + i);
}

// end polygonRegular.mjs
