/* tests/stages/parabolaArms.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- parabolaArms).
   Worklist item 1 (built 19 December): a Parabola's two arms are joined only
   where a weld joins them.
     a  an object-inserted Parabola (Insert Object) has no weld; dragging its
        midpoint (handle 2) moves that arm only, and the other corner (handle 3)
        stays where it was
     b  a command-bar Parabola has its corner welded; dragging the midpoint
        moves both corners together, so they still meet
   It drives writeTargets (the one place a handle is written) with the same
   targets a drag makes. It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Parabola arms joined only by a weld (worklist item 1)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("parabolaArms " + msg);

  await newFigure();

  // Drag handle 2 of the newest layer by +60 canvas pixels in x, the way a handle drag writes it.
  const dragMid = () => page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const { writeTargets } = await import("/ui/figures/figureWeldMove.js");
    const { applyTransform } = await import("/draw/drawTransform.js");
    const t = st.figures.tabs[st.figures.activeSubtab];
    const li = t.figure.layers.length - 1;
    const pts = t.instances[li].params.points;
    const before = pts.map((q) => ({ x: q.x, y: q.y }));
    const spot = applyTransform(t.figure.layers[li].transform, pts[2]);
    writeTargets(t, [{ layer: li, h: 2, x: spot.x + 60, y: spot.y }]);
    const after = t.instances[li].params.points.map((q) => ({ x: q.x, y: q.y }));
    return { before, after, welds: (t.figure.welds || []).length };
  });

  // a: Insert Object parabola, no weld.
  await page.click("#figureInsertPictures");
  await page.waitForTimeout(300);
  await page.click("#offcanvasPanel .insert-cell[data-key='parabola']");
  await page.waitForTimeout(400);
  const a = await dragMid();
  const same = (p, q) => Math.abs(p.x - q.x) < 1e-6 && Math.abs(p.y - q.y) < 1e-6;
  if (a.welds !== 0) say("Insert Object made " + a.welds + " welds, expected 0 (a)");
  if (!same(a.before[3], a.after[3])) say("the other corner (handle 3) moved with the midpoint drag (a)");
  if (same(a.before[2], a.after[2])) say("the midpoint did not move (a)");

  // b: command-bar parabola, corner welded.
  await page.click("#figureInsert_parabola");
  await page.waitForTimeout(300);
  const b = await dragMid();
  if (b.welds !== 1) say("the command-bar parabola has " + b.welds + " welds, expected 1 (b)");
  if (!same(b.after[1], b.after[3])) say("the welded corners separated after the midpoint drag (b): " + JSON.stringify([b.before.slice(0,4), b.after.slice(0,4)]));

  for (const i of issues) problems.push("[parabolaArms] " + i);
}

// end parabolaArms.mjs
