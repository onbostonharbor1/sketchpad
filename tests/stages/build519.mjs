/* tests/stages/build519.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build519).
   Build 519 (22 December), worklist items 25, 26 and 27:
     25  a saved figure opens with no " *" on its subtab
     26  going back to Categories empties the left column of the figure's controls
     27  a weld on a nail goes to the nearest nail when Steps change (made with the
         mouse, so it is a crossing weld a little off the nail); a weld at a crossing
         keeps its place; Steps back returns it; Ctrl+Z undoes the change
   And: Figures with a figure open, another tab, back, Categories shows the list (22 December).
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 519: opened figure mark, Categories left column, weld on a nail follows Steps";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build519 " + msg);

  // 25 and 26: open a saved figure, then go back to Categories with a list reload waiting.
  const opened = await page.evaluate(async () => {
    const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
    const { uiState } = await import("/ui/uiState.js");
    const tabId = await openSavedFigure("aConstainer", "aContainer.json");
    await new Promise((r) => setTimeout(r, 500));
    const label = document.querySelector(`#subtabs [data-tab-id="${tabId}"] .tab-label`)?.textContent || "";
    uiState.figures.needsUpdate = true;
    return { tabId, label };
  });
  if (!opened.tabId) say("the saved figure did not open");
  else if (opened.label.endsWith(" *")) say("a saved figure opens with a mark on its subtab: " + JSON.stringify(opened.label));
  await page.locator("#subtabs button", { hasText: "Categories" }).click();
  await page.waitForTimeout(1200);
  const controls = await page.evaluate(() => document.querySelectorAll("#action input[type=range], #action .param-row").length);
  if (controls) say("the figure's layer controls are still in the left column on Categories");
  await page.evaluate(async (tabId) => { (await import("/ui/figures/figuresNav.js")).closeTab(tabId, { force: true }); }, opened.tabId);

  // 27: a Parabola and a Line; the Line's end dropped near nail 5 with the mouse, then a right-click there.
  await newFigure();
  const tab = await page.evaluate(async () => (await import("/ui/uiState.js")).uiState.figures.activeSubtab);
  await page.evaluate(async (tab) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(tab, "parabola");
    insertLayer(tab, "drawLine");
  }, tab);
  await page.waitForTimeout(500);
  const geo = await page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const t = st.figures.tabs[st.figures.activeSubtab];
    const arm = (await import("/draw/infrastructure.js")).infrastructureOf(t.instances[0])[0];
    const canvas = document.querySelector("#sketchpad-wrapper canvas") || document.querySelector("canvas");
    const box = canvas.getBoundingClientRect();
    return { a: arm.a, b: arm.b, steps: arm.steps, left: box.left, top: box.top, k: box.width / canvas.width, handle: t.instances[1].params.points[0] };
  });
  const screen = (x, y) => [geo.left + x * geo.k, geo.top + y * geo.k];
  const nail = (i) => ({ x: geo.a.x + (geo.b.x - geo.a.x) * i / geo.steps, y: geo.a.y + (geo.b.y - geo.a.y) * i / geo.steps });
  const select = (layer) => page.evaluate(async ([tab, layer]) => (await import("/ui/figures/figureLayers.js")).selectLayer(tab, layer), [tab, layer]);
  const members = () => page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const f = st.figures.tabs[st.figures.activeSubtab].figure;
    const w = f.welds?.[0];
    return w ? w.members.map((m) => { const p = f.points.find((q) => q.n === m.n); return { layer: p.layer, f: p.f, x: p.x, y: p.y }; }) : [];
  });
  const stepsBy = async (key, times) => {
    const slider = page.locator("#action input[type=range][id$='-steps']").first();
    await slider.focus();
    for (let k = 0; k < times; k++) { await page.keyboard.press(key); await page.waitForTimeout(60); }
    await page.waitForTimeout(300);
  };

  await select(1);
  await page.waitForTimeout(300);
  const from = screen(geo.handle.x, geo.handle.y);
  const to = screen(nail(5).x, nail(5).y);
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move(to[0], to[1], { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await page.mouse.click(to[0], to[1], { button: "right" });
  await page.waitForTimeout(400);
  const first = await members();
  if (first.length !== 2) say("the weld on nail 5 was not made with the mouse");

  await select(0);
  await page.waitForTimeout(300);
  await stepsBy("ArrowLeft", 10);
  const second = await members();
  const wanted = nail(5);
  const nail3Of10 = { x: geo.a.x + (geo.b.x - geo.a.x) * 3 / 10, y: geo.a.y + (geo.b.y - geo.a.y) * 3 / 10 };
  if (second.length !== 2) say("the weld was lost when Steps went to 10");
  else if (second.some((m) => Math.hypot(m.x - nail3Of10.x, m.y - nail3Of10.y) > 0.6)) say("the weld, and what is welded to it, is not on nail 3 of 10: " + JSON.stringify(second));
  await stepsBy("ArrowRight", 10);
  const third = await members();
  if (third.some((m) => Math.hypot(m.x - wanted.x, m.y - wanted.y) > 0.6)) say("the weld did not return to nail 5 when Steps went back to 20: " + JSON.stringify(third));
  await stepsBy("ArrowLeft", 10);
  await page.keyboard.press("Control+z");
  await page.waitForTimeout(400);
  const undone = await members();
  if (undone.some((m) => Math.hypot(m.x - wanted.x, m.y - wanted.y) > 1)) say("Ctrl+Z did not put the weld back on nail 5: " + JSON.stringify(undone));

  // Leave Figures with a figure open, come back, then Categories: the list, not "Loading categories...".
  await page.click("#home-tab");
  await page.waitForTimeout(500);
  await page.click("#figures-tab");
  await page.waitForTimeout(1200);
  await page.locator("#subtabs button", { hasText: "Categories" }).first().click();
  await page.waitForTimeout(1200);
  if (!await page.locator("#text #categories").count()) say("Categories after a tab round trip does not show the list");

  if (issues.length) issues.forEach((m) => problems.push(m));
  console.log(issues.length ? issues.join("\n") : "build519 OK");
}
