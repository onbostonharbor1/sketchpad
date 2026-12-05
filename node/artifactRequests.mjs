/* node/artifactRequests.mjs
   ============================================================
   Node service -- flattened artifacts (2026-12-04)
   ============================================================
   A flattened artifact is a template Barry makes in a figure with
   caption > Flatten into artifact... (ui/figures/figureFlatten.js): the
   figure's lines, stored as one shape. Each is a JSON file in
   utilities/artifacts/flat/, named from its title. The page reads them
   all for Template... > Artifacts and Utilities > Artifacts.

   (Vite reloads the page only for code under utilities/artifacts/, a
   .js file, so writing one of these does not lose the open figures;
   vite.config.js.)

   Requests:
     • writeFlatArtifact   { title, data }  writes <safe title>.json
                           Returns { request, status, file, replaced }
     • listFlatArtifacts   {}               every file, read
                           Returns { request, status, items: [{ file, data }] }
   ============================================================ */

import fs from "fs";
import path from "path";
import { RequestError, assertSimpleName } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync } from "./serviceFileHelpers.mjs";

const FLAT_DIR = path.resolve("./utilities/artifacts/flat");


/* fileNameFor: a title made safe as a file name: letters, digits, - and
   _ kept, anything else becomes _. "Bisected box" gives "Bisected_box.json". */
function fileNameFor(title) {
  const base = title.trim().replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  if (!base) throw new RequestError("writeFlatArtifact: the title has no letters or digits: " + title);
  return base + ".json";
} // end fileNameFor


/* writeFlatArtifact: writes one flattened artifact as utilities/artifacts/flat/<safe title>.json. */
export async function writeFlatArtifact(payload = {}) {
  const title = assertSimpleName(payload.title, "writeFlatArtifact: title");
  const data  = payload.data;
  if (!data || !Array.isArray(data.segments) || !data.segments.length) {
    throw new RequestError("writeFlatArtifact: data.segments must be a non-empty list");
  }
  fs.mkdirSync(FLAT_DIR, { recursive: true });
  const file     = fileNameFor(title);
  const filePath = path.join(FLAT_DIR, file);
  const replaced = fs.existsSync(filePath);
  writeJsonFileSync(filePath, { ...data, title });
  return { request: "writeFlatArtifact", status: "ok", file, replaced };
} // end writeFlatArtifact


/* listFlatArtifacts: every flattened artifact, read; a damaged file is named with its error. */
export async function listFlatArtifacts() {
  if (!fs.existsSync(FLAT_DIR)) return { request: "listFlatArtifacts", status: "ok", items: [] };
  const items = [];
  for (const file of fs.readdirSync(FLAT_DIR).sort()) {
    if (!file.endsWith(".json")) continue;
    try {
      items.push({ file, data: readJsonFileSync(path.join(FLAT_DIR, file)) });
    } catch (err) {
      items.push({ file, error: String(err.message || err) });   // the page names a damaged file
    }
  }
  return { request: "listFlatArtifacts", status: "ok", items };
} // end listFlatArtifacts

// end artifactRequests.mjs
