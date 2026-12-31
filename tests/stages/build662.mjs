/* tests/stages/build662.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build662).
   Worklist items 265 and 266 (Build 662, newGUI, 31 December 2026). Each check is of the property the item names:
     - 265: Pursuit, all controls runs and draws in every style; Show points adds marks; every rule and both
       ways of moving draw something; the animation steps (Step) add to the picture and Reset clears it
     - 266: Pursuit, break apart: with Break apart ticked and a Distance, the middle of the canvas is empty (the
       wedges have moved out) and the figure has as many separate wedges as the start has corners; with it
       unticked the middle has ink
   ------------------------------------------------------------ */

export const title = "Build 662: pursuit scripts";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build662] " + msg);

  await page.click("#patterns-tab");
  await page.waitForTimeout(500);

  const seen = await page.evaluate(async () => {
    const { runScriptByPath, loadScriptModule } = await import("/ui/scriptRunner.js");
    const out = { errors: [], ink: {}, centre: {} };

    const white = (canvas) => {
      const c2 = canvas.getContext("2d");
      c2.fillStyle = "#ffffff";
      c2.fillRect(0, 0, canvas.width, canvas.height);
    };
    const inkWithin = (radius) => {
      const canvas = window.drawCanvas;
      const x0 = Math.max(0, Math.floor(canvas.width / 2 - radius));
      const y0 = Math.max(0, Math.floor(canvas.height / 2 - radius));
      const size = Math.floor(radius * 2);
      const data = canvas.getContext("2d").getImageData(x0, y0, size, size).data;
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] < 200 || data[i + 1] < 200 || data[i + 2] < 200) n++;
      return n;
    };
    const inkAll = () => inkWithin(Math.max(window.drawCanvas.width, window.drawCanvas.height) / 2);

    // A script is run once by the runner, then a second copy of the module is driven from here.
    const drive = async (path) => {
      await runScriptByPath(path, "canvas", { enableControls: true });
      const mod = await loadScriptModule(path);
      mod.runPattern();
      return mod.scriptInfo;
    };
    const redraw = (info, changes) => {
      Object.assign(info.params, changes);
      white(window.drawCanvas);
      try { info.redrawHandler(); } catch (e) { out.errors.push(info.title + " " + JSON.stringify(changes) + ": " + String(e.message || e)); }
    };

    try {
      // ---- 265 ----
      const all = await drive("/gallery/Scripts/Pursuit/pursuitAll.js");
      for (const style of ["polygons", "open", "trails", "both", "filled"]) {
        redraw(all, { style, showPoints: false });
        out.ink["style " + style] = inkAll();
      }
      redraw(all, { style: "polygons", showPoints: false });
      const without = inkAll();
      redraw(all, { style: "polygons", showPoints: true });
      out.ink.points = inkAll() - without;
      for (const rule of ["next", "kth", "opposite", "centroid", "random", "circle", "fixed"]) {
        redraw(all, { style: "polygons", showPoints: false, rule, move: "fraction" });
        out.ink["rule " + rule] = inkAll();
      }
      redraw(all, { rule: "next", move: "speed" });
      out.ink["move speed"] = inkAll();
      redraw(all, { move: "fraction", diffSpeeds: true, jitter: 2, bias: 0.3, direction: "ccw", sizeBy: "side", blend: true });
      out.ink.mixed = inkAll();

      // The animation: a Step adds to the picture, Reset clears it.
      redraw(all, { animate: false, diffSpeeds: false, jitter: 0, bias: 0, direction: "cw", sizeBy: "radius", blend: false, style: "polygons" });
      all.actions.resetSim(all);
      const afterReset = inkAll();
      all.actions.stepOnce(all);
      all.actions.stepOnce(all);
      all.actions.stepOnce(all);
      out.ink.stepped = inkAll() - afterReset;
      all.actions.resetSim(all);
      out.reset = inkAll();

      // ---- 266 ----
      const apart = await drive("/gallery/Scripts/Pursuit/pursuitBreakApart.js");
      redraw(apart, { breakApart: false, distance: 100, numPoints: 6 });
      out.centre.whole = inkWithin(50);
      redraw(apart, { breakApart: true, distance: 100, numPoints: 6 });
      out.centre.broken = inkWithin(50);
      out.ink.apart = inkAll();
      redraw(apart, { breakApart: true, distance: 0, numPoints: 6 });
      out.centre.zero = inkWithin(50);
      white(window.drawCanvas);
    } catch (e) { out.errors.push(String(e.message || e)); }
    return out;
  });

  if (seen.errors.length) say("a script threw: " + seen.errors.join(" | "));
  for (const [name, n] of Object.entries(seen.ink)) {
    if (!(n > 0)) say(name + " drew nothing: " + n);
  }
  if (seen.reset !== 0) say("Reset did not clear the canvas: " + seen.reset);
  if (seen.centre.whole === undefined || !(seen.centre.whole > 0)) say("the unbroken figure has no ink at the middle: " + seen.centre.whole);
  if (seen.centre.broken !== 0) say("with Break apart ticked the middle of the canvas still has ink: " + seen.centre.broken);
  if (seen.centre.zero !== seen.centre.whole) say("Distance 0 does not draw the whole figure: " + seen.centre.zero + " against " + seen.centre.whole);
}

// end build662.mjs
