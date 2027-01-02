/* ============================================================
   trimGuide.mjs  (Node.js)       npm run guide:trim
   ------------------------------------------------------------
   Takes out of docs/CHECKING_GUIDE.html every entry whose ids are no longer on a "Changes to check"
   line of home/checklist.md. Run it after lines have been removed from the checklist (checked off
   or dropped), so that `npm run check:guide` (which the push gate runs) finds no guide entry
   "in the guide, not on the checklist". It is the same rule as checkGuide.mjs, applied.

   An entry is its <h3> heading and the lines after it, up to the next <h2> or <h3>. An entry headed
   "(no id)" is left alone (checkGuide.mjs matches those to the checklist by count), and so is an entry
   with any id still on the checklist. Line endings (LF or CRLF) are kept as they are. It prints the
   ids it took out, and changes nothing when there are none.
   ============================================================ */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GUIDE = path.join(ROOT, "docs", "CHECKING_GUIDE.html");


/* checklistIds: every id on a "Changes to check" line of the checklist text, as a Set. */
function checklistIds(text) {
  const ids = new Set();
  let inChecks = false;
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("## ")) inChecks = line.startsWith("## Changes to check");
    if (!inChecks || !line.startsWith("- [")) continue;
    const idPart = line.match(/\(([A-Za-z0-9\-, ]+)\)\s*$/);
    if (idPart) idPart[1].split(",").forEach((id) => ids.add(id.trim()));
  }
  return ids;
} // end checklistIds


/* trim: the guide text without the entries whose ids are all off the checklist, and the ids taken out. */
function trim(guideText, keep) {
  const parts = guideText.split(/(\r?\n)/);            // lines and their line endings, alternating
  const out = [];
  const removed = [];
  let skipping = false;
  for (let i = 0; i < parts.length; i += 2) {
    const line = parts[i];
    const ending = parts[i + 1] ?? "";
    const head = line.match(/^<h3[^>]*>(.+?)\. (.+)<\/h3>$/);
    if (head) {
      const ids = head[1] === "(no id)" ? null : head[1].split(",").map((id) => id.trim());
      skipping = !!ids && !ids.some((id) => keep.has(id));
      if (skipping) removed.push(...ids);
    } else if (/^<h[23][ >]/.test(line)) {
      skipping = false;
    }
    if (!skipping) out.push(line, ending);
  }
  return { text: out.join(""), removed };
} // end trim


const keep = checklistIds(fs.readFileSync(path.join(ROOT, "home", "checklist.md"), "utf8"));
const { text, removed } = trim(fs.readFileSync(GUIDE, "utf8"), keep);
if (removed.length) {
  fs.writeFileSync(GUIDE, text);
  console.log("took out of the guide: " + removed.join(", "));
} else {
  console.log("the guide has no entry that is off the checklist");
}
