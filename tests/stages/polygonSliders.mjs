/* tests/stages/polygonSliders.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- polygonSliders).
   Worklist item 1 (19 December, Barry): a polygon has Rotate, Scale, Translate x and
   Translate y sliders. Rotate and Scale act about the centre of the corners; Translate moves
   every corner. Checks: Rotate 90 turns corner 0 a quarter turn about the centre; Scale 2
   doubles each corner's distance from the centre; Translate x 40 moves the centre 40 across;
   Regular stays ticked. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "A polygon's Rotate, Scale and Translate sliders act on its corners (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("polygonSliders " + msg);
  await newFigure();

  const r = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    insertLayer(tab, "polygon");
    redrawFigure(tab);
    const poly = t.instances[0], P = poly.params;
    const centre = () => ({ x: P.points.reduce((s, q) => s + q.x, 0) / P.points.length, y: P.points.reduce((s, q) => s + q.y, 0) / P.points.length });
    const c0 = centre(), before = P.points.map((q) => ({ x: q.x, y: q.y }));
    const dist = (q, c) => Math.hypot(q.x - c.x, q.y - c.y);
    P.turn = 90; poly.update();
    const c1 = centre();
    const q0 = P.points[0], rotOk = Math.abs((q0.x - c1.x) - -(before[0].y - c0.y)) < 0.5 && Math.abs((q0.y - c1.y) - (before[0].x - c0.x)) < 0.5;
    const d1 = dist(before[0], c0), d1after = dist(q0, c1);
    P.zoom = 2; poly.update();
    const c2 = centre();
    const scaleOk = Math.abs(dist(P.points[0], c2) - 2 * d1after) < 0.5;
    P.shiftX = 40; poly.update();
    const c3 = centre();
    const shiftOk = Math.abs((c3.x - c2.x) - 40) < 0.5 && Math.abs(c3.y - c2.y) < 0.5;
    return { regular: P.regular, rotOk, d1, d1after, scaleOk, shiftOk };
  });
  if (!r.rotOk) say("Rotate 90 should turn corner 0 a quarter turn about the centre of the corners");
  if (Math.abs(r.d1 - r.d1after) > 0.5) say("Rotate should keep each corner's distance from the centre");
  if (!r.scaleOk) say("Scale 2 should double each corner's distance from the centre");
  if (!r.shiftOk) say("Translate x 40 should move the centre 40 across, and not up or down");
  if (r.regular !== true) say("Regular should stay ticked under the sliders; it is " + r.regular);
  for (const i of issues) problems.push("[polygonSliders] " + i);
}

// end polygonSliders.mjs
