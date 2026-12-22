/* ui/draw/drawUndo.js
   ============================================================
   Draw Tab -- Undo and Redo (S34, 2026-12-06)
   ============================================================
   Role:
     The Draw tab's "book" for the shared undo (ui/undo.js): each open
     object's subtab keeps its own list of steps, and a step is a copy
     of the object's params, since its sliders and handles write only
     there.

   What makes a step:
     a handle drag, or a run of arrow presses on one handle
                       beforeMove on the object (interactor.js), keyed
                       by the handle, so a drag is one step
     a slider, tick box or colour
                       armed as the mouse or a key goes down on the
                       controls, kept when the redraw that follows
                       finds the params changed (drawRunner.js)
     Reset Parameters  one step (drawActions.js)
   Every one of these also marks the subtab's label " *" (the book's
   changed hook, ui/undo.js), so a handle drag marks a Polygon as a slider does.

   Putting a copy back: the params are refilled in place (the object
   and its arrays are kept, because the handle dragger holds the points
   array), the object is built afresh from them (init, as when a saved
   setting is opened), and the subtab is redrawn, which also rebuilds
   the sliders at their restored values.

   Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z work while Draw is showing, and the
   caption menu has Undo and Redo (drawCommands.js).

   Exports:
     rememberDrawStep(tabId, key)
     armDrawStep(tabId), commitArmedDrawStep(tabId)
     undoDraw(tabId), redoDraw(tabId)
     drawUndoMenuItems(tabId)
     wireDrawUndo(tabId, entry)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { rememberStep, armStep, commitArmedStep, undoStep, redoStep,
         undoMenuItems, registerUndoKeys } from "/ui/undo.js";
import { refreshInteractor } from "/ui/interactor.js";
// Circular imports (drawRunner.js imports this file). Safe: only used
// inside function bodies.
import { drawActiveTab } from "/ui/draw/drawRunner.js";
import { markTabDirty }  from "/ui/draw/drawNav.js";


/* drawBook: the subtab's book for ui/undo.js, or null if the subtab does
   not hold an object (the Categories subtab). */
function drawBook(tabId) {
  const info = uiState.draw.tabs[tabId];
  if (!info || info.type !== "object" || !info.drawRegistry) return null;
  return {
    holder:  info,
    copy:    () => structuredClone(info.drawRegistry.params),
    putBack: (params) => putBack(tabId, params),
    changed: () => markTabDirty(tabId)     // any change to the object marks the subtab's label (worklist 17)
  };
} // end drawBook


/* refill: puts saved's contents into params, keeping params and its arrays. */
function refill(params, saved) {
  for (const key of Object.keys(params)) if (!(key in saved)) delete params[key];
  for (const [key, value] of Object.entries(saved)) {
    const current = params[key];
    if (Array.isArray(current) && Array.isArray(value)) { current.length = 0; current.push(...value); }
    else params[key] = value;
  }
} // end refill


/* putBack: makes the saved params the object's own and shows them. */
function putBack(tabId, saved) {
  const info  = uiState.draw.tabs[tabId];
  const entry = info.drawRegistry;
  refill(entry.params, saved);
  entry.init();
  markTabDirty(tabId);
  if (uiState.draw.activeSubtab === tabId) {
    drawActiveTab();
    refreshInteractor();
  }
} // end putBack


/* rememberDrawStep: call before a change; key as in ui/undo.js. */
export function rememberDrawStep(tabId, key = null) {
  rememberStep(drawBook(tabId), key);
} // end rememberDrawStep


/* armDrawStep: the mouse or a key went down on the controls. */
export function armDrawStep(tabId) {
  armStep(drawBook(tabId));
} // end armDrawStep


/* commitArmedDrawStep: a redraw; if a control changed the params, a step. */
export function commitArmedDrawStep(tabId) {
  commitArmedStep(drawBook(tabId), "controls");
} // end commitArmedDrawStep


/* undoDraw / redoDraw: one step back or forward. True if anything happened. */
export function undoDraw(tabId) {
  return undoStep(drawBook(tabId));
} // end undoDraw

/* redoDraw: replay the next change in this Draw tab. */
export function redoDraw(tabId) {
  return redoStep(drawBook(tabId));
} // end redoDraw


/* drawUndoMenuItems: the caption menu's Edit group for the subtab. */
export function drawUndoMenuItems(tabId) {
  return undoMenuItems(uiState.draw.tabs[tabId], () => undoDraw(tabId), () => redoDraw(tabId));
} // end drawUndoMenuItems


/* ============================================================
   wireDrawUndo(tabId, entry)
   ------------------------------------------------------------
   Called as the subtab draws (drawRunner.js drawActiveTab): a handle
   move on the object is a step; a press on the controls arms one; the
   keys know what Draw's undo does. Doing it at every draw is cheap and
   means a copied, reset or reopened object is always wired.
   ============================================================ */
export function wireDrawUndo(tabId, entry) {
  entry.beforeMove = (h) => rememberDrawStep(tabId, "handle:" + h);
  const action = document.getElementById("action");
  if (action) {
    action.onpointerdown = () => armDrawStep(tabId);
    action.onkeydown     = () => armDrawStep(tabId);
  }
  registerUndoKeys("draw", {
    undo: () => undoDraw(uiState.draw.activeSubtab),
    redo: () => redoDraw(uiState.draw.activeSubtab)
  });
} // end wireDrawUndo

// end drawUndo.js
