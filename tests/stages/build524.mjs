/* tests/stages/build524.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build524).
   Builds 524 and 525 (22 December), worklist items 37 and 38; rewritten 25 December for the one-mechanism wedges (item 130):
     37  Break apart of a Circular Parabola leaves a radial guide layer
     38  the wedges of a break apart share one group: the group row chooses all of them and a Slide change
         reaches every wedge (the same slide for each); with the group open, a chosen wedge is changed alone
     38  an Inverse Star's wedges are one group too, and Steps on one wedge reaches that wedge only
     38  a wedge end takes a weld, a line welded there rides the wedge, and a sideways pull on the line does not move the wedge
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 524: radial guide after Break apart, wedge groups, slide and welds";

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
      slides: wedges.map((l) => +(l.wedge.slide || 0).toFixed(2))
    };
  });
  const setSlide = (value) => page.evaluate((v) => {
    const input = document.getElementById("tab-draw-slide");
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);

  let s = await state();
  if (!s.guide) say("no radial guide layer after Break apart of a Circular Parabola");
  if (s.groups.length !== 1 || !(s.groups[0] > 0)) say("the wedges are not one group: " + JSON.stringify(s.groups));
  await page.locator(".figure-group-row").click();
  await page.waitForTimeout(300);
  s = await state();
  if (s.chosen !== s.slides.length) say("the group row does not choose every wedge: " + s.chosen + " of " + s.slides.length);

  await setSlide("150");
  await page.waitForTimeout(300);
  s = await state();
  if (!s.slides.every((v) => v === 150)) say("a Slide change on the group did not give every wedge the same slide: " + JSON.stringify(s.slides));

  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator("#figure-sidebar .figure-layer-row").nth(2).click();
  await page.waitForTimeout(300);
  s = await state();
  if (s.chosen !== 1) say("with the group open, a wedge was not chosen alone: " + s.chosen);
  await setSlide("80");
  await page.waitForTimeout(300);
  s = await state();
  if (s.slides.filter((v) => v === 80).length !== 1 || s.slides.filter((v) => v === 150).length !== s.slides.length - 1) {
    say("a Slide change on one wedge did not stay on that wedge: " + JSON.stringify(s.slides));
  }

  // Item 38a: an Inverse Star's wedges are one group; the closed row chooses them all, an opened one a wedge alone.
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
    const wedges = ts.figure.layers.filter((l) => l.wedge && !l.deleted);
    return { chosen: 1 + ts.groupLayers.length, total: wedges.length, steps: wedges.map((l) => l.figure.layers[0].params.steps) };
  });
  const setSteps = (value) => page.evaluate((v) => {
    const input = document.getElementById("tab-draw-steps");
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
  let t = await star();
  if (t.total !== 5) say("an Inverse Star of five nodes gave " + t.total + " wedges");
  if (t.chosen !== t.total) say("the Inverse Star's group row does not choose every wedge: " + t.chosen + " of " + t.total);
  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator("#figure-sidebar .figure-layer-row").nth(2).click();
  await page.waitForTimeout(300);
  t = await star();
  if (t.chosen !== 1) say("with the group open a wedge was not chosen alone: " + t.chosen);
  await setSteps("30");
  await page.waitForTimeout(300);
  t = await star();
  if (t.steps.filter((v) => v === 30).length !== 1) say("Steps on one wedge reached " + t.steps.filter((v) => v === 30).length + " wedges, not 1");
  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator(".figure-group-row").click();
  await page.waitForTimeout(300);
  await setSteps("50");
  await page.waitForTimeout(300);
  t = await star();
  if (!t.steps.every((v) => v === 50)) say("Steps on the group row did not reach every wedge: " + JSON.stringify(t.steps));

  // Item 38b: a wedge end takes a weld; a line welded there rides the wedge when it slides and cannot pull it sideways.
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
  const held = await page.evaluate(({ wedge, tab }) => {
    const figure = uiState.figures.tabs[tab].figure;
    const layer = figure.layers[wedge];
    return { end: figure.points.some((p) => p.kind === "end" && p.layer === wedge), welded: (figure.welds || []).length,
             stayed: Math.abs(layer.transform.tx || 0) < 1e-6 && Math.abs(layer.transform.ty || 0) < 1e-6 && (layer.wedge.slide || 0) === 0 };
  }, { wedge: ends.wedge, tab: await page.evaluate(() => uiState.figures.activeSubtab) });
  if (!held.end || held.welded !== 1) say("a right-click on a wedge end did not weld the line to it: " + JSON.stringify(held));
  else if (!held.stayed) say("pulling a line welded to a wedge end moved the wedge");

  // The wedge slides: the welded line's end goes with it, and the weld holds.
  const rode = await page.evaluate(async ({ wedge }) => {
    const { setSlide } = await import("/ui/figures/figureSlide.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];
    const before = structuredClone(ts.figure.points.find((p) => p.kind === "end" && p.layer === wedge));
    setSlide(tab, [wedge], 40);
    const after = ts.figure.points.find((p) => p.kind === "end" && p.layer === wedge);
    const lineHandle = ts.figure.points.find((p) => p.kind === "handle" && p.layer !== wedge && (ts.figure.welds || []).some((w) => w.members.some((m) => m.n === p.n)));
    return { moved: Math.hypot(after.x - before.x, after.y - before.y), together: lineHandle ? Math.hypot(after.x - lineHandle.x, after.y - lineHandle.y) : -1 };
  }, { wedge: ends.wedge });
  if (Math.abs(rode.moved - 40) > 1) say("a slide of 40 moved the wedge end by " + rode.moved);
  if (!(rode.together >= 0 && rode.together < 1)) say("the line welded to the wedge end did not ride the wedge: " + JSON.stringify(rode));

  for (const i of issues) problems.push(i);
} // end run
