/* node/maintain_manifests.mjs

   Manifest maintenance for the Node service (run by Utilities > Rebuild & Validate, or with
   npm run build:home). Scans the Patterns, Gallery, Utilities, Figures and Draw registry trees,
   checks that each manifest.json entry still has its file, adds entries for new files, rewrites the
   Home list, and writes a manifestMaintenance_<date>.txt log in utilities/logfiles. The
   manifests are notes only (the lists come from the folders, node/libraryIndex.mjs), so a problem
   found is reported and nothing is changed because of it.

   SKETCHPAD_ROOT in the environment points a whole run at a scratch copy (used by tests).

   Exports: runManifestMaintenance, removeMissingManifestEntries (drops each entry whose file is
   missing, then checks again).
*/

console.log(">>> Script Loaded");

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeFileAtomicSync } from "./serviceFileHelpers.mjs";

// --- PATH SETUP ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// SKETCHPAD_ROOT lets a test point the whole run at a scratch copy; normally it is the folder above node/.
const PROJECT_ROOT = process.env.SKETCHPAD_ROOT ? path.resolve(process.env.SKETCHPAD_ROOT) : path.resolve(__dirname, "..");

const LOG_DIR   = path.join(PROJECT_ROOT, "utilities", "logfiles");
const HOME_DIR  = path.join(PROJECT_ROOT, "home");
const HOME_FILE = path.join(HOME_DIR, "manifest.json");

const GALLERY_DIR   = path.join(PROJECT_ROOT, "gallery");
const UTILITIES_DIR = path.join(PROJECT_ROOT, "utilities");
const FIGURES_DIR   = path.join(PROJECT_ROOT, "figures");
const PATTERNS_DIR  = path.join(PROJECT_ROOT, "patterns");
const DRAW_REGISTRY = path.join(PROJECT_ROOT, "drawRegistry");

/**
 * Main entry point for the maintenance script.
 * Coordinates scanning of all project domains, builds reports, and writes logs.
 */
export async function runManifestMaintenance() {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:]/g, "-").replace(/\..+/, "");
  const logName   = "manifestMaintenance_" + timestamp + ".txt";
  const logPath   = path.join(LOG_DIR, logName);

  const log = ["Manifest Maintenance Log - " + new Date().toString(), ""];
  const report = {
    request: "manifestMaintenance", status: "ok", logName, logPath,
    manifestsWritten: [], homeWritten: false,
    added: {}, broken: {},
    brokenFiles: [],      // problems found by checkManifestEntries(); nothing is changed because of them

    // NEW: better UI reporting
    addedFiles: [],
    removedFiles: [],

    drawRegistry: { scanned: 0, statusItems: 0 },
    drawRegistryStatus: [],
    homeCounts: { statusItems: 0, total: 0 }
  };

  try {
    await processPatterns(report, log);
    await processGalleryScripts(report, log);
    await processGalleryImages(report, log);
    await processUtilities(report, log);
    await processDrawRegistry(report, log);
    checkManifestEntries(report);

    // The summary goes at the top of the log, where the Home tab's alert reads it.
    log.splice(2, 0, ...summaryLines(report), "");

    const homeList = buildHomeListFromReport(report);

    report.homeCounts.statusItems = countStatusItems(homeList);
    report.homeCounts.total = homeList.length;

    if (!fs.existsSync(HOME_DIR)) fs.mkdirSync(HOME_DIR, { recursive: true });
    report.homeWritten = writeJsonIfChanged(HOME_FILE, homeList);

    fs.writeFileSync(logPath, log.join("\n"), "utf8");
    return report;
  } catch (err) {
    report.status = "error";
    log.push("\nFATAL ERROR:\n" + String(err.stack || err));
    fs.writeFileSync(logPath, log.join("\n"), "utf8");
    throw err;
  }
} // end runManifestMaintenance

/**
 * Scans the patterns directory and updates local manifest.json files.
 * Generates dummy thumbnails for new patterns if a master thumb exists.
 */
async function processPatterns(report, log) {
  if (!fs.existsSync(PATTERNS_DIR)) return;
  const categories = readJson(path.join(PATTERNS_DIR, "directoryRegistry.json"));
  const dummyThumb = path.join(PATTERNS_DIR, "thumb.png");

  for (const category of categories) {
    const catDir = path.join(PATTERNS_DIR, category);
    const manifestPath = path.join(catDir, "manifest.json");
    if (!fs.existsSync(manifestPath)) continue;

    const manifest = readJson(manifestPath);
    const byPath = new Set(manifest.map(e => e.path));
    const jsFiles = listFilesByExt(catDir, ".js", { exclude: ["manifest.json"] });

    for (const fileName of jsFiles) {
      if (byPath.has(fileName)) continue;

      const baseName = stripExt(fileName, ".js");
      manifest.push({ filename: baseName, path: fileName, title: fileName, status: "new" });

      // NEW: report exact file added
      report.addedFiles.push(`patterns/${category}/${fileName}`);

      if (fs.existsSync(dummyThumb)) ensurePatternDummyThumb(catDir, baseName, dummyThumb);
    }

    if (writeJsonIfChanged(manifestPath, manifest)) report.manifestsWritten.push(manifestPath);
  }
} // end processPatterns

/**
 * Scans the gallery/Scripts directory and updates local manifests.
 */
async function processGalleryScripts(report, log) {
  const scriptsRoot = path.join(GALLERY_DIR, "Scripts");
  if (!fs.existsSync(scriptsRoot)) return;
  const categories = readJson(path.join(scriptsRoot, "directoryRegistry.json"));

  for (const category of categories) {
    const catDir = path.join(scriptsRoot, category);
    const manifestPath = path.join(catDir, "manifest.json");
    if (!fs.existsSync(manifestPath)) continue;

    const manifest = readJson(manifestPath);
    const byPath = new Set(manifest.map(e => e.path));
    const jsFiles = listFilesByExt(catDir, ".js");

    for (const fileName of jsFiles) {
      if (byPath.has(fileName)) continue;

      manifest.push({ filename: stripExt(fileName, ".js"), path: fileName, title: fileName, status: "new" });

      // NEW: report exact file added
      report.addedFiles.push(`gallery/Scripts/${category}/${fileName}`);
    }

    if (writeJsonIfChanged(manifestPath, manifest)) report.manifestsWritten.push(manifestPath);
  }
} // end processGalleryScripts

/**
 * Scans Ideabook and Patterns domains in the gallery for image files.
 */
async function processGalleryImages(report, log) {
  if (!fs.existsSync(GALLERY_DIR)) return;
  for (const domain of ["Ideabook", "Patterns"]) {
    const domainDir = path.join(GALLERY_DIR, domain);
    if (!fs.existsSync(domainDir)) continue;
    const categories = readJson(path.join(domainDir, "directoryRegistry.json"));

    for (const category of categories) {
      const catDir = path.join(domainDir, category);
      const manifestPath = path.join(catDir, "manifest.json");
      if (!fs.existsSync(manifestPath)) continue;

      const manifest = readJson(manifestPath);
      const byPath = new Set(manifest.map(e => e.path));
      const diskImages = listImageFiles(catDir);

      for (const fileName of diskImages) {
        if (byPath.has(fileName)) continue;

        manifest.push({ filename: path.parse(fileName).name, path: fileName, title: fileName, status: "new" });

        // NEW: report exact file added
        report.addedFiles.push(`gallery/${domain}/${category}/${fileName}`);
      }

      if (writeJsonIfChanged(manifestPath, manifest)) report.manifestsWritten.push(manifestPath);
    }
  }
} // end processGalleryImages

/**
 * Scans Utilities/Tools and Utilities/Lab directories for script files.
 */
async function processUtilities(report, log) {
  for (const domain of ["Tools", "Lab"]) {
    const domainDir = path.join(UTILITIES_DIR, domain);
    if (!fs.existsSync(domainDir)) continue;
    const categories = readJson(path.join(domainDir, "directoryRegistry.json"));

    for (const category of categories) {
      const catDir = path.join(domainDir, category);
      const manifestPath = path.join(catDir, "manifest.json");
      if (!fs.existsSync(manifestPath)) continue;

      const manifest = readJson(manifestPath);
      const byPath = new Set(manifest.map(e => e.path));
      const jsFiles = listFilesByExt(catDir, ".js");

      for (const fileName of jsFiles) {
        if (byPath.has(fileName)) continue;

        manifest.push({ filename: stripExt(fileName, ".js"), path: fileName, title: fileName, status: "new" });

        // NEW: report exact file added
        report.addedFiles.push(`utilities/${domain}/${category}/${fileName}`);
      }

      if (writeJsonIfChanged(manifestPath, manifest)) report.manifestsWritten.push(manifestPath);
    }
  }
} // end processUtilities

/**
 * Looks for manifest entries that point at nothing, and categories that are listed but not there.
 * It only reports: a missing file may have been moved, renamed or deleted by mistake, and which
 * it was is for a person to decide. The problems are put in report.brokenFiles, and from there
 * at the top of the log (summaryLines) and in the Rebuild & Validate report.
 */
function checkManifestEntries(report) {

  const trees = [
    ["patterns"],
    ["gallery", "Scripts"], ["gallery", "Ideabook"], ["gallery", "Patterns"],
    ["utilities", "Tools"], ["utilities", "Lab"],
    ["figures"]
  ];

  for (const parts of trees) {
    const treeDir = path.join(PROJECT_ROOT, ...parts);
    const regPath = path.join(treeDir, "directoryRegistry.json");
    const label   = parts.join("/");
    if (!fs.existsSync(regPath)) continue;

    let categories;
    try { categories = readJson(regPath); } catch (err) {
      report.brokenFiles.push(label + ": directoryRegistry.json cannot be read (" + err.message + ")");
      continue;
    }
    if (!Array.isArray(categories)) { report.brokenFiles.push(label + ": directoryRegistry.json is not a list"); continue; }

    for (const category of categories) {
      const catDir       = path.join(treeDir, category);
      const manifestPath = path.join(catDir, "manifest.json");
      if (!fs.existsSync(catDir))       { report.brokenFiles.push(label + "/" + category + ": listed in directoryRegistry.json but the folder is missing"); continue; }
      if (!fs.existsSync(manifestPath)) { report.brokenFiles.push(label + "/" + category + ": the folder has no manifest.json"); continue; }

      let list;
      try { list = readJson(manifestPath); } catch (err) {
        report.brokenFiles.push(label + "/" + category + ": manifest.json cannot be read (" + err.message + ")");
        continue;
      }
      if (!Array.isArray(list)) { report.brokenFiles.push(label + "/" + category + ": manifest.json is not a list"); continue; }

      for (const entry of list) {
        if (!entry || typeof entry.path !== "string" || entry.path === "") {
          report.brokenFiles.push(label + "/" + category + ": an entry has no path (" + JSON.stringify(entry && (entry.title || entry.filename || entry)).slice(0, 60) + ")");
        } else if (!fs.existsSync(path.join(catDir, entry.path))) {
          report.brokenFiles.push(label + "/" + category + ": \"" + entry.path + "\" is listed in manifest.json but the file is missing");
        }
      }
    }
  }

} // end checkManifestEntries

/**
 * removeMissingManifestEntries: the repair that goes with checkManifestEntries. For every
 * manifest.json in the same trees, it drops each entry whose file is missing, writes the manifest
 * back only if something was dropped, then runs the whole check again so the Home notice clears.
 * Returns the new report with removedEntries (one line per entry dropped) added.
 */
export async function removeMissingManifestEntries() {

  const trees = [
    ["patterns"],
    ["gallery", "Scripts"], ["gallery", "Ideabook"], ["gallery", "Patterns"],
    ["utilities", "Tools"], ["utilities", "Lab"],
    ["figures"]
  ];
  const removedEntries = [];

  for (const parts of trees) {
    const treeDir = path.join(PROJECT_ROOT, ...parts);
    const regPath = path.join(treeDir, "directoryRegistry.json");
    if (!fs.existsSync(regPath)) continue;
    const categories = readJson(regPath);
    if (!Array.isArray(categories)) continue;

    for (const category of categories) {
      const catDir       = path.join(treeDir, category);
      const manifestPath = path.join(catDir, "manifest.json");
      if (!fs.existsSync(manifestPath)) continue;
      const list = readJson(manifestPath);
      if (!Array.isArray(list)) continue;

      const kept = list.filter((entry) => {
        const named   = entry && typeof entry.path === "string" && entry.path !== "";
        const missing = named && !fs.existsSync(path.join(catDir, entry.path));
        if (missing) removedEntries.push(parts.join("/") + "/" + category + ": " + entry.path);
        return !missing;
      });
      if (kept.length !== list.length) writeJsonIfChanged(manifestPath, kept);
    }
  }

  const report = await runManifestMaintenance();
  report.removedEntries = removedEntries;
  return report;

} // end removeMissingManifestEntries

/**
 * The lines that go at the top of the log: the problems, then the files added to manifests.
 * The Home tab reads the "PROBLEMS: n" line and the indented lines under it.
 */
function summaryLines(report) {
  const lines = ["PROBLEMS: " + report.brokenFiles.length];
  for (const b of report.brokenFiles) lines.push("  " + b);
  lines.push("ADDED: " + report.addedFiles.length);
  for (const a of report.addedFiles) lines.push("  " + a);
  return lines;
} // end summaryLines

/**
 * The Draw objects that have a status. Since 8 December each object's file
 * is drawRegistry/<category>/<key>.js and its status is in that category
 * folder's manifest.json (an entry { path: "<key>.js", title, status }),
 * not in the file.
 */
async function processDrawRegistry(report, log) {
  if (!fs.existsSync(DRAW_REGISTRY)) return;
  for (const category of fs.readdirSync(DRAW_REGISTRY, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    const dir   = path.join(DRAW_REGISTRY, category);
    const files = listFilesByExt(dir, ".js", {});
    if (!files.length) continue;
    report.drawRegistry.scanned += files.length;
    let notes = [];
    try { notes = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")); } catch { notes = []; }
    for (const entry of Array.isArray(notes) ? notes : []) {
      if (!entry || !entry.status || !files.includes(entry.path)) continue;
      const key = entry.path.replace(/\.js$/, "");
      report.drawRegistryStatus.push({
        file: entry.path, path: `/drawRegistry/${category}/${entry.path}`,
        title: entry.title || key, status: entry.status,
        sourceType: "drawRegistry", registryKey: key
      });
      report.drawRegistry.statusItems++;
    }
  }
} // end processDrawRegistry

/**
 * Aggregates all entries with a 'status' from local manifests into a single Home list.
 */
function buildHomeListFromReport(report) {
  const out = [];
  const manifestFiles = [];
  [PATTERNS_DIR, GALLERY_DIR, UTILITIES_DIR, FIGURES_DIR].forEach(r => {
    if (fs.existsSync(r)) walkFindManifestJson(r, manifestFiles);
  });

  for (const mf of manifestFiles) {
    const list = readJson(mf);
    if (!Array.isArray(list)) continue;
    list.filter(e => e.status).forEach(entry => {
      out.push({
        file: entry.filename || entry.file || "unknown",
        path: makeRootedPathFromManifest(mf.split(path.sep).join("/"), entry),
        title: entry.title || entry.filename || "Untitled",
        status: entry.status
      });
    });
  }
  report.drawRegistryStatus.forEach(e => out.push(e));

  out.sort((a, b) => String(a.title).toLowerCase().localeCompare(String(b.title).toLowerCase()));
  return out;
} // end buildHomeListFromReport

/**
 * Recursively searches a directory for manifest.json files.
 */
function walkFindManifestJson(absDir, out) {
  fs.readdirSync(absDir, { withFileTypes: true }).forEach(ent => {
    const full = path.join(absDir, ent.name);
    if (ent.isDirectory()) walkFindManifestJson(full, out);
    else if (ent.name === "manifest.json") out.push(full);
  });
} // end walkFindManifestJson

/**
 * Converts a filesystem path from a manifest entry into a browser-rooted web path.
 */
function makeRootedPathFromManifest(absManifestPosix, entry) {
  const rel = entry.path || entry.filename || entry.file;
  const projectRootPosix = PROJECT_ROOT.split(path.sep).join("/");
  return "/" + path.posix.relative(projectRootPosix, path.posix.join(path.posix.dirname(absManifestPosix), rel));
} // end makeRootedPathFromManifest

/**
 * Alphabetizes and stringifies JSON data. Writes to disk only if the content (or order) has changed.
 *
 * IMPORTANT:
 * This function MUST NOT mutate the input array, because callers may still be using
 * the same in-memory manifest object later in the maintenance run.
 */
function writeJsonIfChanged(filePath, data) {

  let outData = data;

  if (Array.isArray(data)) {

    // sort a COPY so we do not mutate the caller's array
    outData = [...data].sort((a, b) => {
      const tA = String(a.title || a.filename || a.file || "").toLowerCase();
      const tB = String(b.title || b.filename || b.file || "").toLowerCase();
      return tA.localeCompare(tB);
    });

  }

  const next = JSON.stringify(outData, null, 2) + "\n";

  if (fs.existsSync(filePath)) {
    const prev = fs.readFileSync(filePath, "utf8");
    if (prev === next) return false;
  }

  writeFileAtomicSync(filePath, next, "utf8");
  return true;

} // end writeJsonIfChanged

/**
 * Ensures a thumbnail image exists for a pattern by copying a dummy file.
 */
function ensurePatternDummyThumb(catDir, baseName, dummyThumbAbs) {
  const imgDir = path.join(catDir, "images");
  if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
  const out = path.join(imgDir, `thumb_${baseName}.png`);
  if (!fs.existsSync(out)) fs.copyFileSync(dummyThumbAbs, out);
} // end ensurePatternDummyThumb

/**
 * Synchronously reads and parses a JSON file.
 */
function readJson(p) { return JSON.parse(fs.readFileSync(p, "utf8")); } // end readJson

/**
 * Lists files in a directory that match a specific extension, with exclusion support.
 */
function listFilesByExt(dir, ext, opts = {}) {
  const exclude = opts.exclude || [];
  return fs.readdirSync(dir).filter(f => f.endsWith(ext) && !exclude.includes(f));
} // end listFilesByExt

/**
 * Lists image files in a directory based on standard web extensions.
 */
function listImageFiles(dir) {
  return fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
} // end listImageFiles

/**
 * Removes the specified extension from a string.
 */
function stripExt(name, ext) { return name.endsWith(ext) ? name.slice(0, -ext.length) : name; } // end stripExt

/**
 * Counts entries in an array that have a defined status property.
 */
function countStatusItems(l) { return l.filter(e => e.status).length; } // end countStatusItems

// Run the check when this file is started from the command line (sketchpad.bat, `npm run build:home`).
// When another file imports it (the Node service does), nothing runs: the service calls
// runManifestMaintenance() only when the app asks for a rebuild.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runManifestMaintenance()
    .then(report => {
      const n = report.manifestsWritten.length;
      const home = report.homeWritten ? "yes" : "no";
      console.log(`>>> SUCCESS: ${report.homeCounts.total} items sorted. manifestsWritten=${n} homeWritten=${home}`);
    })
    .catch(err => { console.error("!!! FAILED", err); process.exit(1); });
}
