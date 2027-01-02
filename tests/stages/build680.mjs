/* tests/stages/build680.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build680).
   Worklist item 281 (Barry, 1 January 2027, Build 680, newGUI): a range of a layer's nails. Within: Range from
   and Range to limit a curve's stitch to that run of nails. Between: the Range stitch layer joins a range of one
   layer to a range of another with Lines lines (Reverse crosses them).
   ------------------------------------------------------------ */

export const title = "Build 680: ranges of nails (within a curve, and between two layers)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build680] " + msg);
  await newFigure();
  const out = await page.evaluate(async () => {
    const { rangeOfPoints } = await import("/draw/ranges.js");
    const { drawState } = await import("/draw/drawState.js");
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { armsOf, armPoint } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab;
    const ts = uiState.figures.tabs[tab];

    // The pure range.
    const pts = Array.from({ length: 11 }, (_, i) => ({ x: i, y: 0 }));
    const run = rangeOfPoints(pts, 20, 60, false);
    const ring = [...Array.from({ length: 10 }, (_, i) => ({ x: i, y: 0 })), { x: 0, y: 0 }];
    const wrapped = rangeOfPoints(ring, 80, 20, true);

    // Within: an ellipse with chords, whole and then half.
    const linesOf = (inst) => { drawState.record = []; inst.draw(); const n = drawState.record.length; drawState.record = null; return n; };
    insertLayer(tab, "ellipse", { params: { ...structuredClone(window.drawRegistry.ellipse.params), stitch: "chords", skip: 10, steps: 40, outline: false } });
    const ellipse = ts.instances[ts.instances.length - 1];
    const whole = linesOf(ellipse);
    ellipse.params.rangeFrom = 0; ellipse.params.rangeTo = 50;
    const half = linesOf(ellipse);
    ellipse.params.rangeFrom = 0; ellipse.params.rangeTo = 100;

    // Between: a bezier (layer 2) and the ellipse (layer 1).
    insertLayer(tab, "bezier");
    const bezier = ts.instances[ts.instances.length - 1];
    insertLayer(tab, "rangeStitch", { params: { ...structuredClone(window.drawRegistry.rangeStitch.params), layerA: 2, layerB: 1, fromA: 0, toA: 100, fromB: 0, toB: 50, lines: 20 } });
    const stitch = ts.instances[ts.instances.length - 1];
    const drawn = () => { drawState.record = []; stitch.update(stitch.params); stitch.draw(); const r = drawState.record; drawState.record = null; return r; };
    const fan = drawn();
    stitch.params.reverse = true;
    const crossed = drawn();
    const armB = armsOf(bezier)[0];
    const nailB0 = armPoint(armB, 0, ts.figure.layers[1].transform || null);
    const nailB1 = armPoint(armB, 1, ts.figure.layers[1].transform || null);
    return {
      run: run.map((q) => q.x), wrapped: wrapped.map((q) => q.x),
      whole, half, fan: fan.length, crossed: crossed.length,
      fanFirst: fan[0], fanLast: fan[fan.length - 1], crossedFirst: crossed[0],
      nailB0, nailB1
    };
  });
  const near = (p, q) => p && q && Math.hypot(p.x - q.x, p.y - q.y) < 0.01;
  if (JSON.stringify(out.run) !== JSON.stringify([2, 3, 4, 5, 6])) say("range 20 to 60 of 11 points is " + JSON.stringify(out.run));
  if (JSON.stringify(out.wrapped) !== JSON.stringify([8, 9, 0, 1, 2])) say("a loop's range 80 to 20 is " + JSON.stringify(out.wrapped));
  if (!(out.whole > 0 && out.half > 0 && out.half < out.whole)) say("chords: whole " + out.whole + " lines, half range " + out.half + "; expected fewer in the range");
  if (out.fan !== 20) say("the Range stitch drew " + out.fan + " lines; expected 20");
  if (out.crossed !== 20) say("reversed, the Range stitch drew " + out.crossed + " lines; expected 20");
  if (out.fan) {
    const first = out.fanFirst, last = out.fanLast;
    const a0 = first.a || first[0], b0 = first.b || first[1];
    const a1 = last.a || last[0];
    if (!near(a0, out.nailB0)) say("the first line does not start on the first nail of layer 2: " + JSON.stringify(a0) + " against " + JSON.stringify(out.nailB0));
    if (!near(a1, out.nailB1)) say("the last line does not start on the last nail of layer 2");
    const c0 = out.crossedFirst.b || out.crossedFirst[1];
    if (near(b0, c0)) say("Reverse left the first line's far end in the same place");
  }
}
