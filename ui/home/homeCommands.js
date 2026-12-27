/* homeCommands.js
   ============================================================
   Home Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Home Commands" side panel and the caption bar (title,
     file path and the "⋯" menu) for an item opened from Home. What
     Edit Manifest does is in homeActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is home.js.
     * Does NOT display lists or results: homeNav.js, homeResults.js.

   setHomeCaptionForResult() reads the open item FRESH inside the menu's
   closure, never a stale one.

   Caption menu, top to bottom: Help, Open in VS Code, Script history,
   Notes, Edit Manifest. A gallery script gets the same Help and Notes here
   as in Gallery.

   Exports:
     wireHomeCommandsButton()
     clearHomeCaption()
     setHomeCaption()
     setHomeCaptionForResult()
     getHomeCaptionMenuItems()
   ============================================================ */

import { menuManager } from "/ui/menuManager.js";
import { setCaptionBar } from "/ui/caption.js";
import { makeHelpItem, makeOpenInVsCodeItem, makeScriptHistoryItem, makeNotesItem,
         makeEditManifestItem } from "/ui/menuCmds.js";
import { scriptUndoMenuItems } from "/ui/scriptUndo.js";
import { isJsPath } from "./homeResults.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { editHomeManifestItem } from "./homeActions.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   wireHomeCommandsButton()
   ============================================================ */
/* wireHomeCommandsButton: the Commands button opens the Home Commands panel (setCommandsPanel in commandsButton.js). */
export function wireHomeCommandsButton() {

  setCommandsPanel({
    title:    "Home Commands",
    idPrefix: "home",
    withHelp: false,           // Home's Help key is under the Commands button (home.js)
    refreshTab: async () => {
      const { initHomeTab } = await import("/ui/home/home.js");
      initHomeTab(false);
    }
  });

} // end wireHomeCommandsButton


/* ============================================================
   clearHomeCaption()
   ============================================================ */
/* clearHomeCaption: empties the caption bar. */
export function clearHomeCaption() {
  const el = document.getElementById("caption");
  if (!el) throw new Error("clearHomeCaption: #caption not found");
  el.innerHTML = "";
} // end clearHomeCaption


/* ============================================================
   setHomeCaption(titleText)
   ============================================================ */
/* setHomeCaption: the caption bar with just a title. */
export function setHomeCaption(titleText) {
  setCaptionBar({
    targetId: "caption",
    title:    titleText,
    onPrev:   null,
    onNext:   null,
    onMenu:   null
  });
} // end setHomeCaption


/* ============================================================
   setHomeCaptionForResult(entry)
   ============================================================ */
/* setHomeCaptionForResult: the caption for an item opened from Home: where it comes from, its title, Prev and
   Next, and the menu. */
export function setHomeCaptionForResult(entry) {

  if (!entry)                    throw new Error("setHomeCaptionForResult: entry missing");
  if (typeof entry !== "object") throw new Error("setHomeCaptionForResult: entry must be an object");

  const title    = entry.title || entry.file || "(untitled)";
  const fullPath = entry.path  || "";

  if (typeof fullPath !== "string" || !fullPath.length)
    throw new Error("setHomeCaptionForResult: entry.path missing");

  setCaptionBar({
    targetId: "caption",
    title,
    onMenu: async (anchor) => {
      const saved = uiState.home?.saved;
      if (!saved) throw new Error("setHomeCaptionForResult onMenu: uiState.home.saved missing");

      const active = saved.activeEntry;
      if (!active) throw new Error("setHomeCaptionForResult onMenu: activeEntry missing");

      const activePath = active.path;
      if (typeof activePath !== "string" || !activePath.length)
        throw new Error("setHomeCaptionForResult onMenu: activeEntry.path missing");

      const bundle = {
        tabName:      "home",
        manifestPath: "/home/manifest.json",
        entryPath:    activePath,
        title:        active.title  || "",
        file:         active.file   || "",
        status:       (typeof active.status === "string") ? active.status : "",
        scrapbook:    active.scrapbook === true,
        isScript:     isJsPath(activePath),
        scriptPath:   isJsPath(activePath) ? activePath : null,
        helpKey:      null
      };

      const items = await getHomeCaptionMenuItems(bundle);
      menuManager.open(items, anchor);
    }
  });

  /* Inject the full path into .caption-buttons */
  const btnBar = document.querySelector("#caption .caption-buttons");
  if (!btnBar) throw new Error("setHomeCaptionForResult: .caption-buttons not found");

  const old = btnBar.querySelector(".home-caption-path");
  if (old) old.remove();

  const span       = document.createElement("span");
  span.className   = "home-caption-path";
  span.innerHTML   = fullPath + "&nbsp;&nbsp;";

  const buttons = btnBar.querySelectorAll("button");
  if (!buttons.length) throw new Error("setHomeCaptionForResult: no buttons in .caption-buttons");
  btnBar.insertBefore(span, buttons[buttons.length - 1]);

} // end setHomeCaptionForResult


/* ============================================================
   getHomeCaptionMenuItems(info)
   ============================================================ */
/* getHomeCaptionMenuItems: the caption menu for an item opened from Home (Help, Open in VS Code, Edit Manifest ...). */
export async function getHomeCaptionMenuItems(info) {

  if (!info) throw new Error("getHomeCaptionMenuItems: info missing");

  // A gallery script's help page is filed by its Gallery address, /gallery/<domain>/<category>/<file>, so
  // Home asks for the same page (or offers to create it). Anything else has none here.
  const parts  = String(info.scriptPath || "").split("/").filter(Boolean);
  const inGallery = parts.length === 4 && parts[0] === "gallery";

  return [
    inGallery
      ? await makeHelpItem("gallery", parts[3], { subdirs: [parts[1], parts[2]] })
      : await makeHelpItem("home", info.helpKey),
    makeOpenInVsCodeItem({ scriptPath: info.isScript ? info.scriptPath : "" }),
    makeScriptHistoryItem(info),
    await makeNotesItem(info.scriptPath, info.file || info.title),
    makeEditManifestItem(() => editHomeManifestItem(info)),
    ...scriptUndoMenuItems()          // S34: Edit, Undo, Redo when the script has sliders or handles
  ];

} // end getHomeCaptionMenuItems

// end homeCommands.js
