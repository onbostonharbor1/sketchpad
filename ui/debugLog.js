/* ui/debugLog.js
   ============================================================
   Debug logging for investigations (worklist item 2, 19 December)
   ============================================================
   A Log checkbox in the Figures left command area (figure tabs only) turns it
   on. It is off by default and lasts for the session only; it is not saved with
   figures or in utilities/settings.json.

   When on, debugLog(text) writes the line to the console and sends it to the
   Node service, which appends it to utilities/logfiles/trace_<date>.txt (as
   errors go to errors_<date>.txt). Lines are sent in batches.

   When off, debugLog does nothing but check a flag. Pass a function when the
   text is costly to build: debugLog(() => "..."), which runs only when on.

   Exports:
     setDebugLog(on)     turns logging on or off (the checkbox calls it)
     debugLogOn()        true while logging is on
     debugLog(textOrFn)  one line, when on
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";

const BATCH_MS = 400;

export function debugLogOn() {
  return !!uiState.debugLog?.on;
} // end debugLogOn

export function setDebugLog(on) {
  uiState.debugLog.on = !!on;
  if (!on) flushDebugLog();
} // end setDebugLog

export function debugLog(textOrFn) {
  const state = uiState.debugLog;
  if (!state || !state.on) return;
  const text = typeof textOrFn === "function" ? textOrFn() : String(textOrFn);
  console.log("TRACE " + text);
  state.pending.push(text);
  if (!state.timer) state.timer = setTimeout(flushDebugLog, BATCH_MS);
} // end debugLog

function flushDebugLog() {
  const state = uiState.debugLog;
  if (!state) return;
  clearTimeout(state.timer);
  state.timer = null;
  if (!state.pending.length) return;
  const entries = state.pending.splice(0, state.pending.length);
  nodeDispatch("appendTraceLog", { entries }).catch((err) => console.error("debug log not written:", err));
} // end flushDebugLog

// end debugLog.js
