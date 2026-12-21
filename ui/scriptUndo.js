/* ui/scriptUndo.js
   ============================================================
   Undo and Redo for scripts with sliders or handles (S34, 2026-12-06)
   ============================================================
   Role:
     A script that declares scriptInfo (sliders, and handles if it is
     interactive) gets undo through the shared ui/undo.js. A step is a
     copy of scriptInfo.params: the sliders and handles write only
     there. manyRowsColumns.js keeps everything that matters in params,
     so it comes back whole; a script keeping state of its own outside
     params comes back only partly (its own state is not copied).

   The script showing: the runner (scriptRunner.js) says which
   script's scriptInfo is on screen when it runs one with controls
   (setUndoScript), and forgets it when another script starts. Each run
   starts with no steps. One script at a time is on screen, so one list.

   What makes a step:
     a handle drag      beforeMove on scriptInfo (interactor.js),
                        keyed by the handle
     a slider, tick box, colour or button
                        armed as the mouse or a key goes down on the
                        controls, kept when the mouse or key comes up
                        (or a value is committed) if the params changed

   Putting a copy back: the params are refilled in place (arrays kept,
   since the handle dragger holds the points array), the script redraws
   by its own redrawHandler, the sliders are built again at the restored
   values, and the handles are armed again (the number of handles may
   have changed with a slider).

   Ctrl+Z and Ctrl+Y work on the tabs that run scripts (Gallery,
   Patterns, Utilities, Home); those tabs' caption menus show Undo and
   Redo when the script showing has scriptInfo.

   Exports:
     setUndoScript(info), scriptShowing()
     undoScript(), redoScript()
     scriptUndoMenuItems()
   ============================================================ */

import { rememberStep, armStep, commitArmedStep, undoStep, redoStep,
         undoMenuItems, registerUndoKeys } from "/ui/undo.js";
import { armInteractor } from "/ui/interactor.js";
import { buildParameterControls } from "/ui/parameterControls.js";

const SCRIPT_TABS = ["gallery", "patterns", "utilities", "home"];

// The scriptInfo of the script on screen with controls, or null.
let current = null;


/* scriptBook: the book for ui/undo.js, or null when no such script is showing. */
function scriptBook() {
  const info = current;
  if (!info || !info.params) return null;
  return {
    holder:  info,
    copy:    () => structuredClone(info.params),
    putBack: (params) => putBack(info, params)
  };
} // end scriptBook


/* refill: puts saved's contents into params, keeping params and its arrays. */
function refill(params, saved) {
  for (const key of Object.keys(params)) if (!(key in saved)) delete params[key];
  for (const [key, value] of Object.entries(saved)) {
    const now = params[key];
    if (Array.isArray(now) && Array.isArray(value)) { now.length = 0; now.push(...value); }
    else params[key] = value;
  }
} // end refill


/* putBack: the saved params back in the script, redrawn, sliders and handles renewed. */
function putBack(info, saved) {
  refill(info.params, saved);
  if (typeof info.redrawHandler === "function") info.redrawHandler();
  else {
    if (typeof info.update === "function") info.update(info.params);
    if (typeof info.draw === "function")   info.draw();
  }
  buildParameterControls(info);
  if (info.interactive === true && info.params.points) armInteractor(info);
  wireControls(info);
} // end putBack


/* wireControls: presses on the script's controls arm a step; letting go keeps it if anything changed. */
function wireControls(info) {
  const region = document.getElementById(info.targetId || "action");
  if (!region) return;
  const commit = () => setTimeout(() => commitArmedStep(scriptBook(), "controls"), 0);   // after the script's own handlers
  region.onpointerdown = () => armStep(scriptBook());
  region.onkeydown     = () => armStep(scriptBook());
  region.onpointerup   = commit;
  region.onkeyup       = commit;
  region.onchange      = commit;
} // end wireControls


/* ============================================================
   setUndoScript(info)
   ------------------------------------------------------------
   The runner tells which scriptInfo is now on screen with its
   controls built (null when a script without them starts). Starts its
   list afresh and wires its handles and controls.
   ============================================================ */
export function setUndoScript(info) {
  current = info || null;
  for (const tab of SCRIPT_TABS) registerUndoKeys(tab, { undo: undoScript, redo: redoScript });
  if (!current) return;
  delete current.undo;                                        // a new run, no steps yet
  current.beforeMove = (h) => rememberStep(scriptBook(), "handle:" + h);
  wireControls(current);
} // end setUndoScript


/* scriptShowing: the scriptInfo setUndoScript was last given, or null
   (the tests read the live params through it). */
export function scriptShowing() {
  return current;
} // end scriptShowing


/* undoScript / redoScript: one step back or forward. True if anything happened. */
export function undoScript() {
  return undoStep(scriptBook());
} // end undoScript

/* redoScript: replay the next change in the script editor history. */
export function redoScript() {
  return redoStep(scriptBook());
} // end redoScript


/* scriptUndoMenuItems: the Edit group for a caption menu, or nothing when
   the script showing has no scriptInfo (its menu is then as before). */
export function scriptUndoMenuItems() {
  if (!scriptBook()) return [];
  return undoMenuItems(current, undoScript, redoScript);
} // end scriptUndoMenuItems

// end scriptUndo.js
