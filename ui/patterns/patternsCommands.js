/* patternsCommands.js
   ============================================================
   Patterns Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Patterns Maintenance" side panel and the caption bar
     (title, Prev, Next and the "v" menu) for a pattern. What the menu
     items do is in patternsActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is patterns.js.
     * Does NOT render patterns or navigate: patternsDisplay.js.

   Caption menu, top to bottom: Help, Show Script, Script history,
   Notes, Create Thumbnail, Edit Manifest, Archive.

   Exports:
     wirePatternsCommandsButton()
     setPatternsCaption()
     getPatternsCaptionMenuItems()
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { menuManager } from "/ui/menuManager.js";
import { setCaptionBar } from "/ui/caption.js";
import { makeHelpItem, makeShowScriptItem, makeScriptHistoryItem, makeNotesItem, makeThumbnailItem, makeEditManifestItem, makeArchiveItem } from "/ui/menuCmds.js";
import { scriptUndoMenuItems } from "/ui/scriptUndo.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { onPrev, onNext } from "./patternsDisplay.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { createPatternThumbnail, archivePatternsItem, editPatternsManifestItem } from "./patternsActions.js";


/* ============================================================
   wirePatternsCommandsButton()
   ============================================================ */
/* wirePatternsCommandsButton: the Commands button opens the Patterns Maintenance panel (setCommandsPanel in commandsButton.js). */
export function wirePatternsCommandsButton() {

  setCommandsPanel({
    title:    "Patterns Maintenance",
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
    overlayTargetId: "sketchpad-wrapper",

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
/* getPatternsCaptionMenuItems: the caption menu for a pattern (Help, Show Script, Script history, Edit
   Manifest, Archive ...). */
export async function getPatternsCaptionMenuItems(info) {
  if (!info) throw new Error("getPatternsCaptionMenuItems: info missing");

  return [
    await makeHelpItem("patterns", info.helpKey),
    makeShowScriptItem(info, showScriptOffcanvas),
    makeScriptHistoryItem(info),
    await makeNotesItem(info.isScript ? info.scriptPath : null, info.filename || info.title),
    makeThumbnailItem(() => createPatternThumbnail(info)),
    makeEditManifestItem(() => editPatternsManifestItem(info)),
    makeArchiveItem(() => archivePatternsItem(info)),
    ...scriptUndoMenuItems()          // S34: Edit, Undo, Redo when the script has sliders or handles
  ];
} // end getPatternsCaptionMenuItems

// end patternsCommands.js
