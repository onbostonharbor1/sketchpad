/* recentAll.js
   ------------------------------------------------------------
   The items opened in any tab, newest first, for Home's Recent list (worklist item 276, Barry 1 January 2027).
   Each tab that opens an item from a list (Draw, Figures, Gallery scripts, Patterns, and Home's own items) calls
   noteOpened where it opens the item; Home reads the list with readOpened and shows it as its Recent.
   The list is kept in the browser's storage, so it lasts from one session to the next.
   (The Recent list that a category page keeps for itself, ui/categories.js, is separate.)

   An entry is { tab, key, name, thumb }:
     tab   - the tab that opens it: "draw", "figures", "gallery", "patterns" or "home"
     key   - the item's lasting id in that tab (its badge key where it has one)
     name  - what the card shows when there is no picture
     thumb - the picture's path, or "" for none

   Exports:
     noteOpened(tab, key, name, thumb)
     readOpened()
   ------------------------------------------------------------ */

const STORAGE_KEY = "sketchpad.recent.all";
const COUNT       = 6;        // how many Recent keeps, as the category pages' Recent does (Barry's BR1)


/* readOpened: the entries kept, newest first; none when nothing is kept or storage is off. */
export function readOpened() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(list)) return [];
    return list.filter((entry) => entry && typeof entry.tab === "string" && typeof entry.key === "string");
  } catch {
    return [];
  }
} // end readOpened


/* noteOpened: puts an opened item first in the list, keeping COUNT. An item already there moves to the front. */
export function noteOpened(tab, key, name, thumb) {
  if (!tab || !key) return;
  const others = readOpened().filter((entry) => !(entry.tab === tab && entry.key === key));
  const entry  = { tab, key, name: String(name || key), thumb: thumb || "" };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...others].slice(0, COUNT)));
  } catch {
    // Storage switched off: browsing still works, without Recent.
  }
} // end noteOpened
