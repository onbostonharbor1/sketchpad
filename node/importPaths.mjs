/* node/importPaths.mjs
   ===========================================================
   Import paths when a script moves (29 December 2026, worklist items 246 and 247)
   ===========================================================
   A script file may be imported by other scripts with a relative path ("./joinedParabsBand.js"), and may
   import files with relative paths itself ("./repulsion.js"). When the file moves to another folder those
   paths stop pointing at the right place and the page fails to load ("Failed to resolve import").

   Only relative paths matter ("./x.js" and "../y/x.js"). Paths that begin with a slash ("/draw/drawUtilities.js")
   are from the project root and never change.

   What this file does, for a move of one or more files (each { from, to }, absolute paths):
     planImportEdits(moves)     works out the new text of every file whose relative imports would break:
                                the moved files themselves and every file that imports a moved file.
                                Nothing is written. Returns [{ file, text, original }]: file is where the
                                text is to be written once the move is done, original is the text now.
     writeImportEdits(edits)    writes those texts. Returns the list to hand to restoreImportEdits.
     restoreImportEdits(done)   puts the old texts back, if a later step failed.
     findImporters(file)        the files that import this one by a relative path (for Archive or Delete,
                                which must refuse while another script needs the file).

   Exports:
     planImportEdits(moves)
     writeImportEdits(edits)
     restoreImportEdits(done)
     findImporters(file)
   ===========================================================*/

import fs from "fs";
import path from "path";

// Folders that are not searched for scripts.
const SKIP_DIRS = new Set(["node_modules", ".git", "archive", "dist", "dist-static", "public", ".vite"]);

// A relative path in an import: import x from "./a.js"; import "./a.js"; import("./a.js"); export * from "./a.js".
const RELATIVE_IMPORT = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"'\n]*)\2/g;


/* allScripts: every .js and .mjs file of the project, as absolute paths. */
function allScripts() {
  const found = [];
  const root = path.resolve(".");
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
      } else if (/\.m?js$/.test(entry.name)) {
        found.push(full);
      }
    }
  };
  walk(root);
  return found;
} // end allScripts


/* resolveImport: the absolute path a relative import names, from the file that makes it. A path written without
   .js names the file with .js added. */
function resolveImport(fromFile, specifier) {
  const clean = specifier.split("?")[0];
  const base = path.resolve(path.dirname(fromFile), clean);
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  if (fs.existsSync(base + ".js")) return base + ".js";
  return base;
} // end resolveImport


/* newSpecifier: the relative import from newDir to target, written the way the old one was (with or without .js,
   with its ?query kept). */
function newSpecifier(newDir, target, oldSpecifier) {
  const query = oldSpecifier.includes("?") ? "?" + oldSpecifier.split("?")[1] : "";
  let wanted = path.relative(newDir, target).split(path.sep).join("/");
  if (!oldSpecifier.split("?")[0].endsWith(".js") && wanted.endsWith(".js")) wanted = wanted.slice(0, -3);
  if (!wanted.startsWith(".")) wanted = "./" + wanted;
  return wanted + query;
} // end newSpecifier


/* planImportEdits: see the header. The rule is the same for every file: each relative import is resolved from the
   file's old place to the file it names; the new text names that file's new place from the file's new place. */
export function planImportEdits(moves) {
  const newPlace = new Map(moves.map((move) => [path.resolve(move.from), path.resolve(move.to)]));
  const edits = [];

  for (const file of allScripts()) {
    const original = fs.readFileSync(file, "utf8");
    if (!original.includes("./")) continue;

    const where   = newPlace.get(file) || file;
    const newDir  = path.dirname(where);
    let changed   = false;

    const text = original.replace(RELATIVE_IMPORT, (whole, lead, quote, specifier) => {
      if (specifier.split("?")[0].endsWith("/")) return whole;     // the start of a path put together in the code: not a file
      const target    = resolveImport(file, specifier);
      const newTarget = newPlace.get(target) || target;
      if (where === file && newTarget === target) return whole;     // neither end moved: the path stays as written
      const wanted    = newSpecifier(newDir, newTarget, specifier);
      if (wanted === specifier) return whole;
      changed = true;
      return lead + quote + wanted + quote;
    });

    if (changed) edits.push({ file: where, text, original });
  }
  return edits;
} // end planImportEdits


/* writeImportEdits: writes the new texts. Returns what was written, with the old texts, for restoreImportEdits. */
export function writeImportEdits(edits) {
  const done = [];
  for (const edit of edits) {
    fs.writeFileSync(edit.file, edit.text);
    done.push(edit);
  }
  return done;
} // end writeImportEdits


/* restoreImportEdits: puts the old text back into every file written, last first. A file that is no longer where it
   was written (the move was undone) is looked for at its old place by the caller; here the path given is used. */
export function restoreImportEdits(done) {
  for (const edit of [...done].reverse()) {
    try {
      if (fs.existsSync(edit.file)) fs.writeFileSync(edit.file, edit.original);
    } catch (err) {
      console.error("importPaths: could not put back " + edit.file + ": " + err.message);
    }
  }
} // end restoreImportEdits


/* findImporters: the files (project-relative, with /) that import this file by a relative path. */
export function findImporters(file) {
  const wanted = path.resolve(file);
  const found = [];
  for (const other of allScripts()) {
    if (other === wanted) continue;
    const text = fs.readFileSync(other, "utf8");
    if (!text.includes("./")) continue;
    for (const match of text.matchAll(RELATIVE_IMPORT)) {
      if (resolveImport(other, match[3]) === wanted) {
        found.push(path.relative(path.resolve("."), other).split(path.sep).join("/"));
        break;
      }
    }
  }
  return found;
} // end findImporters
