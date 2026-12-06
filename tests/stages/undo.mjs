/* tests/stages/undo.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- undo).
   Phase A4, undo and redo in Figures (ui/figures/figureUndo.js):
     - the caption menu's Undo and Redo are greyed with nothing to do
     - an insert is undone by Ctrl+Z and redone by Ctrl+Y
     - a handle drag is one step
     - a slider slide is one step, and undo shows the old value
     - Delete layer asks nothing and is undone
     - a right-click weld is undone
     - undo keeps the figure's name
   ------------------------------------------------------------ */

export const title = "Phase A4 undo";

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("undo " + msg);

  const at = async (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);
  const pull = async (x0, y0, x1, y1) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    await page.mouse.move(...a); await page.mouse.down();
    await page.mouse.move(...b, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(250);
  };
  // A Parabola from its first end, corner and second end (its handles come from these).
  const parabola = (a, corner, b) => page.evaluate(async ([a, corner, b]) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "parabola", { params: { ...structuredClone(window.drawRegistry.parabola.params),
      line1_pt1: a, line1_pt2: corner, line2_pt1: { ...corner }, line2_pt2: b, points: [],
      numSteps: 20, truncate: 0, shorten: 0 } });       // set, not taken from the registry, which other stages may have changed
  }, [a, corner, b]);
  const fig = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return { layers: t.figure.layers.filter((l) => !l.deleted).length, name: t.figure.name,
             welds: (t.figure.welds || []).length,
             p0: t.instances[0]?.params.points[0], steps: t.figure.layers[0]?.params.numSteps,
             past: t.undo?.past.length || 0, future: t.undo?.future.length || 0 };
  });
  const menuState = async () => {
    await page.click("#caption .caption-buttons button:text-is('v')");
    await page.waitForTimeout(250);
    const items = await page.evaluate(() => [...document.querySelectorAll(".caption-menu-item")]
      .filter((e) => /^(Undo|Redo)/.test(e.textContent.trim()))
      .map((e) => [e.textContent.trim().split(" ")[0], e.classList.contains("disabled") || e.getAttribute("aria-disabled") === "true" || e.style.opacity === "0.5" || !!e.querySelector("[disabled]")]));
    await page.keyboard.press("Escape"); await page.waitForTimeout(150);
    return items;
  };
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(250); };

  await newFigure();

  // Nothing to undo yet: both menu items there and greyed.
  const empty = await menuState();
  if (empty.length !== 2) say("menu items " + JSON.stringify(empty));
  else if (!empty[0][1] || !empty[1][1]) say("items not greyed on a new figure " + JSON.stringify(empty));

  // An insert, undone and redone.
  await parabola({ x: 200, y: 200 }, { x: 200, y: 500 }, { x: 500, y: 500 });
  await page.waitForTimeout(300);
  await page.mouse.move(5, 5);
  await key("Control+z");
  let f = await fig();
  if (f.layers !== 0) say("Ctrl+Z did not undo the insert: " + f.layers + " layers");
  await key("Control+y");
  f = await fig();
  if (f.layers !== 1) say("Ctrl+Y did not redo the insert: " + f.layers + " layers");

  // A handle drag is one step.
  const pastBefore = (await fig()).past;
  await pull(200, 200, 260, 230);
  f = await fig();
  if (!(Math.abs(f.p0.x - 260) < 2)) say("drag setup: handle at " + JSON.stringify(f.p0));
  if (f.past !== pastBefore + 1) say("a drag made " + (f.past - pastBefore) + " steps");
  await key("Control+z");
  f = await fig();
  if (!(Math.abs(f.p0.x - 200) < 0.01 && Math.abs(f.p0.y - 200) < 0.01)) say("undo did not put the handle back: " + JSON.stringify(f.p0));

  // A slider slide is one step, and the slider shows the old value after undo.
  const slider = page.locator("#action input[type=range]").first();
  const sliderName = await slider.evaluate((e) => e.id || e.name || "");
  const value0 = await slider.inputValue();
  const box = await slider.boundingBox();
  const pastB = (await fig()).past;
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const value1 = await page.locator("#action input[type=range]").first().inputValue();
  f = await fig();
  if (value1 === value0) say("slider setup: the slider " + sliderName + " did not change");
  else if (f.past !== pastB + 1) say("a slide made " + (f.past - pastB) + " steps");
  await page.mouse.move(5, 5);
  await key("Control+z");
  const value2 = await page.locator("#action input[type=range]").first().inputValue();
  if (value2 !== value0) say("after undo the slider shows " + value2 + ", not " + value0);

  // Delete layer asks nothing, and is undone.
  let dialog = false;
  const onDialog = (d) => { dialog = true; d.dismiss(); };
  page.on("dialog", onDialog);
  await page.evaluate(async () => {
    const { getLayerMenuItems } = await import("/ui/figures/figureLayerMenu.js");
    getLayerMenuItems(uiState.figures.activeSubtab).find((i) => i.label === "Delete layer").onClick();
  });
  await page.waitForTimeout(300);
  page.off("dialog", onDialog);
  if (dialog) say("Delete layer asked a question");
  if ((await fig()).layers !== 0) say("Delete layer did not delete");
  await key("Control+z");
  if ((await fig()).layers !== 1) say("undo did not bring the deleted layer back");

  // A right-click weld, undone. A second parabola whose arm1 crosses the first's arm2.
  await parabola({ x: 350, y: 300 }, { x: 350, y: 600 }, { x: 650, y: 600 });
  await page.waitForTimeout(300);
  const p = await at(350, 500);
  await page.mouse.click(p[0], p[1], { button: "right" });
  await page.waitForTimeout(250);
  if ((await fig()).welds !== 1) say("weld setup: no weld made");
  await page.mouse.move(5, 5);
  await key("Control+z");
  if ((await fig()).welds !== 0) say("undo did not remove the weld");

  // Undo keeps the name.
  await page.evaluate(() => { uiState.figures.tabs[uiState.figures.activeSubtab].figure.name = "Renamed in test"; });
  await key("Control+z");
  f = await fig();
  if (f.name !== "Renamed in test") say("undo changed the name to " + f.name);

  // With steps to take, the menu's Undo is not greyed.
  const later = await menuState();
  if (later.length === 2 && later[0][1] && f.past > 0) say("Undo greyed with steps to undo " + JSON.stringify(later));

  for (const i of issues) problems.push("[undo] " + i);
}
