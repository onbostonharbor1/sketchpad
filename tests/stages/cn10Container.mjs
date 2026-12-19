/* tests/stages/cn10Container.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- cn10Container).
   Worklist item 4 (checklist CN10, 19 December): a line welded to a container's
   box stays welded when the box changes inside the container. Builds a container
   holding one line, welds an outer line's end to the box (right-click), enters the
   container, shrinks its line, leaves, and checks that the outer line's end is
   still on the box point. Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "A line welded to a container's box follows the box (worklist item 4)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("cn10Container " + msg);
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
    outer.layers.push({ kind: "container", id: "container", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true, color: "#000000", params: {}, transform: { angle: 0, tx: 300, ty: 0 }, sealed: false, figure: inner });
    outer.drawOrder = [0]; outer.activeLayer = 0;
    t.figure = outer; rebuildInstances(tab); redrawFigure(tab);
    const sides = containerBoxPoints(outer.layers[0], t.instances[0].bounds);
    const bp = sides[0][50];
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: bp.x, y: bp.y }, pt2: { x: bp.x + 100, y: bp.y }, midpoint: { x: bp.x + 50, y: bp.y }, steps: 6, points: [{ x: bp.x, y: bp.y }, { x: bp.x + 100, y: bp.y }] } });
    redrawFigure(tab);
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return { box: bp, page: [r.left + bp.x * r.width / c.width, r.top + bp.y * r.height / c.height] };
  });
  await page.waitForTimeout(200);
  await page.mouse.move(setup.page[0], setup.page[1]);
  await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);

  const welded = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return (f.welds || []).length;
  });
  if (welded < 1) say("the right-click did not weld the line to the box");

  await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { enterContainer, leaveContainer } = await import("/ui/figures/figureEditors.js");
    const { rebuildInstances } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    enterContainer(tab, 0);
    const inner = t.figure.layers[0];
    inner.params.pt2 = { x: 150, y: 100 }; inner.params.midpoint = { x: 125, y: 100 };
    inner.params.points = [{ x: 100, y: 100 }, { x: 150, y: 100 }];
    rebuildInstances(tab); redrawFigure(tab);
    leaveContainer(tab);
  });
  await page.waitForTimeout(300);

  const after = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    refreshPoints(uiState.figures.tabs[uiState.figures.activeSubtab]);
    const weld = (f.welds || [])[0];
    if (!weld) return null;
    return weld.members.map((m) => {
      const p = f.points.find((q) => q.n === m.n);
      return p ? { x: p.x, y: p.y } : null;
    });
  });
  if (after && after.length === 2 && after[0] && after[1]) {
    const gap = Math.hypot(after[0].x - after[1].x, after[0].y - after[1].y);
    if (gap > 1) say("the welded line is " + gap.toFixed(1) + " px from the box point after the container changed: " + JSON.stringify(after));
  } else say("the weld is missing after the container changed");
  for (const i of issues) problems.push("[cn10Container] " + i);
}

// end cn10Container.mjs
