/* ===========================================================
   drawRegistryPaths.mjs  (Node.js)
   -----------------------------------------------------------
   Where a Draw object's files are (8 December 2026). Each object's file
   sits in a folder named for its Draw category:

       drawRegistry/<category>/<key>.js        the object
       drawRegistry/<category>/<key>/          its pictures (images/) and
                                               saved settings (*.json,
                                               manifest.json)
       drawRegistry/<category>/manifest.json   notes on the category's
                                               objects (title, status,
                                               "Do not use in Figures")

   The category is the folder; nothing else records it. These helpers find
   an object's folder from its key by looking for <key>.js in each
   category folder, so a file moved to another category is found there.

   Exports:
     drawRegistryRoot()          the drawRegistry folder
     drawCategories()            the category folder names, sorted
     drawObjectCategory(key)     the category folder holding <key>.js, or null
     drawObjectDir(key)          drawRegistry/<category>/<key> (made by the
                                 caller if missing), or null if no <key>.js
   =========================================================== */

import fs   from "fs";
import path from "path";
import { assertSimpleName } from "./safePaths.mjs";

/* drawRegistryRoot: the drawRegistry folder. */
export function drawRegistryRoot() {
  return path.resolve("./drawRegistry");
} // end drawRegistryRoot

/* drawCategories: every category folder (a folder holding at least one .js file), sorted. */
export function drawCategories() {
  const root = drawRegistryRoot();
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.readdirSync(path.join(root, d.name)).some((f) => f.endsWith(".js")))
    .map((d) => d.name)
    .sort();
} // end drawCategories

/* drawObjectCategory: the category folder holding <key>.js, or null. */
export function drawObjectCategory(key) {
  assertSimpleName(key, "drawObjectCategory: key");   // a key comes from the browser: no folders in it (23 December, review)
  const root = drawRegistryRoot();
  for (const category of drawCategories()) {
    if (fs.existsSync(path.join(root, category, key + ".js"))) return category;
  }
  return null;
} // end drawObjectCategory

/* drawObjectDir: drawRegistry/<category>/<key>, or null if the object has no file. */
export function drawObjectDir(key) {
  const category = drawObjectCategory(key);
  return category ? path.join(drawRegistryRoot(), category, key) : null;
} // end drawObjectDir

// end drawRegistryPaths.mjs
