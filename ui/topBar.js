/* ===========================================================
   topBar.js
   -----------------------------------------------------------
   The top bar, at the right of the tabs (newGUI branch, 29 December 2026):
     Search commands   opens the command search (Ctrl+K, ui/commandSearch.js)
     Undo, Redo        of the figure on show (the same as Ctrl+Z, Ctrl+Y);
                       grey where there is nothing to undo or redo
   The buttons are declared in index.html.

   Exports:
     installTopBar()    wires the buttons; once, from main.js
     refreshTopBar()    puts Undo and Redo in step with the figure on show
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";
import { undoFigure, redoFigure, canUndo, canRedo } from "/ui/figures/figureUndo.js";
import { openCommandSearch } from "/ui/commandSearch.js";


/* refreshTopBar: Undo and Redo are live only on a figure with something to take back or put back. */
export function refreshTopBar() {
  const tabId = onScreenEditorId();
  const tabState = tabId ? uiState.figures.tabs[tabId] : null;
  document.getElementById("topUndo").disabled = !(tabState && canUndo(tabState));
  document.getElementById("topRedo").disabled = !(tabState && canRedo(tabState));
} // end refreshTopBar


/* installTopBar: wires the three buttons. Once. */
export function installTopBar() {
  const search = document.getElementById("topSearch");
  if (!search || search.dataset.wired === "yes") return;
  search.dataset.wired = "yes";
  search.addEventListener("click", openCommandSearch);
  document.getElementById("topUndo").addEventListener("click", () => { const id = onScreenEditorId(); if (id) undoFigure(id); });
  document.getElementById("topRedo").addEventListener("click", () => { const id = onScreenEditorId(); if (id) redoFigure(id); });
} // end installTopBar
