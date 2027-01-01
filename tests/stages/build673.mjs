/* tests/stages/build673.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build673).
   Worklist item 274 (Barry, 31 December 2026, Build 673, newGUI): one animation service (ui/scriptAnimation.js).
   The bug: with ellipseCurveStitching animating, Next loaded the next script but the old animation kept painting over it.
   The properties: each animated script runs in the service; running another script ends it and the canvas stops changing;
   leaving the tab ends it; starting one animation ends the one before.
   ------------------------------------------------------------ */

export const title = "Build 673: one animation service ends a script's animation when another runs or the tab is left";

const SCRIPTS = [
  { path: "/gallery/Scripts/Elliptical/ellipseCurveStitching.js", setup: "p.animate = true;" },
  { path: "/gallery/Scripts/Generative/asAboveSoBelow.js",        setup: "p.animate = true;" },
  { path: "/gallery/Scripts/Pursuit/pursuitAll.js",               setup: "p.animate = true;" },
  { path: "/gallery/Scripts/Pursuit/pursuitBreakApart.js",        setup: "p.animate = true;" },
  { path: "/gallery/Scripts/Unicorns/ribbonAnimated.js",          setup: "p.animate = true;" },
  { path: "/gallery/Scripts/Pursuit/copilotAnimation.js",         setup: "p.animation = true;", call: "onParamChange" },
  { path: "/gallery/Scripts/Curves/cissoidSimplified.js",         setup: "p.effect = \"breathing\";" }
];
const NEXT = "/gallery/Scripts/Curves/densityRose.js";       // not an animation

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build673] " + msg);
  await page.click("#gallery-tab");
  await page.waitForTimeout(800);

  const animating = () => page.evaluate(async () => (await import("/ui/scriptAnimation.js")).isAnimating());
  const picture = () => page.evaluate(() => {
    const c = window.drawCanvas;
    const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 97) sum = (sum * 31 + data[i]) % 1000000007;
    return sum;
  });

  for (const s of SCRIPTS) {
    const name = s.path.split("/").pop();
    const started = await page.evaluate(async ({ path, setup, call }) => {
      const runner = await import("/ui/scriptRunner.js");
      const mod = await runner.loadScriptModule(path);
      await runner.executeScriptToCanvas(mod, path, { enableControls: true });
      const p = mod.scriptInfo.params;
      new Function("p", setup)(p);
      mod.scriptInfo[call || "redrawHandler"]();
      return true;
    }, s);
    await page.waitForTimeout(500);
    if (!started || !(await animating())) { say(name + " is not in the animation service"); continue; }
    const a = await picture();
    await page.waitForTimeout(400);
    const b = await picture();
    if (a === b) say(name + " animates but the picture does not change");

    // Next: another script runs; the animation ends and nothing paints over it.
    await page.evaluate(async (path) => {
      const runner = await import("/ui/scriptRunner.js");
      await runner.runScriptByPath(path, "canvas", { enableControls: true });
    }, NEXT);
    await page.waitForTimeout(300);
    if (await animating()) say(name + ": its animation still runs after another script was run");
    const c = await picture();
    await page.waitForTimeout(500);
    const d = await picture();
    if (c !== d) say(name + ": the picture keeps changing after another script was run");
  }

  // Leaving the tab ends an animation.
  await page.evaluate(async (path) => {
    const runner = await import("/ui/scriptRunner.js");
    const mod = await runner.loadScriptModule(path);
    await runner.executeScriptToCanvas(mod, path, { enableControls: true });
    mod.scriptInfo.params.animate = true;
    mod.scriptInfo.redrawHandler();
  }, SCRIPTS[0].path);
  await page.waitForTimeout(400);
  if (!(await animating())) say("the ellipse animation did not start for the tab test");
  await page.click("#draw-tab");
  await page.waitForTimeout(600);
  if (await animating()) say("the animation still runs after leaving the Gallery tab");

  // One animation at a time: starting one ends the one before.
  const counts = await page.evaluate(async () => {
    const service = await import("/ui/scriptAnimation.js");
    const n = { first: 0, second: 0 };
    service.startAnimation(() => { n.first++; });
    await new Promise((resolve) => setTimeout(resolve, 200));
    service.startAnimation(() => { n.second++; });
    const firstThen = n.first;
    await new Promise((resolve) => setTimeout(resolve, 300));
    service.stopAnimation();
    return { firstThen, firstNow: n.first, second: n.second };
  });
  if (counts.firstNow !== counts.firstThen) say("the first animation kept running after a second one started");
  if (!(counts.second > 3)) say("the second animation did not run");
}
