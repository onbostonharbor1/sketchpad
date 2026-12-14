/* tests/stages/parabolaCornerWeld.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- parabolaCornerWeld).
   Reproduces the 14 December report: insert a Parabola (its corner is joined
   by the Parabola button), press the corner's weld mark with the mouse, and
   drag. Only the weld point may move: the Parabola's layer transform must not
   change (a whole-object move changes it), and the corner must move.
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Parabola corner weld drag";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("parabolaCornerWeld " + msg);

  await newFigure();

  // Canvas pixels to page pixels.
  const at = (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);

  await page.click("#figureInsert_parabola");
  await page.waitForTimeout(250);

  const before = await page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab], f = t.figure;
    const w = (f.welds || [])[0];
    const pt = w ? f.points.find((p) => p.n === w.members[0].n) : null;
    return {
      welds: (f.welds || []).length,
      members: w ? w.members.map((m) => m.layer) : [],
      at: pt ? { x: pt.x, y: pt.y } : null,
      tx: f.layers.map((l) => [l.transform.tx, l.transform.ty, l.transform.angle]),
      corner: t.instances[f.layers.length - 1]?.params?.points?.[1] ? { ...t.instances[f.layers.length - 1].params.points[1] } : null,
      dbg: w ? { pts: w.members.map((m) => { const q = f.points.find((r) => r.n === m.n); return q ? { n: m.n, layer: q.layer, h: q.h, kind: q.kind } : null; }), alone: null } : null
    };
  });
  if (before.welds !== 1) say("Parabola button made " + before.welds + " welds, expected 1");
  if (!before.at) { say("no weld point to press"); }
  else {
    const p0 = await at(before.at.x, before.at.y);
    const p1 = await at(before.at.x + 60, before.at.y + 40);
    await page.mouse.move(p0[0], p0[1]);
    await page.mouse.down();
    await page.mouse.move(p1[0], p1[1], { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(300);

    const after = await page.evaluate(() => {
      const t = uiState.figures.tabs[uiState.figures.activeSubtab], f = t.figure;
      const li = f.layers.length - 1;
      return {
        tx: f.layers.map((l) => [l.transform.tx, l.transform.ty, l.transform.angle]),
        corner: t.instances[li]?.params?.points?.[1] ? { ...t.instances[li].params.points[1] } : null
      };
    });
    if (JSON.stringify(after.tx) !== JSON.stringify(before.tx)) say("moved a whole layer: transform " + JSON.stringify(before.tx) + " -> " + JSON.stringify(after.tx));
    if (after.corner && before.corner && after.corner.x === before.corner.x && after.corner.y === before.corner.y) say("the corner did not move");
  }

  for (const i of issues) problems.push("[parabolaCornerWeld] " + i);
}

// end parabolaCornerWeld.mjs
