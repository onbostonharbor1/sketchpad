/* ===========================================================
   secondaryRequests.mjs  (Node.js)
   -----------------------------------------------------------
   Requests for secondary objects (saved Draw settings): save, read, archive, and the
   two manifest listings.
   Called by the dispatcher in sketchpadService.mjs.
   =========================================================== */

import fs from "fs";
import path from "path";
import { assertSimpleName, RequestError } from "./safePaths.mjs";
import { readJsonFileSync, writeJsonFileSync, writeFileAtomicSync, decodeBase64, freeFileName } from "./serviceFileHelpers.mjs";
import { drawRegistryRoot, drawCategories, drawObjectDir } from "./drawRegistryPaths.mjs";


/* assertNotManifest: refuses the name of the folder's own list, with or without ".json". */
function assertNotManifest(name, label) {
  if (/^manifest(\.json)?$/i.test(name)) throw new RequestError(label + " is the folder's list of saved settings: " + name);
} // end assertNotManifest


/* ===========================================================
   TASK: saveSecondaryObject

   Saves one set of Draw settings (a secondary object) as JSON plus a
   thumbnail under drawRegistry/<category>/<primaryId>/ (drawObjectDir,
   drawRegistryPaths.mjs, since 8 December), and adds it to that
   folder's manifest. Also updates drawRegistry/directoryRegistry.json
   when it creates a new primaryId directory for the first time.
=========================================================== */

export async function saveSecondaryObject(payload = {}) {
  const primaryId   = payload.primaryId;
  const name        = payload.name;
  const jsonContent = payload.payload;
  const thumbBase64 = payload.thumbBase64;

  assertSimpleName(primaryId, "saveSecondaryObject: primaryId");
  assertSimpleName(name, "saveSecondaryObject: name");
  if (!jsonContent) throw new Error("saveSecondaryObject: payload (json) missing");
  if (!thumbBase64) throw new Error("saveSecondaryObject: thumbBase64 missing");
  assertNotManifest(name.trim(), "saveSecondaryObject: name");
  const thumbBytes = decodeBase64(thumbBase64, "saveSecondaryObject: thumbBase64");

  const registryRoot = drawRegistryRoot();
  const primaryDir   = drawObjectDir(primaryId);
  if (!primaryDir) throw new RequestError("saveSecondaryObject: no Draw object " + primaryId);

  // Check if this is a new primaryId (directory doesn't exist yet)
  const isNewPrimaryId = !fs.existsSync(primaryDir);

  if (isNewPrimaryId) {
    fs.mkdirSync(primaryDir, { recursive: true });
  }

  // Read the list before writing anything: a list that cannot be read is left alone, not replaced.
  const manifestPath = path.join(primaryDir, "manifest.json");
  let manifest = [];
  if (fs.existsSync(manifestPath)) {
    manifest = readJsonFileSync(manifestPath);
    if (!Array.isArray(manifest)) {
      throw new RequestError("saveSecondaryObject: " + primaryId + "/manifest.json is not a list; nothing was saved");
    }
  }

  const imagesDir = path.join(primaryDir, "images");
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  const safeName = name.trim();
  const jsonFilename = safeName.endsWith(".json") ? safeName : safeName + ".json";
  const jsonPath = path.join(primaryDir, jsonFilename);

  writeJsonFileSync(jsonPath, jsonContent);

  const thumbFilename = "thumb_" + safeName + ".png";
  const thumbPath = path.join(imagesDir, thumbFilename);
  writeFileAtomicSync(thumbPath, thumbBytes);

  // Update Manifest
  const entryIndex = manifest.findIndex(e => e.filename === safeName);
  const entry = {
    filename: safeName,
    path: jsonFilename,
    title: name,
    thumb: "images/" + thumbFilename
  };

  if (entryIndex >= 0) {
    manifest[entryIndex] = entry;
  } else {
    manifest.push(entry);
  }

  writeJsonFileSync(manifestPath, manifest);

  // *** NEW: Update directoryRegistry.json if this is a new primaryId ***
  if (isNewPrimaryId) {
    const directoryRegistryPath = path.join(registryRoot, "directoryRegistry.json");
    let directoryRegistry = [];

    // Load existing registry if it exists
    if (fs.existsSync(directoryRegistryPath)) {
      try {
        directoryRegistry = readJsonFileSync(directoryRegistryPath);
        if (!Array.isArray(directoryRegistry)) {
          console.warn("directoryRegistry.json is not an array, creating new one");
          directoryRegistry = [];
        }
      } catch (e) {
        console.warn("Error reading directoryRegistry.json, creating new one:", e.message);
        directoryRegistry = [];
      }
    }

    // Add primaryId if not already present
    if (!directoryRegistry.includes(primaryId)) {
      directoryRegistry.push(primaryId);
      // Sort alphabetically for consistency
      directoryRegistry.sort();
      writeJsonFileSync(directoryRegistryPath, directoryRegistry);
      console.log(`Added '${primaryId}' to directoryRegistry.json`);
    }
  }

  return {
    request: "saveSecondaryObject",
    status: "ok",
    primaryId,
    name,
    isNewPrimaryId // Include this info in response for debugging
  };
} // end saveSecondaryObject


/* ===========================================================
   TASK: archiveSecondaryObject
=========================================================== */
export async function archiveSecondaryObject(payload = {}) {
  const primaryId = payload.primaryId;
  const filename  = payload.filename;

  assertSimpleName(primaryId, "archiveSecondaryObject: primaryId");
  assertSimpleName(filename, "archiveSecondaryObject: filename");
  assertNotManifest(filename, "archiveSecondaryObject: filename");

  const primaryDir = drawObjectDir(primaryId);
  if (!primaryDir) throw new RequestError("archiveSecondaryObject: no Draw object " + primaryId);
  const srcPath = path.join(primaryDir, filename);

  if (!fs.existsSync(srcPath)) throw new Error("File not found: " + srcPath);

  const archiveDir = path.join(primaryDir, "archive");
  if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });

  // An earlier archived file of the same name is kept: the new one becomes
  // <name>_v2.<ext> (then _v3, ...).
  const archivedAs = freeFileName(archiveDir, filename);
  fs.renameSync(srcPath, path.join(archiveDir, archivedAs));

  const manifestPath = path.join(primaryDir, "manifest.json");
  if (fs.existsSync(manifestPath)) {
    let manifest = readJsonFileSync(manifestPath);
    if (Array.isArray(manifest)) {
      manifest = manifest.filter(e => e.path !== filename && e.filename !== filename);
      writeJsonFileSync(manifestPath, manifest);
    }
  }

  return { request: "archiveSecondaryObject", status: "ok", archivedAs };
} // end archiveSecondaryObject


/* ===========================================================
   TASK: deleteSecondaryObject  (30 November 2026)

   Deletes one saved setting for good: its JSON file, its thumbnail
   (images/thumb_<name>.png) and its manifest entry. Nothing goes to the
   archive (archiveSecondaryObject does that). When the last one goes, the
   manifest is an empty list, so getPrimaryObjectsWithSecondaries no longer
   names the object and its ">" button goes.

   Payload: { primaryId, filename }   filename is the JSON file, "name.json"
=========================================================== */
export async function deleteSecondaryObject(payload = {}) {
  const primaryId = payload.primaryId;
  const filename  = payload.filename;

  assertSimpleName(primaryId, "deleteSecondaryObject: primaryId");
  assertSimpleName(filename, "deleteSecondaryObject: filename");
  assertNotManifest(filename, "deleteSecondaryObject: filename");

  const primaryDir = drawObjectDir(primaryId);
  if (!primaryDir) throw new RequestError("deleteSecondaryObject: no Draw object " + primaryId);
  const jsonPath   = path.join(primaryDir, filename);
  if (!fs.existsSync(jsonPath)) throw new RequestError("deleteSecondaryObject: file not found: " + primaryId + "/" + filename);

  const baseName  = filename.replace(/\.json$/i, "");
  const thumbPath = path.join(primaryDir, "images", "thumb_" + baseName + ".png");

  fs.unlinkSync(jsonPath);
  if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);

  let remaining = 0;
  const manifestPath = path.join(primaryDir, "manifest.json");
  if (fs.existsSync(manifestPath)) {
    let manifest = readJsonFileSync(manifestPath);
    if (Array.isArray(manifest)) {
      manifest = manifest.filter((e) => e.path !== filename && e.filename !== baseName);
      writeJsonFileSync(manifestPath, manifest);
      remaining = manifest.length;
    }
  }

  return { request: "deleteSecondaryObject", status: "ok", remaining };
} // end deleteSecondaryObject


/* ===========================================================
   TASK: getSecondaryManifest
=========================================================== */
export async function getSecondaryManifest(payload = {}) {
  const primaryId = payload.primaryId;
  assertSimpleName(primaryId, "getSecondaryManifest: primaryId");

  const primaryDir   = drawObjectDir(primaryId);
  const manifestPath = path.join(primaryDir || "", "manifest.json");

  let manifest = [];
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = readJsonFileSync(manifestPath);
      if (!Array.isArray(manifest)) manifest = [];
    } catch { manifest = []; }
  }

  return {
    request: "getSecondaryManifest",
    status: "ok",
    primaryId,
    manifest
  };
} // end getSecondaryManifest


/* ===========================================================
   TASK: getPrimaryObjectsWithSecondaries
=========================================================== */
export async function getPrimaryObjectsWithSecondaries() {
  // Every folder under drawRegistry/ whose manifest.json lists at least one
  // saved setting. The folders themselves are read, not directoryRegistry.json:
  // that list gained a name only when Save created the folder, so an object
  // whose folder already existed (for its picture, images/) never got its
  // ">" button (30 November 2026).
  // Since 8 December the object folders are one level down, inside their
  // category folders (drawRegistryPaths.mjs).
  const registryRoot = drawRegistryRoot();
  const withSecondaries = [];
  for (const category of drawCategories()) {
    const categoryDir = path.join(registryRoot, category);
    for (const dirent of fs.readdirSync(categoryDir, { withFileTypes: true })) {
      if (!dirent.isDirectory()) continue;
      const manifestPath = path.join(categoryDir, dirent.name, "manifest.json");
      if (!fs.existsSync(manifestPath)) continue;
      try {
        const m = readJsonFileSync(manifestPath);
        if (Array.isArray(m) && m.length > 0) withSecondaries.push(dirent.name);
      } catch (error) {
        // The object is left out of the list, and the service's console says why, so a broken manifest is not hidden (23 December, review).
        console.error("getPrimaryObjectsWithSecondaries: cannot read " + manifestPath + ": " + error.message);
      }
    }
  }
  withSecondaries.sort();

  return {
    request: "getPrimaryObjectsWithSecondaries",
    status: "ok",
    ids: withSecondaries
  };
} // end getPrimaryObjectsWithSecondaries


/* ===========================================================
   TASK: readSecondaryObject
=========================================================== */
export async function readSecondaryObject(payload = {}) {
  const primaryId = payload.primaryId;
  const filename  = payload.filename;

  assertSimpleName(primaryId, "readSecondaryObject: primaryId");
  assertSimpleName(filename, "readSecondaryObject: filename");

  const primaryDir = drawObjectDir(primaryId);
  if (!primaryDir) throw new Error("readSecondaryObject: no Draw object " + primaryId);
  const filePath = path.join(primaryDir, filename);

  if (!fs.existsSync(filePath)) throw new Error("File not found: " + filePath);

  let content = null;
  try {
    content = readJsonFileSync(filePath);
  } catch {
    throw new Error("Failed to parse JSON: " + filePath);
  }

  return {
      request: "readSecondaryObject",
      status: "ok",
      content
  };
} // end readSecondaryObject
