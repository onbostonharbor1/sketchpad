/* ui/archiveDialog.js
   ============================================================
   Archive or Delete (26 December)
   ============================================================
   Role:
     The one question every Archive menu item asks: archive the file (move it to the
     archive folder) or delete it (remove it for good), or neither. The dialog is
     declared in index.html (#archiveDialog); this file fills it, shows it and hands
     back the answer. It stands in for the browser's confirm boxes.

     Escape, or Cancel, gives no answer. The caller then sends the answer to the
     Node service as the mode of archiveItem (ui/archiveItem.js).

   State: uiState.archiveDialog { wired, answer }: answer is the function that hands
   the choice to the menu item waiting on it (null when the dialog is shut).

   Exports:
     askArchiveOrDelete({ name, note })   resolves to "archive", "delete" or null
   ============================================================ */

import { uiState } from "/ui/uiState.js";


/* askArchiveOrDelete: shows the dialog for the item called name and waits. Note is an extra line for the
   caller to say what else happens (a figure's tab closing, say). Resolves to "archive", "delete", or null on Cancel or Escape. */
export function askArchiveOrDelete({ name, note = "" }) {
  const dialog = document.getElementById("archiveDialog");
  wireDialog(dialog);

  document.getElementById("archiveDialogName").textContent = name;
  document.getElementById("archiveDialogNote").textContent = note;

  // A second open while one is waiting answers the first with null.
  if (uiState.archiveDialog.answer) finish(null);

  return new Promise((resolve) => {
    uiState.archiveDialog.answer = resolve;
    dialog.showModal();
    document.getElementById("archiveDialogArchive").focus();   // Archive is the safe choice, so Enter means Archive
  });
} // end askArchiveOrDelete


/* finish: hands the choice to the menu item waiting on the dialog, once, and shuts the dialog. */
function finish(choice) {
  const answer = uiState.archiveDialog.answer;
  uiState.archiveDialog.answer = null;
  const dialog = document.getElementById("archiveDialog");
  if (dialog.open) dialog.close();
  if (answer) answer(choice);
} // end finish


/* wireDialog: the three buttons and Escape, wired once. */
function wireDialog(dialog) {
  if (uiState.archiveDialog.wired) return;
  uiState.archiveDialog.wired = true;

  document.getElementById("archiveDialogArchive").addEventListener("click", () => finish("archive"));
  document.getElementById("archiveDialogDelete").addEventListener("click", () => finish("delete"));
  document.getElementById("archiveDialogCancel").addEventListener("click", () => finish(null));

  // Escape shuts a modal dialog by itself; the menu item waiting on it then gets no answer.
  dialog.addEventListener("close", () => finish(null));
} // end wireDialog

// end archiveDialog.js
