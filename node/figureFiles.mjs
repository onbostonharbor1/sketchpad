/* node/figureFiles.mjs
   ------------------------------------------------------------
   Saving a figure from the Figures tab (Phase 10).

   A saved figure is one JSON file in a category folder:
     figures/<category>/<name>.json
   and one entry in that folder's manifest.json:
     { filename, path, title, status }
   A new category also gets a line in figures/directoryRegistry.json,
   an empty manifest.json and a help folder. The status lives in the
   manifest, as it does for patterns and gallery items, and not in
   the figure file.

   The same request saves a template (TP10, 9 December): root
   "templates" writes templates/<category>/<name>.json, in the figure
   file format, with its manifest entry and directoryRegistry.json line
   the same way (but no help folder). Root is "figures" when not given.

   Request handled here:
     saveFigure   payload { category, name, figure, overwrite, root }
       Returns { status: "ok", ... }, or { status: "exists", ... }
       when that name is already in that category and overwrite is
       not true (nothing is written then). A bad request throws a
       RequestError, which the dispatcher turns into HTTP 400.

     setFigureCategories   payload { category, name, inCategories }
       Puts a saved figure in Categories, or leaves it in Catalog only.

   Reading a saved figure needs no request: the browser fetches
   /figures/<category>/<name>.json like any other file.
   ------------------------------------------------------------ */

import fs   from "fs";
import path from "path";
import { checkFigureFormat } from "../ui/figures/figureModel.js";
import { RequestError, assertSimpleName } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync, writeFileAtomicSync } from "./serviceFileHelpers.mjs";

// The roots saveFigure may write in: figures, and templates (TP10).
const LIBRARY_ROOTS = ["figures", "templates"];

// Characters that cannot be in a file name on Windows (the strictest of
// the systems this runs on), plus control characters.
const BAD_NAME_CHARS = /[<>:"|?*\u0000-\u001f]/;

/* assertFileName: refuses a name that cannot be a file name on Windows (< > : " | ? *, or a leading or
   trailing dot or space). */
export function assertFileName(value, label) {
  assertSimpleName(value, label);
  if (BAD_NAME_CHARS.test(value)) {
    throw new RequestError(label + " cannot contain any of < > : \" | ? *");
  }
  if (value !== value.trim() || value.endsWith(".") || value.startsWith(".")) {
    throw new RequestError(label + " cannot start with a dot or start or end with a space or dot");
  }
  return value;
} // end assertFileName


/* ============================================================
   saveFigure(payload)
   ============================================================ */
/* saveFigure: writes figures/<category>/<name>.json atomically; refuses to overwrite unless asked (see the
   header). */
export async function saveFigure(payload = {}) {

  const { category, name, figure, overwrite } = payload;
  const root = payload.root ?? "figures";
  if (!LIBRARY_ROOTS.includes(root)) throw new RequestError("saveFigure: root must be one of " + LIBRARY_ROOTS.join(", "));

  assertFileName(category, "saveFigure: category");
  assertFileName(name,     "saveFigure: name");

  // The same check the page makes (figureModel.js), so a figure that could not be opened again is never written.
  const issues = checkFigureFormat(figure);
  if (issues.length) throw new RequestError("saveFigure: " + issues.slice(0, 8).join(", "));
  // Names Windows keeps for devices, and the category's own manifest, cannot be figure names.
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name) || name.toLowerCase() === "manifest";
  if (reserved) throw new RequestError("saveFigure: " + name + " is a name Windows keeps for itself");

  const figuresRoot = path.resolve("./" + root);
  if (!fs.existsSync(figuresRoot)) throw new RequestError("saveFigure: " + root + " folder missing", 500);

  const categoryDir  = path.join(figuresRoot, category);
  const fileName     = name + ".json";
  const figurePath   = path.join(categoryDir, fileName);
  const manifestPath = path.join(categoryDir, "manifest.json");

  // Duplicate check first, so nothing at all is written for a refused save.
  if (fs.existsSync(figurePath) && overwrite !== true) {
    return { request: "saveFigure", status: "exists", category, name };
  }

  const isNewCategory = !fs.existsSync(categoryDir);
  if (isNewCategory) addCategory(figuresRoot, category, categoryDir, manifestPath, root === "figures");

  // The manifest entry: added if new; on a replace the title is refreshed
  // and the status Barry may have set is kept.
  const manifest = fs.existsSync(manifestPath) ? readJsonFileSync(manifestPath) : [];
  if (!Array.isArray(manifest)) throw new RequestError("saveFigure: manifest is not an array: " + manifestPath, 500);

  const entry = manifest.find((e) => e && e.path === fileName);
  if (entry) {
    entry.title = name;
  } else {
    manifest.push({ filename: name, path: fileName, title: name, status: "new" });
  }
  // The figure file first (written to a temporary file and renamed into place), then the manifest.
  // A manifest that cannot be written does not undo the save: the reply carries a warning instead.
  writeFileAtomicSync(figurePath, JSON.stringify(figure, null, 2) + "\n", "utf8");
  let metadataWarning;
  try {
    writeJsonFileSync(manifestPath, manifest);
  } catch (err) {
    metadataWarning = "The figure was saved, but its category list was not updated. Run Rebuild & Validate.\n" + err.message;
  }

  return { request: "saveFigure", status: "ok", root, category, name, path: fileName, newCategory: isNewCategory, replaced: !!entry, metadataWarning };

} // end saveFigure


/* setFigureCategories: whether a saved figure is listed in Categories (and so can be inserted) as well as in
   Catalog, where every figure is (worklist 98). Kept in the manifest entry: "categories": false for a figure in
   Catalog only, and no key for one in both, so a new figure needs nothing written. A figure with no entry
   gets one. */
export async function setFigureCategories(payload = {}) {
  const { category, name, inCategories } = payload;
  assertFileName(category, "setFigureCategories: category");
  assertFileName(name,     "setFigureCategories: name");
  if (typeof inCategories !== "boolean") throw new RequestError("setFigureCategories: inCategories must be true or false");

  const categoryDir  = path.join(path.resolve("./figures"), category);
  const fileName     = name + ".json";
  const manifestPath = path.join(categoryDir, "manifest.json");
  if (!fs.existsSync(path.join(categoryDir, fileName))) throw new RequestError("setFigureCategories: no saved figure " + category + "/" + fileName);

  const manifest = fs.existsSync(manifestPath) ? readJsonFileSync(manifestPath) : [];
  if (!Array.isArray(manifest)) throw new RequestError("setFigureCategories: manifest is not an array: " + manifestPath, 500);

  let entry = manifest.find((e) => e && e.path === fileName);
  if (!entry) {
    entry = { filename: name, path: fileName, title: name, status: "new" };
    manifest.push(entry);
  }
  if (inCategories) delete entry.categories;
  else entry.categories = false;
  writeJsonFileSync(manifestPath, manifest);

  return { request: "setFigureCategories", status: "ok", category, name, inCategories };
} // end setFigureCategories


/* ------------------------------------------------------------
   addCategory(figuresRoot, category, categoryDir, manifestPath)
   The folder, an empty manifest, the line in directoryRegistry.json
   (kept sorted) and the help folder that mirrors it.
   ------------------------------------------------------------ */
function addCategory(figuresRoot, category, categoryDir, manifestPath, withHelp = true) {

  const registryPath = path.join(figuresRoot, "directoryRegistry.json");
  const registry = fs.existsSync(registryPath) ? readJsonFileSync(registryPath) : [];
  if (!Array.isArray(registry)) throw new RequestError("saveFigure: directoryRegistry.json must be an array", 500);

  fs.mkdirSync(categoryDir, { recursive: true });
  writeJsonFileSync(manifestPath, []);

  if (!registry.includes(category)) {
    registry.push(category);
    registry.sort((a, b) => a.localeCompare(b));
    writeJsonFileSync(registryPath, registry);
  }

  if (withHelp) fs.mkdirSync(path.resolve("./help", "figures", category), { recursive: true });

} // end addCategory

// end figureFiles.mjs
