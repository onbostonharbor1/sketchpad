/* tests/ideabook.mjs
   ------------------------------------------------------------
   Tests the Ideabook hint scripts and the Run script button, in the
   running app:
     1. On an image with a hint script, Run script is enabled.
     2. Pressed, the script opens in an overlay (S25, 2026-12-04): the
        drawing on the left, its sliders on the right; the picture stays
        on the page underneath.
     3. A slider in the overlay redraws without an error.
     4. Close (x) shuts the overlay and puts the canvas back on the page.
     5. On an image with no hint script, Run script is greyed.
     6. Every hint script in every Ideabook folder runs without an error.
        Check that each canvas contains visible work. Composition still needs visual review.

   Needs the app and the Node service running (npm run dev:all).
   Run: npm run test:ideabook     Optional: SKETCHPAD_URL, PW_CHROMIUM.
   ------------------------------------------------------------ */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./scriptList.mjs";
import { pinCanvas } from "./testCanvas.mjs";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const IDEABOOK = path.join(ROOT, "gallery", "Ideabook");
const problems = [];
const check = (ok, what) => { console.log((ok ? "  ok   " : "  FAIL ") + what); if (!ok) problems.push(what); };

// Every category's manifest, and its hint scripts.
const categories = JSON.parse(fs.readFileSync(path.join(IDEABOOK, "directoryRegistry.json"), "utf8"));
const scriptsOf = (cat) => {
  const dir = path.join(IDEABOOK, cat, "scripts");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3)) : [];
};
const manifestOf = (cat) => JSON.parse(fs.readFileSync(path.join(IDEABOOK, cat, "manifest.json"), "utf8"));
const scriptName = (filename) => String(filename).replace(/[&,#?%+;]/g, "_");   // as ideabookScriptName

// An image that has a script, and one that has none.
let withScript = null, without = null;
for (const cat of categories) {
  const names = scriptsOf(cat);
  manifestOf(cat).forEach((e, i) => {
    // One with sliders (scriptInfo), so the overlay's controls column is tested too.
    const hasSliders = () => fs.readFileSync(path.join(IDEABOOK, cat, "scripts", scriptName(e.filename) + ".js"), "utf8").includes("scriptInfo");
    if (!withScript && names.includes(scriptName(e.filename)) && i + 1 < manifestOf(cat).length && hasSliders()) withScript = { cat, i };
    if (!without && !names.includes(scriptName(e.filename))) without = { cat, i };
  });
}

const executablePath = process.env.PW_CHROMIUM || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pinCanvas(page);
await page.goto(URL);
await page.waitForFunction(() => window.drawRegistry && window.drawCanvas, null, { timeout: 20000 });
await page.click("#gallery-tab");
await page.waitForTimeout(1000);

const show = (cat, i) => page.evaluate(async ([cat, i]) => {
  const { showGalleryResultsImages } = await import("/ui/gallery/galleryResults.js");
  await showGalleryResultsImages("Ideabook", cat, i);
}, [cat, i]);
const button = () => page.evaluate(() => {
  const b = document.getElementById("ideabookRunScript");
  return b ? { label: b.textContent, disabled: b.disabled } : null;
});
const view = () => page.evaluate(() => ({
  img: !!document.querySelector("#text img"),
  canvas: getComputedStyle(document.getElementById("sketchpad-wrapper")).display !== "none"
}));

try {
  if (!withScript) { check(false, "there is at least one hint script"); throw new Error("no scripts"); }

  console.log("1. An image with a hint script (" + withScript.cat + ")");
  await show(withScript.cat, withScript.i);
  // The first picture after a start can take a while (the page's modules are
  // still being prepared): wait for the button instead of a fixed time.
  await page.waitForFunction(() => { const x = document.getElementById("ideabookRunScript"); return x && !x.disabled; }, null, { timeout: 8000 }).catch(() => {});
  const b = await button();
  check(b && b.label === "Run script" && !b.disabled, "Run script is enabled");

  console.log("2. Run script");
  await page.click("#ideabookRunScript");
  await page.waitForTimeout(900);
  let o = await page.evaluate(() => ({
    open:     document.getElementById("overlayContainer").style.display === "block",
    canvasIn: !!document.querySelector("#hintScriptCanvas canvas"),
    sliders:  document.querySelectorAll("#hintScriptControls input[type=range]").length,
    picture:  !!document.querySelector("#text img"),
    title:    document.getElementById("overlayTitle").textContent
  }));
  check(o.open && o.canvasIn, "the overlay opens with the drawing in it");
  check(o.sliders > 0, "its sliders are beside it (" + o.sliders + ")");
  check(o.picture, "the picture stays on the page underneath");
  check(/^Hint script: /.test(o.title), "the overlay is titled Hint script: ...");

  console.log("3. A slider");
  await page.evaluate(() => { const r = document.querySelector("#hintScriptControls input[type=range]");
    r.value = String(Number(r.min) + (Number(r.max) - Number(r.min)) / 3); r.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForTimeout(400);
  check(await page.evaluate(() => document.getElementById("errorBar").textContent === ""), "the slider redraws with no error");

  console.log("4. Close");
  await page.click("#overlayClose");
  await page.waitForTimeout(500);
  o = await page.evaluate(() => ({
    open:   document.getElementById("overlayContainer").style.display === "block",
    home:   !!document.querySelector("#sketchpad canvas"),
    button: document.getElementById("ideabookRunScript")?.textContent
  }));
  check(!o.open && o.home, "Close shuts it and the canvas is back on the page");
  check(o.button === "Run script", "the button still reads Run script");

  if (without) {
    console.log("5. An image with no hint script (" + without.cat + ")");
    await show(without.cat, without.i);
    await page.waitForTimeout(700);
    const greyed = await button();
    check(greyed && greyed.disabled, "Run script is greyed");
  }

  console.log("6. Every hint script runs");
  let count = 0;
  for (const cat of categories) {
    for (const n of scriptsOf(cat)) {
      count++;
      const err = await page.evaluate(async ([cat, n]) => {
        try {
          const { runScriptByPath } = await import("/ui/scriptRunner.js");
          await runScriptByPath("/gallery/Ideabook/" + encodeURIComponent(cat) + "/scripts/" + encodeURIComponent(n) + ".js",
                                "canvas", { canvasRegionId: "sketchpad", enableControls: true });
          // Something was drawn: at least 20 pixels differ from the first (the background).
          const canvas = window.drawCanvas;
          const bytes = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
          const pixels = new Uint32Array(bytes.buffer);       // one number per pixel
          let drawn = 0;
          for (const pixel of pixels) {
            if (pixel !== pixels[0]) drawn++;
            if (drawn >= 20) return "";
          }
          return "No visible drawing";
        } catch (e) { return String(e && e.message || e); }
      }, [cat, n]);
      if (err) check(false, cat + "/" + n + ": " + err);
    }
  }
  // Every hint script has its picture in the folder's manifest.
  const noPicture = [];
  for (const cat of categories) {
    const pictures = new Set(manifestOf(cat).map((entry) => scriptName(entry.filename)));
    for (const name of scriptsOf(cat)) {
      if (!pictures.has(name)) noPicture.push(cat + "/" + name);
    }
  }
  check(!noPicture.length, "Each hint has a matching picture " + noPicture.join(", "));
  const bar = await page.evaluate(() => document.getElementById("errorBar").textContent);
  check(bar === "", count + " hint scripts ran with no error" + (bar ? ": " + bar : ""));
} finally {
  await browser.close();
}

if (problems.length) { console.log("\nFAIL: " + problems.length + " problem(s)."); process.exit(1); }
console.log("\nPASS: Run script works and every hint script runs.");

// end ideabook.mjs
