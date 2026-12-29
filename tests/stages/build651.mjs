/* tests/stages/build651.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build651).
   Magic points on the three curve-stitch regular polygons (Barry, 29 December): Regular Polygon, Corner and
   Touch each have a Magic points slider (divisions) and one magic point per side at the midline by default;
   divisions 3 gives two per side; the points sit on the sides, which are between the nodes. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "Magic points on the curve-stitch regular polygons";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build651 " + msg);
  await newFigure();

  const result = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { renderLayerPanel } = await import("/ui/figures/figureLayerPanel.js");
    const { magicCorners } = await import("/ui/figures/figurePoints.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const out = [];
    const keys = ["regularPolygon", "regularPolygonCorner", "regularPolygonTouch"];
    for (let i = 0; i < keys.length; i++) {
      insertLayer(tab, keys[i]);
      redrawFigure(tab);
      t.figure.activeLayer = i;
      renderLayerPanel(tab);
      const slider = /Magic points/.test(document.querySelector("#action")?.textContent || "");
      const mine = () => t.figure.points.filter((p) => p.kind === "magic" && p.layer === i);
      const sides = magicCorners(t.instances[i]).length;
      const byDefault = mine().length;
      t.instances[i].update({ divisions: 3 });
      redrawFigure(tab);
      const thirds = mine().length;
      t.instances[i].update({ divisions: 2 });
      redrawFigure(tab);
      const nodes = magicCorners(t.instances[i]);
      const first = mine().find((p) => p.side === 0);
      const a = nodes[0], b = nodes[1];
      const along = first ? { x: (first.x - a.x) / (b.x - a.x || 1), y: (first.y - a.y) / (b.y - a.y || 1) } : null;
      out.push({ key: keys[i], slider, sides, byDefault, thirds, mid: first ? { x: first.x, y: first.y, ax: (a.x + b.x) / 2, ay: (a.y + b.y) / 2 } : null, along });
    }
    return out;
  });
  for (const r of result) {
    if (!r.slider) say(r.key + ": the Magic points slider is not shown");
    if (r.byDefault !== r.sides) say(r.key + ": " + r.sides + " sides should give " + r.sides + " magic points by default; it gives " + r.byDefault);
    if (r.thirds !== 2 * r.sides) say(r.key + ": divisions 3 should give " + 2 * r.sides + "; it gives " + r.thirds);
    if (!r.mid || Math.abs(r.mid.x - r.mid.ax) > 0.5 || Math.abs(r.mid.y - r.mid.ay) > 0.5) say(r.key + ": the first magic point is not at the middle of side 0: " + JSON.stringify(r.mid));
  }
  problems.push(...issues);
  return issues;
}
