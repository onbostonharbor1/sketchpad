/* ui/undo.js
   ============================================================
   Undo and Redo, shared by the tabs (S34, 2026-12-06)
   ============================================================
   Role:
     Keeps a list of copies taken before each change and puts one back
     on Undo. It grew out of Figures' undo (figureUndo.js, Phase A4),
     which now uses it too; Gallery scripts with sliders or handles
     (ui/scriptUndo.js) use it as well. (Draw had a book too, until 25 December.)

   A book. Each tab hands this file a "book" saying what to keep and
   how to put it back:
     book.holder     the object the stacks live in (as holder.undo):
                     a figure subtab, a script's
                     scriptInfo. One holder, one list of steps.
     book.copy()     a deep copy of what an undo restores: the figure,
                     an object's params, a script's params
     book.putBack(c) makes copy c the current state and shows it
     book.changed()  optional: called whenever an action that changes the
                     state is about to start or has just changed it (a
                     remembered step, or an armed step that found a
                     change). A tab can use it for a changed mark on its
                     subtab's label, so every kind of change marks it
                     through this one path.
   The book is made fresh when needed; only the stacks are kept.

   One step per action. A step is "the state as it was before the
   action began", so whatever the action goes on to change is undone
   together. What makes one action:
     key     rememberStep(book, key): calls with the same key less
             than RUN_GAP() apart are one step. A drag calls it on every
             move, a run of arrow presses on every press; each is one
             step. Without a key, every call is its own step.
     armed   sliders: the state has already changed by the time a
             slider reports, so a copy is taken when the mouse or a key
             goes down on the controls (armStep) and kept as a step
             only if a change follows (commitArmedStep). A press that
             changes nothing leaves no step.
     held    holdSteps(book, fn): steps asked for while fn runs are
             ignored, for an action made of other actions.

   The stacks, in holder.undo (view state, never saved to a file):
     past      copies, oldest first, at most LIMIT()
     future    states undone, for Redo
     lastKey, lastTime   the run in progress (see key above)
     armed     the copy armStep took, or null
     held      true while holdSteps runs
   A new step clears future.

   Keys: Ctrl+Z undoes; Ctrl+Y and Ctrl+Shift+Z redo, on whichever tab
   is showing. Each tab says once what its undo and redo do
   (registerUndoKeys); one listener, started on the first call, asks
   the tab on screen. Left to the browser while the keyboard is in a
   text box (a slider or tick box has no undo of its own, so the tab's
   undo works there).

   Exports:
     rememberStep(book, key), rememberCopyStep(book, copy, key)
     armStep(book), commitArmedStep(book, key)
     holdSteps(book, fn)
     undoHere(which), undoStateHere()   the Undo and Redo buttons beside the tabs
     undoStep(book), redoStep(book)
     canUndoStep(holder), canRedoStep(holder)
     undoMenuItems(holder, undo, redo)
     registerUndoKeys(tabName, { undo, redo })
   ============================================================ */

import { uiState }     from "/ui/uiState.js";
import { reportError } from "/ui/errorReport.js";
import { setting } from "/ui/settings.js";

const LIMIT   = () => setting("undoSteps");     // steps kept per holder  // Utilities > Settings (S11); default 50
const RUN_GAP = () => setting("undoGap") * 1000;   // milliseconds: same-key calls closer than this are one step  // Utilities > Settings (S11); default 1500

// The tabs' Ctrl+Z / Ctrl+Y actions, by tab name ("figures", "draw" ...),
// and whether the one keydown listener has been started.
const keyActions = {};
let listening    = false;


/* stacksOf: the holder's undo record, made on first use. */
function stacksOf(holder) {
  if (!holder.undo) holder.undo = { past: [], future: [], lastKey: null, lastTime: 0, armed: null, held: false };
  return holder.undo;
} // end stacksOf


/* copyFrom: the book's copy, or null (reported) if it cannot be made. */
function copyFrom(book) {
  try {
    return book.copy();
  } catch (err) {
    reportError("Undo: copying the state", err);
    return null;
  }
} // end copyFrom


/* sameRun: true if a call with this key continues the run in progress. */
function sameRun(stacks, key) {
  return key !== null && key === stacks.lastKey && Date.now() - stacks.lastTime < RUN_GAP();
} // end sameRun


/* pushStep: adds one copy to past, unless it continues the run in progress. */
function pushStep(stacks, copy, key) {
  const continuing = sameRun(stacks, key);
  stacks.lastKey  = key;
  stacks.lastTime = Date.now();
  if (continuing) return;
  stacks.past.push(copy);
  if (stacks.past.length > LIMIT()) stacks.past.shift();   // shift() drops the oldest
  stacks.future = [];
} // end pushStep


/* ============================================================
   rememberStep(book, key)
   ------------------------------------------------------------
   Call at the start of an action, before anything changes. See the
   header for key.
   ============================================================ */
export function rememberStep(book, key = null) {
  if (!book || !book.holder) return;
  if (book.changed) book.changed();
  const stacks = stacksOf(book.holder);
  if (stacks.held) return;
  if (sameRun(stacks, key)) { stacks.lastTime = Date.now(); return; }   // the run's first copy stands
  const copy = copyFrom(book);
  if (!copy) return;
  stacks.armed = null;     // a press on the controls that led to this action instead is not a step of its own
  pushStep(stacks, copy, key);
} // end rememberStep


/* rememberCopyStep: pushes a copy the caller took before trying an action
   that may be refused, so a refused action leaves no step. */
export function rememberCopyStep(book, copy, key = null) {
  if (!book || !book.holder || !copy) return;
  if (book.changed) book.changed();
  const stacks = stacksOf(book.holder);
  if (!stacks.held) pushStep(stacks, copy, key);
} // end rememberCopyStep


/* armStep: a copy taken as the mouse or a key goes down on the controls. */
export function armStep(book) {
  if (!book || !book.holder) return;
  stacksOf(book.holder).armed = copyFrom(book);
} // end armStep


/* commitArmedStep: a control has redrawn; if the state really changed
   since armStep, the armed copy becomes a step. A redraw for some other
   reason (a tab coming back into view) changes nothing and leaves none. */
export function commitArmedStep(book, key = null) {
  if (!book || !book.holder) return;
  const stacks = stacksOf(book.holder);
  if (!stacks.armed || stacks.held) return;
  const now = copyFrom(book);
  if (now && JSON.stringify(now) === JSON.stringify(stacks.armed)) return;   // nothing changed yet: stay armed
  const copy = stacks.armed;
  stacks.armed = null;
  pushStep(stacks, copy, key);
  if (book.changed) book.changed();
} // end commitArmedStep


/* holdSteps: runs fn with steps switched off, so a compound action is one step. */
export function holdSteps(book, fn) {
  if (!book || !book.holder) return fn();
  const stacks = stacksOf(book.holder);
  const was = stacks.held;
  stacks.held = true;
  try {
    return fn();
  } finally {
    stacks.held = was;
  }
} // end holdSteps


/* canUndoStep / canRedoStep: whether there is a step to take (caption menus grey the items). */
export function canUndoStep(holder) {
  return !!holder?.undo?.past.length;
} // end canUndoStep
/* canRedoStep: a redo is available only while the future stack has entries. */
export function canRedoStep(holder) {
  return !!holder?.undo?.future.length;
} // end canRedoStep


/* ============================================================
   undoStep(book) / redoStep(book)
   ------------------------------------------------------------
   Undo: a copy of the state now goes to future, the last copy in
   past comes back. Redo the other way round. True if anything
   happened.
   ============================================================ */
export function undoStep(book) {
  if (!book || !canUndoStep(book.holder)) return false;
  const stacks = stacksOf(book.holder);
  const now = copyFrom(book);
  if (!now) return false;
  stacks.future.push(now);
  stacks.lastKey = null;                // the next action starts a new step
  stacks.armed   = null;
  book.putBack(stacks.past.pop());
  return true;
} // end undoStep

/* redoStep: restore the next future state and retain the current state for undo. */
export function redoStep(book) {
  if (!book || !canRedoStep(book.holder)) return false;
  const stacks = stacksOf(book.holder);
  const now = copyFrom(book);
  if (!now) return false;
  stacks.past.push(now);
  stacks.lastKey = null;
  stacks.armed   = null;
  book.putBack(stacks.future.pop());
  return true;
} // end redoStep


/* ============================================================
   undoMenuItems(holder, undo, redo)
   ------------------------------------------------------------
   The caption menu's Edit group: a heading, then Undo and Redo,
   greyed when there is nothing to do. undo and redo are what the
   items run.
   ============================================================ */
export function undoMenuItems(holder, undo, redo) {
  return [
    { heading: "Edit" },
    { label: "Undo", disabled: !canUndoStep(holder), tooltip: "Undo the last change (Ctrl+Z)", onClick: undo },
    { label: "Redo", disabled: !canRedoStep(holder), tooltip: "Redo what was undone (Ctrl+Y)",  onClick: redo }
  ];
} // end undoMenuItems


/* ============================================================
   registerUndoKeys(tabName, { undo, redo })
   ------------------------------------------------------------
   Says what Ctrl+Z and Ctrl+Y do while tabName is the tab showing
   (uiState.activeTab). undo and redo look up what is open when they
   run. The first call starts the one keydown listener.
   ============================================================ */
export function registerUndoKeys(tabName, actions) {
  keyActions[tabName] = actions;
  if (listening) return;
  listening = true;

  window.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const actionsHere = keyActions[uiState.activeTab];
    if (!actionsHere) return;
    const target = e.target;
    const typing = target && (target.tagName === "TEXTAREA" || target.isContentEditable ||
      (target.tagName === "INPUT" && !["range", "checkbox", "radio", "color", "button"].includes(target.type)));
    if (typing) return;

    const key = e.key.toLowerCase();
    if (key === "z" && !e.shiftKey)                      actionsHere.undo();
    else if (key === "y" || (key === "z" && e.shiftKey)) actionsHere.redo();
    else if (key === "s" && !e.shiftKey && actionsHere.save) actionsHere.save();   // Ctrl+S (17 December)
    else return;
    e.preventDefault();                 // the browser's own undo does nothing useful here
  });
} // end registerUndoKeys

/* ============================================================
   undoHere(which) / undoStateHere()
   ------------------------------------------------------------
   The Undo and Redo buttons next to the tabs (ui/undoButtons.js) do what
   the keys do. undoHere("undo" or "redo") runs the action the tab showing
   registered; true if the tab has one. undoStateHere() says { undo, redo },
   whether the tab can take a step back or forward now (a tab that did not
   register canUndo and canRedo says false for both).
   ============================================================ */
export function undoHere(which) {
  const actionsHere = keyActions[uiState.activeTab];
  if (!actionsHere) return false;
  if (which === "redo") actionsHere.redo(); else actionsHere.undo();
  return true;
} // end undoHere


/* undoStateHere: whether Undo and Redo have a step now, on the tab showing. */
export function undoStateHere() {
  const actionsHere = keyActions[uiState.activeTab];
  if (!actionsHere) return { undo: false, redo: false };
  return {
    undo: typeof actionsHere.canUndo === "function" && actionsHere.canUndo() === true,
    redo: typeof actionsHere.canRedo === "function" && actionsHere.canRedo() === true
  };
} // end undoStateHere

// end undo.js
