/* tests/stages/containerMagic.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- containerMagic).
   Worklist item 1 (19 December): a rectangular container for an inserted figure
   has magic points on its box, with the same slider as a rectangle. Checks: a
   container has one midpoint per box side by default, the midpoint is at the box
   side's middle, divisions 3 gives two per side, and the "Magic points" slider is in
   the layer panel while the container is the active layer. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "A container's box has magic points with its own slider (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("containerMagic " + msg);
  await newFigure();

  const result = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { rebuildInstances } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const { boxPointAt } = await import("/ui/figures/figureContainers.js");
    const { renderLayerPanel } = await import("/ui/figures/figureLayerPanel.js");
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
    const magic = () => t.figure.points.filter((p) => p.kind === "box" && p.magicDiv);
    const byDefault = magic().length;
    // The midpoint of side 0 sits where the box's side 0 midpoint is.
    const mid = magic().find((p) => p.side === 0);
    const midAt = mid ? boxPointAt(outer.layers[0], 0, 50) : null;
    const midOk = !!mid && !!midAt && Math.abs(mid.x - midAt.x) < 0.5 && Math.abs(mid.y - midAt.y) < 0.5;
    t.instances[0].params.divisions = 3;
    redrawFigure(tab);
    const thirds = magic().length;
    t.instances[0].params.divisions = 2;
    redrawFigure(tab);
    // The slider: the container is the active layer, so the layer panel shows its controls.
    renderLayerPanel(tab);
    const sliderShown = /Magic points/.test(document.querySelector("#action")?.textContent || "");
    return { byDefault, midOk, thirds, sliderShown };
  });
  if (result.byDefault !== 4) say("a container should have one midpoint on each of its 4 box sides by default; it has " + result.byDefault);
  if (!result.midOk) say("the container's midpoint on side 0 is not at the middle of the box side");
  if (result.thirds !== 8) say("divisions 3 on a container should give 8 box magic points; it gives " + result.thirds);
  if (!result.sliderShown) say("the Magic points slider is not shown when the container is the active layer");
  for (const i of issues) problems.push("[containerMagic] " + i);
}

// end containerMagic.mjs
