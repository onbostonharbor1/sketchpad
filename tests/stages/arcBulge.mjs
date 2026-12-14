/* tests/stages/arcBulge.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- arcBulge).
   14 December: a Circular Parabola's break apart keeps the curve of its outer edge. Each piece's outer
   arc (arm2) must be a circular arc whose ends are the piece's line2 ends, and whose middle is bulge2
   above the chord. Checked on every piece: the arc's points lie on one circle, and the height matches.
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Circular Parabola pieces keep the outer curve";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("arcBulge " + msg);

  await newFigure();

  const res = await page.evaluate(async () => {
    const { insertLayer }     = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const { collectArms }     = await import("/draw/infrastructure.js");
    const tab = uiState.figures.activeSubtab;
    const ts  = uiState.figures.tabs[tab];
    insertLayer(tab, "circularParabola");
    breakApartLayer(tab);
    const f = ts.figure;
    const out = [];
    for (let i = 0; i < f.layers.length; i++) {
      const l = f.layers[i];
      if (!l || l.deleted || l.role !== "stitch" || l.id !== "parabola") continue;
      const inst = ts.instances[i];
      const arms = collectArms(() => inst.draw());
      const arm2 = arms.find((a) => a.id === "arm2");
      const p = inst.params;
      const e0 = arm2.points[0], e1 = arm2.points[arm2.points.length - 1];
      // Circle through the first, middle and last points.
      const A = arm2.points[0], M = arm2.points[Math.floor(arm2.points.length / 2)], B = arm2.points[arm2.points.length - 1];
      const d = 2 * (A.x * (M.y - B.y) + M.x * (B.y - A.y) + B.x * (A.y - M.y));
      const ux = ((A.x*A.x + A.y*A.y) * (M.y - B.y) + (M.x*M.x + M.y*M.y) * (B.y - A.y) + (B.x*B.x + B.y*B.y) * (A.y - M.y)) / d;
      const uy = ((A.x*A.x + A.y*A.y) * (B.x - M.x) + (M.x*M.x + M.y*M.y) * (A.x - B.x) + (B.x*B.x + B.y*B.y) * (M.x - A.x)) / d;
      const r = Math.hypot(A.x - ux, A.y - uy);
      const worst = Math.max(...arm2.points.map((q) => Math.abs(Math.hypot(q.x - ux, q.y - uy) - r)));
      // Height of the middle above the chord.
      const len = Math.hypot(e1.x - e0.x, e1.y - e0.y);
      const nx = -(e1.y - e0.y) / len, ny = (e1.x - e0.x) / len;
      const midX = (e0.x + e1.x) / 2, midY = (e0.y + e1.y) / 2;
      const mid = arm2.points[Math.floor(arm2.points.length / 2)];
      const height = (mid.x - midX) * nx + (mid.y - midY) * ny;
      out.push({ i, worst, height, bulge: p.bulge2, ends: [e0, e1],
        line2: [p.line2_pt1, p.line2_pt2] });
    }
    return out;
  });

  if (res.length !== 10) say("expected 10 Parabola pieces, got " + res.length);
  for (const r of res) {
    if (r.worst > 0.5) say("piece " + r.i + ": its outer arc is not a circle (off by " + r.worst.toFixed(2) + ")");
    if (Math.abs(r.height - r.bulge) > 0.5) say("piece " + r.i + ": height " + r.height.toFixed(2) + " is not bulge2 " + Number(r.bulge).toFixed(2));
    const ok = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;
    if (!(ok(r.ends[0], r.line2[0]) && ok(r.ends[1], r.line2[1]))) say("piece " + r.i + ": arc ends are not the line2 ends");
  }

  for (const i of issues) problems.push("[arcBulge] " + i);
}

// end arcBulge.mjs
