/* tests/stages/templatesTP.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- templatesTP).
   The respecified templates (worklist TP1 onward, 9 December; hand checks
   in Home > To Do):
     - TP1: a layer stretched along one side keeps all four numbers (m),
       its handles and points still line up, and a circle draws as an
       ellipse; a set of layers chosen with Ctrl+click moves, turns and
       stretches as one, keeping the welds among them
     - TP2: a layer welded to a template rides it (box move, corner drag,
       Size slider), its weld staying met; a corner drag keeps the
       rectangle a parallelogram; the frame follows the layer when the
       layer is moved (13 December, item 5: a template is an ordinary
       object, with no frame exception)
     - TP3: each side has its own number of points; when the number changes a
       weld on a nail goes to the nearest new nail (worklist 27, 22 December)
       and a point between nails keeps its place; the template shapes as guides
       are never welded to; a dragged handle jumps to a template point;
       two templates are not welded together
     - TP4: a template never joins a set of layers
     - TP8: Template lines puts the templates in the nail image
     - TP12: a handle welded to a frame slides along it, the frame staying
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "templates respecified (TP)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("TP " + msg);

  /* ---- TP1: stretch one layer ---- */
  await newFigure();
  const one = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { mapLayers } = await import("/ui/figures/figureCentroid.js");
    const { stretchMap, applyTransform, inverseTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    insertLayer(tab, "linkedCircles");
    const layer = t.figure.layers[0];
    const before = JSON.stringify(layer.transform);
    mapLayers(tab, new Map([[0, { ...layer.transform }]]), stretchMap(300, 300, 1, 0, 2));
    const tr = layer.transform;
    const h = t.instances[0].params.points?.[0];
    const c = h ? applyTransform(tr, h) : null;
    const back = c ? inverseTransform(tr, c.x, c.y) : null;
    return { before, after: JSON.stringify(tr), hasM: !!tr.m,
             roundTrip: !h || (Math.abs(back.x - h.x) < 1e-6 && Math.abs(back.y - h.y) < 1e-6),
             wide: t.instances[0].bounds ? true : false };
  });
  if (!one.hasM) say("TP1 stretch: the layer's transform should keep m: " + one.after);
  if (!one.roundTrip) say("TP1 stretch: a handle should map to the canvas and back");

  /* ---- TP1: a set of layers keeps its welds ---- */
  await newFigure();
  const set = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { mapLayers, toggleGroupLayer, groupMembers } = await import("/ui/figures/figureCentroid.js");
    const { stretchMap, mapAbout } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    t.mouseHeld = true;
    insertLayer(tab, "circularParabola");
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 250, y: 330 }, pt2: { x: 470, y: 250 }, midpoint: { x: 360, y: 290 }, steps: 6, points: [{ x: 250, y: 330 }, { x: 470, y: 250 }] } });
    selectLayer(tab, 1);
    const first = chosenLayerCrossings(t)[0];
    weldAtClick(tab, first.x, first.y, 8);
    t.mouseHeld = false;
    selectLayer(tab, 0);
    toggleGroupLayer(tab, 1);
    const members = groupMembers(t);
    const starts = () => new Map(members.map((i) => [i, { ...t.figure.layers[i].transform }]));
    const stop1 = mapLayers(tab, starts(), stretchMap(320, 300, 0.6, 0.8, 1.7));
    const stop2 = mapLayers(tab, starts(), mapAbout(320, 300, { a: 0, b: 1, c: -1, d: 0 }));
    const plain = (selectLayer(tab, 1), t.groupLayers.length);
    return { welds: t.figure.welds.length, apart: unmetWelds(t.figure).size, members, stop1, stop2, plain,
             m0: !!t.figure.layers[0].transform.m, m1: !!t.figure.layers[1].transform.m };
  });
  if (set.members.length !== 2) say("TP1 set: Ctrl+click should add the layer: " + JSON.stringify(set.members));
  if (set.welds !== 1 || set.apart !== 0 || set.stop1 || set.stop2) say("TP1 set: the weld inside the set should stay met: " + JSON.stringify(set));
  if (!set.m0 || !set.m1) say("TP1 set: both layers should be stretched: " + JSON.stringify(set));
  if (set.plain !== 0) say("TP1 set: a plain choice should empty the set");

  /* ---- TP2: riding a frame ---- */
  await newFigure();
  const ride = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    // The layers welded directly to the frame layer (defined here: the stage no longer imports it).
    const attachedLayers = (f, frame) => {
      const out = new Set();
      for (const w of f.welds || []) {
        const ls = w.members.map((m) => m.layer);
        if (ls.includes(frame)) for (const l of ls) if (l !== frame) out.add(l);
      }
      return out;
    };
    const { mapLayers } = await import("/ui/figures/figureCentroid.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    t.mouseHeld = true;
    insertTemplate(tab, "artifact:templateRectangle");           // layer 0, corners (250,250)-(550,450)
    const frame = t.figure.layers.length - 1;
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 300, y: 200 }, pt2: { x: 300, y: 500 }, midpoint: { x: 300, y: 350 }, steps: 6, points: [{ x: 300, y: 200 }, { x: 300, y: 500 }] } });
    const line = t.figure.layers.length - 1;
    selectLayer(tab, line);
    t.mouseHeld = false;
    redrawFigure(tab);
    const cross = chosenLayerCrossings(t);
    for (const c of cross) weldAtClick(tab, c.x, c.y, 8);
    const out = { welds: t.figure.welds.length, attached: [...attachedLayers(t.figure, frame)] };
    const tr = () => JSON.stringify(t.figure.layers[line].transform);
    // the frame's box: a move
    const t0 = tr();
    mapLayers(tab, new Map([[frame, { ...t.figure.layers[frame].transform }]]), { a: 1, b: 0, c: 0, d: 1, e: 40, f: 25 });
    out.moved = tr() !== t0; out.apartAfterMove = unmetWelds(t.figure).size;
    // a corner dragged: the rectangle stays a parallelogram, the line rides (stretched)
    const inst = t.instances[frame];
    inst.beforeMove(2);
    inst.params.points[2].x += 60; inst.params.points[2].y += 30;
    redrawFigure(tab);
    inst.afterMove(2);
    const c = inst.params.points;
    out.parallelogram = Math.abs((c[0].x + c[2].x) - (c[1].x + c[3].x)) < 1e-6 && Math.abs((c[0].y + c[2].y) - (c[1].y + c[3].y)) < 1e-6;
    out.lineStretched = !!t.figure.layers[line].transform.m;
    out.apartAfterCorner = unmetWelds(t.figure).size;
    // the Size slider
    const t1 = tr();
    const {sealedControlsInfo} = await import("/ui/figures/figureSealedControls.js");
    const controls = sealedControlsInfo(tab,frame);
    controls.parameters.scale = 150;
    controls.redrawHandler();
    out.sized = tr() !== t1; out.apartAfterSize = unmetWelds(t.figure).size;
    // item 5 (13 December): the frame follows the layer welded to it when that layer is moved
    t.figure.layers[frame].sealed = false; // an unsealed template follows as an ordinary layer
    // The unsealed rectangle may follow through its handles instead of
    // changing its transform. Assert the actual attached positions.
    const frameSpots = () => t.figure.points.filter(p => p.layer === frame &&
      t.figure.welds.some(w => w.members.some(m => m.n === p.n))).map(p => ({x:p.x,y:p.y}));
    const frameBefore = frameSpots();
    mapLayers(tab, new Map([[line, { ...t.figure.layers[line].transform }]]), { a: 1, b: 0, c: 0, d: 1, e: 30, f: 0 });
    out.frameFollows = frameBefore.length === 2 && frameSpots().length === 2 &&
      frameSpots().every((p,i) => Math.hypot(p.x-frameBefore[i].x-30,p.y-frameBefore[i].y)<.01);
    out.apartAfterLineMove = unmetWelds(t.figure).size;
    return out;
  });
  if (ride.welds !== 2 || !ride.attached.length) say("TP2: the Line should be welded to the rectangle: " + JSON.stringify(ride));
  if (!ride.moved || ride.apartAfterMove) say("TP2: moving the frame should carry the Line with its welds met: " + JSON.stringify(ride));
  if (!ride.parallelogram) say("TP2: a corner drag should keep the rectangle a parallelogram");
  if (!ride.lineStretched || ride.apartAfterCorner) say("TP2: a corner drag should stretch the Line with it: " + JSON.stringify(ride));
  if (!ride.sized || ride.apartAfterSize) say("TP2: the Size slider should carry the Line: " + JSON.stringify(ride));
  if (!ride.frameFollows || ride.apartAfterLineMove) say("TP2: moving the Line should carry the frame with its welds met (item 5): " + JSON.stringify(ride));

  /* ---- TP3 / TP4 ---- */
  await newFigure();
  const pts = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { snapToTemplates } = await import("/ui/figures/figureNails.js");
    const { armsOf } = await import("/ui/figures/figurePoints.js");
    const { pointByN } = await import("/ui/figures/figureWeldModel.js");
    const { toggleGroupLayer } = await import("/ui/figures/figureCentroid.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const out = {};
    insertTemplate(tab, "artifact:templateRectangle");
    const frame = t.figure.layers.length - 1;
    out.sliders = Object.keys(t.instances[frame].controls).filter(k => k === "steps").length;
    t.instances[frame].params.steps = 4;
    redrawFigure(tab);
    out.side1 = armsOf(t.instances[frame]).find((a) => a.id === "side1").steps;
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 400, y: 200 }, pt2: { x: 400, y: 300 }, midpoint: { x: 400, y: 250 }, steps: 4, points: [{ x: 400, y: 200 }, { x: 400, y: 300 }] } });
    const line = t.figure.layers.length - 1;
    selectLayer(tab, line);
    t.mouseHeld = true;
    const r = weldAtClick(tab, 400, 250, 8);
    // a second point of side 1, at x = 445, between its nails (nails at 400 and 475)
    const { addAnchoredPoint } = await import("/ui/figures/figurePoints.js");
    const loose = addAnchoredPoint(t.figure, { layer: frame, arm: "side1", f: 0.65, x: 445, y: 250 });
    const member = t.figure.welds[0].members.find((m) => m.layer === frame);
    const frameSpot = () => ({ ...pointByN(t.figure, member.n) });
    t.instances[frame].params.steps = 7;
    redrawFigure(tab);
    out.onNail  = frameSpot();       // was at x = 400, nail 2 of 4: nearest of 7 is nail 4, x = 250 + 300 * 4 / 7
    out.between = { x: loose.x, y: loose.y };
    out.r = r;
    // snapping near a corner of the frame
    const s = snapToTemplates(t, line, { x: 253, y: 452 });
    out.snap = s;
    // a guide: never welded to
    insertTemplate(tab, "guide:templateEllipse");
    const guide = t.figure.layers.length - 1;
    out.guideRole = t.figure.layers[guide].role;
    // two templates
    insertTemplate(tab, "artifact:templatePolygon");
    const poly = t.figure.layers.length - 1;
    selectLayer(tab, poly);
    const cr = chosenLayerCrossings(t).filter((c) => true);
    const both = [];
    for (const c of cr) { const w = weldAtClick(tab, c.x, c.y, 8, { trial: true }); both.push(w.message || (w.ok ? "ok" : "")); }
    out.twoTemplates = both;
    t.mouseHeld = false;
    selectLayer(tab, line);
    toggleGroupLayer(tab, frame);
    out.group = t.groupLayers.length;
    return out;
  });
  if (pts.sliders !== 1 || pts.side1 !== 4) say("TP3: the primary Rectangle shares a Steps slider across its four sides and side 1 four points: " + JSON.stringify(pts));
  if (!pts.onNail || Math.hypot(pts.onNail.x - (250 + 300 * 4 / 7), pts.onNail.y - 250) > 0.01) say("TP3: a weld on a nail should go to the nearest new nail: " + JSON.stringify(pts.onNail));
  if (!pts.between || Math.hypot(pts.between.x - 445, pts.between.y - 250) > 0.01) say("TP3: a point between nails should keep its place: " + JSON.stringify(pts.between));
  if (!pts.snap || Math.hypot(pts.snap.x - 250, pts.snap.y - 450) > 0.01) say("TP3: a handle near the corner should jump to it: " + JSON.stringify(pts.snap));
  if (pts.guideRole !== "guide") say("TP3: Template... > Guides > Circle / Ellipse should insert a guide");
  if (pts.twoTemplates.some((m) => m === "ok")) say("TP3: two templates should not weld: " + JSON.stringify(pts.twoTemplates));
  if (pts.group !== 0) say("TP4: a template should not join a set of layers");

  /* ---- TP8, TP12 ---- */
  await newFigure();
  const more = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { nailImage } = await import("/ui/figures/figureImage.js");
    const { applyTransform, inverseTransform } = await import("/draw/drawTransform.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const out = {};
    insertTemplate(tab, "artifact:templateRectangle");                 // corners (250,250)-(550,450)
    const frame = t.figure.layers.length - 1;
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 400, y: 450 }, pt2: { x: 400, y: 600 }, midpoint: { x: 400, y: 525 }, steps: 3, points: [{ x: 400, y: 450 }, { x: 400, y: 600 }] } });
    const line = t.figure.layers.length - 1;
    selectLayer(tab, line);
    t.mouseHeld = true;
    out.weld = weldAtClick(tab, 400, 450, 8).ok;
    t.mouseHeld = false;
    // Since 14 December the handle keeps its nail. Alt-dragging the
    // weld disc is the explicit slide operation (figurePointer.js).
    const inst = t.instances[line];
    const frameBefore = JSON.stringify(t.instances[frame].params.points);
    const {slideWeldPoint} = await import("/ui/figures/figureWeldMove.js");
    const {armsOf} = await import("/ui/figures/figurePoints.js");
    const m = t.figure.welds[0].members.find(m => m.layer === frame);
    const p = t.figure.points.find(p => p.n === m.n);
    const {nearestNailOnArm} = await import("/ui/figures/figureNails.js");
    const hit = armsOf(t.instances[frame]).map(arm => ({
      arm, nail:nearestNailOnArm(arm,460,450,t.figure.layers[frame].transform)
    })).sort((a,b)=>a.nail.d-b.nail.d)[0];
    slideWeldPoint(tab,p.n,frame,hit.arm,hit.nail.i);
    const end = applyTransform(t.figure.layers[line].transform, inst.params.points[0]);
    out.end = end;
    out.onBottom = Math.abs(end.y - 450) < 0.01 && end.x > 400;
    out.frameStill = JSON.stringify(t.instances[frame].params.points) === frameBefore;
    out.apart = unmetWelds(t.figure).size;
    // TP8
    t.showTemplates = false;
    const plain = nailImage(t);
    t.showTemplates = true;
    const lined = nailImage(t);
    t.showTemplates = false;
    out.lines = !!(plain && lined && (lined.canvas.width !== plain.canvas.width || lined.canvas.height !== plain.canvas.height));
    return out;
  });
  if (!more.weld) say("TP12: the Line's end should weld to the rectangle");
  if (!more.onBottom || !more.frameStill || more.apart) say("TP12: the welded end should slide along the frame, the frame staying: " + JSON.stringify(more));
  if (!more.lines) say("TP8: with Template lines the nail image should take in the template");

  for (const msg of issues) problems.push(msg);
}
