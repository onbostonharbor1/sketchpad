/* tests/stages/weldPointAlone.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- weldPointAlone).
   Checks the 14 December rule: a weld point between a Parabola and a rectangle
   (a frame) moves only that point, whichever object was welded first.
     - a Parabola corner welded to a rectangle corner: weldPointAlone is true
       when the rectangle is listed first and when the Parabola is listed first
     - moveWeldPointAlone moves the welded handles and changes neither layer's
       transform (no whole-object move); the rectangle's opposite corner stays
       fixed (its own rule: a corner moves and the neighbours refit)
   It drives the same functions the weld press uses (figurePointer.js dragGroup).
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "14 December weld point moves alone";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("weldPointAlone " + msg);

  await newFigure();

  const res = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { weldPointAlone, moveWeldPointAlone } = await import("/ui/figures/figureWeldMove.js");
    const { createOrJoinWeld, weldOf } = await import("/ui/figures/figureWeldModel.js");
    const { refreshPoints, addHandlePoint } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];

    insertLayer(tab, "parabola");
    insertLayer(tab, "rectangle", { role: "scaffold" });
    const f = ts.figure;
    const pl = f.layers.findIndex((l) => l && !l.deleted && l.role !== "scaffold" && l.role !== "guide");
    const rl = f.layers.findIndex((l, i) => i !== pl && l && !l.deleted && l.role === "scaffold");
    if (pl < 0 || rl < 0) return { error: "could not insert the Parabola and rectangle" };
    // Handle records for the three handles the test welds (a point exists once a handle is used in a weld).
    addHandlePoint(f, pl, 1, 0, 0);
    addHandlePoint(f, rl, 0, 0, 0);
    addHandlePoint(f, rl, 2, 0, 0);
    refreshPoints(ts);

    const pt = (layer, h) => (f.points || []).find((q) => q.layer === layer && q.kind === "handle" && q.h === h);
    const corner = pt(pl, 1);   // a Parabola corner (end of line 1)
    const frameP = pt(rl, 0);   // a rectangle corner
    const other  = pt(rl, 2);   // the opposite rectangle corner: a rectangle keeps it fixed when a corner moves
    if (!corner || !frameP || !other) return { error: "handle records missing" };

    const snapshot = () => JSON.stringify(f.layers.map((l) => l.transform || null));
    const before = snapshot();
    const otherBefore = { x: ts.instances[rl].params.points[2].x, y: ts.instances[rl].params.points[2].y };

    // Rectangle listed first, then Parabola listed first: both must say "alone".
    createOrJoinWeld(f, frameP.n, corner.n);
    const weld = weldOf(f, corner.n);
    // The press asks with the weld's first member (figurePointer.js: weld.members[0].n), so test that way.
    const aloneRectFirst = weldPointAlone(f, weld.members[0].n);
    weld.members.reverse();
    const aloneParabolaFirst = weldPointAlone(f, weld.members[0].n);
    const pressN = weld.members[0].n;

    // Move the weld point by a canvas amount.
    const cornerBefore = ts.instances[pl].params.points[1];
    moveWeldPointAlone(tab, pressN, 25, 10);
    refreshPoints(ts);

    return {
      aloneRectFirst, aloneParabolaFirst,
      layersUnchanged: snapshot() === before,
      otherMoved: ts.instances[rl].params.points[2].x !== otherBefore.x || ts.instances[rl].params.points[2].y !== otherBefore.y,
      cornerMoved: ts.instances[pl].params.points[1].x !== cornerBefore.x || ts.instances[pl].params.points[1].y !== cornerBefore.y,
      frameMoved: ts.instances[rl].params.points[0] && (ts.instances[rl].params.points[0].x !== frameP.x || ts.instances[rl].params.points[0].y !== frameP.y)
    };
  });

  if (res.error) say("setup failed: " + res.error);
  else {
    if (!res.aloneRectFirst) say("is not alone when the rectangle is listed first");
    if (!res.aloneParabolaFirst) say("is not alone when the Parabola is listed first");
    if (!res.layersUnchanged) say("moved a whole layer (transform changed)");
    if (res.otherMoved) say("moved the rectangle's opposite corner");
    if (!res.cornerMoved) say("did not move the Parabola corner");
  }

  for (const i of issues) problems.push("[weldPointAlone] " + i);
}

// end weldPointAlone.mjs
