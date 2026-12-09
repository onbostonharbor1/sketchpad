/* tests/stages/templatesTP.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- templatesTP).
   The respecified templates (worklist TP1 onward, 9 December; hand checks
   in Home > To Do):
     - TP1: a layer stretched along one side keeps all four numbers (m),
       its handles and points still line up, and a circle draws as an
       ellipse; a set of layers chosen with Ctrl+click moves, turns and
       stretches as one, keeping the welds among them
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "templates respecified (TP)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("TP " + msg);

  /* ---- TP1: stretch one layer ---- */
  await newFigure();
  const one = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { mapLayers } = await import("/ui/figures/figureCentroid.js");
    const { stretchMap, applyTransform, inverseTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    insertLayer(tab, "linkedCircles");
    const layer = t.figure.layers[0];
    const before = JSON.stringify(layer.transform);
    mapLayers(tab, new Map([[0, { ...layer.transform }]]), stretchMap(300, 300, 1, 0, 2));
    const tr = layer.transform;
    const h = t.instances[0].params.points?.[0];
    const c = h ? applyTransform(tr, h) : null;
    const back = c ? inverseTransform(tr, c.x, c.y) : null;
    return { before, after: JSON.stringify(tr), hasM: !!tr.m,
             roundTrip: !h || (Math.abs(back.x - h.x) < 1e-6 && Math.abs(back.y - h.y) < 1e-6),
             wide: t.instances[0].bounds ? true : false };
  });
  if (!one.hasM) say("TP1 stretch: the layer's transform should keep m: " + one.after);
  if (!one.roundTrip) say("TP1 stretch: a handle should map to the canvas and back");

  /* ---- TP1: a set of layers keeps its welds ---- */
  await newFigure();
  const set = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { mapLayers, toggleGroupLayer, groupMembers } = await import("/ui/figures/figureCentroid.js");
    const { stretchMap, mapAbout } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    t.mouseHeld = true;
    insertLayer(tab, "circularParabola");
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 250, y: 330 }, pt2: { x: 470, y: 250 }, midpoint: { x: 360, y: 290 }, steps: 6, points: [] } });
    selectLayer(tab, 1);
    const first = chosenLayerCrossings(t)[0];
    weldAtClick(tab, first.x, first.y, 8);
    t.mouseHeld = false;
    selectLayer(tab, 0);
    toggleGroupLayer(tab, 1);
    const members = groupMembers(t);
    const starts = () => new Map(members.map((i) => [i, { ...t.figure.layers[i].transform }]));
    const stop1 = mapLayers(tab, starts(), stretchMap(320, 300, 0.6, 0.8, 1.7));
    const stop2 = mapLayers(tab, starts(), mapAbout(320, 300, { a: 0, b: 1, c: -1, d: 0 }));
    const plain = (selectLayer(tab, 1), t.groupLayers.length);
    return { welds: t.figure.welds.length, apart: unmetWelds(t.figure).size, members, stop1, stop2, plain,
             m0: !!t.figure.layers[0].transform.m, m1: !!t.figure.layers[1].transform.m };
  });
  if (set.members.length !== 2) say("TP1 set: Ctrl+click should add the layer: " + JSON.stringify(set.members));
  if (set.welds !== 1 || set.apart !== 0 || set.stop1 || set.stop2) say("TP1 set: the weld inside the set should stay met: " + JSON.stringify(set));
  if (!set.m0 || !set.m1) say("TP1 set: both layers should be stretched: " + JSON.stringify(set));
  if (set.plain !== 0) say("TP1 set: a plain choice should empty the set");

  for (const msg of issues) problems.push(msg);
}
