/* tests/stages/dec19.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- dec19). Checks the
   six items built on 19 December (docs/WORKLIST.md, the build of that day):
     1  a sealed template's Rotate and Scale keep its centroid where it is
     2  Insert Object is the one insert button; the Insert Object menu is gone
     3  Template... is a button beneath it; its panel has Guides, Artifacts and
        one frame per saved-template category
     4  one Show Templates checkbox replaces Show All's guide hiding, Final's
        template hiding and Template lines
     5  a line welded to a rectangle template moves only its welded end when the
        rectangle's corner moves; the line itself does not move whole
     6  a parabola's corner dropped back at its own partner does not weld
   Starts and ends on the Figures tab; leaves nothing behind.
   ------------------------------------------------------------ */

export const title = "dec19: worklist items 1 to 6 (19 December)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec19 " + msg);

  await newFigure();

  // Item 2 and item 3 and item 4: the buttons.
  const buttons = await page.evaluate(() => ({
    menu:   !!document.getElementById("figureInsertMenu"),
    insert: document.getElementById("figureInsertPictures")?.textContent,
    tpl:    document.getElementById("figureTemplateButton")?.textContent,
    select: !!document.getElementById("figureTemplateSelect"),
    lines:  !!document.getElementById("figureTemplateLinesCheck"),
    show:   !!document.getElementById("figureShowTemplatesCheck")
  }));
  if (buttons.menu)                          say("the Insert Object menu is still there (item 2)");
  if (buttons.insert !== "Insert Object")    say("the insert button reads \"" + buttons.insert + "\", expected \"Insert Object\" (item 2)");
  if (buttons.tpl !== "Template...")         say("the Template button reads \"" + buttons.tpl + "\" (item 3)");
  if (buttons.select)                        say("the Template select is still in the caption (item 3)");
  if (buttons.lines)                         say("Template lines is still there (item 4)");
  if (!buttons.show)                         say("Show Templates is missing (item 4)");

  // Item 3: the Template... panel: frames, and a click inserts a guide.
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(500);
  const frames = await page.evaluate(() =>
    [...document.querySelectorAll("#offcanvasPanel .template-frame > div:first-child")].map((d) => d.textContent));
  if (!frames.includes("Guides") || !frames.includes("Artifacts"))
    say("the Template panel frames are " + JSON.stringify(frames) + ", expected Guides and Artifacts (item 3)");
  await page.click("#offcanvasPanel .template-frame button:has-text('Ruler')");
  await page.waitForTimeout(400);
  const hasRuler = await page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const f = st.figures.tabs[st.figures.activeSubtab].figure;
    return f.layers.some((l) => l.id === "guideRuler");
  });
  if (!hasRuler) say("clicking Ruler in the Template panel did not insert the guide (item 3)");

  // Item 4: Show Templates ticked is stored on the tab.
  await page.check("#figureShowTemplatesCheck");
  await page.waitForTimeout(300);
  const shown = await page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    return !!st.figures.tabs[st.figures.activeSubtab].showTemplates;
  });
  if (!shown) say("ticking Show Templates did not set showTemplates (item 4)");
  await page.uncheck("#figureShowTemplatesCheck");
  await page.waitForTimeout(200);

  // Item 1: a sealed template's turn and size keep its centroid in place.
  const sealed = await page.evaluate(async () => {
    const figs   = await import("/ui/figures/figureTemplates.js");
    const sc     = await import("/ui/figures/figureSealedControls.js");
    const draw   = await import("/ui/figures/figureDraw.js");
    const tr     = await import("/draw/drawTransform.js");
    const st     = (await import("/ui/uiState.js")).uiState;
    const tab    = st.figures.activeSubtab;
    figs.insertTemplate(tab, "artifact:templateRectangle");
    st.figures.tabs[tab].showTemplates = true;   // a template is drawn (and measured) only when Show Templates is ticked
    const f   = st.figures.tabs[tab].figure;
    const idx = f.layers.length - 1;
    draw.redrawFigure(tab);
    const centre = () => {
      const b = st.figures.tabs[tab].instances[idx].bounds;
      const o = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
      return tr.applyTransform(f.layers[idx].transform, o);
    };
    const info = sc.sealedControlsInfo(tab, idx);
    const c0 = centre();
    info.parameters.rotate = 30;
    info.redrawHandler();
    const c1 = centre();
    info.parameters.scale = 150;
    info.redrawHandler();
    const c2 = centre();
    return { sealed: !!f.layers[idx].sealed, d1: Math.hypot(c1.x - c0.x, c1.y - c0.y), d2: Math.hypot(c2.x - c0.x, c2.y - c0.y) };
  });
  if (!sealed.sealed)   say("the inserted rectangle is not sealed, so item 1 was not tested");
  if (sealed.d1 > 0.5)  say("rotating a sealed template moved its centroid by " + sealed.d1.toFixed(1) + " px (item 1)");
  if (sealed.d2 > 0.5)  say("scaling a sealed template moved its centroid by " + sealed.d2.toFixed(1) + " px (item 1)");

  // Item 5: a line welded to a rectangle corner; the corner moves; only the welded end moves.
  const frame = await page.evaluate(async () => {
    const wm  = await import("/ui/figures/figureWeldMove.js");
    const wl  = await import("/ui/figures/figureWelds.js");
    const lay = await import("/ui/figures/figureLayers.js");
    const draw = await import("/ui/figures/figureDraw.js");
    const tr  = await import("/draw/drawTransform.js");
    const st  = (await import("/ui/uiState.js")).uiState;
    const tab = st.figures.activeSubtab;
    const f   = st.figures.tabs[tab].figure;
    const rect = f.layers.findIndex((l) => l.role === "template");
    const corner0 = tr.applyTransform(f.layers[rect].transform, st.figures.tabs[tab].instances[rect].params.points[0]);
    lay.insertLayer(tab, "drawLine");
    const line = f.layers.length - 1;
    const lineInst = st.figures.tabs[tab].instances[line];
    lineInst.params.points[0].x = corner0.x;   // object space: the line's transform is the identity
    lineInst.params.points[0].y = corner0.y;
    draw.redrawFigure(tab);
    wl.weldHandleDrop(tab, line, 0);
    const welds0 = (f.welds || []).length;
    const before = { tx: f.layers[line].transform?.tx || 0, ty: f.layers[line].transform?.ty || 0,
                     angle: f.layers[line].transform?.angle || 0, end: { ...lineInst.params.points[1] } };
    // Move the rectangle's corner 0 by 40 px across, as a handle drag does, and let the welds follow.
    const snap = wm.snapshotWeldMembers(f, rect);
    const rp = st.figures.tabs[tab].instances[rect].params.points[0];
    rp.x += 40;
    st.figures.tabs[tab].instances[rect].update(st.figures.tabs[tab].instances[rect].params);
    wm.followOrStop(tab, rect, snap, null, 0);
    draw.redrawFigure(tab);
    const after = { tx: f.layers[line].transform?.tx || 0, ty: f.layers[line].transform?.ty || 0,
                    angle: f.layers[line].transform?.angle || 0, end: { ...lineInst.params.points[1] } };
    const welded = tr.applyTransform(f.layers[line].transform, lineInst.params.points[0]);
    const want   = tr.applyTransform(f.layers[rect].transform, st.figures.tabs[tab].instances[rect].params.points[0]);
    return { welds0, before, after, gap: Math.hypot(welded.x - want.x, welded.y - want.y) };
  });
  if (frame.welds0 !== 1) say("the line did not weld to the rectangle corner (" + frame.welds0 + " welds) (item 5 setup)");
  else {
    if (frame.after.tx !== frame.before.tx || frame.after.ty !== frame.before.ty || frame.after.angle !== frame.before.angle)
      say("the whole line moved when only its welded end should (item 5)");
    if (Math.hypot(frame.after.end.x - frame.before.end.x, frame.after.end.y - frame.before.end.y) > 0.5)
      say("the line's free end moved (item 5)");
    if (frame.gap > 1.5) say("the welded end is " + frame.gap.toFixed(1) + " px from the rectangle corner (item 5)");
  }

  // Item 6: a corner dragged and dropped back on its own partner welds nothing.
  await page.evaluate(async () => {
    const lay = await import("/ui/figures/figureLayers.js");
    const st  = (await import("/ui/uiState.js")).uiState;
    lay.insertLayer(st.figures.activeSubtab, "parabola");
  });
  await page.waitForTimeout(300);
  const corner = await page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const tab = st.figures.activeSubtab;
    const p = st.figures.tabs[tab].instances[st.figures.tabs[tab].figure.layers.length - 1].params.points[1];
    return { x: p.x, y: p.y, welds: (st.figures.tabs[tab].figure.welds || []).length };
  });
  const c = await page.evaluate(([x, y]) => {
    const cv = window.drawCanvas, r = cv.getBoundingClientRect();
    return [r.left + x * r.width / cv.width, r.top + y * r.height / cv.height];
  }, [corner.x, corner.y]);
  await page.mouse.move(c[0], c[1]);
  await page.mouse.down();
  await page.mouse.move(c[0] + 4, c[1] + 2, { steps: 4 });
  await page.mouse.move(c[0], c[1], { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const cornerWelds = await page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    return (st.figures.tabs[st.figures.activeSubtab].figure.welds || []).length;
  });
  if (cornerWelds !== corner.welds) say("dropping a parabola corner on its own partner made " + (cornerWelds - corner.welds) + " weld(s) (item 6)");

  for (const i of issues) problems.push("[dec19] " + i);
}
