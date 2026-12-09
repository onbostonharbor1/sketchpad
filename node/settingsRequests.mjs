/* ===========================================================
   settingsRequests.mjs  (Node.js)
   -----------------------------------------------------------
   TASKS: readSettings, writeSettings -- utilities/settings.json
   (S11, 8 December 2026).

   The file holds only the settings that have been changed from their
   defaults (the defaults are in ui/settings.js), grouped as on
   Utilities > Settings:
       { "Drawing": { "timeLimit": 3 }, "Undo": { "undoSteps": 100 } }
   It is in source control. A missing file means every setting is at its
   default.

   readSettings:  {}                 -> { status: "ok", settings }
   writeSettings: { settings }       -> { status: "ok" }  (replaces the file;
                                        an empty object removes nothing,
                                        it writes {})
   =========================================================== */

import fs   from "fs";
import path from "path";
import { RequestError } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync } from "./serviceFileHelpers.mjs";

const SETTINGS_FILE = path.resolve("./utilities/settings.json");

/* readSettings: the file's contents, or {} if there is none. */
export async function readSettings() {
  if (!fs.existsSync(SETTINGS_FILE)) return { request: "readSettings", status: "ok", settings: {} };
  const settings = readJsonFileSync(SETTINGS_FILE);
  return { request: "readSettings", status: "ok", settings: settings && typeof settings === "object" ? settings : {} };
} // end readSettings

/* writeSettings: replaces the file with the settings given (groups of key: value). */
export async function writeSettings(payload = {}) {
  const settings = payload.settings;
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    throw new RequestError("writeSettings: settings must be an object of groups");
  }
  for (const [group, values] of Object.entries(settings)) {
    if (!values || typeof values !== "object" || Array.isArray(values)) throw new RequestError("writeSettings: group " + group + " is not an object");
    for (const v of Object.values(values)) {
      if (!["number", "boolean", "string"].includes(typeof v) && v !== null) throw new RequestError("writeSettings: values must be numbers, true/false or text");
    }
  }
  writeJsonFileSync(SETTINGS_FILE, settings);
  return { request: "writeSettings", status: "ok" };
} // end writeSettings

// end settingsRequests.mjs
