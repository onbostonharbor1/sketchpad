/* tests/stages/dragInsert.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- dragInsert).
   Worklist 107: a Line or Parabola dragged from its button onto the figure.
   Its end points and middle (a Parabola's: ends and corner) snap to those of
   another object and are welded; the object is moved, not reshaped; a release
   off the canvas or Esc leaves nothing; one Undo takes the drag back; a click
   still inserts. It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Drag to add a Line or Parabola";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[dragInsert] " + msg);

  await newFigure();

  // What is in the figure, every handle in canvas pixels.
  const read = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab], f = t.figure;
    return {
      welds: (f.welds || []).length,
      layers: f.layers.map((l, i) => ({ id: l.id, deleted: !!l.deleted,
        at: t.instances[i].params.points.map((p) => ({ x: p.x + (l.transform?.tx || 0), y: p.y + (l.transform?.ty || 0) })) }))
        .filter((l) => !l.deleted)
    };
  });
  // Canvas pixels to page pixels.
  const client = (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);
  // Drags from a caption button to canvas pixels (x, y); release or not.
  const drag = async (key, x, y, { escape = false, off = false } = {}) => {
    const box = await page.locator("#figureInsert_" + key).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const p = await client(x, y);
    await page.mouse.move(p[0], p[1], { steps: 8 });
    if (off) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    if (escape) await page.keyboard.press("Escape");
    await page.mouse.up();
    await page.waitForTimeout(400);
  };
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.5;
  const shape = (l) => l.at.map((p) => (p.x - l.at[0].x).toFixed(1) + "," + (p.y - l.at[0].y).toFixed(1)).join(" ");

  // A click inserts, as before: ends 200,200 and 400,400.
  await page.click("#figureInsert_drawLine");
  await page.waitForTimeout(300);
  let s = await read();
  if (s.layers.length !== 1 || !near(s.layers[0].at[0], { x: 200, y: 200 })) say("a click did not insert a Line in its usual place: " + JSON.stringify(s));
  const first = s.layers[0];

  // Dragged so that its first end is 3 px from the first Line's second end.
  await drag("drawLine", 503, 502);
  s = await read();
  if (s.layers.length !== 2 || s.welds !== 1 || !near(s.layers[1].at[0], first.at[1])) say("an end did not snap and weld to an end: " + JSON.stringify(s));
  else if (shape(s.layers[1]) !== shape(first)) say("the dragged Line was reshaped: " + shape(s.layers[1]));

  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(300);
  s = await read();
  if (s.layers.length !== 1 || s.welds !== 0) say("one Undo did not take the dragged Line and its weld out: " + JSON.stringify(s));

  // An end onto the first Line's middle.
  await drag("drawLine", 402, 401);
  s = await read();
  // Parallel and half a length along, so two pairs meet: its end on the middle, its middle on the end.
  if (s.layers.length !== 2 || s.welds !== 2 || !near(s.layers[1].at[0], first.at[2]) || !near(s.layers[1].at[2], first.at[1]))
    say("an end did not snap and weld to a middle: " + JSON.stringify(s));
  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(300);

  // A Parabola carried by its corner onto the Line's end.
  await drag("parabola", 403, 398);
  s = await read();
  if (s.layers.length !== 2 || !near(s.layers[1].at[1], first.at[1]) || !near(s.layers[1].at[3], first.at[1]))
    say("the Parabola's corner did not snap to the Line's end: " + JSON.stringify(s));
  else if (s.welds !== 1) say("expected one weld tying the Line's end and both corner handles, got " + s.welds);
  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(300);

  // A Line's end onto a Parabola's corner.
  await drag("parabola", 600, 500);
  s = await read();
  const corner = s.layers[1].at[1];
  await drag("drawLine", corner.x + 102, corner.y + 101);
  s = await read();
  if (s.layers.length !== 3 || !near(s.layers[2].at[0], corner)) say("a Line's end did not snap to a Parabola's corner: " + JSON.stringify(s));

  const count = s.layers.length;
  await drag("drawLine", 650, 200, { off: true });
  if ((await read()).layers.length !== count) say("a release off the canvas left a Line");
  await drag("parabola", 650, 200, { escape: true });
  if ((await read()).layers.length !== count) say("Esc left a Parabola");
  if (await page.locator("#figureLineKey").count()) say("the pencil key is still there");
}

// end dragInsert.mjs
