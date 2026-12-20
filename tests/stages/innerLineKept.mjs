/* tests/stages/innerLineKept.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- innerLineKept).
   Worklist item 1 (checklist CN4, 19 December): a line added inside a container
   must still be there after Leave container. Builds a container, draws it outside
   (so its draw instances are cached), enters it, adds a line, leaves, and checks
   that the container's draw instances include the new line.
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "A line added inside a container is kept after Leave container (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("innerLineKept " + msg);
  await newFigure();

  const result = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { rebuildInstances, insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const { enterContainer, leaveContainer } = await import("/ui/figures/figureEditors.js");
    const { embeddedInstances } = await import("/ui/figures/figureContainers.js");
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

    // The container drawn outside: its draw instances are now cached for its figure.
    enterContainer(tab, 0);
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: 120, y: 60 }, pt2: { x: 180, y: 60 }, midpoint: { x: 150, y: 60 }, steps: 6, points: [{ x: 120, y: 60 }, { x: 180, y: 60 }] } });
    redrawFigure(tab);
    leaveContainer(tab);
    redrawFigure(tab);

    const box = outer.layers[0].figure;
    return { layers: box.layers.length, instances: embeddedInstances(box).length };
  });
  if (result.instances !== result.layers) say("the container draws " + result.instances + " of its " + result.layers + " lines after leaving, so the line added inside is missing");
  for (const i of issues) problems.push("[innerLineKept] " + i);
}

// end innerLineKept.mjs
