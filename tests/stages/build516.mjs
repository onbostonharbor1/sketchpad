/* tests/stages/build516.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build516).
   Build 516 (21 December), worklist items 17, 18, 19, 22 and 24:
     17  a handle drag in Draw marks the tab label with " *"
     18  a Figures subtab label gets " *" once the figure has unsaved changes
     19  Recent is not left in the left column of an open figure
     22  a weld on a nail moves to the nearest nail when Steps changes, and
         comes back when Steps is put back
     24  Rectangle unticked becomes a Polygon with Regular unticked
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 516: Figures subtab mark, Recent, weld nail on Steps, Rectangle to Polygon";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build516 " + msg);

  await newFigure();
  const tab = await page.evaluate(async () => (await import("/ui/uiState.js")).uiState.figures.activeSubtab);

  // 18: a new figure has no mark; after an insert it has one.
  const label = () => page.evaluate((tab) => document.querySelector(`#subtabs [data-tab-id="${tab}"] .tab-label`)?.textContent || "", tab);
  if ((await label()).endsWith(" *")) say("a new figure's subtab is marked before any change");

  // 22: weld on nail 5 of 20, change Steps, look at the weld.
  await page.evaluate(async (tab) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(tab, "parabola");
    insertLayer(tab, "parabola");
  }, tab);
  await page.waitForTimeout(400);
  if (!(await label()).endsWith(" *")) say("the subtab is not marked after an insert");

  const welded = await page.evaluate(async (tab) => {
    const st = (await import("/ui/uiState.js")).uiState;
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const t = st.figures.tabs[tab];
    const arm = t.instances[0].infrastructure()[0];
    const f = 5 / arm.steps;
    const x = arm.a.x + (arm.b.x - arm.a.x) * f, y = arm.a.y + (arm.b.y - arm.a.y) * f;
    const h = t.instances[1].params.points[0];
    h.x = x; h.y = y;
    t.instances[1].update(t.instances[1].params);
    return weldAtClick(tab, x, y, 8).ok;
  }, tab);
  if (!welded) say("the weld on nail 5 was not made");

  const weldState = () => page.evaluate(async (tab) => {
    const st = (await import("/ui/uiState.js")).uiState;
    const t = st.figures.tabs[tab];
    const arm = t.instances[0].infrastructure()[0];
    const p = t.figure.points.find((q) => q.layer === 0 && q.kind === "anchored");
    if (!p) return { gone: true };
    return { gone: false, f: p.f, steps: arm.steps, x: p.x, y: p.y };
  }, tab);
  const setSteps = async (v) => {
    await page.evaluate(async (tab) => {
      (await import("/ui/figures/figureLayers.js")).selectLayer(tab, 0);
    }, tab);
    await page.waitForTimeout(200);
    await page.evaluate((v) => {
      const el = document.getElementById("tab-draw-steps");
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, v);
    await page.waitForTimeout(400);
  };

  const first = await weldState();
  if (first.gone || Math.abs(first.f * first.steps - 5) > 1e-9) say("the weld is not on nail 5 at first: " + JSON.stringify(first));
  await setSteps(10);
  const second = await weldState();
  if (second.gone) say("the weld was lost when Steps went from 20 to 10");
  else if (Math.abs(second.f - first.f) > 1e-9) say("Steps changed the weld's stored fraction");
  else if (second.steps !== 10 || Math.hypot(second.x - first.x, second.y - first.y) < 1) say("the weld stayed put when Steps went to 10: " + JSON.stringify(second));
  await setSteps(20);
  const third = await weldState();
  if (third.gone || Math.hypot(third.x - first.x, third.y - first.y) > 0.5) say("the weld did not return to nail 5 when Steps went back to 20: " + JSON.stringify(third));

  // 19: Recent is not in an open figure's left column.
  const recentInside = await page.evaluate(() => !!document.querySelector("#action #recent"));
  if (recentInside) say("Recent is in the left column of an open figure");

  // 24: Rectangle unticked is a Polygon with Regular unticked.
  const polygon = await page.evaluate(async (tab) => {
    const st = (await import("/ui/uiState.js")).uiState;
    const { insertLayer, selectLayer, convertRectangleToPolygon } = await import("/ui/figures/figureLayers.js");
    insertLayer(tab, "rectangle");
    const t = st.figures.tabs[tab];
    const li = t.figure.layers.length - 1;
    selectLayer(tab, li);
    convertRectangleToPolygon(tab, li);
    return t.instances[li].params.regular;
  }, tab);
  if (polygon !== false) say("a rectangle made into a polygon starts with Regular ticked");

  if (issues.length) issues.forEach((m) => problems.push(m));
  console.log(issues.length ? issues.join("\n") : "build516 OK");
}
