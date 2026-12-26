/* tests/stages/dec13.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- dec13).
   Checks for the worklist items built on 13 December (worklist items 1 to 9,
   13 and 21; hand checks GD1 to GD3, RM1, RP1, TM1, TM2, MS1 to MS3 in
   Home > To Do):
     - item 2 and 7: Figures break apart of an Inverse Star makes a Bisectors
       guide layer (no weld to the centre: removed 16 December, see git log)
     - item 4 and 21: a piece with the rigid move unticked moves alone; ticked, its
       welded group moves together
     - item 8: Regular Polygon break apart gives one unit per piece, welded at the radials
     - item 9: Circular Parabola break apart gives one piece per radial
     - item 6: not checked (it depended on the centre weld removed 16 December; deleted 17 December)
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

  // Item 2: break apart an Inverse Star (25 December: five wedges, the same mechanism as a Circular Parabola); its centre
  // template is a guide layer that follows the wedge family.
  const brk = await page.evaluate(async () => {
    const { insertLayer }      = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer }  = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "inverseStar");
    breakApartLayer(tab);
    const f = uiState.figures.tabs[tab].figure;
    const guideIdx = f.layers.findIndex((l) => l && !l.deleted && l.role === "guide");
    const pieces = f.layers.filter((l) => l && !l.deleted && l.visible && l.role === "stitch");
    return {
      guideIdx,
      guideId: guideIdx >= 0 ? f.layers[guideIdx].id : null,
      guideFollows: guideIdx >= 0 ? f.layers[guideIdx].follows : null,
      wedges: pieces.filter((l) => l.wedge && l.weldTarget === "none").length,
      pieces: pieces.length
    };
  });
  if (brk.guideIdx < 0) say("break apart of an Inverse Star made no guide layer");
  if (brk.guideIdx >= 0 && brk.guideId !== "guideBisectors") say("centre guide is " + brk.guideId + ", not guideBisectors");
  if (brk.guideIdx >= 0 && !brk.guideFollows) say("the centre guide does not follow the wedge family");
  if (brk.pieces !== 5 || brk.wedges !== 5) say("Inverse Star (5 nodes) gave " + brk.pieces + " layers, " + brk.wedges + " of them wedge frames, expected 5 wedges");

  // Item 4 and 21: the rigid move, which Regular Pursuit still has (its break apart keeps the pieces). A piece welded
  // to others: ticked moves the group, unticked moves alone.
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer }      = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer }  = await import("/ui/figures/figureBreakApart.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "regularPursuit");
    breakApartLayer(tab);
  });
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


  // Item 8: Regular Polygon break apart, one unit per wedge, welded at the radials (Draw's pieces; Figures makes wedges, below).
  const rp = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "regularPolygon");
    const ts = uiState.figures.tabs[tab];
    const inst = ts.instances[ts.figure.activeLayer];
    const {breakApartPieces} = await import("/draw/breakApart.js");
    const pieces = breakApartPieces(inst);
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
    const {breakApartPieces} = await import("/draw/breakApart.js");
    const pieces = breakApartPieces(inst);
    return { count: pieces.length, numNodes: inst.params.numNodes,
             twoArms: pieces.every((p) => p.params.line1_pt1 && p.params.line2_pt1) };
  });
  // 14 December: two pieces per radial (the clockwise and counter-clockwise sets), one wedge per radial.
  if (cp.count !== 2 * cp.numNodes) say("item 9: Circular Parabola gave " + cp.count + " pieces for " + cp.numNodes + " radials (expected two per radial)");
  if (!cp.twoArms) say("item 9: a Circular Parabola piece is missing an arm");

  // Figures makes wedges of a Circular Parabola, an Inverse Star and a Regular Polygon alike (25 December): one wedge per
  // node, each a sealed frame holding the object with its own sector.
  const kinds = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const { checkFigureFormat } = await import("/ui/figures/figureModel.js");
    const out = {};
    for (const key of ["circularParabola", "inverseStar", "regularPolygon"]) {
      const tab = uiState.figures.activeSubtab;
      insertLayer(tab, key);
      const ts = uiState.figures.tabs[tab];
      const nodes = ts.instances[ts.figure.activeLayer].params.numNodes;
      breakApartLayer(tab);
      const wedges = ts.figure.layers.filter((l) => l.wedge && !l.deleted && l.figure.layers[0].id === key);
      out[key] = { nodes, wedges: wedges.length, frames: wedges.every((l) => l.weldTarget === "none" && l.wedge.slide === 0 && !("pivot" in l.wedge)),
                   sectors: wedges.map((l) => l.figure.layers[0].params.sector).sort().join(), fileCheck: checkFigureFormat(ts.figure).length };
    }
    return out;
  });
  for (const [key, got] of Object.entries(kinds)) {
    if (got.wedges !== got.nodes) say(key + ": " + got.wedges + " wedges for " + got.nodes + " nodes");
    if (!got.frames) say(key + ": a wedge is not a frame with slide 0 and no pivot");
    if (got.fileCheck) say(key + ": the broken-apart figure fails the file check");
  }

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
