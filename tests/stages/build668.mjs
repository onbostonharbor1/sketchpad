/* tests/stages/build668.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build668).
   Worklist items 268 to 271 (Build 668, newGUI, 31 December 2026): Rose Family's nails and Skip, second harmonic,
   Width and Height, and Copies. Each check is of the property the item names:
     - 268: Nails (Steps) are evenly spaced by distance along the curve (a circle's chords are equal); Skip joins
       nail i to nail i + Skip, and Skip 0 draws no stitch lines; Figures gets the nails as its ring
     - 269: with a second harmonic the curve closes (its end is its start) and does not close sooner; with b = 0
       nothing changes
     - 270: Width 2 makes the curve twice as wide as it is high
     - 271: Copies gives that many rings, each the first turned 360 / copies about one common centre
   ------------------------------------------------------------ */

export const title = "Build 668: Rose Family nails, harmonic, width and copies";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build668] " + msg);
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  const r = await page.evaluate(async () => {
    const { makeDrawInstance } = await import("/ui/draw/drawInstance.js");
    const { infrastructureOf } = await import("/draw/infrastructure.js");
    const { drawState } = await import("/draw/drawState.js");
    const entry = window.drawRegistry.roseFamily;
    const out = { problems: [] };
    const make = (changes) => {
      const params = structuredClone(entry.params);
      Object.assign(params, changes);
      const inst = makeDrawInstance(entry, params);
      inst.init();
      inst.update(params);
      return inst;
    };
    // the lines a drawing makes, as pairs of end points
    const linesOf = (inst) => {
      drawState.collect = [];
      inst.draw();
      const ends = drawState.collect;
      drawState.collect = undefined;
      const pairs = [];
      for (let i = 0; i + 1 < ends.length; i += 2) pairs.push([ends[i], ends[i + 1]]);
      return pairs;
    };
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.6;

    // ---- 268: nails and Skip, on a circle (p = q = 1, c = 0: r = cos t) ----
    const circle = { p: 1, q: 1, a: 1, c: 0, rotate: 0, steps: 12, outline: false, skip: 0 };
    const ring = infrastructureOf(make(circle))[0];
    out.ringPoints = ring ? ring.points.length : 0;
    if (ring) {
      const d = [];
      for (let i = 0; i + 1 < ring.points.length; i++) d.push(Math.hypot(ring.points[i + 1].x - ring.points[i].x, ring.points[i + 1].y - ring.points[i].y));
      out.chordSpread = Math.max(...d) / Math.min(...d);
      out.noStitch = linesOf(make(circle)).length;
      const stitched = linesOf(make({ ...circle, skip: 3 }));
      out.stitchCount = stitched.length;
      out.stitchOk = stitched.every((pair, i) => near(pair[0], ring.points[i]) && near(pair[1], ring.points[(i + 3) % 12]));
      const shaken = infrastructureOf(make({ ...circle, jitter: 3 }))[0];
      out.jitterMoved = shaken && shaken.points.length === ring.points.length && shaken.points.some((q, i) => !near(q, ring.points[i]));
      out.outlineLines = linesOf(make({ ...circle, outline: true })).length;
    }

    // ---- 269: second harmonic ----
    const closes = (changes) => {
      const rose = make(changes).elements.rose;
      const start = rose.at(0), end = rose.at(rose.tMax);
      return { gap: Math.hypot(start.x - end.x, start.y - end.y), tMax: rose.tMax, at: rose.at };
    };
    out.harmonics = [];
    for (const c of [{ p: 1, q: 2, b: 1, p2: 1, q2: 3 }, { p: 3, q: 5, b: 0.7, p2: 2, q2: 3, phase2: 40 }, { p: 2, q: 1, b: 1.5, p2: 5, q2: 2 }, { p: 5, q: 6, b: 0.5, p2: 3, q2: 1, c: 0.4 }]) {
      const k = closes(c);
      // closes sooner? try each proper divisor of the number of turns
      const turns = Math.round(k.tMax / (2 * Math.PI));
      let sooner = null;
      for (let d = 2; d <= turns; d++) {
        if (turns % d) continue;
        const t = k.tMax / d;
        const a = k.at(0), z = k.at(t);
        // the same point at the same angle needs the curve at t to be its start: an angle of t/2pi whole turns
        if (Math.hypot(a.x - z.x, a.y - z.y) < 1e-9) sooner = t;
      }
      out.harmonics.push({ c, gap: k.gap, sooner });
    }
    const single = make({ p: 5, q: 6, b: 0 }).elements.rose.tMax;
    const withZero = make({ p: 5, q: 6, b: 0, p2: 7, q2: 4, phase2: 30 }).elements.rose.tMax;
    out.zeroSame = single === withZero;

    // ---- 270: Width and Height ----
    const spread = (changes) => {
      const pts = infrastructureOf(make({ steps: 100, ...changes }))[0].points;
      const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
      return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys));
    };
    out.wide = spread({ p: 1, q: 1, xScale: 2, yScale: 1 });
    out.tall = spread({ p: 1, q: 1, xScale: 1, yScale: 2 });
    out.plain = spread({ p: 1, q: 1 });

    // ---- 271: Copies ----
    const three = infrastructureOf(make({ p: 1, q: 1, copies: 3, steps: 24 }));
    out.copyRings = three.length;
    if (three.length === 3) {
      const first = three.map((a) => a.points[0]);
      const mid = { x: (three[0].points.reduce((s, q) => s + q.x, 0) / 25 + three[1].points.reduce((s, q) => s + q.x, 0) / 25 + three[2].points.reduce((s, q) => s + q.x, 0) / 25) / 3,
                    y: (three[0].points.reduce((s, q) => s + q.y, 0) / 25 + three[1].points.reduce((s, q) => s + q.y, 0) / 25 + three[2].points.reduce((s, q) => s + q.y, 0) / 25) / 3 };
      const dist = first.map((q) => Math.hypot(q.x - mid.x, q.y - mid.y));
      out.copyRadiusSpread = Math.max(...dist) - Math.min(...dist);
      const angle = first.map((q) => Math.atan2(q.y - mid.y, q.x - mid.x) * 180 / Math.PI);
      const turn = (a, b) => ((b - a) % 360 + 360) % 360;
      out.copyTurns = [turn(angle[0], angle[1]), turn(angle[1], angle[2])];
    }
    out.oneCopy = infrastructureOf(make({ p: 1, q: 1, copies: 1 })).length;
    return out;
  });

  if (r.ringPoints !== 13) say("268: 12 nails should be a ring of 13 points (the first repeated): " + r.ringPoints);
  if (!(r.chordSpread < 1.02)) say("268: the nails of a circle are not evenly spaced, longest piece over shortest " + r.chordSpread);
  if (r.noStitch !== 0) say("268: Skip 0 with Outline off drew " + r.noStitch + " lines");
  if (r.stitchCount !== 12 || !r.stitchOk) say("268: Skip 3 did not join nail i to nail i + 3: " + r.stitchCount + " lines, joined correctly " + r.stitchOk);
  if (!r.jitterMoved) say("268: Jitter did not move the nails");
  if (!(r.outlineLines > 100)) say("268: Outline on drew only " + r.outlineLines + " lines");
  for (const h of r.harmonics) {
    if (h.gap > 1e-9) say("269: the curve does not close: " + JSON.stringify(h.c) + " gap " + h.gap);
    if (h.sooner !== null) say("269: the curve closes sooner than it is drawn: " + JSON.stringify(h.c));
  }
  if (!r.zeroSame) say("269: with b = 0 the second multiplier changed how far the curve runs");
  if (Math.abs(r.wide - 2 * r.plain) > 0.05 * r.plain || Math.abs(r.tall - r.plain / 2) > 0.05 * r.plain) say("270: Width and Height did not stretch: plain " + r.plain + ", wide " + r.wide + ", tall " + r.tall);
  if (r.copyRings !== 3 || r.oneCopy !== 1) say("271: Copies 3 gave " + r.copyRings + " rings and Copies 1 gave " + r.oneCopy);
  if (r.copyRadiusSpread !== undefined && r.copyRadiusSpread > 0.8) say("271: the copies are not the same distance from a common centre: " + r.copyRadiusSpread);
  if (r.copyTurns && r.copyTurns.some((t) => Math.abs(t - 120) > 1.5)) say("271: the copies are not turned 120 degrees apart: " + r.copyTurns);
}
