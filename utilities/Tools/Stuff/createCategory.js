/* ===========================================================
   createCategory.js  - Utilities/Tools/Stuff script (runPattern)
   -----------------------------------------------------------
   PURPOSE
   -------
   Utilities > Tools > Stuff > Create Category (Barry, 10 December).
   Asks for the library and the name of a new category, in the two-line form
   Save As uses (askSaveAs, ui/figures/figureSaveDialog.js; 21 December: a
   list of the libraries and a Name line), then makes the
   category's folder with the same newCategory request that Save As uses
   (node/writerRequests.mjs). A category shows in the lists once it has
   its first item. For Draw the Patterns folder of the same name is made
   too.
=========================================================== */

import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { askSaveAs } from "/ui/figures/figureSaveDialog.js";

const LIBRARIES = [
  { value: "patterns",          label: "Patterns" },
  { value: "gallery/Scripts",   label: "Gallery > Scripts" },
  { value: "gallery/Ideabook",  label: "Gallery > Ideabook" },
  { value: "gallery/Patterns",  label: "Gallery > Patterns" },
  { value: "drawRegistry",      label: "Draw" },
  { value: "utilities/Tools",   label: "Utilities > Tools" },
  { value: "utilities/Lab",     label: "Utilities > Lab" }
];

/* runPattern: asks for the library and the category's name, then makes the category's folder. */
export async function runPattern() {
  const answer = await askSaveAs({
    heading:       "Create category",
    categories:    LIBRARIES.map((lib) => lib.label),
    category:      LIBRARIES[0].label,
    name:          "",
    categoryLabel: "Library",
    nameLabel:     "Category name",
    submitLabel:   "Create",
    nameMissing:   "Type a name for the new category.",
    allowNew:      false                                  // the libraries are fixed
  });
  if (!answer) return;
  const lib  = LIBRARIES.find((each) => each.label === answer.category);
  const name = answer.name;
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
