/* galleryActions.js
   ============================================================
   Gallery Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Gallery caption menu's commands: show script, edit manifest,
     archive, and reading the lists again after an edit.

   Exports:
     showGalleryScriptSource()
     editGalleryManifestItem()
     archiveGalleryItem()
     refreshGalleryFromManifestEdit()
   ============================================================ */

import { manifest } from "/ui/manifest.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { normalizeGalleryEntryPath } from "./galleryResults.js";
import { uiState } from "/ui/uiState.js";

const DOMAIN_SCRIPTS = "Scripts";


/* ============================================================
   showGalleryScriptSource(info)
   ============================================================ */
/* showGalleryScriptSource: shows a gallery script's source text. */
export function showGalleryScriptSource(info) {

  if (!info) throw new Error("showGalleryScriptSource: info missing");
  if (!info.isScript) return;

  const scriptPath = info.scriptPath;
  const label      = info.filename || info.title || "(untitled)";

  if (!scriptPath) throw new Error("showGalleryScriptSource: scriptPath missing");

  showScriptOffcanvas(String(scriptPath), String(label));

} // end showGalleryScriptSource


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
/* archiveGalleryItem: moves the item shown to its archive folder, after asking. */
export async function archiveGalleryItem(info) {

  if (!window.confirm(`Archive "${info.title || info.filename}"?`)) return;

  const { archiveItem } = await import("/ui/archiveItem.js");

  const result = await archiveItem({
    payload:   { manifestPath: info.manifestPath, filename: info.filename },
    showAlert: false
  });

  if (result?.status === "ok") {
    const { getGalleryCache } = await import("/ui/gallery/gallery.js");
    const cache = getGalleryCache();
    const list  = cache?.[info.domain]?.[info.category];

    if (list && list.length > 1) {
      const currentIndex = uiState.gallery.saved.index;
      const nextIndex    = (currentIndex === list.length - 1)
        ? currentIndex - 1
        : currentIndex;

      sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify({
        view:     "results",
        domain:   info.domain,
        category: info.category,
        index:    nextIndex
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
