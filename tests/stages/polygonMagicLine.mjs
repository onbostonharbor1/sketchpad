/* tests/stages/polygonMagicLine.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- polygonMagicLine).
   Worklist item 1 (19 December, Barry): a regular pentagon with a line welded to two of its
   magic points. Dragging the line, with Regular ticked, translates the whole polygon and it stays
   regular (its corners keep their distances from each other). Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "A line welded to two magic points of a regular polygon translates it (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("polygonMagicLine " + msg);
  await newFigure();

  const setup = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    insertLayer(tab, "polygon");
    redrawFigure(tab);
    const poly = t.instances[0];
    poly.params.sides = 5;
    poly.params.points = poly.params.points.slice(0, 5);
    redrawFigure(tab);
    const magic = t.figure.points.filter((p) => p.kind === "magic" && p.layer === 0);
    const a = magic[0], b = magic[2];
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: a.x, y: a.y }, pt2: { x: b.x, y: b.y }, midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, steps: 6, points: [{ x: a.x, y: a.y }, { x: b.x, y: b.y }] } });
    redrawFigure(tab);
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    const pg = (q) => [r.left + q.x * r.width / c.width, r.top + q.y * r.height / c.height];
    return { a: pg(a), b: pg(b), aN: a.n, bN: b.n, corners: poly.params.points.length };
  });
  await page.waitForTimeout(200);
  for (const spot of [setup.a, setup.b]) {
    await page.mouse.move(spot[0], spot[1]);
    await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
    await page.waitForTimeout(250);
  }

  const result = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { weldDragStep } = await import("/ui/figures/figureWeldMove.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const poly = t.instances[0];
    const side = (pts) => pts.map((q, i) => { const r = pts[(i + 1) % pts.length]; return Math.hypot(r.x - q.x, r.y - q.y); });
    const before = poly.params.points.map((q) => ({ x: q.x, y: q.y }));
    const lenBefore = side(before);
    const welds = (t.figure.welds || []).filter((w) => w.members.length >= 2).length;
    const mags = t.figure.points.filter((p) => p.kind === "magic" && p.layer === 0);
    const grab = mags[0];
    weldDragStep(tab, grab.n, 0, 40);
    redrawFigure(tab);
    const after = poly.params.points.map((q) => ({ x: q.x, y: q.y }));
    const lenAfter = side(after);
    return { welds, regular: poly.params.regular, freed: poly.params.freed, dx: after.map((q, i) => q.x - before[i].x), dy: after.map((q, i) => q.y - before[i].y), lenBefore, lenAfter };
  });
  if (result.welds < 1) say("the line was not welded to the magic points");
  else {
    if (result.regular !== true) say("Regular should stay ticked after a drag of the line; it is " + result.regular);
    const spread = (xs) => Math.max(...xs) - Math.min(...xs);
    if (spread(result.dx) > 1 || spread(result.dy) > 1) say("the whole polygon should translate by one amount; corner moves x " + JSON.stringify(result.dx.map((v) => v.toFixed(1))) + " y " + JSON.stringify(result.dy.map((v) => v.toFixed(1))));
    if (result.lenBefore.some((l, i) => Math.abs(l - result.lenAfter[i]) > 1)) say("the sides changed length; a translate keeps them");
  }
  for (const i of issues) problems.push("[polygonMagicLine] " + i);
}

// end polygonMagicLine.mjs
