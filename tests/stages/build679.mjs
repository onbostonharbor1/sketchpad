/* tests/stages/build679.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build679).
   Worklist item 280 (Barry, 1 January 2027, Build 679, newGUI): a Bezier curve layer for Figures only, four
   handles, nails spaced evenly by distance, under Curves in the Insert... panel and not in Draw.
   ------------------------------------------------------------ */

export const title = "Build 679: the Bezier layer (four handles, nails by distance, Figures only)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build679] " + msg);
  await newFigure();
  const out = await page.evaluate(async () => {
    const { bezierPoints } = await import("/draw/bezier.js");
    const { insertLayer, insertableGroups } = await import("/ui/figures/figureLayers.js");
    const { registerTemplates } = await import("/ui/figures/figureTemplates.js");
    registerTemplates();
    // Controls pulled to one end: equal steps of t would bunch the nails; by distance each gap is 10.
    const line = bezierPoints({ x: 0, y: 0 }, { x: 90, y: 0 }, { x: 95, y: 0 }, { x: 100, y: 0 }, 11);
    const gaps = line.slice(1).map((q, i) => Math.hypot(q.x - line[i].x, q.y - line[i].y));
    const curved = bezierPoints({ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }, { x: 100, y: 0 }, 41);
    const curvedGaps = curved.slice(1).map((q, i) => Math.hypot(q.x - curved[i].x, q.y - curved[i].y));
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "bezier");
    const ts = uiState.figures.tabs[tab];
    const groups = insertableGroups();
    const curves = groups.find((g) => g.title === "Curves");
    return {
      gaps, curvedGaps, first: curved[0], last: curved[40],
      layers: ts.figure.layers.length,
      handles: ts.instances[ts.instances.length - 1].params.points.length,
      inCurves: !!curves && curves.objects.some((o) => o.key === "bezier"),
      inDraw: Object.keys(window.drawRegistry).filter((k) => k === "bezier" && window.drawRegistry[k].file.startsWith("/drawRegistry/")).length
    };
  });
  const spread = (a) => (Math.max(...a) - Math.min(...a)) / (a.reduce((s, v) => s + v, 0) / a.length);
  if (spread(out.gaps) > 0.01) say("nails on a one-sided bezier are not evenly spaced: " + JSON.stringify(out.gaps.map((g) => Math.round(g * 100) / 100)));
  if (spread(out.curvedGaps) > 0.03) say("nails on a curved bezier are not evenly spaced (spread " + spread(out.curvedGaps).toFixed(3) + ")");
  if (out.first.x !== 0 || out.first.y !== 0 || Math.abs(out.last.x - 100) > 1e-6 || Math.abs(out.last.y) > 1e-6) say("the ends are not on the end points: " + JSON.stringify([out.first, out.last]));
  if (out.layers < 1) say("the Bezier layer was not inserted");
  if (out.handles !== 4) say("the Bezier has " + out.handles + " handles; expected 4");
  if (!out.inCurves) say("Bezier is not under Curves in the Insert panel");
  if (out.inDraw) say("Bezier is listed as a Draw object");
}
