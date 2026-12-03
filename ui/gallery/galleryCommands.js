/* galleryCommands.js
   ============================================================
   Gallery Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Gallery Maintenance" side panel and the caption bar
     (title, Prev, Next, Run script and the "v" menu) for a Gallery item.
     What the menu items do is in galleryActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is gallery.js.
     * Does NOT render lists or items: galleryNav.js, galleryResults.js.

   Caption menu, top to bottom: Help, Show Script, Script history,
   Notes, Edit Manifest, Archive.

   Exports:
     wireGalleryCommandsButton()
     setGalleryCaption()
     getGalleryCaptionMenuItems()
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { setCaptionBar } from "/ui/caption.js";
import { menuManager } from "/ui/menuManager.js";
import { makeHelpItem, makeShowScriptItem, makeScriptHistoryItem, makeEditManifestItem, makeNotesItem, makeArchiveItem } from "/ui/menuCmds.js";
import { getCurrentCategory } from "./galleryState.js";
import { showPrevGalleryItem, showNextGalleryItem, normalizeGalleryEntryPath, ideabookHasScript, toggleIdeabookScript } from "./galleryResults.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { showGalleryScriptSource, editGalleryManifestItem, archiveGalleryItem } from "./galleryActions.js";

const DOMAIN_SCRIPTS = "Scripts";


/* ============================================================
   wireGalleryCommandsButton()
   ============================================================ */
/* wireGalleryCommandsButton: the Commands button opens the Gallery Maintenance panel (setCommandsPanel in commandsButton.js). */
export function wireGalleryCommandsButton() {

  setCommandsPanel({
    title:    "Gallery Maintenance",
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

  // Ideabook: Run script (or Show image when a hint script is showing),
  // greyed until the image is known to have a hint script.
  const extraButtons = [];
  const ideabook = (domain === "Ideabook");
  const showing  = ideabook && uiState.gallery.ideabookView === "script";
  if (ideabook) {
    extraButtons.push({
      id:       "ideabookRunScript",
      label:    showing ? "Show image" : "Run script",
      disabled: !showing,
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
    overlayTargetId: showing ? "sketchpad-wrapper" : overlayTargetId,
    extraButtons
  });

  if (ideabook && !showing) {
    ideabookHasScript(getCurrentCategory(), item).then((has) => {
      const b = document.getElementById("ideabookRunScript");
      if (b && uiState.gallery.activeItem === item) b.disabled = !has;
    });
  }

} // end setGalleryCaption


/* ============================================================
   getGalleryCaptionMenuItems(info)
   ============================================================ */
/* getGalleryCaptionMenuItems: the caption menu for a Gallery item (Help, Show Script, Edit Manifest, Archive ...). */
export async function getGalleryCaptionMenuItems(info) {

  if (!info) throw new Error("getGalleryCaptionMenuItems: info missing");

  return [
    await makeHelpItem("gallery", info.helpKey, { subdirs: info.helpSubdirs }),
    makeShowScriptItem(info, (path, label) => showGalleryScriptSource({ ...info, scriptPath: path })),
    makeScriptHistoryItem(info),
    await makeNotesItem(info.isScript ? info.scriptPath : null, info.filename || info.title),
    makeEditManifestItem(() => editGalleryManifestItem(info)),
    makeArchiveItem(() => archiveGalleryItem(info))
  ];

} // end getGalleryCaptionMenuItems

// end galleryCommands.js
