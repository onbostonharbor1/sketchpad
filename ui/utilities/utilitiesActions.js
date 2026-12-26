/* utilitiesActions.js
   ============================================================
   Utilities Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Utilities caption menu's own commands: edit manifest, archive.

   Exports:
     editUtilitiesManifestItem()
     archiveUtilitiesItem()
   ============================================================ */

import { archiveItem } from "/ui/archiveItem.js";
import { askArchiveOrDelete } from "/ui/archiveDialog.js";
import { openEditManifestDialog } from "/ui/editManifestDialog.js";


/* ============================================================
   editUtilitiesManifestItem(info)
   ============================================================ */
/* editUtilitiesManifestItem: opens Edit Manifest for the utility shown (title, status). */
export async function editUtilitiesManifestItem(info) {

  if (!info)              throw new Error("editUtilitiesManifestItem: info missing");
  if (!info.manifestPath) throw new Error("editUtilitiesManifestItem: manifestPath missing");
  if (!info.matchField)   throw new Error("editUtilitiesManifestItem: matchField missing");
  if (!info.matchValue)   throw new Error("editUtilitiesManifestItem: matchValue missing");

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

  const { refreshUtilitiesFromManifestEdit } = await import("/ui/utilities/utilities.js");
  await refreshUtilitiesFromManifestEdit();

} // end editUtilitiesManifestItem


/* ============================================================
   archiveUtilitiesItem(info)
   ============================================================ */
/* archiveUtilitiesItem: archives or deletes the utility shown, as asked. */
export async function archiveUtilitiesItem(info) {

  if (!info)              throw new Error("archiveUtilitiesItem: info missing");
  if (!info.manifestPath) throw new Error("archiveUtilitiesItem: manifestPath missing");
  if (!info.filename)     throw new Error("archiveUtilitiesItem: filename missing");

  const choice = await askArchiveOrDelete({ name: info.title || info.filename });
  if (!choice) return;

  await archiveItem({
    payload:   { manifestPath: info.manifestPath, filename: info.filename, mode: choice },
    showAlert: true,
    onSuccess: async () => {
      const { refreshUtilitiesFromManifestEdit } = await import("/ui/utilities/utilities.js");
      await refreshUtilitiesFromManifestEdit();
    }
  });

} // end archiveUtilitiesItem

// end utilitiesActions.js
