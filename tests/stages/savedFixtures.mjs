/* tests/stages/savedFixtures.mjs
   ------------------------------------------------------------
   The saved figures and template that tests open by name, written into the repo for
   a test run and taken out again when it ends. The tests keep their own copies in
   fixtures/, so deleting or saving over a figure of Barry's does not break them
   (28 December: Build 628 and a catch-up commit had removed the ones they used).
   A file that is already on disk is left alone.

   Exports:
     installFixtures()
   ------------------------------------------------------------ */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

const FILES = [
  { fixture: "testTemplate.json",      target: "templates/test/test.json" },
  { fixture: "aContainer.json",        target: "figures/aConstainer/aContainer.json" },
  { fixture: "enclosedInEllipse.json", target: "figures/aConstainer/enclosedInEllipse.json" }
];


/* installFixtures: copies each fixture into place, and removes what it made when the process ends. */
export function installFixtures() {
  const made = [];
  for (const { fixture, target } of FILES) {
    const full = path.join(root, target);
    if (fs.existsSync(full)) continue;
    const folder = path.dirname(full);
    const newFolder = !fs.existsSync(folder);
    fs.mkdirSync(folder, { recursive: true });
    fs.copyFileSync(path.join(here, "fixtures", fixture), full);
    made.push({ full, folder, newFolder });
  }
  process.on("exit", () => {
    for (const { full, folder, newFolder } of made) {
      fs.rmSync(full, { force: true });
      if (newFolder) fs.rmSync(folder, { recursive: true, force: true });
    }
  });
} // end installFixtures
