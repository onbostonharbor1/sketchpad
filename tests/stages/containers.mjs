/* tests/stages/containers.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- containers).
   Containers, stages 1, 2 and 4 (17 December):
     - a container layer holding a figure draws that figure through the
       container's transform: a line at (100..200, 100) inside a container
       moved right by 300 is drawn at (400..500, 100), and not at 100..200
     - a container inside a container composes both transforms
     - the figure with a container passes the format check
     - a figure with a container is saved and read back the same
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Containers, stage 2 (draw)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("containers " + msg);

  await newFigure();
  const result = await page.evaluate(async () => {
    const { createEmptyFigure, checkFigureFormat } = await import("/ui/figures/figureModel.js");
    const { rebuildInstances } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];

    // A figure holding one line, from (100,100) to (200,100), as the object draws it.
    const lineLayer = (x1, y1, x2, y2, transform) => ({
      kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000",
      params: { ...structuredClone(window.drawRegistry.drawLine.params),
        pt1: { x: x1, y: y1 }, pt2: { x: x2, y: y2 }, midpoint: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }, steps: 6, points: [{ x: x1, y: y1 }, { x: x2, y: y2 }] },
      transform: transform || newTransform()
    });
    const inner = createEmptyFigure("inner");
    inner.layers.push(lineLayer(100, 100, 200, 100));
    inner.drawOrder = [0]; inner.activeLayer = 0;

    // A container holding that figure, moved right by 300.
    const outer = createEmptyFigure("outer");
    outer.layers.push({ kind: "container", id: "container", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000", params: {}, transform: { angle: 0, tx: 300, ty: 0 },
      sealed: true, figure: inner });
    outer.drawOrder = [0]; outer.activeLayer = 0;
    t.figure = outer;
    rebuildInstances(tab);
    redrawFigure(tab);

    const canvas = window.drawCanvas, c = canvas.getContext("2d");
    const ink = (x0, x1, y0, y1) => {
      const d = c.getImageData(x0, y0, x1 - x0, y1 - y0).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      return n;
    };
    const drawnAt = ink(395, 505, 95, 105);       // where the composed transform puts it
    const bounds  = t.instances[0].bounds;        // the contents' extent in the container's own coordinates
    const rawAt   = ink(95, 205, 95, 105);        // where the object's own coordinates would put it

    // The same figure inside a container inside a container: the outer one moved down by 50.
    const middle = createEmptyFigure("middle");
    middle.layers.push({ kind: "container", id: "container", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000", params: {}, transform: { angle: 0, tx: 0, ty: 50 },
      sealed: true, figure: structuredClone(inner) });
    middle.drawOrder = [0]; middle.activeLayer = 0;
    const deep = createEmptyFigure("deep");
    deep.layers.push({ kind: "container", id: "container", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000", params: {}, transform: { angle: 0, tx: 300, ty: 0 },
      sealed: true, figure: middle });
    deep.drawOrder = [0]; deep.activeLayer = 0;
    t.figure = deep;
    rebuildInstances(tab);
    redrawFigure(tab);
    const nestedAt = ink(395, 505, 145, 155);     // 300 across, 50 down: the line at y 150

    // A saved file of the container figure reads back with the same format.
    const saved = JSON.parse(JSON.stringify(outer));
    const problems = checkFigureFormat(saved);

    // Put the figure back as it was for the next stage.
    t.figure = createEmptyFigure("Untitled");
    rebuildInstances(tab);
    redrawFigure(tab);
    return { drawnAt, rawAt, nestedAt, problems, bounds };
  });

  if (result.drawnAt < 20) say("the container's line is not drawn where its transform puts it: ink " + result.drawnAt);
  if (result.rawAt > 0) say("the container's line is drawn at its object coordinates, not through the transform: ink " + result.rawAt);
  if (result.nestedAt < 20) say("the nested container's line is not drawn at 300 across and 50 down: ink " + result.nestedAt);
  if (result.problems.length) say("format check: " + result.problems.join("; "));
  const b = result.bounds || {};
  if (!(Math.abs(b.minX - 100) < 1 && Math.abs(b.maxX - 200) < 1 && Math.abs(b.minY - 100) < 1)) say("the container's extent is not its contents (100..200 across, 100 down): " + JSON.stringify(b));

  /* ---- insert (stage 3): a copy of a figure as one container layer ---- */
  await newFigure();
  const ins = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { insertContainer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const source = createEmptyFigure("saved");
    source.layers.push({ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000",
      params: { ...structuredClone(window.drawRegistry.drawLine.params),
        pt1: { x: 100, y: 100 }, pt2: { x: 200, y: 100 }, midpoint: { x: 150, y: 100 }, steps: 6, points: [{ x: 100, y: 100 }, { x: 200, y: 100 }] },
      transform: newTransform() });
    source.drawOrder = [0]; source.activeLayer = 0;
    insertContainer(tab, source, "saved");
    // The source changes after the insert: the container's copy must not.
    source.layers[0].params.pt2.x = 999;
    const layer = t.figure.layers[t.figure.layers.length - 1];
    redrawFigure(tab);
    const c = window.drawCanvas.getContext("2d");
    const d = c.getImageData(95, 95, 110, 10).data;
    let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) ink++;
    return { count: t.figure.layers.length, kind: layer.kind, sealed: layer.sealed,
             lid: layer.lid, name: layer.figure.name, copyX: layer.figure.layers[0].params.pt2.x,
             active: t.figure.activeLayer, instances: t.instances.length, ink };
  });
  if (ins.count !== 1) say("insert: the figure should have one layer, has " + ins.count);
  if (ins.kind !== "container") say("insert: the layer kind is " + ins.kind);
  if (ins.sealed !== true) say("insert: the container is not sealed from outside");
  if (ins.lid !== "L1") say("insert: the lid is " + ins.lid);
  if (ins.name !== "saved") say("insert: the container's name is " + ins.name);
  if (ins.copyX !== 200) say("insert: the container is not a copy (its line moved with the source): x2 " + ins.copyX);
  if (ins.active !== 0) say("insert: the container is not the active layer");
  if (ins.instances !== 1) say("insert: instances do not line up with layers: " + ins.instances);
  if (ins.ink < 20) say("insert: the container's line is not drawn: ink " + ins.ink);

  return issues;
}
