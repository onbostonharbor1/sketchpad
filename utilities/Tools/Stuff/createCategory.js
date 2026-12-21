/* ===========================================================
   createCategory.js  - Utilities/Tools/Stuff script (runPattern)
   -----------------------------------------------------------
   PURPOSE
   -------
   Utilities > Tools > Stuff > Create Category (Barry, 10 December).
   Asks for the library and the name of a new category, then makes the
   category's folder with the same newCategory request that Save As uses
   (node/writerRequests.mjs). A category shows in the lists once it has
   its first item. For Draw the Patterns folder of the same name is made
   too.
=========================================================== */

import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

const LIBRARIES = [
  { value: "patterns",          label: "Patterns" },
  { value: "gallery/Scripts",   label: "Gallery > Scripts" },
  { value: "gallery/Ideabook",  label: "Gallery > Ideabook" },
  { value: "gallery/Patterns",  label: "Gallery > Patterns" },
  { value: "drawRegistry",      label: "Draw" },
  { value: "utilities/Tools",   label: "Utilities > Tools" },
  { value: "utilities/Lab",     label: "Utilities > Lab" }
];

export async function runPattern() {
  const menu = LIBRARIES.map((lib, i) => (i + 1) + " " + lib.label).join("\n");
  const pick = window.prompt("Which library does the new category go in?\n\n" + menu + "\n\nType its number:", "");
  if (pick === null) return;
  const lib = LIBRARIES[Number(pick) - 1];
  if (!lib) { showNotice("Not created. Type a number from the list."); return; }
  const name = window.prompt("Name of the new category in " + lib.label + ":", "");
  if (name === null || name.trim() === "") return;
  try {
    const { nodeDispatch } = await import("/ui/nodeLayer.js");
    const reply = await nodeDispatch("newCategory", { library: lib.value, name: name.trim() });
    showNotice("Created. It will appear when it has its first item." +
                 (reply.alsoPatterns ? "\nPatterns has a folder of the same name too." : ""), "news");
    const { manifest } = await import("/ui/manifest.js");
    manifest.clearCache();
  } catch (err) {
    showNotice("Not created.\n\n" + err.message);
  }
} // end runPattern
