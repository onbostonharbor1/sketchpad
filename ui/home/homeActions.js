/* homeActions.js
   ============================================================
   Home Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Home caption menu's own command: edit manifest.

   Exports:
     editHomeManifestItem()
   ============================================================ */

import { openEditManifestDialog } from "/ui/editManifestDialog.js";
import { refreshHomeCategoriesFromManifestEdit } from "./homeManifest.js";


/* ============================================================
   editHomeManifestItem(homeItem)
   ============================================================ */
/* editHomeManifestItem: opens Edit Manifest for the item shown (title, status). */
export async function editHomeManifestItem(homeItem) {

  if (!homeItem)              throw new Error("editHomeManifestItem: homeItem missing");
  if (!homeItem.manifestPath) throw new Error("editHomeManifestItem: homeItem.manifestPath missing");
  if (!homeItem.entryPath)    throw new Error("editHomeManifestItem: homeItem.entryPath missing");

  const ok = await openEditManifestDialog({
    dialogTitle:       "Edit Manifest",
    manifestPath:      String(homeItem.manifestPath),
    matchField:        "path",
    matchValue:        String(homeItem.entryPath),
    fileLabel:         String(homeItem.file || homeItem.title || homeItem.entryPath),
    initialTitle:      String(homeItem.title  || ""),
    initialStatus:     String(homeItem.status || ""),
    statusPresets:     ["new", "working", "current", "favorite"],
    allowCustomStatus: true,
    allowClearStatus:  true,
    scrapbookOption:   true,                       // Home only: the Scrapbook checkbox (27 December)
    initialScrapbook:  homeItem.scrapbook === true
  });

  if (!ok) return;

  await refreshHomeCategoriesFromManifestEdit();

} // end editHomeManifestItem

// end homeActions.js
