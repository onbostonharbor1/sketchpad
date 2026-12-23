/* ui/patterns/patternCategories.js
   ============================================================
   Patterns categories follow Draw
   ============================================================
   Every Draw category has a Patterns folder of the same name, so
   Draw > Save as Pattern always has somewhere to write (Barry,
   2026-12-02: a category added in Draw adds one in Patterns).

   At start-up (main.js) this collects the categories of every object
   in the draw registry and asks the Node service to make any Patterns
   folder that is missing (request ensurePatternCategories,
   node/writerRequests.mjs). A folder made this way is empty and is
   listed in Patterns at once.

   If the Node service is not running, the request fails like every
   other file request and the error bar says so.

   Exports:
     drawCategories(registry)         the distinct categories, in registry order
     ensurePatternCategoriesForDraw() the start-up request
   ============================================================ */

import { nodeDispatch } from "/ui/nodeLayer.js";
import { reportError }  from "/ui/errorReport.js";
import { debugLog }     from "/ui/debugLog.js";


/* drawCategories: the distinct, non-empty category names of the draw
   registry's objects, in the order they first appear. */
export function drawCategories(registry) {
  const names = [];
  for (const entry of Object.values(registry || {})) {
    if (entry?.artifact || entry?.template) continue;      // artifacts and templates have no Patterns category
    const name = typeof entry?.category === "string" ? entry.category.trim() : "";
    if (name !== "" && !names.includes(name)) names.push(name);
  }
  return names;
} // end drawCategories


/* ensurePatternCategoriesForDraw: asks the Node service to make the
   Patterns folders Draw's categories need. Returns the names it made. */
export async function ensurePatternCategoriesForDraw() {
  try {
    const answer = await nodeDispatch("ensurePatternCategories",
                                      { categories: drawCategories(window.drawRegistry) });
    if (answer.created && answer.created.length) {
      debugLog(() => "Patterns categories made for Draw: " + answer.created.join(", "));
    }
    return answer.created || [];
  } catch (err) {
    reportError("Start-up: Patterns categories for Draw", err);   // start-up is a choke point
    return [];
  }
} // end ensurePatternCategoriesForDraw

// end patternCategories.js
