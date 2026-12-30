/* node/moveRequests.mjs
   ===========================================================
   Request: moveItem (28 December 2026, worklist item 233)
   ===========================================================
   Moves one item of a library to another category of the same library: the file really moves to the other
   category's folder, with everything that belongs to the item. Called by the dispatcher in sketchpadService.mjs.

   Libraries: patterns, gallery/Scripts, gallery/Ideabook, gallery/Patterns. Figures are not moved this way.

   What belongs to an item (ownedFiles below):
     every library   the item file, <category>/<name>.<ext>
                     its thumbnail, <category>/images/thumb_<name>.png
     gallery/Scripts its help page, help/gallery/Scripts/<category>/<file>.html
                     (help/manifest.json is made again when a page moved)
     gallery/Ideabook its hint script, <category>/scripts/<name with & , # ? % + ; written as _>.js
   and its entry (title, status, scrapbook) in the two categories' manifest.json, and its line in
   home/manifest.json when that has one.

   Relative import paths (worklist items 246 and 247, ./importPaths.mjs): a moved script's own "./" and "../"
   imports, and the imports other scripts make of it, are rewritten in the same step, so nothing stops working.

   Nothing is changed unless every step can be done: a name already used in the target category refuses the
   request first; a step that fails after others are done puts every file and manifest back as it was.

   Exports:
     moveItem(payload)
   ===========================================================*/

import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { RequestError, assertSimpleName } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync } from "./serviceFileHelpers.mjs";
import { planImportEdits, writeImportEdits, restoreImportEdits } from "./importPaths.mjs";

// The libraries that can move an item, by the folder they live in.
const MOVE_LIBRARIES = ["patterns", "gallery/Scripts", "gallery/Ideabook", "gallery/Patterns"];


/* ideabookScriptName: an image's hint script name: the characters a URL treats specially written as _ (the same
   rule as ideabookScriptName in ui/gallery/galleryResults.js). */
function ideabookScriptName(base) {
  return String(base).replace(/[&,#?%+;]/g, "_");
} // end ideabookScriptName


/* ownedFiles: the files that belong to an item, as { from, to } absolute paths, for a move from fromDir to toDir
   in the library. Only files that exist are listed. */
function ownedFiles(library, category, toCategory, filename, fromDir, toDir) {
  const base  = path.parse(filename).name;
  const files = [{ from: path.join(fromDir, filename), to: path.join(toDir, filename) }];

  const thumb = "thumb_" + base + ".png";
  files.push({ from: path.join(fromDir, "images", thumb), to: path.join(toDir, "images", thumb) });

  if (library === "gallery/Scripts") {
    const page = filename + ".html";
    files.push({
      from: path.resolve("./help/gallery/Scripts", category, page),
      to:   path.resolve("./help/gallery/Scripts", toCategory, page)
    });
  }
  if (library === "gallery/Ideabook") {
    const hint = ideabookScriptName(base) + ".js";
    files.push({ from: path.join(fromDir, "scripts", hint), to: path.join(toDir, "scripts", hint) });
  }
  return files.filter((file) => fs.existsSync(file.from));
} // end ownedFiles


/* entryNamesFile: true when a manifest entry is the item with this file name. */
function entryNamesFile(entry, filename) {
  if (!entry || typeof entry !== "object") return false;
  const base = path.parse(filename).name;
  const entryPath = typeof entry.path === "string" ? path.posix.basename(entry.path.replace(/\\/g, "/")) : "";
  if (entryPath) return entryPath === filename;
  return entry.filename === base;
} // end entryNamesFile


/* undoMoves: puts back the files already moved, last first. */
function undoMoves(done) {
  for (const step of [...done].reverse()) {
    try { fs.renameSync(step.to, step.from); } catch (err) { console.error("moveItem: could not put back " + step.to + ": " + err.message); }
  }
} // end undoMoves


/* moveItem: payload { manifestPath: "/<library>/<category>/manifest.json", filename, toCategory }. Returns
   { request, status: "ok", library, category, toCategory, filename, moved: [the files moved] }. */
export async function moveItem(payload = {}) {
  const { manifestPath, filename, toCategory } = payload;
  if (typeof manifestPath !== "string" || manifestPath.trim() === "") throw new RequestError("moveItem: manifestPath missing");
  assertSimpleName(filename, "moveItem: filename");
  assertSimpleName(toCategory, "moveItem: toCategory");
  if (filename.toLowerCase() === "manifest.json") throw new RequestError("moveItem: a manifest is not an item");

  // The library and category from the manifest's place: /<library>/<category>/manifest.json.
  const rooted = manifestPath.replace(/\\/g, "/").replace(/^\//, "");
  const library = MOVE_LIBRARIES.find((name) => rooted.startsWith(name + "/"));
  if (!library) throw new RequestError("moveItem: library must be one of " + MOVE_LIBRARIES.join(", "));
  const parts = rooted.slice(library.length + 1).split("/");
  if (parts.length !== 2 || parts[1] !== "manifest.json") throw new RequestError("moveItem: manifestPath must be /" + library + "/<category>/manifest.json");
  const category = assertSimpleName(parts[0], "moveItem: category");
  if (category === toCategory) throw new RequestError("moveItem: the item is in " + toCategory + " already");

  const libraryDir = path.resolve("./" + library);
  const fromDir    = path.join(libraryDir, category);
  const toDir      = path.join(libraryDir, toCategory);
  if (!fs.existsSync(path.join(fromDir, filename))) throw new RequestError("moveItem: file not found: " + path.join(fromDir, filename), 404);
  if (!fs.existsSync(toDir) || !fs.statSync(toDir).isDirectory()) throw new RequestError("moveItem: there is no category called " + toCategory);

  // Refuse before anything moves if any of the item's files would land on a file already there.
  const files = ownedFiles(library, category, toCategory, filename, fromDir, toDir);
  const taken = files.filter((file) => fs.existsSync(file.to)).map((file) => path.basename(file.to));
  if (taken.length) throw new RequestError("moveItem: " + toCategory + " already has " + taken.join(", ") + ". Rename one of them first.");

  // The new manifests, worked out before anything moves.
  const fromManifest = path.join(fromDir, "manifest.json");
  const toManifest   = path.join(toDir, "manifest.json");
  const fromRaw = fs.existsSync(fromManifest) ? fs.readFileSync(fromManifest, "utf8") : null;
  const toRaw   = fs.existsSync(toManifest)   ? fs.readFileSync(toManifest, "utf8")   : null;
  const fromList = fromRaw ? JSON.parse(fromRaw) : [];
  const toList   = toRaw   ? JSON.parse(toRaw)   : [];
  if (!Array.isArray(fromList) || !Array.isArray(toList)) throw new RequestError("moveItem: a manifest is not a list");
  const entry = fromList.find((candidate) => entryNamesFile(candidate, filename)) || null;
  const newFromList = fromList.filter((candidate) => candidate !== entry);
  const newToList   = entry ? [...toList, entry] : toList;

  // The import paths that the move would break, worked out before anything moves.
  const importEdits = planImportEdits(files.filter((file) => /\.m?js$/.test(file.from)));

  // The files, then the import paths, then the manifests; any failure puts everything back.
  const done = [];
  let editsDone = [];
  try {
    for (const file of files) {
      fs.mkdirSync(path.dirname(file.to), { recursive: true });
      fs.renameSync(file.from, file.to);
      done.push(file);
    }
    editsDone = writeImportEdits(importEdits);
    if (entry) {
      writeJsonFileSync(toManifest, newToList);
      try {
        writeJsonFileSync(fromManifest, newFromList);
      } catch (err) {
        if (toRaw !== null) fs.writeFileSync(toManifest, toRaw);
        throw err;
      }
    }
  } catch (err) {
    restoreImportEdits(editsDone);
    undoMoves(done);
    throw err;
  }

  // Home's mirror of the item's place, if it keeps one (a failure here leaves the move done: the lists come from the folders).
  try {
    const homePath = path.resolve("./home/manifest.json");
    if (fs.existsSync(homePath)) {
      const home = readJsonFileSync(homePath);
      const was  = "/" + library + "/" + category + "/" + filename;
      const now  = "/" + library + "/" + toCategory + "/" + filename;
      let changed = false;
      for (const line of home) {
        if (line && line.path === was) { line.path = now; changed = true; }
      }
      if (changed) writeJsonFileSync(homePath, home);
    }
  } catch (err) {
    console.error("moveItem: home manifest not updated: " + err.message);
  }

  // The Help browser's list, when a help page moved.
  if (files.some((file) => file.from.includes(path.sep + "help" + path.sep))) {
    try { execFileSync(process.execPath, [path.resolve("./node/generateHelpManifest.mjs")], { stdio: "ignore" }); }
    catch (err) { console.error("moveItem: help manifest not made again: " + err.message); }
  }

  return { request: "moveItem", status: "ok", library, category, toCategory, filename, moved: files.map((file) => path.relative(path.resolve("."), file.to).split(path.sep).join("/")),
    importsRewritten: importEdits.map((edit) => path.relative(path.resolve("."), edit.file).split(path.sep).join("/")) };
} // end moveItem
