/* tests/stages/magicPoints.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- magicPoints).
   Worklist item 1 (19 December): magic points on rectangles and polygons.
   Checks: a rectangle has one midpoint per side by default; divisions 3 gives two
   per side; a polygon gets divisions-1 per side; a line welded to a magic point, when
   that point is dragged, translates its own side (the two corners move by the drag, the
   other corners stay), and a rectangle keeps its right angles. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "Magic points on rectangles and polygons (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("magicPoints " + msg);
  await newFigure();

  const counts = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const magicOf = () => t.figure.points.filter((p) => p.kind === "magic");
    insertLayer(tab, "rectangle");
    redrawFigure(tab);
    const rect = magicOf().length;
    const first = magicOf()[0];
    t.instances[0].params.divisions = 3;
    redrawFigure(tab);
    const thirds = magicOf().length;
    t.instances[0].params.divisions = 2;
    redrawFigure(tab);
    insertLayer(tab, "polygon");
    redrawFigure(tab);
    const poly = t.instances[1];
    const polyCount = magicOf().filter((p) => p.layer === 1).length;
    // A side dragged on a regular polygon, Regular ticked, translates the whole polygon and keeps it regular (Barry, 19 December).
    // The rectangle's Magic points slider shows when it is the active layer (layer 0).
    t.figure.activeLayer = 0;
    const { renderLayerPanel } = await import("/ui/figures/figureLayerPanel.js");
    renderLayerPanel(tab);
    const rectSliderShown = /Magic points/.test(document.querySelector("#action")?.textContent || "");
    const pts = poly.params.points;
    pts[0] = { x: pts[0].x + 10, y: pts[0].y }; pts[1] = { x: pts[1].x + 10, y: pts[1].y };
    poly.update(poly.params);
    const freedAfterSide = { regular: poly.params.regular, freed: poly.params.freed };
    return { rectSliderShown, rect, thirds, first: first ? { x: first.x, y: first.y, side: first.side } : null, polySides: poly.params.points.length, polyCount, freedAfterSide };
  });
  if (!counts.rectSliderShown) say("the rectangle's Magic points slider is not shown in the layer panel");
  if (counts.rect !== 4) say("a rectangle should have 4 midpoints by default; it has " + counts.rect);
  if (counts.thirds !== 8) say("divisions 3 on a rectangle should give 8 magic points; it gives " + counts.thirds);
  if (counts.first && (Math.abs(counts.first.x - 400) > 0.5 || Math.abs(counts.first.y - 250) > 0.5)) say("the first midpoint should be at (400, 250); it is at (" + counts.first.x.toFixed(1) + ", " + counts.first.y.toFixed(1) + ")");
  if (counts.freedAfterSide.regular !== true) say("a side drag on a regular polygon should keep it regular (a translate); Regular is " + JSON.stringify(counts.freedAfterSide));
  if (counts.polyCount !== counts.polySides) say("a polygon with " + counts.polySides + " corners should have one midpoint per side; it has " + counts.polyCount);

  // A line starting at the rectangle's top midpoint, right-clicked there to weld it to the magic point.
  const setup = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    // Remove the polygon again: only the rectangle is needed here.
    t.figure.layers.pop(); t.figure.points = t.figure.points.filter((p) => p.layer !== 1);
    t.figure.drawOrder = t.figure.drawOrder.filter((i) => i !== 1); t.figure.activeLayer = 0;
    t.instances = t.instances.slice(0, 1);
    const mid = t.figure.points.find((p) => p.kind === "magic" && p.side === 0);
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: mid.x, y: mid.y }, pt2: { x: mid.x, y: mid.y - 100 }, midpoint: { x: mid.x, y: mid.y - 50 }, steps: 6, points: [{ x: mid.x, y: mid.y }, { x: mid.x, y: mid.y - 100 }] } });
    redrawFigure(tab);
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return { n: mid.n, page: [r.left + mid.x * r.width / c.width, r.top + mid.y * r.height / c.height] };
  });
  await page.waitForTimeout(200);
  await page.mouse.move(setup.page[0], setup.page[1]);
  await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);

  const drag = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { weldDragStep } = await import("/ui/figures/figureWeldMove.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const mid = t.figure.points.find((p) => p.kind === "magic" && p.side === 0);
    const welded = !!(t.figure.welds || []).some((w) => w.members.some((m) => m.n === mid.n));
    const before = t.instances[0].params.points.map((q) => ({ x: q.x, y: q.y }));
    weldDragStep(tab, mid.n, 0, 60);
    redrawFigure(tab);
    const after = t.instances[0].params.points.map((q) => ({ x: q.x, y: q.y }));
    const mid2 = t.figure.points.find((p) => p.kind === "magic" && p.side === 0);
    return { welded, before, after, midAfter: { x: mid2.x, y: mid2.y } };
  });
  if (!drag.welded) say("the line was not welded to the magic point");
  else {
    const moved = (i) => Math.abs(drag.after[i].x - drag.before[i].x) < 0.5 && Math.abs(drag.after[i].y - drag.before[i].y - 60) < 0.5;
    if (!moved(0) || !moved(1)) say("the magic point's side should move down 60 px with both its corners; corners now " + JSON.stringify(drag.after));
    if (Math.abs(drag.after[2].x - drag.before[2].x) > 0.5 || Math.abs(drag.after[2].y - drag.before[2].y) > 0.5 || Math.abs(drag.after[3].y - drag.before[3].y) > 0.5) say("the other two corners should not move: " + JSON.stringify(drag.after));
    if (Math.abs(drag.midAfter.y - 310) > 0.5) say("the magic point should follow its side to y 310; it is at " + drag.midAfter.y.toFixed(1));
  }
  for (const i of issues) problems.push("[magicPoints] " + i);
}

// end magicPoints.mjs
