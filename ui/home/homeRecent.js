/* homeRecent.js
   ============================================================
   Home Tab -- the Recent list of the items opened in any tab
   ============================================================
   Role:
     Makes the cards of Home's Recent from the list every tab keeps (ui/recentAll.js, worklist item 276, Barry
     1 January 2027). A click on a card opens the item in its own tab, as a click on the same item in that tab's
     own list does: Draw, Figures, Gallery scripts and Patterns are launched through uiState.launch (the request
     their init reads); Home's own items do what their card in Home's list does.

   Architectural rules:
     * Does NOT read Home's manifest. The frames come from homeNav.js.
     * Does NOT switch tabs itself. homeNav.js hands in launchTab.

   Exports:
     homeRecentItems(entries, frames, launchTab)
   ============================================================ */

import { uiState } from "/ui/uiState.js";


/* homeRecentItems: the category items (name, thumb, onClick) for the entries kept, newest first. frames are
   Home's own frames (an item of Home's is opened by its own card's click); launchTab(tabKey) switches to the tab
   and returns at once. An entry whose Home item is gone is left out. */
export function homeRecentItems(entries, frames, launchTab) {

  const homeItems = new Map();
  for (const frame of frames) {
    for (const item of frame.items) {
      if (item.badgeKey) homeItems.set(item.badgeKey, item);
    }
  }

  const items = [];
  for (const entry of entries) {
    if (entry.tab === "home") {
      const own = homeItems.get(entry.key);
      if (own) items.push(own);
      continue;
    }
    items.push({
      name:        entry.name,
      hasSubitems: false,
      thumb:       entry.thumb || undefined,
      onClick:     () => launchFromRecent(entry, launchTab)
    });
  }
  return items;

} // end homeRecentItems


/* launchFromRecent: asks the entry's tab to open the item, through the launch request that tab's init reads. */
function launchFromRecent(entry, launchTab) {

  const launch = uiState.launch;
  launch.pending     = true;
  launch.sourceTab   = "home";
  launch.targetTab   = entry.tab;
  launch.registryKey = null;
  launch.figurePath  = null;
  launch.itemKey     = null;

  if (entry.tab === "draw") {
    launch.sourceType  = "drawRegistry";
    launch.registryKey = entry.key.replace(/^draw:/, "");
  } else if (entry.tab === "figures") {
    launch.sourceType  = "figure";
    launch.figurePath  = entry.key.replace(/^file:/, "");
  } else if (entry.tab === "gallery") {
    launch.sourceType  = "galleryScript";
    launch.itemKey     = entry.key;
  } else if (entry.tab === "patterns") {
    launch.sourceType  = "pattern";
    launch.itemKey     = entry.key;
  } else {
    launch.pending = false;
    throw new Error("homeRecent: no way to open an item of the tab: " + entry.tab);
  }

  launchTab(entry.tab).catch((err) => { throw err; });

} // end launchFromRecent
