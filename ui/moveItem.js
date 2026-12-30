/* ui/moveItem.js
   ============================================================
   Move to category (28 December 2026, worklist item 233)
   ============================================================
   Role:
     The caption menu's Move to category... item for Patterns and the three Gallery areas. It asks which
     category the item should go to (the Save As dialog, figureSaveDialog.js, with the name line hidden:
     the item keeps its name), makes the category first if a new one was typed, and asks the Node service
     to move the item (request moveItem, node/moveRequests.mjs: the file, its thumbnail, its help page or
     hint script, and its manifest entries). Then the lists are read again and the item is shown in its
     new category. Figures are not moved this way.

   Exports:
     moveItemToCategory(info, basedir)    info is the caption menu's; basedir is "patterns" or "gallery/<Area>"
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { askSaveAs } from "/ui/figures/figureSaveDialog.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { syncSystemStateAfterRebuild } from "/ui/rebuildSync.js";
import { showNotice } from "/ui/notice.js";
import { uiState } from "/ui/uiState.js";


/* baseName: the last part of a path, after / or \. */
function baseName(text) {
  return String(text || "").split(/[\\/]/).pop();
} // end baseName


/* placeInList: where the item with this file name is in a category's list (0 when it is not found). */
function placeInList(list, filename) {
  const wanted = baseName(filename);
  const stem   = wanted.replace(/\.[^.]*$/, "");
  const found  = list.findIndex((entry) => baseName(entry.path) === wanted || entry.filename === stem || entry.filename === wanted);
  return found < 0 ? 0 : found;
} // end placeInList


/* showMoved: shows the item in its new category. Patterns shows it at once; Gallery is started again at it. */
async function showMoved(info, basedir, toCategory) {
  await manifest.get(basedir);
  const list  = manifest.getCategoryMap(basedir)[toCategory] || [];
  const index = placeInList(list, info.filename);

  if (basedir === "patterns") {
    uiState.patterns.activeCategory = toCategory;
    uiState.patterns.activeItem     = index;
    uiState.patterns.saved = { view: "pattern", activeCategory: toCategory, activeItem: index };
    const { restorePatternsTab } = await import("/ui/patterns/patterns.js");
    await restorePatternsTab();
    return;
  }

  sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify({
    view: "results", domain: info.domain, category: toCategory, index
  }));
  window.location.reload();
} // end showMoved


/* moveItemToCategory: asks where to, moves the item, shows it there. A refusal (the name is taken in the target) is
   shown as a notice and nothing has changed. */
export async function moveItemToCategory(info, basedir) {

  await manifest.get(basedir);
  // The list of categories is alphabetical (worklist item 245).
  const others = manifest.getRegistry(basedir)
    .filter((name) => name !== info.category)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

  const answer = await askSaveAs({
    heading:       "Move to category",
    categories:    others,
    category:      others[0] || "",
    categoryLabel: "Move " + (info.title || info.filename) + " to",
    submitLabel:   "Move",
    askName:       false
  });
  if (!answer) return;

  const toCategory = answer.category;
  if (!others.includes(toCategory)) {
    await nodeDispatch("newCategory", { library: basedir, name: toCategory });
  }

  const result = await nodeDispatch("moveItem", { manifestPath: info.manifestPath, filename: baseName(info.filename), toCategory });
  if (!result || result.status !== "ok") {
    showNotice("Not moved: " + (result && result.error ? result.error : "the Node service gave no answer."), "trouble");
    return;
  }

  await syncSystemStateAfterRebuild();
  await showMoved(info, basedir, toCategory);

} // end moveItemToCategory

// end moveItem.js
