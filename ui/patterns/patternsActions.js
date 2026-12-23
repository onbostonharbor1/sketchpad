/* patternsActions.js
   ============================================================
   Patterns Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Patterns caption menu's commands: thumbnail, archive, show
     script, edit manifest.

   Exports:
     createPatternThumbnail()
     archivePatternsItem()
     showPatternScript()
     editPatternsManifestItem()
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { archiveItem } from "/ui/archiveItem.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE } from "/ui/thumbnailSettings.js";
import { uiState } from "/ui/uiState.js";
import { reportError } from "/ui/errorReport.js";


/* ============================================================
   createPatternThumbnail(info)
   ============================================================ */
/* createPatternThumbnail: saves the canvas as the pattern's thumbnail picture. */
export async function createPatternThumbnail(info) {

  const canvas = document.querySelector("#sketchpad canvas");
  if (!canvas) {
    reportError("Pattern thumbnail for " + info.filename, new Error("There is no canvas to take the picture from."));
    return;
  }

  try {
    const base64Data = buildCanvasThumbnailBase64(canvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);
    const baseName   = info.filename.replace(/\.js$/i, "");

    const { nodeDispatch } = await import("/ui/nodeLayer.js");
    const result = await nodeDispatch("writePatternThumbnail", {
      category:  info.category,
      filename:  baseName,
      pngBase64: base64Data
    });

    if (result.status === "ok") {
      const { renderPatternThumbGrid } = await import("/ui/patterns/patternsDisplay.js");
      setTimeout(() => renderPatternThumbGrid(info.category), 100);
    }
  } catch (err) {
    reportError("Pattern thumbnail for " + info.filename, err);
  }

} // end createPatternThumbnail


/* ============================================================
   archivePatternsItem(info)
   ============================================================ */
/* archivePatternsItem: moves the pattern shown to its archive folder, after asking, and shows the next one. */
export async function archivePatternsItem(info) {

  const confirm = window.confirm(`Archive "${info.title || info.filename}"?`);
  if (!confirm) return;

  const category     = info.category;
  const currentIndex = uiState.patterns.activeItem;

  const { ensurePatternsManifestLoaded } = await import("/ui/patterns/patterns.js");
  await ensurePatternsManifestLoaded();

  const list = manifest.getCategoryMap("patterns")?.[category] ?? [];

  const stayInPatternView = list.length > 1;
  let nextIndex = currentIndex;
  if (currentIndex >= list.length - 1) {
    nextIndex = Math.max(0, currentIndex - 1);
  }

  await archiveItem({
    payload:   { manifestPath: info.manifestPath, filename: info.filename },
    showAlert: false
  });

  manifest.invalidate("patterns");
  manifest.invalidate("home");

  const { initPatternsTab, restorePatternsTab } = await import("/ui/patterns/patterns.js");
  await ensurePatternsManifestLoaded();

  if (stayInPatternView) {
    const newList   = manifest.getCategoryMap("patterns")?.[category] ?? [];
    const safeIndex = Math.min(nextIndex, Math.max(0, newList.length - 1));

    uiState.patterns.activeItem = safeIndex;
    uiState.patterns.saved = {
      view:           "pattern",
      activeCategory: category,
      activeItem:     safeIndex
    };

    await restorePatternsTab();
  } else {
    uiState.patterns.activeCategory = null;
    uiState.patterns.activeItem     = null;
    uiState.patterns.saved = {
      view:           "categories",
      activeCategory: null,
      activeItem:     null
    };

    await initPatternsTab(false);
  }

} // end archivePatternsItem


/* ============================================================
   showPatternScript(info)
   ============================================================ */
/* showPatternScript: shows the pattern script's source text. */
export async function showPatternScript(info) {
  if (!info || !info.isScript) return;
  const label = info.filename || info.title || "(untitled)";
  showScriptOffcanvas(String(info.scriptPath), String(label));
} // end showPatternScript


/* ============================================================
   editPatternsManifestItem(info)
   ============================================================ */
/* editPatternsManifestItem: opens Edit Manifest for the pattern shown (title, status). */
export async function editPatternsManifestItem(info) {

  const ok = await openEditManifestDialog({
    dialogTitle:       "Edit Manifest",
    manifestPath:      info.manifestPath,
    matchField:        info.matchField,
    matchValue:        info.matchValue,
    fileLabel:         info.filename || info.matchValue,
    initialTitle:      info.title  || "",
    initialStatus:     info.status || "",
    statusPresets:     ["new", "working", "current", "favorite"],
    allowCustomStatus: true,
    allowClearStatus:  true
  });

  if (!ok) return;

  // Read the list again without its refresh callback, which would redraw at
  // the old position first.
  await manifest.reread("patterns");
  manifest.invalidate("home");

  const { initPatternsTab, restorePatternsTab } = await import("/ui/patterns/patterns.js");

  if (uiState.patterns?.saved?.view === "pattern") {
    // A new title can move the item in the sorted list: stay on the same
    // file, at its new place, not on whatever now has its old place.
    const list = manifest.getCategoryMap("patterns")?.[uiState.patterns.saved.activeCategory] || [];
    const newIndex = list.findIndex((entry) => entry && entry[info.matchField] === info.matchValue);
    if (newIndex >= 0) {
      uiState.patterns.saved.activeItem = newIndex;
      uiState.patterns.activeItem       = newIndex;
    }
    await restorePatternsTab();
  } else {
    await initPatternsTab(true);
  }

} // end editPatternsManifestItem

// end patternsActions.js
