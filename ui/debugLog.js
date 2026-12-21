/* ui/debugLog.js
   ============================================================
   Debug logging for investigations (worklist item 2, 19 December)
   ============================================================
   Utilities > Tools > Stuff > "Debug log on or off" turns it on. It is off by default and lasts for the session only; it is not saved with
   figures or in utilities/settings.json.

   When on, debugLog(text) writes the line to the console and sends it to the
   Node service, which appends it to utilities/logfiles/trace_<date>.txt (as
   errors go to errors_<date>.txt). Lines are sent in batches.

   When off, debugLog does nothing but check a flag. Pass a function when the
   text is costly to build: debugLog(() => "..."), which runs only when on.

   Exports:
     setDebugLog(on)     turns logging on or off (the Stuff command calls it)
     debugLogOn()        true while logging is on
     debugLog(textOrFn)  one line, when on
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";

const BATCH_MS = 400;

/* debugLogOn: check whether the session is collecting diagnostics. */
export function debugLogOn() {
  return !!uiState.debugLog?.on;
} // end debugLogOn

/* setDebugLog: enable or disable diagnostic collection for this session. */
export function setDebugLog(on) {
  uiState.debugLog.on = !!on;
  if (!on) flushDebugLog();
} // end setDebugLog

/* debugLog: queue a diagnostic and evaluate lazy messages only when logging is enabled. */
export function debugLog(textOrFn) {
  const state = uiState.debugLog;
  if (!state || !state.on) return;
  // A malformed drawing should not fail a second time while formatting its trace.
  let text;
  try { text = String(typeof textOrFn === "function" ? textOrFn() : textOrFn); }
  catch (err) { text = "Could not format diagnostic: " + String(err?.message || err); }
  console.log("TRACE " + text);
  state.pending.push(text);
  if (!state.timer) state.timer = setTimeout(flushDebugLog, BATCH_MS);
} // end debugLog

/* flushDebugLog: send accumulated diagnostic messages to the log writer. */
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
