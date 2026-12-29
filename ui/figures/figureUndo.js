/* figureUndo.js
   ============================================================
   Figures Tab -- Undo and Redo (Phase A4, 2026-12-06)
   ============================================================
   Role:
     Keeps, for each figure subtab, a list of copies of the figure
     taken before each change, and puts one back on Undo. Built as
     the 27 October proposal (help/Overview/Design Notes/figuresUndo.html).

   S34 (6 December): the stacks, steps, runs, arming and keys are now
   the shared undo in ui/undo.js, used by Draw and Gallery scripts too;
   this file is Figures' "book" for it (what to copy, how to put it
   back) and keeps its own names for the callers.

   How it works: a figure is plain data (figureModel.js), so
   structuredClone() copies it whole. Before an action changes
   anything, rememberForUndo() pushes a copy. Undo pops the copy, puts
   it back as the figure, and rebuilds the live drawing objects the
   way Open does (rebuildInstances in figureLayers.js). No action has
   to know how to reverse itself.

   One step per action. A step is "the figure as it was before the
   action began", so whatever the action goes on to change (a drag
   that ends in a weld, a join that moves three layers) is undone
   together. What makes one action:
     key     rememberForUndo(tabId, key): calls with the same key
             less than RUN_GAP apart are one step. A drag calls it on
             every move, a run of arrow presses on every press; each
             is one step. Without a key, every call is its own step.
     armed   the layer's sliders: the figure has already changed by
             the time a slider reports, so a copy is taken when the
             mouse or a key goes down on the controls (armUndo) and
             pushed only if a change follows (commitArmedUndo). A
             press that changes nothing leaves no step.
     held    holdUndo(tabId, fn): steps asked for while fn runs are
             ignored. For an action made of other actions (Break
             apart inserts several layers; the Parabola button
             inserts and welds).

   The stacks (view state, not saved with the figure), in
   tabState.undo:
     past      copies, oldest first, at most LIMIT
     future    figures undone, for Redo
     lastKey, lastTime   the run in progress (see key above)
     armed     the copy armUndo took, or null
     held      true while holdUndo runs
   A new step clears future. Opening a figure starts with no stack.
   Undo keeps the figure's current name and category, so a Save As
   is never undone. Files written (Save)
   are not taken back either.

   Keys: Ctrl+Z undoes; Ctrl+Y and Ctrl+Shift+Z redo (ui/undo.js
   registerUndoKeys). Left to the browser while the keyboard is in a
   text box.

   Exports:
     rememberForUndo(tabId, key)
     rememberCopy(tabId, copy, key)
     armUndo(tabId), commitArmedUndo(tabId, key)
     holdUndo(tabId, fn)
     restoreFigureCopy(tabId, copy)
     undoFigure(tabId), redoFigure(tabId)
     canUndo(tabState), canRedo(tabState)
     activateUndoKeys(tabId), deactivateUndoKeys()
   ============================================================ */

import { debugLog } from "/ui/debugLog.js";
import { uiState } from "/ui/uiState.js";
import { rememberStep, rememberCopyStep, armStep, commitArmedStep, holdSteps,
         undoStep, redoStep, canUndoStep, canRedoStep, registerUndoKeys } from "/ui/undo.js";
// Circular imports (figureLayers.js and figureLayerPanel.js import this
// file). Safe: these are only used inside function bodies.
import { rebuildInstances } from "./figureLayers.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { redrawFigure }     from "./figureDraw.js";
import { recordBroken }     from "./figureWeldMove.js";


/* figureBook: the figure subtab's book for ui/undo.js (see its header):
   the stacks live in the subtab's state, a copy is the whole figure, and
   putting one back rebuilds the drawing the way Open does. Null if the
   subtab holds no figure. */
function figureBook(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;
  return {
    holder:  tabState,
    copy:    () => structuredClone(tabState.figure),
    putBack: (figure) => putBack(tabId, figure)
  };
} // end figureBook


/* ============================================================
   rememberForUndo(tabId, key)
   ------------------------------------------------------------
   Call at the start of an action, before anything changes. See the
   header for key.
   ============================================================ */
export function rememberForUndo(tabId, key = null) {
  rememberStep(figureBook(tabId), key);
} // end rememberForUndo


/* rememberCopy: pushes a copy the caller took before trying an action that may
   be refused (a right-click weld that would pull another weld apart), so a
   refused action leaves no step. */
export function rememberCopy(tabId, copy, key = null) {
  rememberCopyStep(figureBook(tabId), copy, key);
} // end rememberCopy


/* armUndo: a copy taken as the mouse or a key goes down on the layer's controls. */
export function armUndo(tabId) {
  armStep(figureBook(tabId));
} // end armUndo


/* commitArmedUndo: a control has changed the figure; the armed copy becomes a step. */
export function commitArmedUndo(tabId, key = null) {
  commitArmedStep(figureBook(tabId), key);
} // end commitArmedUndo


/* holdUndo: runs fn with steps switched off, so a compound action is one step. */
export function holdUndo(tabId, fn) {
  return holdSteps(figureBook(tabId), fn);
} // end holdUndo


/* canUndo / canRedo: whether there is a step to take (the caption menu greys the items). */
export function canUndo(tabState) {
  return canUndoStep(tabState);
} // end canUndo
/* canRedo: check the current Figure's shared history for a redo step. */
export function canRedo(tabState) {
  return canRedoStep(tabState);
} // end canRedo


/* restoreFigureCopy(tabId, copy): makes the copy the subtab's figure again, as undo does, but without touching the
   undo or redo stacks. For an action that failed part way and put a copy of the figure back (item 121). */
export function restoreFigureCopy(tabId, copy) {
  putBack(tabId, copy);
} // end restoreFigureCopy


/* putBack: makes `figure` the subtab's figure and shows it, keeping the current name and category. */
function putBack(tabId, figure) {
  const tabState = uiState.figures.tabs[tabId];
  figure.name     = tabState.figure.name;
  figure.category = tabState.figure.category;
  tabState.figure           = figure;
  tabState.selectedPoint    = null;     // what was selected may be gone
  tabState.groupLayers      = [];       // a set of layer numbers from the figure that was
  tabState.centroidSelected = false;
  rebuildInstances(tabId);
  recordBroken(tabState);               // the padlocks' record follows the figure that is back
  renderLayerPanel(tabId);              // the strip, and sliders showing the restored values
  redrawFigure(tabId);
} // end putBack


/* ============================================================
   undoFigure(tabId) / redoFigure(tabId)
   ------------------------------------------------------------
   Undo: the figure now goes to future, the last copy in past comes
   back. Redo the other way round. True if anything happened.
   ============================================================ */
export function undoFigure(tabId) {
  debugLog(() => `undo in ${tabId}`);
  return undoStep(figureBook(tabId));
} // end undoFigure

/* redoFigure: restore the next Figure snapshot through the shared undo mechanism. */
export function redoFigure(tabId) {
  debugLog(() => `redo in ${tabId}`);
  return redoStep(figureBook(tabId));
} // end redoFigure


/* ============================================================
   activateUndoKeys(tabId) / deactivateUndoKeys()
   ------------------------------------------------------------
   Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while Figures is on screen, for
   the figure showing (ui/undo.js registerUndoKeys). The shared
   listener only acts for the tab on screen, so there is nothing to
   switch off; deactivateUndoKeys stays for its callers.
   ============================================================ */
export function activateUndoKeys() {
  registerUndoKeys("figures", {
    undo: () => undoFigure(uiState.figures.activeSubtab),
    redo: () => redoFigure(uiState.figures.activeSubtab),
    canUndo: () => canUndo(uiState.figures.tabs[uiState.figures.activeSubtab]),
    canRedo: () => canRedo(uiState.figures.tabs[uiState.figures.activeSubtab]),
    // Ctrl+S: an event, not an import (figuresSave.js imports this file).
    save: () => document.dispatchEvent(new CustomEvent("figure-save-key"))
  });
} // end activateUndoKeys

/* deactivateUndoKeys: retain the tab teardown hook for the shared undo keyboard handler. */
export function deactivateUndoKeys() {
} // end deactivateUndoKeys

// end figureUndo.js
