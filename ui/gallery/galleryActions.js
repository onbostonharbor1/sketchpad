/* galleryActions.js
   ============================================================
   Gallery Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Gallery caption menu's commands: edit manifest,
     archive, and reading the lists again after an edit.

   Exports:
     editGalleryManifestItem()
     archiveGalleryItem()
     refreshGalleryFromManifestEdit()
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { askArchiveOrDelete } from "/ui/archiveDialog.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { normalizeGalleryEntryPath } from "./galleryResults.js";
import { uiState } from "/ui/uiState.js";

const DOMAIN_SCRIPTS = "Scripts";


/* ============================================================
   editGalleryManifestItem(info)
   ============================================================ */
/* editGalleryManifestItem: opens Edit Manifest for the item shown (title, status). */
export async function editGalleryManifestItem(info) {

  if (!info)              throw new Error("editGalleryManifestItem: info missing");
  if (!info.manifestPath) throw new Error("editGalleryManifestItem: manifestPath missing");
  if (!info.matchField)   throw new Error("editGalleryManifestItem: matchField missing");
  if (!info.matchValue)   throw new Error("editGalleryManifestItem: matchValue missing");

  const ok = await openEditManifestDialog({
    dialogTitle:       "Edit Manifest",
    manifestPath:      String(info.manifestPath),
    matchField:        String(info.matchField),
    matchValue:        String(info.matchValue),
    fileLabel:         String(info.filename || info.title || info.matchValue),
    initialTitle:      String(info.title  || ""),
    initialStatus:     String(info.status || ""),
    statusPresets:     ["new", "working", "current", "favorite"],
    allowCustomStatus: true,
    allowClearStatus:  true
  });

  if (!ok) return;

  await refreshGalleryFromManifestEdit();

} // end editGalleryManifestItem


/* ============================================================
   archiveGalleryItem(info)
   ============================================================ */
/* archiveGalleryItem: archives or deletes the item shown, as asked, and shows the next one. The category's list and the
   item's place in it are taken BEFORE archiveItem, because archiveItem rebuilds every manifest and empties the app's lists
   (rebuildAllManifests), and the next item is worked out from the list as it was. */
export async function archiveGalleryItem(info) {

  const choice = await askArchiveOrDelete({ name: info.title || info.filename });
  if (!choice) return;

  const { getGalleryCache } = await import("/ui/gallery/gallery.js");
  const cache        = getGalleryCache();
  const list         = cache?.[info.domain]?.[info.category];
  const countBefore  = list ? list.length : 0;
  const currentIndex = uiState.gallery.saved.index;

  const { archiveItem } = await import("/ui/archiveItem.js");

  const result = await archiveItem({
    payload:   { manifestPath: info.manifestPath, filename: info.filename, mode: choice },
    showAlert: false
  });

  if (result?.status === "ok") {
    if (countBefore > 1) {
      const nextIndex = (currentIndex >= countBefore - 1)
        ? countBefore - 2
        : currentIndex;

      sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify({
        view:     "results",
        domain:   info.domain,
        category: info.category,
        index:    Math.max(0, nextIndex)
      }));
    } else {
      sessionStorage.removeItem("sketchpad.gallery.saved");
    }

    window.location.reload();
  }

} // end archiveGalleryItem


/* ============================================================
   refreshGalleryFromManifestEdit()
   ============================================================ */
/* refreshGalleryFromManifestEdit: forgets the Gallery and Home lists and reads them again, after an edit. */
export async function refreshGalleryFromManifestEdit() {

  manifest.invalidate("gallery/Ideabook");
  manifest.invalidate("gallery/Patterns");
  manifest.invalidate("gallery/Scripts");
  manifest.invalidate("home");

  const { ensureGalleryCacheLoaded, getGalleryCache } = await import("/ui/gallery/gallery.js");
  await ensureGalleryCacheLoaded();

  const cache    = getGalleryCache();
  const domain   = uiState.gallery.activeDomain;
  const category = uiState.gallery.activeCategory;
  const item     = uiState.gallery.activeItem;

  if (domain && category && item) {
    const list = cache[domain][category];

    const matchValue = (domain === DOMAIN_SCRIPTS)
      ? String(item.path)
      : String(normalizeGalleryEntryPath(category, item));

    const found = list.find((entry) => {
      const entryMatch = (domain === DOMAIN_SCRIPTS)
        ? String(entry.path)
        : String(normalizeGalleryEntryPath(category, entry));
      return entryMatch === matchValue;
    });

    if (!found) {
      uiState.gallery.activeItem = null;
      if (uiState.gallery.saved?.view === "results" && list.length > 0) {
        let idx = uiState.gallery.saved.index;
        if (idx >= list.length) idx = list.length - 1;
        uiState.gallery.saved.index = idx;
        uiState.gallery.activeItem  = list[idx];
        sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(uiState.gallery.saved));
      }
    } else {
      uiState.gallery.activeItem = found;
      // A new title can move the item in the sorted list: show it at its
      // new place, not whatever now has its old place.
      if (uiState.gallery.saved?.view === "results") {
        uiState.gallery.saved.index = list.indexOf(found);
        sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(uiState.gallery.saved));
      }
    }
  }

  const { restoreGalleryTab } = await import("/ui/gallery/gallery.js");
  await restoreGalleryTab();

} // end refreshGalleryFromManifestEdit

// end galleryActions.js
