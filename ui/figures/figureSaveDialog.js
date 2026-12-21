/* figureSaveDialog.js
   ============================================================
   Figures Tab -- the Save As dialog (20 December 2026)
   ============================================================
   Role:
     Asks for the category and the name a figure is saved under, in
     place of the browser's two prompt boxes (worklist item 13). The
     dialog is declared in index.html (#saveFigureDialog); this file
     fills it, shows it and hands back the answer.

     The category is picked from a list of the existing ones. The last
     choice in the list, New category..., shows a field to type one.
     Save with an empty name, or with New category... and nothing typed,
     is not accepted: the dialog says what is missing and stays open.
     Cancel, or the Escape key, gives no answer.

   State: uiState.figures.saveDialog { wired, answer }: answer is the
   function that hands the result to the save waiting on it.

   Exports:
     askSaveAs({ heading, categories, category, name })
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";

// The value of the last choice in the category list: a category not yet made.
const NEW_CATEGORY = "";


/* dialogState: the dialog's entry in uiState. */
function dialogState() {
  return uiState.figures.saveDialog;
} // end dialogState


/* ------------------------------------------------------------
   askSaveAs({ heading, categories, category, name })
   Shows the dialog and waits. Resolves to { category, name }, both
   trimmed, when Save is pressed, or to null on Cancel or Escape.
     heading     the dialog's title ("Save figure as", say)
     categories  the existing categories, in the order to list them
     category    the one chosen at the start (the figure's own); one not
                 in the list starts as a new category, typed in
     name        the name to start with
   ------------------------------------------------------------ */
export function askSaveAs({ heading, categories, category, name }) {
  const dialog = document.getElementById("saveFigureDialog");
  wireDialog(dialog);

  document.getElementById("saveFigureTitle").textContent = heading;
  fillCategories(categories, category);
  document.getElementById("saveFigureName").value = name || "";
  document.getElementById("saveFigureNote").textContent = "";

  // A second open while one is waiting answers the first with null.
  if (dialogState().answer) finish(null);

  return new Promise((resolve) => {
    dialogState().answer = resolve;
    dialog.showModal();
    document.getElementById("saveFigureName").select();
  });
} // end askSaveAs


/* fillCategories: the category list, its New category... choice last, with the
   starting category chosen (or typed in the new-category field when it is not in the list). */
function fillCategories(categories, category) {
  const list = document.getElementById("saveFigureCategory");
  list.replaceChildren();

  for (const each of categories) {
    const option = document.createElement("option");
    option.value = each;
    option.textContent = each;
    list.appendChild(option);
  }
  const newOption = document.createElement("option");
  newOption.value = NEW_CATEGORY;
  newOption.textContent = "New category...";
  list.appendChild(newOption);

  const known = categories.includes(category);
  list.value = known ? category : NEW_CATEGORY;
  document.getElementById("saveFigureNew").value = known ? "" : (category || "");
  showNewCategory();
} // end fillCategories


/* showNewCategory: the new-category field and its label show only while New category... is chosen. */
function showNewCategory() {
  const wanted = document.getElementById("saveFigureCategory").value === NEW_CATEGORY;
  showElement(document.getElementById("saveFigureNewLabel"), wanted);
  showElement(document.getElementById("saveFigureNew"), wanted);
} // end showNewCategory


/* chosenCategory: the category the dialog now names, trimmed: the one picked, or the one typed. */
function chosenCategory() {
  const picked = document.getElementById("saveFigureCategory").value;
  if (picked !== NEW_CATEGORY) return picked;
  return document.getElementById("saveFigureNew").value.trim();
} // end chosenCategory


/* finish: hands result to the save waiting on the dialog, once, and shuts the dialog. */
function finish(result) {
  const answer = dialogState().answer;
  dialogState().answer = null;
  const dialog = document.getElementById("saveFigureDialog");
  if (dialog.open) dialog.close();
  if (answer) answer(result);
} // end finish


/* wireDialog: the list, the buttons and Escape, wired once. */
function wireDialog(dialog) {
  if (dialogState().wired) return;
  dialogState().wired = true;

  document.getElementById("saveFigureCategory").addEventListener("change", () => {
    showNewCategory();
    if (document.getElementById("saveFigureCategory").value === NEW_CATEGORY) {
      document.getElementById("saveFigureNew").focus();
    }
  });

  // Save: both fields must say something, or the dialog stays open and says which is missing.
  document.getElementById("saveFigureForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const category = chosenCategory();
    const name     = document.getElementById("saveFigureName").value.trim();
    const note     = document.getElementById("saveFigureNote");
    if (!category) { note.textContent = "Type a name for the new category."; return; }
    if (!name)     { note.textContent = "Type a name for the figure."; return; }
    finish({ category, name });
  });

  document.getElementById("saveFigureCancel").addEventListener("click", () => finish(null));

  // Escape shuts a modal dialog by itself; the save waiting on it then gets no answer.
  dialog.addEventListener("close", () => finish(null));
} // end wireDialog
