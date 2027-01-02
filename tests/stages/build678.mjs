/* tests/stages/build678.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build678).
   Worklist item 279 (Barry, 1 January 2027, Build 678, newGUI): an Arc curve in the Curve Chooser, with a Centre
   angle slider and an Arc length slider (10 to 270 degrees); it is an open curve with a nail on each end.
   ------------------------------------------------------------ */

export const title = "Build 678: the Arc curve (Centre angle, Arc length) in the Curve Chooser";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build678] " + msg);
  await newFigure();
  const out = await page.evaluate(async () => {
    const { arcPoints } = await import("/draw/curves.js");
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const c = { x: 0, y: 0 };
    const half  = arcPoints(c, 100, 11, { arcCentre: 270, arcLength: 180 });
    const right = arcPoints(c, 100, 5,  { arcCentre: 0,   arcLength: 90 });
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "curveChooser", { params: { ...structuredClone(window.drawRegistry.curveChooser.params), curve: "arc", arcCentre: 0, arcLength: 120 } });
    const controls = window.drawRegistry.curveChooser.controls;
    return {
      half, right,
      layers: uiState.figures.tabs[tab].figure.layers.length,
      arcGroup: controls.arcCentre.belongsToGroup + "/" + controls.arcLength.belongsToGroup,
      lengthRange: controls.arcLength.min + "-" + controls.arcLength.max,
      option: controls.curve.options.some((o) => o.value === "arc")
    };
  });
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  if (out.half.length !== 11) say("half circle has " + out.half.length + " nails; expected 11");
  if (!(near(out.half[0].x, -100) && near(out.half[0].y, 0))) say("half circle starts at " + JSON.stringify(out.half[0]) + "; expected (-100, 0)");
  if (!(near(out.half[10].x, 100) && near(out.half[10].y, 0))) say("half circle ends at " + JSON.stringify(out.half[10]) + "; expected (100, 0)");
  if (!(near(out.half[5].x, 0) && near(out.half[5].y, -100))) say("half circle middle is " + JSON.stringify(out.half[5]) + "; expected the top, (0, -100)");
  const r = 100 * Math.SQRT1_2;
  if (!(near(out.right[0].x, r) && near(out.right[0].y, -r) && near(out.right[4].x, r) && near(out.right[4].y, r))) {
    say("quarter arc at 0 is " + JSON.stringify([out.right[0], out.right[4]]));
  }
  if (out.layers < 1) say("the arc layer was not inserted");
  if (out.arcGroup !== "arc/arc") say("the sliders belong to " + out.arcGroup);
  if (out.lengthRange !== "10-270") say("Arc length runs " + out.lengthRange);
  if (!out.option) say("the Curve control has no Arc option");
}
