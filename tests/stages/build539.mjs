/* tests/stages/build539.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build539).
   Build 539 (23 December):
     - the controls are on three tabs, Standard, Shape and Vary; Standard keeps a fixed order with a greyed slot for
       each control the object lacks; a control's own tab: wins
     - Break apart leaves the whole wedge family chosen
     - (25 December) a wedge has Slide, Steps, Color and Line width and no Move, Scale or Rotate; the bisector guide stays
       for a Slide
     - (Build 544) the guide moved by itself takes the family with it
     - (Build 545) Move X, Move Y and Scale work on any figure layer; the ellipse's points are Steps
     - Slide shows for one wedge too and reaches that wedge alone
     - a Gallery script has the same tabs
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 539: controls tabs, wedge Slide and bisectors";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("build539 " + msg);
  await newFigure();
  await page.evaluate(async () => {
    const L = await import("/ui/figures/figureLayers.js");
    const B = await import("/ui/figures/figureBreakApart.js");
    const id = uiState.figures.activeSubtab;
    L.insertLayer(id, "circularParabola");
    B.breakApartLayer(id);
  });
  await page.waitForTimeout(600);

  const look = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const place = (l) => [l.transform.tx || 0, l.transform.ty || 0, l.transform.angle || 0].map((v) => v.toFixed(2)).join();
    const slide = document.getElementById("tab-draw-slide");
    return {
      others: (t.groupLayers || []).length,
      wedges: t.figure.layers.filter((l) => l.wedge).map(place),
      slides: t.figure.layers.filter((l) => l.wedge).map((l) => l.wedge.slide || 0),
      guide:  place(t.figure.layers.find((l) => l.follows)),
      slide:  slide ? (slide.disabled ? "greyed" : "live") : "absent",
      placeControls: ["translateX", "translateY", "scale", "rotate"].filter((id) => document.getElementById("tab-draw-" + id)).join(),
      tabs:   [...document.querySelectorAll("#action .ctrl-tab")].map((b) => b.textContent).join(),
      slots:  [...document.querySelector('#action .ctrl-panel[data-tab="standard"]').children].map((c) => c.dataset.slot || c.querySelector("input, select")?.id.replace("tab-draw-", "")).join()
    };
  });
  const press = async (id, times) => {
    await page.locator("#action .ctrl-tab[data-tab=standard]").click();
    await page.locator("#tab-draw-" + id).focus();
    for (let i = 0; i < times; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
  };

  let s = await look();
  if (s.tabs !== "Standard,Shape,Vary") say("the tabs are " + s.tabs);
  if (s.others !== 4) say("break apart did not leave the family chosen: " + s.others + " others");
  if (s.slide !== "live") say("Slide after break apart is " + s.slide);
  if (s.placeControls !== "") say("a wedge still has " + s.placeControls + " (only Slide, Steps, Color and Line width)");

  // Item 92: the guide chosen by itself takes the family with it (the only move of the whole flower).
  await page.evaluate(async () => {
    const L = await import("/ui/figures/figureLayers.js");
    const id = uiState.figures.activeSubtab;
    L.selectLayer(id, uiState.figures.tabs[id].figure.layers.findIndex((l) => l.follows));
  });
  await press("translateY", 10);
  s = await look();
  if (s.guide === "0.00,0.00,0.00" || s.wedges.some((w) => w !== s.guide)) say("moving the bisectors alone left the wedges behind: " + s.guide + " / " + s.wedges[0]);

  // One wedge chosen: Slide is live and reaches that wedge alone; the guide stays.
  const guideBefore = s.guide;
  await page.evaluate(async () => {
    const L = await import("/ui/figures/figureLayers.js");
    const id = uiState.figures.activeSubtab;
    L.selectLayer(id, uiState.figures.tabs[id].figure.layers.findIndex((l) => l.wedge));
  });
  await page.locator("#tab-draw-slide").evaluate((input) => { input.value = "40"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForTimeout(300);
  s = await look();
  if (s.slides.filter((v) => v === 40).length !== 1 || s.slides.filter((v) => v === 0).length !== 4) say("Slide from one wedge did not stay on that wedge: " + s.slides.join());
  if (s.guide !== guideBefore) say("Slide moved the bisectors");

  // A Line: the same Standard slots, greyed where it has no such control.
  await page.click("#figureInsert_drawLine");
  await page.waitForTimeout(400);
  s = await look();
  if (s.slots !== "steps,translateX,translateY,scale,rotate,color,lineWidth") say("a Line's Standard is " + s.slots);
  const greyed = await page.evaluate(() => [...document.querySelectorAll("#action .ctrl-empty")].map((c) => c.dataset.slot).join());
  if (greyed !== "") say("a Line's greyed slots are " + greyed);

  // Item 73: Move X and Scale work on any figure layer; Item 91: the point count is Steps.
  await page.click("#figureInsert_drawLine");
  await page.evaluate(async () => {
    const L = await import("/ui/figures/figureLayers.js");
    L.insertLayer(uiState.figures.activeSubtab, "inEllipse");
  });
  await page.waitForTimeout(500);
  const placed = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const l = t.figure.layers[t.figure.activeLayer];
    const b = t.instances[t.figure.activeLayer].bounds;
    return { x: l.transform.tx || 0, scale: l.transform.scale ?? 1, width: Math.round(b.maxX - b.minX), mid: Math.round((b.minX + b.maxX) / 2), steps: l.params.steps };
  });
  const set = (id, value) => page.locator("#tab-draw-" + id).evaluate((input, v) => { input.value = v; input.dispatchEvent(new Event("input", { bubbles: true })); }, value);
  const first = await placed();
  await set("translateX", "40");
  await page.waitForTimeout(300);
  await set("scale", "50");
  await page.waitForTimeout(300);
  await set("steps", "200");
  await page.waitForTimeout(300);
  const after = await placed();
  if (after.scale !== 0.5) say("Scale on a layer: " + JSON.stringify(after));
  if (Math.abs(after.mid * after.scale + after.x - first.mid - 40) > 2) say("Move X and Scale did not leave the middle 40 to the right: " + first.mid + " / " + after.mid);
  if (after.steps !== 200) say("Chords in Ellipse's Steps did not change: " + after.steps);

  // A control's own tab: wins over the list.
  const forced = await page.evaluate(async () => {
    const { tabOf } = await import("/ui/controls/builders/tabs.js");
    return [tabOf("radius", { tab: "standard" }), tabOf("color", { tab: "shape" }), tabOf("radius", {}), tabOf("jitter")].join();
  });
  if (forced !== "standard,shape,shape,vary") say("tab: does not override the list: " + forced);

  // A Gallery script's controls have the tabs too.
  const gallery = await page.evaluate(async () => {
    const { buildParameterControls } = await import("/ui/parameterControls.js");
    const host = document.createElement("div");
    host.id = "build539Host";
    document.body.appendChild(host);
    buildParameterControls({ targetId: "build539Host", controls: { color: true, sides: true }, parameters: { color: "#000000", sides: 5 }, redrawHandler() {} });
    const out = [...host.querySelectorAll(".ctrl-tab")].map((b) => b.textContent + (b.disabled ? "(off)" : "")).join();
    host.remove();
    return out;
  });
  if (gallery !== "Standard,Shape,Vary(off)") say("a script's tabs are " + gallery);
}
