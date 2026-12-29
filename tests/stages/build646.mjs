/* tests/stages/build646.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build646).
   Worklist item 233 (Move to category), built on 28 December (Build 646). Each check is of the property the item names:
     - the Patterns caption menu has Move to category...
     - the dialog lists the library's categories except the item's own, and has no name line
     - Move takes the item file, its thumbnail and its manifest entry (title kept) to the other category, and nothing is
       left behind in the first
     - the item is shown in its new category
     - a name already taken in the target refuses the move and changes nothing
   It makes two temporary Patterns categories, and removes them (and their registry lines) at the end.
   ------------------------------------------------------------ */

import fs from "fs";

export const title = "Build 646: Move to category";

const FROM = "zzMoveFrom";
const TO   = "zzMoveTo";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build646] " + msg);
  const ask = (request, payload) => page.evaluate(async ([request, payload]) => {
    const { nodeDispatch } = await import("/ui/nodeLayer.js");
    try { return await nodeDispatch(request, payload); } catch (err) { return { error: String(err.message || err) }; }
  }, [request, payload]);

  try {
    await ask("newCategory", { library: "patterns", name: FROM });
    await ask("newCategory", { library: "patterns", name: TO });
    fs.mkdirSync("patterns/" + FROM + "/images", { recursive: true });
    fs.writeFileSync("patterns/" + FROM + "/zzItem.js", "// temporary item\n");
    fs.writeFileSync("patterns/" + FROM + "/images/thumb_zzItem.png", "x");
    fs.writeFileSync("patterns/" + FROM + "/manifest.json", JSON.stringify([{ filename: "zzItem", path: "zzItem.js", title: "Moved item" }]));

    await page.click("#patterns-tab");
    await page.waitForTimeout(800);

    // The menu item is in the Patterns caption menu.
    const labels = await page.evaluate(async () => {
      const { getPatternsCaptionMenuItems } = await import("/ui/patterns/patternsCommands.js");
      const items = await getPatternsCaptionMenuItems({ manifestPath: "/patterns/x/manifest.json", filename: "x.js", category: "x", title: "x", helpKey: "x", isScript: false, scriptPath: "" });
      return items.map((item) => item.label);
    });
    if (!labels.includes("Move to category...")) say("the caption menu has no Move to category...: " + labels.join(", "));

    // The dialog: the other categories, no name line.
    const seen = await page.evaluate(async ([from, to]) => {
      const { moveItemToCategory } = await import("/ui/moveItem.js");
      const info = { manifestPath: "/patterns/" + from + "/manifest.json", filename: "zzItem.js", category: from, title: "Moved item" };
      const done = moveItemToCategory(info, "patterns");
      await new Promise((resolve) => setTimeout(resolve, 400));
      const list = document.getElementById("saveFigureCategory");
      const seen = {
        options:   [...list.options].map((option) => option.value),
        nameShown: getComputedStyle(document.getElementById("saveFigureName")).display !== "none"
      };
      list.value = to;
      document.getElementById("saveFigureSave").click();
      await done;
      seen.shownIn = uiState.patterns.activeCategory;
      return seen;
    }, [FROM, TO]);
    if (seen.options.includes(FROM)) say("the item's own category is offered as a target");
    if (!seen.options.includes(TO)) say("the target category is not offered");
    if (seen.nameShown) say("the dialog still shows a name line");
    if (seen.shownIn !== TO) say("after the move the item is shown in " + seen.shownIn + ", not " + TO);

    // The files and the entry.
    if (fs.existsSync("patterns/" + FROM + "/zzItem.js")) say("the item file is left in the first category");
    if (fs.existsSync("patterns/" + FROM + "/images/thumb_zzItem.png")) say("the thumbnail is left in the first category");
    if (!fs.existsSync("patterns/" + TO + "/zzItem.js")) say("the item file is not in the new category");
    if (!fs.existsSync("patterns/" + TO + "/images/thumb_zzItem.png")) say("the thumbnail is not in the new category");
    const left  = JSON.parse(fs.readFileSync("patterns/" + FROM + "/manifest.json", "utf8"));
    const there = JSON.parse(fs.readFileSync("patterns/" + TO + "/manifest.json", "utf8"));
    if (left.length !== 0) say("the first category's manifest still has " + left.length + " entries");
    if (there.length !== 1 || there[0].title !== "Moved item") say("the new category's manifest does not hold the entry with its title");

    // A name taken in the target refuses the move.
    fs.writeFileSync("patterns/" + FROM + "/zzItem.js", "// a second one\n");
    const refused = await ask("moveItem", { manifestPath: "/patterns/" + FROM + "/manifest.json", filename: "zzItem.js", toCategory: TO });
    if (!refused.error || !/already has/.test(refused.error)) say("a name taken in the target was not refused: " + JSON.stringify(refused));
    if (fs.readFileSync("patterns/" + TO + "/zzItem.js", "utf8") !== "// temporary item\n") say("a refused move changed the file already in the target");
    if (!fs.existsSync("patterns/" + FROM + "/zzItem.js")) say("a refused move took the file from the first category");
  } finally {
    fs.rmSync("patterns/" + FROM, { recursive: true, force: true });
    fs.rmSync("patterns/" + TO, { recursive: true, force: true });
    const registryFile = "patterns/directoryRegistry.json";
    const registry = JSON.parse(fs.readFileSync(registryFile, "utf8")).filter((name) => name !== FROM && name !== TO);
    fs.writeFileSync(registryFile, JSON.stringify(registry, null, 2) + "\n");
  }
}
