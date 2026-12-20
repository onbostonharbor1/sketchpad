/* tests/stages/boxHold.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- boxHold).
   Worklist item 2 (19 December): a line welded to a container's box holds
   there when the line is dragged. Welds to the box are allowed; welds to
   objects inside the container are not. Builds a container holding one line,
   welds an outer line's end to the box (right-click), drags the outer line's
   midpoint, and checks that the welded end is still on the box point.
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "A line welded to a container's box holds when dragged (worklist item 2)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("boxHold " + msg);
  await newFigure();

  const setup = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { rebuildInstances, insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const { containerBoxPoints } = await import("/ui/figures/figureContainers.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const line = (x1, y1, x2, y2) => ({ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true, color: "#000000",
      params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: x1, y: y1 }, pt2: { x: x2, y: y2 }, midpoint: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }, steps: 6, points: [{ x: x1, y: y1 }, { x: x2, y: y2 }] },
      transform: newTransform() });
    const inner = createEmptyFigure("inner"); inner.layers.push(line(100, 100, 200, 150)); inner.drawOrder = [0]; inner.activeLayer = 0;
    const outer = createEmptyFigure("outer");
    outer.layers.push({ kind: "container", id: "container", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true, color: "#000000", params: {}, transform: { angle: 0, tx: 300, ty: 0 }, sealed: true, figure: inner });
    outer.drawOrder = [0]; outer.activeLayer = 0;
    t.figure = outer; rebuildInstances(tab); redrawFigure(tab);
    const sides = containerBoxPoints(outer.layers[0], t.instances[0].bounds);
    const bp = sides[0][50];
    const L = { pt1: { x: bp.x, y: bp.y }, pt2: { x: bp.x + 100, y: bp.y }, mid: { x: bp.x + 50, y: bp.y } };
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: L.pt1, pt2: L.pt2, midpoint: L.mid, steps: 6, points: [L.pt1, L.pt2, L.mid] } });
    redrawFigure(tab);
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    const pg = (x, y) => [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
    return { box: bp, boxK: 50, mid: L.mid, page: pg(bp.x, bp.y), midPage: pg(L.mid.x, L.mid.y) };
  });
  await page.waitForTimeout(200);
  await page.mouse.move(setup.page[0], setup.page[1]);
  await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);

  // Drag the outer line's midpoint 60 px down.
  const [m1, m2] = setup.midPage;
  const c = await page.evaluate(() => { const r = window.drawCanvas.getBoundingClientRect(); return { s: window.drawCanvas.width / r.width }; });
  await page.mouse.move(m1, m2); await page.mouse.down();
  await page.mouse.move(m1, m2 + 60 / c.s, { steps: 15 }); await page.mouse.up();
  await page.waitForTimeout(400);

  const boxBefore = setup.boxK;
  const gap = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    const weld = (f.welds || [])[0];
    if (!weld) return null;
    const spots = weld.members.map((m) => f.points.find((q) => q.n === m.n)).filter(Boolean);
    if (spots.length < 2) return null;
    return { gap: Math.hypot(spots[0].x - spots[1].x, spots[0].y - spots[1].y), spots };
  });
  const boxAfter = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return (f.points.find((q) => q.kind === "box") || {}).k;
  });
  if (boxAfter !== boxBefore) say("the box point moved along the box (k " + boxBefore + " to " + boxAfter + "); it should stay put");
  if (!gap) say("the weld is missing after the drag");
  else if (gap.gap > 1) say("the welded end is " + gap.gap.toFixed(1) + " px from the box point after the drag: " + JSON.stringify(gap.spots));
  for (const i of issues) problems.push("[boxHold] " + i);
}

// end boxHold.mjs
