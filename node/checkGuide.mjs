/* ============================================================
   checkGuide.mjs  (Node.js)       npm run check:guide
   ------------------------------------------------------------
   Compares home/checklist.md with docs/CHECKING_GUIDE.html. The guide is
   only for the checklist's items, so:
     - every id on a "Changes to check" line of the checklist has an entry
       in the guide (a heading "### ID, ID. Title");
     - every id in a guide heading is on the checklist;
     - the checklist lines with no id are matched by guide headings
       "### (no id). Title", one for one;
     - every source file named between backticks after "Code:" in the guide exists.
   Prints each difference and exits with 1 if there are any.
   The "To add" and "Later" sections of the checklist are not checks and
   are left out.
   ============================================================ */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");


/* checklistChecks: the lines of the "Changes to check" sections, as { text, ids }. */
function checklistChecks(text) {
  const checks = [];
  let inChecks = false;
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("## ")) inChecks = line.startsWith("## Changes to check");
    if (!inChecks || !line.startsWith("- [")) continue;
    const idPart = line.match(/\(([A-Za-z0-9\-, ]+)\)\s*$/);
    const ids = idPart ? idPart[1].split(",").map((id) => id.trim()) : [];
    checks.push({ text: line.slice(6, 70), ids });
  }
  return checks;
} // end checklistChecks


/* guideEntries: the "<h3>ids. Title</h3>" headings of the guide, as { ids, code }. */
function guideEntries(text) {
  const entries = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const head = line.match(/^<h3[^>]*>(.+?)\. (.+)<\/h3>$/);
    if (head) {
      current = { ids: head[1] === "(no id)" ? [] : head[1].split(",").map((id) => id.trim()), noId: head[1] === "(no id)", code: "" };
      entries.push(current);
    } else if (current && line.startsWith("<p><strong>Code:</strong>")) {
      current.code = line;
    }
  }
  return entries;
} // end guideEntries


/* check: the differences, one sentence each. */
function check() {
  const problems = [];
  const checks  = checklistChecks(fs.readFileSync(path.join(ROOT, "home", "checklist.md"), "utf8"));
  const entries = guideEntries(fs.readFileSync(path.join(ROOT, "docs", "CHECKING_GUIDE.html"), "utf8"));

  const checklistIds = new Set(checks.flatMap((c) => c.ids));
  const guideIds     = new Set(entries.flatMap((e) => e.ids));
  for (const id of checklistIds) if (!guideIds.has(id)) problems.push("on the checklist, not in the guide: " + id);
  for (const id of guideIds) if (!checklistIds.has(id)) problems.push("in the guide, not on the checklist: " + id);

  const checklistWithoutId = checks.filter((c) => c.ids.length === 0);
  const guideWithoutId     = entries.filter((e) => e.noId);
  if (checklistWithoutId.length !== guideWithoutId.length) {
    problems.push("checklist lines with no id: " + checklistWithoutId.length + ", guide entries \"(no id)\": " + guideWithoutId.length +
                  " (" + checklistWithoutId.map((c) => '"' + c.text + '"').join("; ") + ")");
  }

  for (const entry of entries) {
    for (const quoted of entry.code.match(/<code>[^<]+<\/code>/g) || []) {          // a file is named inside <code>
      const file = quoted.slice(6, -7);
      if (/\/.*\.(js|mjs|md|html)$/.test(file) && !fs.existsSync(path.join(ROOT, file))) problems.push("the guide names a file that is not there: " + file);
    }
  }
  return problems;
} // end check


const problems = check();
console.log(problems.length ? problems.join("\n") : "checking guide and checklist agree");
process.exit(problems.length ? 1 : 0);
