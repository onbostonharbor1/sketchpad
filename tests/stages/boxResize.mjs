/* tests/stages/boxResize.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- boxResize).
   Worklist item 1 (19 December): when a container's size changes, a line welded to
   its box keeps the weld at the same relative place on the box, and the attached line
   is translated with it (its own shape is unchanged). Builds a container holding one
   line, welds an outer line's end to the box (right-click), resizes the container with
   mapLayers (the same path as its box corner), and checks both. Starts and ends on the
   Figures tab.
   ------------------------------------------------------------ */

export const title = "A container's size change keeps a welded line on the box and translates it (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("boxResize " + msg);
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

  // Before: the attached line's object-space points and its transform.
  const before = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return { points: JSON.stringify(f.layers[1].params.points), transform: JSON.stringify(f.layers[1].transform) };
  });

  // Resize the container from its box corner's path: scale 1.5 about its origin.
  await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { mapLayers } = await import("/ui/figures/figureCentroid.js");
    const { mapAbout, newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const from = t.figure.layers[0].transform || newTransform();
    mapLayers(tab, new Map([[0, { ...from }]]), mapAbout(300, 0, { a: 1.5, b: 0, c: 0, d: 1.5 }));
  });
  await page.waitForTimeout(300);

  const after = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    refreshPoints(t);
    const f = t.figure;
    const weld = (f.welds || [])[0];
    if (!weld) return null;
    const spots = weld.members.map((m) => f.points.find((q) => q.n === m.n)).filter(Boolean);
    return {
      gap: spots.length === 2 ? Math.hypot(spots[0].x - spots[1].x, spots[0].y - spots[1].y) : null,
      points: JSON.stringify(f.layers[1].params.points),
      transform: JSON.stringify(f.layers[1].transform)
    };
  });
  if (!after) say("the weld is missing after the resize");
  else {
    if (after.gap === null || after.gap > 1) say("the welded end is " + after.gap + " px from the box point after the resize");
    if (after.points !== before.points) say("the attached line was reshaped; it should only be translated");
    const b = JSON.parse(before.transform), a = JSON.parse(after.transform);
    if (a.scale !== undefined || a.m !== undefined) say("the attached line was scaled or stretched; it should only be translated");
  }
  for (const i of issues) problems.push("[boxResize] " + i);
}

// end boxResize.mjs
