/* ===========================================================
   archiveItem.js
   -----------------------------------------------------------
   archiveItem(): ask the Node service to move a file to archive/ (or, with mode "delete", to delete it) and drop
   its manifest entry and thumbnail, then refresh. Shared by the Patterns, Gallery, Utilities and Figures menus;
   they ask which with askArchiveOrDelete (ui/archiveDialog.js).
   =========================================================== */

import { nodeDispatch } from "./nodeLayer.js";
import { rebuildAllManifests } from "./rebuildSync.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

/* ============================================================
    archiveItem(specOrPayload)
    ------------------------------------------------------------
    Canonical call:
      await archiveItem({
        payload: { manifestPath, filename, mode },   // mode: "archive" (default) or "delete"
        onSuccess: async (result) => { ... },
        showAlert: true   // default true
      });

    Compatibility:
      await archiveItem({ manifestPath, filename });

    Default behavior:
      - after successful archive, show alert "Archived: <filename>", with
        the versioned name when the archive already had that name
      - caller may suppress via showAlert: false
=========================================================== */
export async function archiveItem(specOrPayload) {

  if (!specOrPayload)
    throw new Error("archiveItem: spec missing");

  // Canonical: { payload: {...}, onSuccess?: fn, showAlert?: bool }
  // Compat:     { manifestPath, filename }
  let spec = specOrPayload;
  if (!specOrPayload.payload) {
    spec = { payload: specOrPayload };
  }

  if (!spec.payload)
    throw new Error("archiveItem: payload missing");

  const manifestPath = spec.payload.manifestPath;
  const filename     = spec.payload.filename;
  const mode         = spec.payload.mode ?? "archive";

  if (!manifestPath)
    throw new Error("archiveItem: manifestPath missing");

  if (!filename)
    throw new Error("archiveItem: filename missing");

  const result = await nodeDispatch(
    "archiveItem",
    { manifestPath, filename, mode }
  );

  // The file moved and its entry is gone: rebuild everything (ui/rebuildSync.js).
  await rebuildAllManifests();

  // Default success alert (restores yesterday's behavior)
  const showAlert = (spec.showAlert !== false);
  if (showAlert) {
    // The archive may already have had a file of that name: then the Node
    // service gave this one a version number (name_v2.js, ...).
    const archivedAs = result && result.archivedAs;
    if (mode === "delete") showNotice("Deleted: " + filename, "news");
    else showNotice(archivedAs && archivedAs !== filename
      ? "Archived: " + filename + " (as " + archivedAs + ": the archive already had a file of that name)"
      : "Archived: " + filename, "news");
  }

  if (spec.onSuccess) {
    await spec.onSuccess(result);
  }

  return result;

} // end archiveItem
