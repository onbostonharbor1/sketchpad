/* tests/labelWords.mjs
   ------------------------------------------------------------
   Words on the controls (worklist item 1, Barry, 19 December): the move sliders are "Move X"
   and "Move Y", never "Translate x", "Translate y", "Translate across" or "Translate down", in
   any source the app loads. Scans ui/, drawRegistry/, utilities/ and the Figures controls.
   Also checks the two new labels are present where they belong.

   Run: npm run -s test:labels
   ------------------------------------------------------------ */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = ["ui", "drawRegistry", "utilities", "draw", "classes", "help/Tutorials", "help/Overview"];
const BANNED = /Translate (x|y|across|down)\b/;
const failures = [];

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(js|mjs|html|md|json)$/.test(entry.name)) out.push(full);
  }
  return out;
}

let scanned = 0;
for (const sub of SCAN) {
  const dir = path.join(root, sub);
  if (!fs.existsSync(dir)) continue;
  for (const file of walk(dir, [])) {
    scanned++;
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (BANNED.test(line)) failures.push(`${path.relative(root, file)}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
}

const sealed = fs.readFileSync(path.join(root, "ui/figures/figureSealedControls.js"), "utf8");
const polygon = fs.readFileSync(path.join(root, "drawRegistry/shapes/polygon.js"), "utf8");
for (const [text, where] of [[`label: "Move X"`, "sealed controls"], [`label: "Move Y"`, "sealed controls"],
                             [`label: "Move X"`, "polygon"], [`label: "Move Y"`, "polygon"]]) {
  const src = where === "polygon" ? polygon : sealed;
  if (!src.includes(text)) failures.push(`${text} is missing from the ${where}`);
}

if (failures.length) {
  console.log("FAIL label words:");
  for (const f of failures) console.log("  " + f);
  process.exit(1);
}
console.log(`PASS: no "Translate x/y" labels in ${scanned} source and help files; Move X and Move Y are in place.`);
