/* ===========================================================
   undoButtons.js
   -----------------------------------------------------------
   The Undo and Redo buttons at the right of the tab bar, above the strip
   that runs under the tabs (Barry, 29 December 2026). They do what Ctrl+Z
   and Ctrl+Y do on the tab showing (ui/undo.js: undoHere), and are grey
   where that tab has nothing to take back or put back, or no undo (Home,
   Draw). The buttons are declared in index.html (#undoArea).
   The state is looked at on every animation frame, so a step made by a drag
   or a slider greys or lights them at once without each of those saying so.

   Exports:
     installUndoButtons()   wires the buttons and starts the loop; once, from main.js
   =========================================================== */

import { undoHere, undoStateHere } from "/ui/undo.js";


/* refreshUndoButtons: puts the two buttons in step with the tab showing, then asks for the next frame. */
function refreshUndoButtons() {
  const state = undoStateHere();
  const undo = document.getElementById("undoButton");
  const redo = document.getElementById("redoButton");
  if (undo.disabled === state.undo) undo.disabled = !state.undo;
  if (redo.disabled === state.redo) redo.disabled = !state.redo;
  requestAnimationFrame(refreshUndoButtons);
} // end refreshUndoButtons


/* installUndoButtons: wires the buttons and starts the loop. Once. */
export function installUndoButtons() {
  const undo = document.getElementById("undoButton");
  if (!undo || undo.dataset.wired === "yes") return;
  undo.dataset.wired = "yes";
  undo.addEventListener("click", () => undoHere("undo"));
  document.getElementById("redoButton").addEventListener("click", () => undoHere("redo"));
  refreshUndoButtons();
} // end installUndoButtons
