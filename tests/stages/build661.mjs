/* tests/stages/build661.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build661).
   Worklist item 264 (Build 661, newGUI, 31 December 2026). Each check is of the property the item names:
     - the Cornu spiral script (gallery/Scripts/Spiral/cornuSpiral.js) runs and draws, for each Stitch
     - drawEulerSpiral is gone from draw/drawSpirals.js
   ------------------------------------------------------------ */

export const title = "Build 661: Cornu spiral";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build661] " + msg);

  await page.click("#patterns-tab");
  await page.waitForTimeout(500);

  const seen = await page.evaluate(async () => {
    const { runScriptByPath } = await import("/ui/scriptRunner.js");
    const out = { drawn: {}, errors: [] };
    window.__cornuShot = null;
    const ink = () => {
      const canvas = window.drawCanvas;
      const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] < 200 || data[i + 1] < 200 || data[i + 2] < 200) n++;   // not white
      return n;
    };
    try {
      await runScriptByPath("/gallery/Scripts/Spiral/cornuSpiral.js", "canvas", { enableControls: true });
    } catch (e) { out.errors.push(String(e.message || e)); return out; }
    const w = window.drawCanvas.width;
    const h = window.drawCanvas.height;
    for (const stitch of ["curve", "chords", "across"]) {
      // The Stitch control is the select in the script's controls; choosing from it redraws the script.
      const select = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "across"));
      if (!select) { out.errors.push("no Stitch select among the controls"); return out; }
      const c2 = window.drawCanvas.getContext("2d");
      c2.fillStyle = "#ffffff";
      c2.fillRect(0, 0, w, h);
      select.value = stitch;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      out.drawn[stitch] = ink();
    }
    const mod = await import("/draw/drawSpirals.js");
    out.euler = typeof mod.drawEulerSpiral;
    return out;
  });

  if (seen.errors.length) say("the script threw: " + seen.errors.join(" | "));
  for (const stitch of ["curve", "chords", "across"]) {
    if (!seen.drawn[stitch]) say("the " + stitch + " stitch drew nothing");
  }
  if (seen.drawn.chords && seen.drawn.curve && seen.drawn.chords <= seen.drawn.curve) say("Chords drew no more than the plain curve: " + JSON.stringify(seen.drawn));
  if (seen.euler !== "undefined") say("drawEulerSpiral is still in draw/drawSpirals.js: " + seen.euler);
}

// end build661.mjs
