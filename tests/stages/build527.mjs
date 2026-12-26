/* tests/stages/build527.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build527).
   Build 527 (22 December), worklist items 39 to 42:
     39  Alt-drag of a weld between a line end and a frame's box slides it along the side; the frame stays
     40  a closed loop of four lines: a corner dragged alone moves alone
     41  a template just inserted shows a faint box that goes when an object in it changes
     42  a wedge group has its own row, and a wedge cannot be taken out of it
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 527: slide along a frame, loop corners, fresh template box, wedge group row";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build527 " + msg);

  // Item 41: the box shows after an insert, stays through a move, goes with a change.
  await newFigure();
  await page.evaluate(async () => {
    const m = await import("/ui/figures/figureTemplateCatalog.js");
    await m.insertCatalogTemplate(uiState.figures.activeSubtab, "test", "test.json");
  });
  await page.waitForTimeout(600);
  const overlay = () => page.evaluate(async () => {
    const { canvasLayerManager } = await import("/ui/canvasLayerManager.js");
    const canvas = canvasLayerManager.get("bbox");
    const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) painted++;
    return painted;
  });
  const redraw = () => page.evaluate(async () => {
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    redrawFigure(uiState.figures.activeSubtab);
  });
  const withBox = await overlay();
  await page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    for (const layer of ts.figure.layers) if (layer.group) layer.transform = { ...layer.transform, tx: 30 };
  });
  await redraw();
  if ((await overlay()) < withBox / 2) say("moving a fresh template removed its box");
  await page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const layer = ts.figure.layers.find((l) => l.group);
    layer.params.steps = (layer.params.steps || 10) + 1;
  });
  await redraw();
  if ((await overlay()) > withBox / 2) say("the box stayed after a change inside the template");

  // Item 42: the group row, and taking a wedge out.
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "circularParabola");
    breakApartLayer(tab);
  });
  await page.waitForTimeout(500);
  if ((await page.locator(".figure-group-row").count()) !== 1) say("a wedge group has no row of its own");
  await page.locator(".figure-group-row").click();
  await page.waitForTimeout(300);
  const chosen = () => page.evaluate(() => {
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    return 1 + ts.groupLayers.length;
  });
  const wedgeCount = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.filter((l) => l.wedge).length);
  if ((await chosen()) !== wedgeCount) say("the group row did not choose every wedge");
  // A wedge cannot be taken out of its group (25 December): its menu has no such entry, and the group stays whole.
  await page.locator(".figure-group-toggle").click();
  await page.waitForTimeout(300);
  await page.locator("#figure-sidebar .figure-layer-row:not(.figure-group-row)").nth(1).click({ button: "right" });
  await page.waitForTimeout(300);
  if ((await page.getByText("Take out of group").count()) !== 0) say("a wedge's menu still offers Take out of group");
  await page.keyboard.press("Escape");
  const left = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.filter((l) => l.wedge && l.group).length);
  if (left !== wedgeCount) say("the wedge group has " + left + " of " + wedgeCount + " wedges");

  // Item 39: a line welded to a frame's side slides along it; the frame stays.
  await newFigure();
  const set = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { insertContainer, insertLayer } = await import("/ui/figures/figureLayers.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab;
    const line = (x1, y1, x2, y2) => ({
      ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: x1, y: y1 }, pt2: { x: x2, y: y2 }, midpoint: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 },
      steps: 6, points: [{ x: x1, y: y1 }, { x: x2, y: y2 }]
    });
    const inner = createEmptyFigure("frameFig");
    inner.layers.push({ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true,
      color: "#000000", params: line(200, 200, 400, 300), transform: newTransform() });
    inner.drawOrder = [0];
    inner.activeLayer = 0;
    insertContainer(tab, inner, "frameFig");
    insertLayer(tab, "drawLine", { params: line(200, 250, 100, 350) });
    const canvas = window.drawCanvas;
    const rect = canvas.getBoundingClientRect();
    return { left: rect.left, top: rect.top, k: rect.width / canvas.width };
  });
  await page.waitForTimeout(400);
  const at = (x, y) => [set.left + x * set.k, set.top + y * set.k];
  await page.mouse.move(...at(200, 250));
  await page.mouse.down({ button: "right" });
  await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);
  await page.keyboard.down("Alt");
  await page.mouse.move(...at(200, 250));
  await page.mouse.down();
  await page.mouse.move(...at(200, 280), { steps: 8 });
  await page.mouse.move(...at(190, 450), { steps: 8 });
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await page.waitForTimeout(300);
  const slid = await page.evaluate(async () => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const figure = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    const end = applyTransform(figure.layers[1].transform, figure.layers[1].params.points[0]);
    return { frame: [figure.layers[0].transform.tx, figure.layers[0].transform.ty], x: Math.round(end.x), y: Math.round(end.y) };
  });
  if (slid.frame[0] !== 0 || slid.frame[1] !== 0) say("sliding the weld moved the frame: " + JSON.stringify(slid));
  if (slid.x !== 200 || slid.y !== 300) say("the weld did not slide along the side and stop at the corner: " + JSON.stringify(slid));

  // Item 40: a closed loop of four lines: each corner dragged alone moves alone, and every weld stays met.
  await newFigure();
  const corners = { A: [300, 200], B: [250, 500], C: [600, 550], D: [650, 250] };
  const sides = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]];
  const frame = await page.evaluate(async ([corners, sides]) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab;
    const base = structuredClone(window.drawRegistry.drawLine.params);
    for (const [p, q] of sides) {
      const a = corners[p];
      const b = corners[q];
      const mid = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
      insertLayer(tab, "drawLine", { params: { ...base, pt1: { x: a[0], y: a[1] }, pt2: { x: b[0], y: b[1] }, midpoint: mid, steps: 6,
        points: [{ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, mid] } });
    }
    const canvas = window.drawCanvas;
    const rect = canvas.getBoundingClientRect();
    return { left: rect.left, top: rect.top, k: rect.width / canvas.width };
  }, [corners, sides]);
  await page.waitForTimeout(400);
  const spot = (name) => [frame.left + corners[name][0] * frame.k, frame.top + corners[name][1] * frame.k];
  for (const name of ["C", "D", "A", "B"]) {
    await page.mouse.move(...spot(name));
    await page.mouse.down({ button: "right" });
    await page.mouse.up({ button: "right" });
    await page.waitForTimeout(250);
  }
  const loopNow = () => page.evaluate(async () => {
    const { applyTransform } = await import("/draw/drawTransform.js");
    const { weldIsMet } = await import("/ui/figures/figureWeldModel.js");
    const figure = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    const ends = figure.layers.map((l) => l.params.points.slice(0, 2).map((p) => applyTransform(l.transform, p)));
    return { A: ends[0][0], B: ends[0][1], C: ends[1][1], D: ends[2][1], met: (figure.welds || []).every((w) => weldIsMet(figure, w, 0.5)) };
  });
  for (const name of ["A", "B", "C", "D"]) {
    const before = await loopNow();
    const from = [frame.left + before[name].x * frame.k, frame.top + before[name].y * frame.k];
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(from[0] + 50 * frame.k, from[1] + 40 * frame.k, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    const after = await loopNow();
    const moved = ["A", "B", "C", "D"].filter((n) => Math.hypot(after[n].x - before[n].x, after[n].y - before[n].y) > 1);
    if (moved.length !== 1 || moved[0] !== name) say("dragging loop corner " + name + " moved " + moved.join(","));
    if (!after.met) say("dragging loop corner " + name + " pulled a weld apart");
  }

  for (const i of issues) problems.push(i);
} // end run
