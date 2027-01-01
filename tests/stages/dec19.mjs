/* tests/stages/dec19.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- dec19). Checks items 1 to 4
   items built on 19 December (docs/WORKLIST.md, Build 2):
     1  a sealed template's Rotate and Scale keep its centroid where it is
     2  Insert Object is the one insert button; the Insert Object menu is gone
     3  Template... is a button beneath it; its panel has Guides, Artifacts and
        one frame per saved-template category
     4  one Show Templates checkbox replaces Show All's guide hiding, Final's
        template hiding and Template lines
     (items 5 and 6 were backed out on 19 December; their checks are removed)
   Starts and ends on the Figures tab; leaves nothing behind.
   ------------------------------------------------------------ */

export const title = "dec19: worklist items 1 to 4 (19 December)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec19 " + msg);

  await newFigure();

  // Item 2 and item 3 and item 4: the buttons.
  const buttons = await page.evaluate(() => ({
    menu:   !!document.getElementById("figureInsertMenu"),
    // Picture keys since Build 507: their names are their aria-labels.
    insert: document.getElementById("figureInsertPictures")?.getAttribute("aria-label"),
    tpl:    document.getElementById("figureTemplateButton")?.getAttribute("aria-label"),
    select: !!document.getElementById("figureTemplateSelect"),
    lines:  !!document.getElementById("figureTemplateLinesCheck"),
    show:   !!document.getElementById("figureShowTemplatesCheck")
  }));
  if (buttons.menu)                          say("the Insert Object menu is still there (item 2)");
  if (buttons.insert !== "Insert ...")       say("the insert button reads \"" + buttons.insert + "\", expected \"Insert ...\" (item 2; UI3)");
  if (buttons.tpl !== "Template...")         say("the Template button reads \"" + buttons.tpl + "\" (item 3)");
  if (buttons.select)                        say("the Template select is still in the caption (item 3)");
  if (buttons.lines)                         say("Template lines is still there (item 4)");
  if (!buttons.show)                         say("Show Templates is missing (item 4)");

  // Item 3: the Template... panel: frames, and a click inserts a guide.
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(500);
  const frames = await page.evaluate(() =>
    [...document.querySelectorAll("#libraryPanel .library-label")].map((d) => d.textContent.replace(/\s*\u25B8$/, "").trim()));
  if (!frames.includes("Guides") || !frames.includes("Artifacts"))
    say("the Template panel groups are " + JSON.stringify(frames) + ", expected Guides and Artifacts (item 3)");
  await page.locator("#libraryPanel .library-label", { hasText: "Guides" }).click();
  await page.waitForTimeout(300);
  await page.click("#libraryFlyout button[aria-label='Ruler']");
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

  for (const i of issues) problems.push("[dec19] " + i);
}
