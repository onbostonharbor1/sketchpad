/* tests/stages/worklist582.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- worklist582).
   Worklist items built on 24 December:
     95  Home's menu for a gallery script has Notes and Create Help;
     96  a gallery script's Reset draws on a clean canvas (the picture
         is the same as the first run's);
     98  a saved figure is in Categories and Catalog; Remove from
         Categories keeps it in Catalog only, a Save keeps it there, and
         Add to Categories puts it back.
   Writes figures/zzStage and removes it afterwards.
   ------------------------------------------------------------ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const title = "24 December: Home menu, script redraw, Catalog and Categories";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const registry = path.join(ROOT, "figures/directoryRegistry.json");
const manifest = path.join(ROOT, "figures/zzStage/manifest.json");

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[worklist582] " + msg);
  const registryBefore = fs.readFileSync(registry, "utf8");

  try {
    // 95
    const labels = await page.evaluate(async () => {
      const { getHomeCaptionMenuItems } = await import("/ui/home/homeCommands.js");
      const items = await getHomeCaptionMenuItems({ isScript: true, file: "manyRowsColumns",
        scriptPath: "/gallery/Scripts/Curve Stitch/manyRowsColumns.js" });
      return items.map((i) => i.label);
    });
    for (const want of ["Create Help", "Notes"]) if (!labels.includes(want)) say("95: Home's menu has no " + want);

    // 96
    await page.click("#gallery-tab");
    await page.waitForTimeout(600);
    const first = await page.evaluate(async () => {
      const { runScriptByPath } = await import("/ui/scriptRunner.js");
      await runScriptByPath("/gallery/Scripts/Curve Stitch/manyRowsColumns.js", "canvas", { enableControls: true });
      return window.drawCanvas.toDataURL();
    });
    // Reset is Reset Parameters in the caption menu (26 December); a script run this way has no caption, so call it.
    await page.evaluate(async () => (await import("/ui/scriptUndo.js")).resetScriptToDefaults());
    await page.waitForTimeout(300);
    const same = await page.evaluate(() => window.drawCanvas.toDataURL()) === first;
    if (!same) say("96: Reset did not draw the first picture again (drawn over, or not cleared)");

    // Undo across a change of Rows brings the dragged points back with it (24 December).
    const kept = await page.evaluate(async () => {
      const { scriptShowing, undoScript } = await import("/ui/scriptUndo.js");
      const script = scriptShowing();
      script.params.points[0].x += 30;                       // as a drag would
      const dragged = script.params.points[0].x;
      const rows = [...document.querySelectorAll("#action input[type=range]")].find((i) => /-numRows$/.test(i.id));
      rows.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      rows.value = "3";
      rows.dispatchEvent(new Event("input", { bubbles: true }));
      rows.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      await new Promise((done) => setTimeout(done, 100));    // the step is kept after the release
      undoScript();
      return script.params.numRows === 2 && script.params.points[0].x === dragged;
    });
    if (!kept) say("Undo after a change of Rows lost the dragged points");

    // 98
    await page.evaluate(async () => {
      const { nodeDispatch } = await import("/ui/nodeLayer.js");
      const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
      const figure = createEmptyFigure("listed");
      figure.category = "zzStage";
      await nodeDispatch("saveFigure", { category: "zzStage", name: "listed", figure, overwrite: true });
    });
    await page.click("#figures-tab");
    await page.waitForTimeout(600);
    await page.evaluate(async () => {
      const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
      await openSavedFigure("zzStage", "listed.json");
    });
    await page.waitForTimeout(800);
    const entry = () => JSON.parse(fs.readFileSync(manifest, "utf8"))[0];
    const press = async (wanted) => {
      await page.click("#commandsButton");
      await page.waitForFunction((t) => {
        const b = document.getElementById("figCategories");
        return b && !b.disabled && b.textContent === t;
      }, wanted, { timeout: 5000 });
      await page.click("#figCategories");
      await page.waitForTimeout(500);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
    };
    const listed = async (subtab) => {
      await page.locator("#subtabs button", { hasText: subtab }).click();
      await page.waitForTimeout(900);
      return page.evaluate(() => document.getElementById("text").textContent.includes("zzStage"));
    };
    const figureTab = () => page.locator("#subtabs button", { hasText: "listed" }).click();

    await press("Remove from Categories");
    if (entry().categories !== false) say("98: the manifest does not mark the figure as Catalog only");
    if (await listed("Categories")) say("98: Categories still lists the removed figure");
    if (!(await listed("Catalog"))) say("98: Catalog does not list the removed figure");

    await page.evaluate(async () => {
      const { nodeDispatch } = await import("/ui/nodeLayer.js");
      const figure = await (await fetch("/figures/zzStage/listed.json", { cache: "no-store" })).json();
      await nodeDispatch("saveFigure", { category: "zzStage", name: "listed", figure, overwrite: true });
    });
    if (entry().categories !== false) say("98: a Save put the figure back in Categories");

    await figureTab();
    await page.waitForTimeout(500);
    await press("Add to Categories");
    if ("categories" in entry()) say("98: Add to Categories left the mark in the manifest");
    if (!(await listed("Categories"))) say("98: Categories does not list the figure after Add to Categories");
    await figureTab();
  } finally {
    fs.rmSync(path.join(ROOT, "figures/zzStage"), { recursive: true, force: true });
    fs.rmSync(path.join(ROOT, "help/figures/zzStage"), { recursive: true, force: true });
    fs.writeFileSync(registry, registryBefore);
  }
} // end run
