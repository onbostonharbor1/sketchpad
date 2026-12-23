/* tests/stages/build524.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build524).
   Builds 524 and 525 (22 December), worklist items 37 and 38:
     37  Break apart of a Circular Parabola leaves a radial guide layer
     38  the wedges of a break apart share one group: the group row chooses all of them and a Scale change
         reaches every wedge; with the group open, a chosen wedge is changed alone
     38  an Inverse Star's breakup row chooses every piece; opened, a wedge (two pieces) alone; a wedge end takes a weld
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 524: radial guide after Break apart, wedge groups";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build524 " + msg);

  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "circularParabola");
    breakApartLayer(tab);
  });
  await page.waitForTimeout(500);

  const state = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const wedges = ts.figure.layers.filter((l) => l.wedge && !l.deleted);
    return {
      guide: ts.figure.layers.some((l) => l.id === "guideBisectors" && l.role === "guide" && !l.deleted),
      groups: [...new Set(wedges.map((l) => l.group))],
      chosen: 1 + ts.groupLayers.length,
      scales: wedges.map((l) => +(l.transform.scale || 1).toFixed(2))
    };
  });
  const setScale = (value) => page.evaluate((v) => {
    const input = document.getElementById("tab-draw-scale");
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);

  let s = await state();
  if (!s.guide) say("no radial guide layer after Break apart of a Circular Parabola");
  if (s.groups.length !== 1 || !(s.groups[0] > 0)) say("the wedges are not one group: " + JSON.stringify(s.groups));
  await page.locator(".figure-group-row").click();
  await page.waitForTimeout(300);
  s = await state();
  if (s.chosen !== s.scales.length) say("the group row does not choose every wedge: " + s.chosen + " of " + s.scales.length);

  await setScale("150");
  await page.waitForTimeout(300);
  s = await state();
  if (!s.scales.every((v) => v === 1.5)) say("a Scale change on the group did not reach every wedge: " + JSON.stringify(s.scales));

  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator("#figure-sidebar .figure-layer-row").nth(2).click();
  await page.waitForTimeout(300);
  s = await state();
  if (s.chosen !== 1) say("with the group open, a wedge was not chosen alone: " + s.chosen);
  await setScale("80");
  await page.waitForTimeout(300);
  s = await state();
  if (s.scales.filter((v) => v === 0.8).length !== 1 || s.scales.filter((v) => v === 1.5).length !== s.scales.length - 1) {
    say("a Scale change on one wedge did not stay on that wedge: " + JSON.stringify(s.scales));
  }

  // Item 38a: an Inverse Star's pieces share a breakup; the closed row chooses them all, an opened one a wedge alone.
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "inverseStar");
    breakApartLayer(tab);
  });
  await page.waitForTimeout(500);
  const star = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const pieces = ts.figure.layers.filter((l) => l.breakup && !l.deleted);
    return { chosen: 1 + ts.groupLayers.length, total: pieces.length, steps: pieces.map((l) => l.params.steps) };
  });
  const setSteps = (value) => page.evaluate((v) => {
    const input = document.getElementById("tab-draw-steps");
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
  let t = await star();
  if (t.chosen !== t.total) say("the Inverse Star's breakup row does not choose every piece: " + t.chosen + " of " + t.total);
  await page.locator(".figure-breakup-toggle").click();
  await page.waitForTimeout(300);
  t = await star();
  if (t.chosen !== 2) say("with the breakup open a wedge chooses its two pieces, not " + t.chosen);
  await setSteps("30");
  await page.waitForTimeout(300);
  t = await star();
  if (t.steps.filter((v) => v === 30).length !== 2) say("Steps on one wedge reached " + t.steps.filter((v) => v === 30).length + " pieces, not 2");
  await page.locator(".figure-breakup-toggle").click();
  await page.waitForTimeout(300);
  await setSteps("50");
  await page.waitForTimeout(300);
  t = await star();
  if (!t.steps.every((v) => v === t.steps[0])) say("Steps on the closed breakup did not reach every piece: " + JSON.stringify(t.steps));

  // Item 38b: a wedge end takes a weld, and a line welded there carries the wedge.
  await newFigure();
  const ends = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const { wedgeEndAt } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "circularParabola");
    breakApartLayer(tab);
    const figure = uiState.figures.tabs[tab].figure;
    const wedge = figure.layers.findIndex((l) => l.wedge);
    const end = wedgeEndAt(figure.layers[wedge], 1);
    const params = structuredClone(window.drawRegistry.drawLine.params);
    insertLayer(tab, "drawLine", { params: { ...params, pt1: { x: end.x, y: end.y }, pt2: { x: end.x + 100, y: end.y + 80 }, midpoint: { x: end.x + 50, y: end.y + 40 }, steps: 6,
      points: [{ x: end.x, y: end.y }, { x: end.x + 100, y: end.y + 80 }, { x: end.x + 50, y: end.y + 40 }] } });
    const canvas = window.drawCanvas;
    const box = canvas.getBoundingClientRect();
    const k = box.width / canvas.width;
    return { wedge, at: [box.left + end.x * k, box.top + end.y * k], mid: [box.left + (end.x + 50) * k, box.top + (end.y + 40) * k] };
  });
  await page.waitForTimeout(400);
  await page.mouse.move(ends.at[0], ends.at[1]);
  await page.mouse.down({ button: "right" });
  await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);
  await page.mouse.move(ends.mid[0], ends.mid[1]);
  await page.mouse.down();
  await page.mouse.move(ends.mid[0] + 40, ends.mid[1] + 30, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const held = await page.evaluate((wedge) => {
    const figure = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return { end: figure.points.some((p) => p.kind === "end" && p.layer === wedge), welded: (figure.welds || []).length, moved: Math.abs(figure.layers[wedge].transform.tx || 0) > 20 };
  }, ends.wedge);
  if (!held.end || held.welded !== 1) say("a right-click on a wedge end did not weld the line to it: " + JSON.stringify(held));
  else if (!held.moved) say("dragging a line welded to a wedge end did not carry the wedge");

  for (const i of issues) problems.push(i);
} // end run
