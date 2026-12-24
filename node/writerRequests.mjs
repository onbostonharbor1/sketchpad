/* ===========================================================
   writerRequests.mjs  (Node.js)
   -----------------------------------------------------------
   Requests that write files from data the browser sends: pattern thumbnails, help pages,
   Gallery PNGs, and Pattern scripts made from the Draw registry.
   Called by the dispatcher in sketchpadService.mjs.

   Patterns categories follow Draw (2026-12-02). Every Draw category has a
   Patterns folder of the same name, so Save as Pattern always has
   somewhere to write. ensurePatternCategories makes any that are missing;
   the page asks for it at start-up with Draw's categories (main.js), and
   writePatternFromDrawRegistry makes its own folder too if it is missing.
   A folder made this way gets an images/ folder, an empty manifest.json,
   and an entry in patterns/directoryRegistry.json, so it shows in the
   Patterns list even while it is empty.
   =========================================================== */

import fs from "fs";
import path from "path";
import { RequestError, assertSimpleName, isInside } from "./safePaths.mjs";
import { assertFileName } from "./figureFiles.mjs";
import { readJsonFileSync, writeJsonFileSync, writeFileAtomicSync, assertDirectoryExists, assertFileExists, decodeBase64, freeStamp } from "./serviceFileHelpers.mjs";

/* -----------------------------------------------------------
   prepareCategoryFolder(rootDir, category, who)

   Finds <rootDir>/<category>, makes its images/ folder if it is
   missing, and checks its manifest.json exists. Throws a message
   starting with "who" if anything is wrong.
   Returns { categoryDir, imagesDir, manifestPath }.
----------------------------------------------------------- */
function prepareCategoryFolder(rootDir, category, who) {
  assertDirectoryExists(rootDir, who + ": root folder missing: " + rootDir);

  const categoryDir = path.join(rootDir, category);
  assertDirectoryExists(categoryDir, who + ": category dir missing: " + categoryDir);

  const imagesDir = path.join(categoryDir, "images");
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }
  assertDirectoryExists(imagesDir, who + ": images dir missing: " + imagesDir);

  const manifestPath = path.join(categoryDir, "manifest.json");
  assertFileExists(manifestPath, who + ": manifest missing: " + manifestPath);

  return { categoryDir, imagesDir, manifestPath };
} // end prepareCategoryFolder


/* -----------------------------------------------------------
   ensurePatternCategory(name)

   Makes patterns/<name> if it is missing: the folder, its images/
   folder, an empty manifest.json, and the name in
   patterns/directoryRegistry.json. Does nothing to a folder that is
   already there. Returns true when it made the folder.
----------------------------------------------------------- */
function ensurePatternCategory(name) {
  assertSimpleName(name, "ensurePatternCategory: name");
  const patternsDir = path.resolve("./patterns");
  assertDirectoryExists(patternsDir, "ensurePatternCategory: patterns folder missing: " + patternsDir);

  const categoryDir = path.join(patternsDir, name);
  const made = !fs.existsSync(categoryDir);
  if (made) fs.mkdirSync(path.join(categoryDir, "images"), { recursive: true });

  const manifestPath = path.join(categoryDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) writeJsonFileSync(manifestPath, []);

  // Listed in the registry, so the Patterns list shows it while it is empty.
  const registryPath = path.join(patternsDir, "directoryRegistry.json");
  const registry = fs.existsSync(registryPath) ? readJsonFileSync(registryPath) : [];
  if (Array.isArray(registry) && !registry.includes(name)) {
    registry.push(name);
    writeJsonFileSync(registryPath, registry);
  }
  return made;
} // end ensurePatternCategory


/* ===========================================================
   TASK: newCategory (TP13, Barry 9 December)

   Payload:  { library, name }
     library  one of NEW_CATEGORY_LIBRARIES (Figures and Templates make
              their categories with Save As)
     name     the new category: a folder name, refused if it cannot be a
              file name on Windows (as Save As refuses) or if a category of
              that name is there already, whatever its capitals (Windows
              does not tell case apart)
   Makes <library>/<name> with an empty manifest.json and an images/
   folder, and adds the name to <library>/directoryRegistry.json so it has
   a place in the order. For Draw it also makes the Patterns folder of the
   same name (every Draw category has one). The lists only show a category
   once it has an item.
   Returns:  { request, status: "ok", library, name, alsoPatterns }
=========================================================== */
export const NEW_CATEGORY_LIBRARIES = ["patterns", "gallery/Scripts", "gallery/Ideabook", "gallery/Patterns",
                                       "drawRegistry", "utilities/Tools", "utilities/Lab"];

/* newCategory: create a category after checking the requested library and name. */
export async function newCategory(payload = {}) {
  const { library, name } = payload;
  if (!NEW_CATEGORY_LIBRARIES.includes(library)) {
    throw new RequestError("newCategory: library must be one of " + NEW_CATEGORY_LIBRARIES.join(", "));
  }
  assertFileName(name, "newCategory: name");
  const root = path.resolve("./" + library);
  assertDirectoryExists(root, "newCategory: library folder missing: " + root);
  const taken = fs.readdirSync(root, { withFileTypes: true })
    .some((d) => d.isDirectory() && d.name.toLowerCase() === name.toLowerCase());
  if (taken) throw new RequestError("newCategory: there is already a category called " + name);

  // A Draw category holds <key>.js files and a <key>/ folder per object, so
  // it gets no images/ folder; the other libraries keep pictures there.
  const categoryDir = path.join(root, name);
  fs.mkdirSync(library === "drawRegistry" ? categoryDir : path.join(categoryDir, "images"), { recursive: true });
  writeJsonFileSync(path.join(categoryDir, "manifest.json"), []);

  const registryPath = path.join(root, "directoryRegistry.json");
  const registry = fs.existsSync(registryPath) ? readJsonFileSync(registryPath) : [];
  if (Array.isArray(registry) && !registry.includes(name)) {
    registry.push(name);
    writeJsonFileSync(registryPath, registry);
  }

  const alsoPatterns = library === "drawRegistry" ? ensurePatternCategory(name) : false;
  return { request: "newCategory", status: "ok", library, name, alsoPatterns };
} // end newCategory


/* ===========================================================
   TASK: ensurePatternCategories

   Payload:  { categories: ["curves", "shapes", ...] }   Draw's categories
   Returns:  { request, status: "ok", created: [names made now] }
=========================================================== */
export async function ensurePatternCategories(payload = {}) {
  const categories = payload.categories;
  if (!Array.isArray(categories)) {
    throw new RequestError("ensurePatternCategories: categories must be an array of names");
  }
  const created = [];
  for (const name of categories) {
    if (ensurePatternCategory(name)) created.push(name);
  }
  return { request: "ensurePatternCategories", status: "ok", created };
} // end ensurePatternCategories


/* -----------------------------------------------------------
   appendManifestEntry(manifestPath, entry, who)

   Adds one entry to the end of a manifest (a JSON array).
   Returns the index of the new entry.
----------------------------------------------------------- */
function appendManifestEntry(manifestPath, entry, who) {
  const manifest = readJsonFileSync(manifestPath);
  if (!Array.isArray(manifest)) {
    throw new Error(who + ": manifest must be an array: " + manifestPath);
  }
  manifest.push(entry);
  writeJsonFileSync(manifestPath, manifest);
  return manifest.length - 1;
} // end appendManifestEntry



/* ===========================================================
   TASK: addPatternScripts  (AUGMENTED)

   Adds support for Gallery Scripts in addition to Patterns.

   NEW BEHAVIOR
   ------------
   In addition to scanning ./patterns


/* ===========================================================
   TASK: writePatternThumbnail

   DESCRIPTION
   -----------
   Writes a PNG thumbnail provided by the browser (200x200 since the category lists show pictures; any size is accepted).

   Payload:
     {
       category  : "<category>",
       filename  : "<base filename>",
       pngBase64 : "<base64 png bytes>"
     }

   Output path:
     ./patterns/<category>/images/thumb_<filename>.png

   =========================================================== */

export async function writePatternThumbnail(payload = {}) {

  const category  = payload.category;
  const filename  = payload.filename;
  const pngBase64 = payload.pngBase64;

  /* ---- validate payload ---- */
  assertSimpleName(category, "writePatternThumbnail: category");

  assertSimpleName(filename, "writePatternThumbnail: filename");

  if (typeof pngBase64 !== "string" || pngBase64.trim() === "") {
    throw new Error("writePatternThumbnail: pngBase64 missing or invalid");
  }

  /* ---- validate patterns root ---- */
  const patternsRoot = path.resolve("./patterns");
  assertDirectoryExists(
    patternsRoot,
    "writePatternThumbnail: patterns root missing: " + patternsRoot
  );

  /* ---- validate category directory ---- */
  const categoryDir = path.join(patternsRoot, category);
  assertDirectoryExists(
    categoryDir,
    "writePatternThumbnail: category dir missing: " + categoryDir
  );

  /* ---- ensure images dir exists ---- */
  const imagesDir = path.join(categoryDir, "images");

  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  assertDirectoryExists(
    imagesDir,
    "writePatternThumbnail: images dir not a directory: " + imagesDir
  );

  /* ---- write thumbnail file (force overwrite) ---- */
  const outName = "thumb_" + filename + ".png";
  const outPath = path.join(imagesDir, outName);

  const buf = decodeBase64(pngBase64, "writePatternThumbnail: pngBase64");
  writeFileAtomicSync(outPath, buf);

  assertFileExists(outPath, "writePatternThumbnail: write failed: " + outPath);

  /* ---- report ---- */
  return {
    request: "writePatternThumbnail",
    status: "ok",
    category,
    filename,
    outPath
  };

} // end writePatternThumbnail


/* ===========================================================
   TASK: writeHelpFile  (CREATE OR OVERWRITE)

   DESCRIPTION
   -----------
   Writes Help HTML back to disk. Creates the file if missing.

   Payload:
     {
       helpPath : "/help/<tab>/<name>.html"   // rooted path from UI
       html     : "<full html text>"         // full file contents to write
     }

   Rules:
     - Path is restricted to ./help (fail-fast)
     - Parent directory must exist (fail-fast)
     - File is written with overwrite semantics (create or replace)
=========================================================== */
export async function writeHelpFile(payload = {}) {

  if (!payload) throw new Error("writeHelpFile: payload missing");

  const helpPathInput = payload.helpPath;
  const html          = payload.html;

  if (typeof helpPathInput !== "string" || helpPathInput.trim() === "") {
    throw new Error("writeHelpFile: helpPath missing/invalid");
  }

  if (typeof html !== "string") {
    throw new Error("writeHelpFile: html missing/invalid");
  }

  const helpRoot = path.resolve("./help");

  // Resolve rooted UI path safely inside ./help
  let rel = String(helpPathInput);
  if (rel.startsWith("/")) rel = rel.slice(1);

  const abs = path.resolve(rel);

  if (abs === helpRoot || !isInside(helpRoot, abs)) {
    throw new RequestError("writeHelpFile: path escapes ./help: " + abs);
  }

  // Parent directory MUST exist (fail-fast, no silent mkdirs)
  const parentDir = path.dirname(abs);
  assertDirectoryExists(parentDir, "writeHelpFile: parent dir missing: " + parentDir);

  // Write file (create or overwrite)
  writeFileAtomicSync(abs, html, "utf8");

  // Verify write succeeded
  assertFileExists(abs, "writeHelpFile: write failed: " + abs);

  return {
    request: "writeHelpFile",
    status: "ok",
    helpPath: helpPathInput
  };

} // end writeHelpFile


/* ===========================================================
   TASK: writeGalleryPatternPng

   DESCRIPTION
   -----------
   Writes TWO PNGs provided by the browser into:

     ./gallery/Patterns/<category>/
     ./gallery/Patterns/<category>/images/

   Files:
     <idName><timestamp>.png
     images/thumb_<idName><timestamp>.png

   ALSO UPDATES MANIFEST
   ---------------------
   Updates:
     ./gallery/Patterns/<category>/manifest.json

   Adds a new entry:
     {
       filename: "<baseName>",                 // no extension
       path:     "<category>/<pngName>",       // matches Gallery model
       title:    "<pngName>",                  // placeholder title
       status:   "new"
     }

   Payload:
     {
       category      : "<category>",        // ex: "circles"
       idName        : "<drawRegistryId>",  // ex: "ellipse"
       pngBase64     : "<base64 png bytes>",
       thumbBase64   : "<base64 png bytes>"
     }
=========================================================== */

export async function writeGalleryPatternPng(payload = {}) {

  const category    = payload.category;
  const idName      = payload.idName;
  const pngBase64   = payload.pngBase64;
  const thumbBase64 = payload.thumbBase64;

  assertSimpleName(category, "writeGalleryPatternPng: category");

  assertSimpleName(idName, "writeGalleryPatternPng: idName");

  if (typeof pngBase64 !== "string" || pngBase64.trim() === "") {
    throw new Error("writeGalleryPatternPng: pngBase64 missing or invalid");
  }

  if (typeof thumbBase64 !== "string" || thumbBase64.trim() === "") {
    throw new Error("writeGalleryPatternPng: thumbBase64 missing or invalid");
  }

  const { categoryDir, imagesDir, manifestPath } = prepareCategoryFolder(
    path.join(path.resolve("./gallery"), "Patterns"), category, "writeGalleryPatternPng");

  const png   = decodeBase64(pngBase64, "writeGalleryPatternPng: pngBase64");
  const thumb = decodeBase64(thumbBase64, "writeGalleryPatternPng: thumbBase64");
  const base  = freeStamp(String(idName).trim(), (n) => [path.join(categoryDir, n + ".png")]);

  const pngName   = base + ".png";
  const thumbName = "thumb_" + base + ".png";

  const pngPath   = path.join(categoryDir, pngName);
  const thumbPath = path.join(imagesDir, thumbName);

  writeFileAtomicSync(pngPath, png);
  assertFileExists(pngPath, "writeGalleryPatternPng: write failed: " + pngPath);

  writeFileAtomicSync(thumbPath, thumb);
  assertFileExists(thumbPath, "writeGalleryPatternPng: write failed: " + thumbPath);

  const entryPath = category + "/" + pngName;
  const manifestIndexAdded = appendManifestEntry(manifestPath, {
    filename: base,
    path:     entryPath,
    title:    pngName,
    status:   "new"
  }, "writeGalleryPatternPng");

  return {
    request: "writeGalleryPatternPng",
    status: "ok",
    category,
    idName,
    stamp: base.slice(String(idName).trim().length),
    filenameBase: base,
    pngPath,
    thumbPath,
    manifestPath,
    manifestIndexAdded
  };

} // end writeGalleryPatternPng


/* ===========================================================
   TASK: writePatternFromDrawRegistry

   DESCRIPTION
   -----------
   Writes:
     ./patterns/<category>/<idName><timestamp>.js
     ./patterns/<category>/images/thumb_<idName><timestamp>.png

   ALSO UPDATES MANIFEST
   ---------------------
   Updates:
     ./patterns/<category>/manifest.json

   Adds a new entry (Patterns model: local filename path):
     {
       filename: "<baseName>",        // no extension
       path:     "<jsName>",          // local filename inside category folder
       title:    "<jsName>",          // placeholder title
       status:   "new"
     }

   Payload:
     {
       category    : "<category>",        // ex: "fundamental"
       idName      : "<drawRegistryId>",  // ex: "parabola"
       scriptText  : "<full js file text>",
       thumbBase64 : "<base64 png bytes>" // already sized in UI (your choice)
     }
=========================================================== */

/*************************************************************
   writePatternFromDrawRegistry(spec)
   -----------------------------------------------------------
   UI worker for "Create Pattern" (Draw tab).

   Responsibilities:
     1) Validate spec + canvas
     2) Build pattern script text
     3) Convert canvas to PNG base64 + 50x50 thumb base64
     4) Dispatch Node request: writePatternFromDrawRegistry
     5) Force manifest refresh (same pattern as archive/edit/png)
     6) Display a clear completion message

   Expected spec:
     {
       category : "<patterns category>",
       idName   : "<drawRegistry id>",
       entry    : <drawRegistry entry object>,
       parameters : <current parameters object>,
       canvas   : HTMLCanvasElement
     }
*************************************************************/

/*************************************************************
   writePatternFromDrawRegistry(spec)
   -----------------------------------------------------------
   UI worker for "Create Pattern" (Draw tab).

   IMPORTANT:
   - The Node service error you are seeing ("entry missing/invalid")
     is NOT about the drawRegistry entry object.
     It means the NODE handler expects a manifest entry object named
     payload.entry, and we were not sending it.

   This function sends BOTH:
     - payload.entry      (manifest entry object)
     - payload.scriptText (the JS file text)

   Expected spec:
     {
       category    : "<patterns category>",
       idName      : "<drawRegistry id>",
       title       : "<optional title override>",
       canvas      : HTMLCanvasElement
     }
*************************************************************/

/*************************************************************
   writePatternFromDrawRegistry(spec)
   -----------------------------------------------------------
   UI worker for "Create Pattern" (Draw tab).

   IMPORTANT:
   - The Node service error you are seeing ("entry missing/invalid")
     is NOT about the drawRegistry entry object.
     It means the NODE handler expects a manifest entry object named
     payload.entry, and we were not sending it.

   This function sends BOTH:
     - payload.entry      (manifest entry object)
     - payload.scriptText (the JS file text)

   Expected spec:
     {
       category    : "<patterns category>",
       idName      : "<drawRegistry id>",
       title       : "<optional title override>",
       canvas      : HTMLCanvasElement
     }
*************************************************************/


/* ===========================================================
   TASK: writePatternFromDrawRegistry

   Payload:
     {
       category    : "<category>",
       idName      : "<drawRegistryId>",
       scriptText  : "<full js file text>",
       thumbBase64 : "<base64 png bytes>"
     }

   Writes:
     ./patterns/<category>/<idName><stamp>.js
     ./patterns/<category>/images/thumb_<idName><stamp>.png

   Updates:
     ./patterns/<category>/manifest.json
=========================================================== */
export async function writePatternFromDrawRegistry(payload = {}) {

  const category    = payload.category;
  const idName      = payload.idName;
  const scriptText  = payload.scriptText;
  const thumbBase64 = payload.thumbBase64;

  assertSimpleName(category, "writePatternFromDrawRegistry: category");

  assertSimpleName(idName, "writePatternFromDrawRegistry: idName");

  if (typeof scriptText !== "string" || scriptText.trim() === "") {
    throw new Error("writePatternFromDrawRegistry: scriptText missing/invalid");
  }

  if (typeof thumbBase64 !== "string" || thumbBase64.trim() === "") {
    throw new Error("writePatternFromDrawRegistry: thumbBase64 missing/invalid");
  }

  // A Draw category always has a Patterns folder of the same name.
  ensurePatternCategory(category);
  const { categoryDir, imagesDir, manifestPath } = prepareCategoryFolder(
    path.resolve("./patterns"), category, "writePatternFromDrawRegistry");

  const thumb = decodeBase64(thumbBase64, "writePatternFromDrawRegistry: thumbBase64");
  const base  = freeStamp(String(idName).trim(), (n) => [path.join(categoryDir, n + ".js")]);

  const jsName    = base + ".js";
  const thumbName = "thumb_" + base + ".png";

  const scriptPath = path.join(categoryDir, jsName);
  const thumbPath  = path.join(imagesDir, thumbName);

  writeFileAtomicSync(scriptPath, scriptText, "utf8");
  assertFileExists(scriptPath, "writePatternFromDrawRegistry: write failed: " + scriptPath);

  writeFileAtomicSync(thumbPath, thumb);
  assertFileExists(thumbPath, "writePatternFromDrawRegistry: write failed: " + thumbPath);

  const manifestIndexAdded = appendManifestEntry(manifestPath, {
    filename: base,
    path:     jsName,    // Patterns model: local filename within category folder
    title:    jsName,    // placeholder title (your documented rule)
    status:   "new"
  }, "writePatternFromDrawRegistry");

  return {
    request: "writePatternFromDrawRegistry",
    status: "ok",
    category,
    idName,
    stamp: base.slice(String(idName).trim().length),
    filenameBase: base,
    scriptPath,
    thumbPath,
    manifestPath,
    manifestIndexAdded
  };

} // end writePatternFromDrawRegistry
