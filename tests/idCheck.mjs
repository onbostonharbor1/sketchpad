// tests/idCheck.mjs
// Checks that every id the code looks up with document.getElementById("literal")
// exists in index.html, or is on the list of ids that code creates itself.
// index.html is the single source of truth for page structure; an id that is in
// neither place is a bug or an undocumented region.
//
// Run: npm run check:ids
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
// The Help browser is its own page, help/browser.html, with its own script ui/helpBrowser.js; its ids are that page's, not index.html's.
const helpBrowserHtml = fs.readFileSync(path.join(root, "help", "browser.html"), "utf8");
for (const m of helpBrowserHtml.matchAll(/\bid="([^"]+)"/g)) htmlIds.add(m[1]);

// Ids that code creates. Keep in step with "Built by code" in index.html.
const builtByCode = new Set([
  "sharedCanvas",         // draw/drawState.js
  "ideabookRunScript",    // ui/caption.js extraButtons (Ideabook Run script)
]);

// Known problems, listed so the check stays green but they are not forgotten.
const knownProblems = {
  // id: "what is wrong and why it is left"
};

const skipDirs = new Set(["node_modules", "dist", "dist-static", ".git", "help", "public", "archive", "tests"]);
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".js") || e.name.endsWith(".mjs")) files.push(p);
  }
})(root);

// An id also counts as "created by code" when some source file writes it as id="..." inside an HTML
// string, assigns it with .id = "...", or passes it first to one of the builders that make an element
// with that id: button("...") (Figures' Commands panel), toolKey("...") and showTickBox("...") (the
// keys, rows and Show box, ui/toolKeys.js, ui/figures/figures.js). Those are the dialogs and panels that modules
// build; the listing below is for the ids with no source at all.
const createdInCode = new Map();   // id -> first file that creates it
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  for (const m of text.matchAll(/\bid\s*=\s*\\?["']([A-Za-z][\w-]*)\\?["']|\.id\s*=\s*["']([^"']+)["']|\b(?:button|toolKey|toolRow|wordKey|showTickBox)\(\s*["']([A-Za-z][\w-]*)["']/g)) {
    const id = m[1] || m[2] || m[3];
    if (!createdInCode.has(id)) createdInCode.set(id, path.relative(root, f));
  }
}

// Every region in ui/regions.js must be written in index.html.
const regionIds = [...fs.readFileSync(path.join(root, "ui/regions.js"), "utf8").matchAll(/\bid:\s*"([^"]+)"/g)].map(m => m[1]);
const missingRegions = regionIds.filter(id => !htmlIds.has(id));
if (regionIds.length === 0) { console.log("no region ids found in ui/regions.js"); process.exit(1); }
for (const id of missingRegions) console.log("region in ui/regions.js is not in index.html: " + id);

const unknown = new Map();   // id -> [file:line]
for (const f of files) {
  const lines = fs.readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;   // comment line
    for (const m of line.matchAll(/getElementById\(\s*["']([^"']+)["']\s*\)/g)) {
      const id = m[1];
      // Control ids are built as "<tab id>-<parameter name>", for example tab-tools-width.
      if (id.startsWith("tab-")) continue;
      if (htmlIds.has(id) || builtByCode.has(id) || createdInCode.has(id)) continue;
      if (!unknown.has(id)) unknown.set(id, []);
      unknown.get(id).push(path.relative(root, f) + ":" + (i + 1));
    }
  });
}

const newProblems = [...unknown.keys()].filter(id => !(id in knownProblems));
for (const id of Object.keys(knownProblems)) {
  if (unknown.has(id)) console.log("known problem: " + id + ": " + knownProblems[id]);
}
if (newProblems.length === 0 && missingRegions.length === 0) {
  console.log("id check: every looked-up id is in index.html, on the built-by-code list, or created by a module (" + createdInCode.size + " such ids)");
} else {
  console.log("id check: " + newProblems.length + " id(s) are looked up but not in index.html, the built-by-code list, or any module:");
  for (const id of newProblems) { const where = unknown.get(id); console.log("  " + id + "   " + where.slice(0, 3).join(", ") + (where.length > 3 ? " (+" + (where.length - 3) + ")" : "")); }
  process.exit(1);
}
if (missingRegions.length > 0) process.exit(1);
