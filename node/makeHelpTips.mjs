/* node/makeHelpTips.mjs
   ------------------------------------------------------------
   Makes help/tips.json, the text of the popups in the Tutorials (help/helpTips.js).
   Each function in docs/FUNCTIONS.html becomes an entry: its name, and for each place it is
   defined, the file with its line and the comment above the function. Run it after
   `npm run dictionary` (npm run help:builddocs does both). Nothing is edited by hand.

   Exports: none (a script: node node/makeHelpTips.mjs)
   ------------------------------------------------------------ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root      = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source    = path.join(root, "docs", "FUNCTIONS.html");
const target    = path.join(root, "help", "tips.json");
const MAX_PLACES = 3;                       // a name defined in many files lists the first few

/* readRows: the table rows of docs/FUNCTIONS.html as { name, where, what }. */
function readRows(text) {
  const rows = [];
  const decode = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  for (const line of text.split("\n")) {
    const match = /^<tr><td><code>([^<]+)<\/code><\/td><td>([^<]+)<\/td><td>(.*)<\/td><\/tr>$/.exec(line);
    if (!match) continue;
    rows.push({ name: decode(match[1]), where: match[2].trim(), what: decode(match[3]).trim() });
  }
  return rows;
} // end readRows

/* buildTips: one entry per name; { places: [{ where, what }] }. */
function buildTips(rows) {
  const tips = {};
  for (const row of rows) {
    if (!tips[row.name]) tips[row.name] = [];
    if (tips[row.name].length < MAX_PLACES) tips[row.name].push({ where: row.where, what: row.what });
  }
  return tips;
} // end buildTips

const rows = readRows(fs.readFileSync(source, "utf8"));
const tips = buildTips(rows);
fs.writeFileSync(target, JSON.stringify(tips) + "\n", "utf8");
console.log("help/tips.json: " + Object.keys(tips).length + " names from " + rows.length + " functions.");
