/* tests/stages/build657.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build657).
   Worklist items 245 to 253 (Build 657, newGUI, 29 December 2026). Each check is of the property the item names:
     245  the Move to category dialog lists the categories alphabetically
     247  Move to category rewrites the relative imports (the moved script's own, and its importer's); Archive or
          Delete refuses a script that another script imports, naming the importer
     248  Gallery Scripts menu: Help, Notes, Edit Manifest, Script history, Open in VS Code
     251  Patterns menu: Help, Notes, Edit Manifest, Script history, Move to category, Archive or Delete
     252  Gallery picture menu: Help, Notes, Edit Manifest, Script history, Move to category, Open in VS Code
     249, 250, 253  Draw and Figures menus (read from the live menus)
   It makes two temporary Patterns categories (zzOrderB first, zzOrderA second, so the list is not already in order)
   and removes them at the end.
   ------------------------------------------------------------ */

import fs from "fs";

export const title = "Build 657: menu order, alphabetical categories, imports kept on a move";

const FIRST  = "zzOrderFrom";
const OTHERS = ["zzOrderC", "zzOrderA", "zzOrderB"];

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build657] " + msg);
  const ask = (request, payload) => page.evaluate(async ([request, payload]) => {
    const { nodeDispatch } = await import("/ui/nodeLayer.js");
    try { return await nodeDispatch(request, payload); } catch (err) { return { error: String(err.message || err) }; }
  }, [request, payload]);
  const startsWith = (shown, wanted, where) => {
    const labels = shown.map((label) => (label === "Create Help" ? "Help" : label));     // Help and Create Help are one place
    if (labels.slice(0, wanted.length).join("|") !== wanted.join("|")) say(where + " menu starts " + labels.join(", ") + "; wanted " + wanted.join(", "));
  };

  const all = [FIRST, ...OTHERS];
  try {
    for (const name of all) await ask("newCategory", { library: "patterns", name });
    fs.mkdirSync("patterns/" + FIRST + "/images", { recursive: true });
    fs.writeFileSync("patterns/" + FIRST + "/zzLib.js", 'import { a } from "../../draw/drawUtilities.js";\nimport "./zzHelper.js";\nexport const y = 1;\n');
    fs.writeFileSync("patterns/" + FIRST + "/zzHelper.js", "export const h = 1;\n");
    fs.writeFileSync("patterns/" + FIRST + "/zzUser.js", 'import { y } from "./zzLib.js";\n');
    fs.writeFileSync("patterns/" + FIRST + "/manifest.json", JSON.stringify([{ filename: "zzLib", path: "zzLib.js", title: "Lib" }]));

    // 247: Archive or Delete refuses a script that another script imports.
    const refused = await ask("archiveItem", { manifestPath: "/patterns/" + FIRST + "/manifest.json", filename: "zzLib.js", mode: "delete" });
    if (!refused.error || !/zzUser\.js/.test(refused.error)) say("Delete of an imported script was not refused, naming the importer: " + JSON.stringify(refused));
    if (!fs.existsSync("patterns/" + FIRST + "/zzLib.js")) say("a refused delete removed the file");

    await page.click("#patterns-tab");
    await page.waitForTimeout(800);

    // 245: the dialog lists the categories in alphabetical order.
    const seen = await page.evaluate(async ([from, to]) => {
      const { moveItemToCategory } = await import("/ui/moveItem.js");
      const info = { manifestPath: "/patterns/" + from + "/manifest.json", filename: "zzLib.js", category: from, title: "Lib" };
      const done = moveItemToCategory(info, "patterns");
      await new Promise((resolve) => setTimeout(resolve, 400));
      const options = [...document.getElementById("saveFigureCategory").options].map((option) => option.value).filter((value) => value !== "");
      document.getElementById("saveFigureCategory").value = to;
      document.getElementById("saveFigureSave").click();
      await done;
      return options;
    }, [FIRST, "zzOrderB"]);
    const sorted = [...seen].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    if (seen.join("|") !== sorted.join("|")) say("the categories are not alphabetical: " + seen.join(", "));

    // 247: the moved script's own imports, and its importer's, were rewritten.
    const moved = fs.readFileSync("patterns/zzOrderB/zzLib.js", "utf8");
    if (!moved.includes('from "../../draw/drawUtilities.js"')) say("the moved script's ../../ import changed: " + moved.split("\n")[0]);
    if (!moved.includes('import "../' + FIRST + '/zzHelper.js"')) say("the moved script's ./ import was not rewritten: " + moved.split("\n")[1]);
    const user = fs.readFileSync("patterns/" + FIRST + "/zzUser.js", "utf8");
    if (!user.includes('from "../zzOrderB/zzLib.js"')) say("the importer was not rewritten: " + user.trim());

    // 251: Patterns menu.
    const patterns = await page.evaluate(async () => {
      const { getPatternsCaptionMenuItems } = await import("/ui/patterns/patternsCommands.js");
      const items = await getPatternsCaptionMenuItems({ manifestPath: "/patterns/x/manifest.json", filename: "x.js", category: "x", title: "x", helpKey: "x", isScript: true, scriptPath: "/patterns/x/x.js" });
      return items.map((item) => item.label);
    });
    startsWith(patterns, ["Help", "Notes", "Edit Manifest", "Script history...", "Move to category...", "Archive or Delete"], "Patterns");

    // 248 and 252: Gallery scripts and pictures.
    const gallery = await page.evaluate(async () => {
      const { getGalleryCaptionMenuItems } = await import("/ui/gallery/galleryCommands.js");
      const base = { domain: "Scripts", category: "x", manifestPath: "/gallery/Scripts/x/manifest.json", filename: "x.js", title: "x", helpKey: "x.js", helpSubdirs: ["Scripts", "x"] };
      const scripts  = await getGalleryCaptionMenuItems({ ...base, isScript: true, scriptPath: "/gallery/Scripts/x/x.js" });
      const pictures = await getGalleryCaptionMenuItems({ ...base, domain: "Ideabook", isScript: false, scriptPath: "" });
      return { scripts: scripts.map((item) => item.label), pictures: pictures.map((item) => item.label) };
    });
    startsWith(gallery.scripts, ["Help", "Notes", "Edit Manifest", "Script history...", "Open in VS Code"], "Gallery scripts");
    startsWith(gallery.pictures, ["Help", "Notes", "Edit Manifest", "Script history...", "Move to category...", "Open in VS Code"], "Gallery pictures");

    // 249 and 250: Draw menu, from the live object.
    await page.click("#draw-tab");
    await page.waitForTimeout(1000);
    const draw = await page.evaluate(async () => {
      const { getDrawCaptionMenuItems } = await import("/ui/draw/drawCommands.js");
      const key   = Object.keys(window.drawRegistry).find((name) => window.drawRegistry[name].params?.apart !== undefined) || Object.keys(window.drawRegistry)[0];
      const items = await getDrawCaptionMenuItems(window.drawRegistry[key]);
      return items.map((item) => item.heading || item.label);
    });
    startsWith(draw, ["Help", "Notes", "Edit Manifest", "Open in VS Code", "Object", "Step", "Sweep settings...", "Animate...", "Duplicate"], "Draw");
    const tail = draw.slice(draw.indexOf("Duplicate") + 1, draw.indexOf("Duplicate") + 3).join("|");
    if (!/^(Break apart|Put together)\|Reset Parameters$/.test(tail)) say("Draw's Object group ends " + tail + ", not Break apart, Reset Parameters");

    // 253: Figures menu.
    await page.click("#figures-tab");
    await page.waitForTimeout(800);
    const figures = await page.evaluate(async () => {
      const { getFiguresCaptionMenuItems } = await import("/ui/figures/figuresCommands.js");
      const items = await getFiguresCaptionMenuItems();
      return items.map((item) => item.heading || item.label);
    });
    startsWith(figures, ["Help", "Notes", "Edit Manifest", "Open in VS Code"], "Figures");
  } finally {
    for (const name of all) fs.rmSync("patterns/" + name, { recursive: true, force: true });
    const registryFile = "patterns/directoryRegistry.json";
    const registry = JSON.parse(fs.readFileSync(registryFile, "utf8")).filter((name) => !all.includes(name));
    fs.writeFileSync(registryFile, JSON.stringify(registry, null, 2) + "\n");
  }
}
