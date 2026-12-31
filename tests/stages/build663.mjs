/* tests/stages/build663.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build663).
   Worklist item 263 (Build 663, newGUI, 31 December 2026): the Rose Family Draw object. Each check is of a property:
     - the object passes the registry check and its saved settings are files
     - the curve closes: its last point meets its first, for several p and q
     - the loop count the readout gives (2p when p times q is even, else p) is the number of times the curve
       passes through the centre's ring radius minima, counted here as the loops of the curve
     - in Figures the object gives one ring of nails (infrastructureOf)
   ------------------------------------------------------------ */

export const title = "Build 663: Rose Family";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build663] " + msg);
  await newFigure();
  const r = await page.evaluate(async () => {
    const out = { problems: [], cases: [] };
    const { checkRegistryEntry } = await import("/ui/registryCheck.js");
    const { makeDrawInstance } = await import("/ui/draw/drawInstance.js");
    const { infrastructureOf } = await import("/draw/infrastructure.js");
    const entry = window.drawRegistry.roseFamily;
    if (!entry) { out.problems.push("roseFamily is not in the registry"); return out; }
    out.problems.push(...checkRegistryEntry("roseFamily", entry).map((s) => "registry check: " + s));
    const cases = [[5, 6, 1, 0], [1, 6, 1, 0], [6, 15, 1, 0], [2, 7, 1, 0], [1, 1, 3, 2], [3, 1, 1, 0], [1, 2, 1, 0]];
    for (const [p, q, a, c] of cases) {
      const params = structuredClone(entry.params);
      Object.assign(params, { p, q, a, c });
      const inst = makeDrawInstance(entry, params);
      inst.init();
      inst.update(params);
      const curve = inst.elements.curve;
      const tMax = curve.domain.tMax;
      const k = p / q;
      const at = (t) => ({ x: (a * Math.cos(k * t) + c) * Math.cos(t), y: (a * Math.cos(k * t) + c) * Math.sin(t) });
      const start = at(0), end = at(tMax);
      const gap = Math.hypot(start.x - end.x, start.y - end.y);
      // loops: the curve touches the centre (r = 0) this many times in one closure when c = 0
      let crossings = 0;
      if (c === 0) {
        let last = Math.cos(0);
        const n = 20000;
        for (let i = 1; i <= n; i++) {
          const v = Math.cos(k * tMax * i / n);
          if (last * v < 0) crossings++;
          last = v;
        }
      }
      const arms = infrastructureOf(inst);
      out.cases.push({ p, q, c, gap, crossings, tMax, arms: arms.length, armPoints: arms[0] ? arms[0].points.length : 0 });
    }
    return out;
  });
  for (const m of r.problems) say(m);
  for (const k of r.cases) {
    if (k.gap > 1e-6) say("p " + k.p + " q " + k.q + ": the curve does not close, gap " + k.gap);
    if (k.arms !== 1 || k.armPoints < 50) say("p " + k.p + " q " + k.q + ": Figures gets " + k.arms + " arm(s), " + k.armPoints + " points");
    if (k.c === 0) {
      const g = (a, b) => (b ? g(b, a % b) : a);
      const d = g(k.p, k.q), num = k.p / d, den = k.q / d;
      const loops = (num * den) % 2 === 1 ? num : 2 * num;
      // r crosses 0 twice per loop-pair: each loop needs one zero of cos(k t) at its tip, loops zeros in all
      if (k.crossings !== loops) say("p " + k.p + " q " + k.q + ": " + k.crossings + " zero crossings, the loop count is " + loops);
    }
  }
}
