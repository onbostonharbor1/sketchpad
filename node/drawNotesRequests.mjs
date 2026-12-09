/* ===========================================================
   drawNotesRequests.mjs  (Node.js)
   -----------------------------------------------------------
   TASK: setDrawObjectNote -- one note on one Draw object, written into
   its category's manifest (8 December 2026).

   Each Draw category folder has a manifest.json of notes on its objects
   (drawRegistry/<category>/manifest.json; drawRegistryPaths.mjs): an
   array of { filename, path: "<key>.js", title, status, ... }. Most of
   it is only notes, as in every other manifest. One field changes what
   the app does:
     notInFigures  true: the object is left out of Figures' Insert
                   Object and Insert... lists ("Do not use in Figures",
                   Draw Commands). A figure that already uses it still
                   opens and draws.

   Payload: { key, field, value }
     key    the registry key ("parabola"); its file is <key>.js
     field  "notInFigures" (the only field this request writes)
     value  true or false
   An object with no entry yet gets one. Returns { status: "ok", entry }.
   =========================================================== */

import fs   from "fs";
import path from "path";
import { RequestError, assertSimpleName } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync } from "./serviceFileHelpers.mjs";
import { drawRegistryRoot, drawObjectCategory } from "./drawRegistryPaths.mjs";

const FIELDS = new Set(["notInFigures"]);

/* setDrawObjectNote: the request (see the header). */
export async function setDrawObjectNote(payload = {}) {
  const { key, field, value } = payload;
  assertSimpleName(key, "setDrawObjectNote: key");
  if (!FIELDS.has(field)) throw new RequestError("setDrawObjectNote: field must be one of " + [...FIELDS].join(", "));
  if (typeof value !== "boolean") throw new RequestError("setDrawObjectNote: value must be true or false");

  const category = drawObjectCategory(key);
  if (!category) throw new RequestError("setDrawObjectNote: no Draw object " + key);
  const manifestPath = path.join(drawRegistryRoot(), category, "manifest.json");
  const notes = fs.existsSync(manifestPath) ? readJsonFileSync(manifestPath) : [];
  if (!Array.isArray(notes)) throw new RequestError("setDrawObjectNote: " + category + "/manifest.json is not a list");

  let entry = notes.find((e) => e && e.path === key + ".js");
  if (!entry) {
    entry = { filename: key, path: key + ".js", title: key, status: "" };
    notes.push(entry);
  }
  if (value) entry[field] = true;
  else delete entry[field];            // false is the same as not there
  writeJsonFileSync(manifestPath, notes);
  return { request: "setDrawObjectNote", status: "ok", entry };
} // end setDrawObjectNote

// end drawNotesRequests.mjs
