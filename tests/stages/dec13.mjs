/* tests/stages/dec13.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- dec13).
   Checks for the worklist items built on 13 December (worklist items 1 to 9,
   13 and 21; hand checks GD1 to GD3, RM1, RP1, TM1, TM2, MS1 to MS3 in
   Home > To Do):
     - item 2 and 7: Figures break apart of an Inverse Star makes a Bisectors
       guide layer, welded invisibly and locked to the centre
     - item 4 and 21: a piece with the rigid move unticked moves alone; ticked, its
       welded group moves together
     - item 8: Regular Polygon break apart gives one unit per piece, welded at the radials
     - item 9: Circular Parabola break apart gives one piece per radial
     - item 6: a template chosen takes the layers welded to it
     - item 13: Edit Manifest is shown on an unsaved figure, greyed
     - item 1: the Inverse Star declares its bisector guide as a macro control
   Not checked here: the picture of a Draw break apart display, and the order
   of drawing (both need the canvas; see the hand checks).
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "13 December worklist items";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec13 " + msg);

  await newFigure();

  // Item 2 and 7: break apart an Inverse Star; its centre template is a guide layer, invisibly and lockedly welded.
  const brk = await page.evaluate(async () => {
    const { insertLayer }      = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer }  = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "inverseStar");
    breakApartLayer(tab);
    const f = uiState.figures.tabs[tab].figure;
    const guideIdx = f.layers.findIndex((l) => l && !l.deleted && l.role === "guide");
    const welds = (f.welds || []).filter((w) => w.members.some((m) => m.layer === guideIdx));
    const pieces = f.layers.filter((l) => l && !l.deleted && l.visible && l.role === "stitch");
    return {
      guideIdx,
      guideId: guideIdx >= 0 ? f.layers[guideIdx].id : null,
      welds: welds.length,
      allInvisible: welds.length > 0 && welds.every((w) => w.invisible === true),
      allLocked:    welds.length > 0 && welds.every((w) => w.locked === true),
      pieces: pieces.length
    };
  });
  if (brk.guideIdx < 0) say("break apart of an Inverse Star made no guide layer");
  if (brk.guideIdx >= 0 && brk.guideId !== "guideBisectors") say("centre guide is " + brk.guideId + ", not guideBisectors");
  if (brk.guideIdx >= 0 && brk.welds === 0) say("centre guide has no weld to the centre");
  if (!brk.allInvisible) say("the centre weld is not invisible");
  if (!brk.allLocked) say("the centre weld is not locked by default");
  if (brk.pieces !== 10) say("Inverse Star (5 nodes) gave " + brk.pieces + " pieces, expected 10 Parabolas");

  // Item 4 and 21: the rigid move. A piece welded to others: ticked moves the group, unticked moves alone.
  // Same rule as weldDragStep: the dragged piece always moves; a welded member moves whole only when movesAsWhole says so
  // (its Rigid is ticked). This counts one step of direct weld members, as the drag does.
  const rig = await page.evaluate(async () => {
    const { movesAsWhole } = await import("/ui/figures/figureWeldMove.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const f = ts.figure;
    const welded = (f.welds || []).flatMap((w) => w.members.map((m) => m.layer))
      .find((li) => f.layers[li] && f.layers[li].role === "stitch" && f.layers[li].breakApart);
    if (welded === undefined) return null;
    const weld = (f.welds || []).find((w) => w.members.some((m) => m.layer === welded));
    const members = [...new Set(weld.members.map((m) => m.layer))];
    const count = () => new Set([welded, ...members.filter((l) => movesAsWhole(ts, l))]).size;
    const saved = members.concat(welded).map((l) => [l, f.layers[l].rigid]);
    for (const l of members.concat(welded)) f.layers[l].rigid = true;
    const ticked = count();
    for (const l of members.concat(welded)) f.layers[l].rigid = false;
    const unticked = count();
    for (const [l, r] of saved) f.layers[l].rigid = r;
    return { ticked, unticked };
  });
  if (!rig) say("no break-apart piece with a weld to test the rigid move");
  else {
    if (rig.ticked <= 1) say("ticked rigid move did not carry the welded group (" + rig.ticked + ")");
    if (rig.unticked !== 1) say("unticked rigid move did not move the piece alone (" + rig.unticked + ")");
  }

  // Item 6: a chosen template takes the layers welded to it.
  const tpl = await page.evaluate(async () => {
    const { groupMembers } = await import("/ui/figures/figureCentroid.js");
    const tab = uiState.figures.activeSubtab;
    const ts  = uiState.figures.tabs[tab];
    const f   = ts.figure;
    const guideIdx = f.layers.findIndex((l) => l && !l.deleted && l.role === "guide");
    if (guideIdx < 0) return null;
    const saved = f.activeLayer;
    f.activeLayer = guideIdx;
    const members = groupMembers(ts).length;
    f.activeLayer = saved;
    return { members };
  });
  if (!tpl) say("item 6: no guide layer to test");
  else if (tpl.members < 2) say("item 6: a chosen template did not take its welded layers (" + tpl.members + ")");

  // Item 8: Regular Polygon break apart, one unit per wedge, welded at the radials.
  const rp = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "regularPolygon");
    const ts = uiState.figures.tabs[tab];
    const inst = ts.instances[ts.figure.activeLayer];
    const pieces = inst.decompose();
    return {
      count: pieces.length,
      allUnits: pieces.every((p, k) => p.unit === k),
      allAcross: pieces.every((p) => p.weldAcross === true)
    };
  });
  if (rp.count === 0) say("item 8: Regular Polygon break apart gave no pieces");
  if (!rp.allUnits) say("item 8: Regular Polygon pieces are not one unit each");
  if (!rp.allAcross) say("item 8: Regular Polygon pieces are not welded at the radials");

  // Item 9: Circular Parabola break apart, one piece per radial.
  const cp = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "circularParabola");
    const ts = uiState.figures.tabs[tab];
    const inst = ts.instances[ts.figure.activeLayer];
    const pieces = inst.decompose();
    return { count: pieces.length, numNodes: inst.params.numNodes,
             twoArms: pieces.every((p) => p.params.line1_pt1 && p.params.line2_pt1) };
  });
  // 14 December: two pieces per radial (the clockwise and counter-clockwise sets), one wedge per radial.
  if (cp.count !== 2 * cp.numNodes) say("item 9: Circular Parabola gave " + cp.count + " pieces for " + cp.numNodes + " radials (expected two per radial)");
  if (!cp.twoArms) say("item 9: a Circular Parabola piece is missing an arm");

  // Item 13: Edit Manifest on an unsaved figure is shown and greyed.
  const em = await page.evaluate(async () => {
    const { getFiguresCaptionMenuItems } = await import("/ui/figures/figuresCommands.js");
    const items = await getFiguresCaptionMenuItems("test");
    const item = items.find((i) => i.label === "Edit Manifest");
    return item ? { present: true, disabled: item.disabled === true } : { present: false };
  });
  if (!em.present) say("item 13: Edit Manifest is not shown on an unsaved figure");
  else if (!em.disabled) say("item 13: Edit Manifest is not greyed on an unsaved figure");

  // Item 1: the Inverse Star declares its bisector guide as a macro control (drawn by the shared path).
  const gd = await page.evaluate(() => {
    const c = window.drawRegistry?.inverseStar?.controls?.guide;
    return !!c && c.widget === "macro" && c.type === "guide" && c.kind === "bisector";
  });
  if (!gd) say("item 1: Inverse Star does not declare its bisector guide as a macro control");

  for (const i of issues) problems.push("[dec13] " + i);
}

// end dec13.mjs
