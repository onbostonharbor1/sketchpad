/* patternsCommands.js
   ============================================================
   Patterns Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Patterns Commands" side panel and the caption bar
     (title, Prev, Next and the "⋯" menu) for a pattern. What the menu
     items do is in patternsActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is patterns.js.
     * Does NOT render patterns or navigate: patternsDisplay.js.

   Caption menu, top to bottom (order of 29 December 2026): Help, Notes, Edit Manifest, Script history, Move to
   category, Archive or Delete, Open in VS Code.

   Exports:
     wirePatternsCommandsButton()
     setPatternsCaption()
     getPatternsCaptionMenuItems()
   ============================================================ */

import { menuManager } from "/ui/menuManager.js";
import { setCaptionBar } from "/ui/caption.js";
import { moveItemToCategory } from "/ui/moveItem.js";
import { makeHelpItem, makeOpenInVsCodeItem, makeScriptHistoryItem, makeNotesItem, makeEditManifestItem, makeArchiveItem, makeMoveItem } from "/ui/menuCmds.js";
import { scriptUndoMenuItems } from "/ui/scriptUndo.js";
import { onPrev, onNext } from "./patternsDisplay.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { archivePatternsItem, editPatternsManifestItem } from "./patternsActions.js";


/* ============================================================
   wirePatternsCommandsButton()
   ============================================================ */
/* wirePatternsCommandsButton: the Commands button opens the Patterns Commands panel (setCommandsPanel in commandsButton.js). */
export function wirePatternsCommandsButton() {

  setCommandsPanel({
    title:    "Patterns Commands",
    idPrefix: "patterns",
    refreshTab: async () => {
      const { ensurePatternsManifestLoaded, restorePatternsTab } = await import("/ui/patterns/patterns.js");
      await ensurePatternsManifestLoaded();
      await restorePatternsTab();
    }
  });

} // end wirePatternsCommandsButton


/* ============================================================
   setPatternsCaption(category, item, helpKey)
   ------------------------------------------------------------
   Title rule: "{category}: {title}"
   ============================================================ */
export function setPatternsCaption(category, item, helpKey) {

  if (typeof category !== "string" || category.trim() === "")
    throw new Error("setPatternsCaption: category missing");

  if (!item)
    throw new Error("setPatternsCaption: item missing");

  if (typeof item.path !== "string" || item.path.trim() === "")
    throw new Error("setPatternsCaption: item.path missing");

  const fullFilename = item.path.split("/").pop();
  const rawTitle     = item.title || fullFilename || "(untitled)";
  const title        = category + ": " + rawTitle;

  setCaptionBar({
    targetId:        "caption",
    title,
    onPrev:          () => onPrev(),
    onNext:          () => onNext(),
    overlayTargetId: "sketchpad-container",

    onMenu: async (anchor) => {
      const info = {
        manifestPath: `/patterns/${category}/manifest.json`,
        filename:     fullFilename,
        category,
        matchField:   "path",
        matchValue:   item.path,
        title:        String(item.title  || ""),
        status:       String(item.status || ""),
        isScript:     fullFilename.toLowerCase().endsWith(".js"),
        scriptPath:   `/patterns/${category}/${fullFilename}`,
        helpKey
      };

      const menuItems = await getPatternsCaptionMenuItems(info);
      menuManager.open(menuItems, anchor);
    }
  });

} // end setPatternsCaption


/* ============================================================
   getPatternsCaptionMenuItems(info)
   ============================================================ */
/* getPatternsCaptionMenuItems: the caption menu for a pattern (Help, Open in VS Code, Script history, Edit
   Manifest, Archive or Delete ...). */
export async function getPatternsCaptionMenuItems(info) {
  if (!info) throw new Error("getPatternsCaptionMenuItems: info missing");

  // The order is Barry's (worklist item 251, 29 December 2026): Help, Notes, Edit manifest, Script history, Move to
  // category, Archive or Delete; the items he did not name follow.
  return [
    await makeHelpItem("patterns", info.helpKey),
    await makeNotesItem(info.isScript ? info.scriptPath : null, info.filename || info.title),
    makeEditManifestItem(() => editPatternsManifestItem(info)),
    makeScriptHistoryItem(info),
    makeMoveItem(() => moveItemToCategory(info, "patterns")),
    makeArchiveItem(() => archivePatternsItem(info)),
    makeOpenInVsCodeItem({ scriptPath: info.isScript ? info.scriptPath : "" }),
    ...scriptUndoMenuItems()          // S34: Edit, Undo, Redo when the script has sliders or handles
  ];
} // end getPatternsCaptionMenuItems

// end patternsCommands.js
