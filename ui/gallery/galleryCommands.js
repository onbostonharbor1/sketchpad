/* galleryCommands.js
   ============================================================
   Gallery Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Gallery Commands" side panel and the caption bar
     (title, Prev, Next, Run script and the "⋯" menu) for a Gallery item.
     What the menu items do is in galleryActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is gallery.js.
     * Does NOT render lists or items: galleryNav.js, galleryResults.js.

   Caption menu, top to bottom: Help, Open in VS Code, Script history,
   Notes, Edit Manifest, Archive or Delete.

   Exports:
     wireGalleryCommandsButton()
     setGalleryCaption()
     getGalleryCaptionMenuItems()
   ============================================================ */

import { setCaptionBar } from "/ui/caption.js";
import { menuManager } from "/ui/menuManager.js";
import { makeHelpItem, makeOpenInVsCodeItem, makeScriptHistoryItem, makeEditManifestItem, makeNotesItem, makeArchiveItem, makeMoveItem } from "/ui/menuCmds.js";
import { scriptUndoMenuItems } from "/ui/scriptUndo.js";
import { getCurrentCategory } from "./galleryState.js";
import { showPrevGalleryItem, showNextGalleryItem, normalizeGalleryEntryPath, ideabookHasScript, toggleIdeabookScript } from "./galleryResults.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { editGalleryManifestItem, archiveGalleryItem } from "./galleryActions.js";
import { moveItemToCategory } from "/ui/moveItem.js";
import { uiState } from "/ui/uiState.js";

const DOMAIN_SCRIPTS = "Scripts";


/* ============================================================
   wireGalleryCommandsButton()
   ============================================================ */
/* wireGalleryCommandsButton: the Commands button opens the Gallery Commands panel (setCommandsPanel in commandsButton.js). */
export function wireGalleryCommandsButton() {

  setCommandsPanel({
    title:    "Gallery Commands",
    idPrefix: "gallery",
    refreshTab: async () => {
      const { initGalleryTab } = await import("/ui/gallery/gallery.js");
      await initGalleryTab(false);
    }
  });

} // end wireGalleryCommandsButton


/* ============================================================
   setGalleryCaption(domain, categoryLabel)
   ============================================================ */
/* setGalleryCaption: the caption for the item shown: its category and title, Prev and Next, and the menu. */
export function setGalleryCaption(domain, categoryLabel) {

  const item = uiState.gallery.activeItem;
  if (!item)
    throw new Error("setGalleryCaption: uiState.gallery.activeItem missing");

  if (typeof categoryLabel !== "string" || categoryLabel.trim() === "")
    throw new Error("setGalleryCaption: categoryLabel missing or empty");

  const isScript        = (domain === DOMAIN_SCRIPTS);
  const overlayTargetId = isScript ? "sketchpad-wrapper" : "text";
  const rawTitle        = item.title || item.filename || item.path || "(untitled)";
  const title           = categoryLabel + ": " + rawTitle;

  const onPrev = () => showPrevGalleryItem(domain);
  const onNext = () => showNextGalleryItem(domain);

  const onMenu = async (anchor) => {
    const category = getCurrentCategory();
    if (!category)
      throw new Error("setGalleryCaption onMenu: currentCategory missing");

    const fileId = isScript
      ? String(item.path)
      : String(normalizeGalleryEntryPath(category, item));

    if (!fileId || !fileId.includes("."))
      throw new Error("setGalleryCaption onMenu: invalid fileId: " + fileId);

    const info = {
      domain,
      category,
      manifestPath: `/gallery/${domain}/${category}/manifest.json`,
      matchField:   "path",
      matchValue:   fileId,
      filename:     fileId,
      title:        item.title  || "",
      status:       item.status || "",
      isScript,
      scriptPath:   isScript ? `/gallery/Scripts/${category}/${fileId}` : "",
      helpKey:      fileId,
      helpSubdirs:  [domain, category]
    };

    const menuItems = await getGalleryCaptionMenuItems(info);
    menuManager.open(menuItems, anchor);
  };

  // Ideabook: Run script, greyed until the image is known to have a hint
  // script. It opens the script in an overlay (S25).
  const extraButtons = [];
  const ideabook = (domain === "Ideabook");
  if (ideabook) {
    extraButtons.push({
      id:       "ideabookRunScript",
      label:    "Run script",
      disabled: true,
      title:    "This image's hint script, scripts/" + (item.filename || "") + ".js",
      onClick:  () => toggleIdeabookScript(getCurrentCategory())
    });
  }

  setCaptionBar({
    targetId: "caption",
    title,
    onPrev,
    onNext,
    onMenu,
    overlayTargetId,
    extraButtons
  });

  if (ideabook) {
    ideabookHasScript(getCurrentCategory(), item).then((has) => {
      const b = document.getElementById("ideabookRunScript");
      if (b && uiState.gallery.activeItem === item) b.disabled = !has;
    });
  }

} // end setGalleryCaption


/* ============================================================
   getGalleryCaptionMenuItems(info)
   ============================================================ */
/* getGalleryCaptionMenuItems: the caption menu for a Gallery item (Help, Open in VS Code, Edit Manifest, Archive or Delete ...). */
export async function getGalleryCaptionMenuItems(info) {

  if (!info) throw new Error("getGalleryCaptionMenuItems: info missing");

  return [
    await makeHelpItem("gallery", info.helpKey, { subdirs: info.helpSubdirs }),
    makeOpenInVsCodeItem({ scriptPath: info.isScript ? info.scriptPath : "" }),
    makeScriptHistoryItem(info),
    await makeNotesItem(info.isScript ? info.scriptPath : null, info.filename || info.title),
    makeEditManifestItem(() => editGalleryManifestItem(info)),
    makeMoveItem(() => moveItemToCategory(info, "gallery/" + info.domain)),
    makeArchiveItem(() => archiveGalleryItem(info)),
    ...scriptUndoMenuItems()          // S34: Edit, Undo, Redo when the script has sliders or handles
  ];

} // end getGalleryCaptionMenuItems

// end galleryCommands.js
