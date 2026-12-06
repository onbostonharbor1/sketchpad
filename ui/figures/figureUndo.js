/* figureUndo.js
   ============================================================
   Figures Tab -- Undo and Redo (Phase A4, 2026-12-06)
   ============================================================
   Role:
     Keeps, for each figure subtab, a list of copies of the figure
     taken before each change, and puts one back on Undo. Built as
     the 27 October proposal (help/Overview/Design Notes/figuresUndo.html).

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
   is never undone. Files written (Save, Flatten into artifact...)
   are not taken back either.

   Keys: Ctrl+Z undoes; Ctrl+Y and Ctrl+Shift+Z redo. Left to the
   browser while the keyboard is in a text box.

   Exports:
     rememberForUndo(tabId, key)
     rememberCopy(tabId, copy)
     armUndo(tabId), commitArmedUndo(tabId, key)
     holdUndo(tabId, fn)
     undoFigure(tabId), redoFigure(tabId)
     canUndo(tabState), canRedo(tabState)
     activateUndoKeys(tabId), deactivateUndoKeys()
   ============================================================ */

import { uiState }     from "/ui/uiState.js";
import { reportError } from "/ui/errorReport.js";
// Circular imports (figureLayers.js and figureLayerPanel.js import this
// file). Safe: these are only used inside function bodies.
import { rebuildInstances } from "./figureLayers.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { redrawFigure }     from "./figureDraw.js";

const LIMIT   = 50;     // steps kept per figure
const RUN_GAP = 1500;   // milliseconds: same-key calls closer than this are one step

let keysController = null;


/* stacksOf: the figure subtab's undo record, made on first use. */
function stacksOf(tabState) {
  if (!tabState.undo) tabState.undo = { past: [], future: [], lastKey: null, lastTime: 0, armed: null, held: false };
  return tabState.undo;
} // end stacksOf


/* pushStep: adds one copy to past, unless it continues the run in progress. */
function pushStep(stacks, copy, key) {
  const now     = Date.now();
  const sameRun = key !== null && key === stacks.lastKey && now - stacks.lastTime < RUN_GAP;
  stacks.lastKey  = key;
  stacks.lastTime = now;
  if (sameRun) return;
  stacks.past.push(copy);
  if (stacks.past.length > LIMIT) stacks.past.shift();   // shift() drops the oldest
  stacks.future = [];
} // end pushStep


/* copyOf: a deep copy of the figure, or null (reported) if it cannot be copied. */
function copyOf(figure) {
  try {
    return structuredClone(figure);
  } catch (err) {
    reportError("Undo: copying the figure", err);
    return null;
  }
} // end copyOf


/* ============================================================
   rememberForUndo(tabId, key)
   ------------------------------------------------------------
   Call at the start of an action, before anything changes. See the
   header for key.
   ============================================================ */
export function rememberForUndo(tabId, key = null) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;
  const stacks = stacksOf(tabState);
  if (stacks.held) return;
  const sameRun = key !== null && key === stacks.lastKey && Date.now() - stacks.lastTime < RUN_GAP;
  if (sameRun) { stacks.lastTime = Date.now(); return; }   // no copy needed: the run's first copy stands
  const copy = copyOf(tabState.figure);
  if (copy) pushStep(stacks, copy, key);
} // end rememberForUndo


/* rememberCopy: pushes a copy the caller took before trying an action that may
   be refused (a right-click weld that would pull another weld apart), so a
   refused action leaves no step. */
export function rememberCopy(tabId, copy) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !copy) return;
  const stacks = stacksOf(tabState);
  if (!stacks.held) pushStep(stacks, copy, null);
} // end rememberCopy


/* armUndo: a copy taken as the mouse or a key goes down on the layer's controls. */
export function armUndo(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;
  stacksOf(tabState).armed = copyOf(tabState.figure);
} // end armUndo


/* commitArmedUndo: a control has changed the figure; the armed copy becomes a step. */
export function commitArmedUndo(tabId, key = null) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;
  const stacks = stacksOf(tabState);
  if (!stacks.armed || stacks.held) return;
  const copy = stacks.armed;
  stacks.armed = null;
  pushStep(stacks, copy, key);
} // end commitArmedUndo


/* holdUndo: runs fn with steps switched off, so a compound action is one step. */
export function holdUndo(tabId, fn) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState) return fn();
  const stacks = stacksOf(tabState);
  const was = stacks.held;
  stacks.held = true;
  try {
    return fn();
  } finally {
    stacks.held = was;
  }
} // end holdUndo


/* canUndo / canRedo: whether there is a step to take (the caption menu greys the items). */
export function canUndo(tabState) {
  return !!tabState?.undo?.past.length;
}
export function canRedo(tabState) {
  return !!tabState?.undo?.future.length;
}


/* putBack: makes `figure` the subtab's figure and shows it, keeping the current name and category. */
function putBack(tabId, figure) {
  const tabState = uiState.figures.tabs[tabId];
  figure.name     = tabState.figure.name;
  figure.category = tabState.figure.category;
  tabState.figure           = figure;
  tabState.selectedPoint    = null;     // what was selected may be gone
  tabState.centroidSelected = false;
  rebuildInstances(tabId);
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
  const tabState = uiState.figures.tabs[tabId];
  if (!canUndo(tabState)) return false;
  const stacks = stacksOf(tabState);
  stacks.future.push(tabState.figure);
  stacks.lastKey = null;                // the next action starts a new step
  stacks.armed   = null;
  putBack(tabId, stacks.past.pop());
  return true;
} // end undoFigure

export function redoFigure(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!canRedo(tabState)) return false;
  const stacks = stacksOf(tabState);
  stacks.past.push(tabState.figure);
  stacks.lastKey = null;
  stacks.armed   = null;
  putBack(tabId, stacks.future.pop());
  return true;
} // end redoFigure


/* ============================================================
   activateUndoKeys(tabId) / deactivateUndoKeys()
   ------------------------------------------------------------
   Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while this figure is on screen.
   A text box keeps its own undo; a slider or tick box does not have
   one, so the figure's undo works there too.
   ============================================================ */
export function activateUndoKeys(tabId) {
  deactivateUndoKeys();
  keysController = new AbortController();

  window.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (uiState.activeTab !== "figures" || uiState.figures.activeSubtab !== tabId) return;
    const target = e.target;
    const typing = target && (target.tagName === "TEXTAREA" || target.isContentEditable ||
      (target.tagName === "INPUT" && !["range", "checkbox", "radio", "color", "button"].includes(target.type)));
    if (typing) return;

    const key = e.key.toLowerCase();
    if (key === "z" && !e.shiftKey)                      undoFigure(tabId);
    else if (key === "y" || (key === "z" && e.shiftKey)) redoFigure(tabId);
    else return;
    e.preventDefault();                 // the browser's own undo does nothing useful here
  }, { signal: keysController.signal });
} // end activateUndoKeys

export function deactivateUndoKeys() {
  if (keysController) {
    keysController.abort();
    keysController = null;
  }
} // end deactivateUndoKeys

// end figureUndo.js
