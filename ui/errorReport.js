/* ui/errorReport.js
   ------------------------------------------------------------
   Errors: shown on screen and written to the error log.

   Before this file, an error went to the browser console, where nobody
   looks. Now every error is:
     1. shown in the error bar (#errorBar in index.html), on every tab,
        until ticked: what failed, where, and the file and line;
     2. written to the error log, utilities/logfiles/errors_<date>.txt
        (one file per day, through the Node service). Utilities > Show
        Logs lists it, and the Home tab says at start-up when the newest
        one has errors (ui/homeAlert.js).

   Each error in the bar has a Tick button, and the bar has Tick all
   (Tier A step 3, ui/errorChecklist.js): ticking acknowledges the error
   in the log. Until ticked, an error stays on Home > Errors, across
   restarts.

   An error that repeats (a layer that fails on every redraw) is logged
   once; the bar counts the repeats. If the Node service is not running,
   the bar still shows the error and says it was not logged.

   Where errors come from:
     - reportError(where, err), called at the few places that catch an
       error so the rest of the app can carry on: each figure layer's
       draw (figureDraw.js), the Draw tab's redraw (drawRunner.js), a tab
       switch (setUI.js), the start-up checks.
     - Anything not caught at all: window "error" and
       "unhandledrejection", installed when this file is loaded (first,
       from main.js).

   This file never throws, and an error inside it is only written to the
   console, so a fault here cannot loop.

   Exports:
     reportError(where, err, item) show and log one error (item: what it is about, for its badge)
     reportProblems(where, list)   the same for a list of problem texts (a check's findings)
   ------------------------------------------------------------ */

import { debugLog } from "/ui/debugLog.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { acknowledge }  from "/ui/errorChecklist.js";
import { noteOpenError, forgetOpenError } from "/ui/openErrors.js";

import { showElement } from "/ui/visibility.js";
import { setting } from "/ui/settings.js";
const SHOWN = () => setting("errorBarShown");                 // how many different errors the bar lists  // Utilities > Settings (S11); default 5

// Every different error seen since the page was loaded, in order:
// { key, where, message, place, count, logged }
const seen = [];


/* ------------------------------------------------------------
   reportError(where, err)
   ------------------------------------------------------------
   where: a few words naming what was running ("Figure layer 3 (parabola)").
   err:   an Error, or anything else (a string is used as the message).
   item:  optional, the item the error is about, for its badge (S6,
          ui/openErrors.js): "draw:<registry key>" or "file:<path>".
          Written to the log inside the "(file:line)" bracket.
   ------------------------------------------------------------ */
export function reportError(where, err, item = null) {
  try {
    // An error caught, reported and thrown on (setUI does this) must not be
    // reported a second time by the uncaught-error handlers below.
    if (err && typeof err === "object") {
      if (err.sketchpadReported) return;
      try { err.sketchpadReported = true; } catch (e) { /* a frozen object: report it anyway */ }
    }
    debugLog(() => `error reported at ${where}`);
    const message = String((err && err.message) || err || "unknown error").split("\n")[0];
    const place   = placeOf(err);
    const key     = where + "|" + message;
    console.error(where + ": " + message, err);

    const old = seen.find((e) => e.key === key);
    if (old) {
      old.count++;
    } else {
      const entry = { key, where, message, place, item, count: 1, logged: null };
      seen.push(entry);
      writeToLog(entry);
      noteOpenError(where + ": " + message, item);   // its badge (ui/openErrors.js)
    }
    showBar();
  } catch (inner) {
    console.error("errorReport itself failed:", inner);
  }
} // end reportError


/* ------------------------------------------------------------
   reportProblems(where, list)
   ------------------------------------------------------------
   For a check that finds several problems (the registry check, a figure
   file check): each problem text is reported as its own error.
   ------------------------------------------------------------ */
export function reportProblems(where, list) {
  for (const text of list) reportError(where, text);
} // end reportProblems


// The file and line an error was raised at, from the first line of its
// stack that names a file of ours ("ui/figures/figureDraw.js:104").
function placeOf(err) {
  const stack = (err && err.stack) ? String(err.stack) : "";
  const m = stack.match(/\/((?:ui|draw|drawRegistry|classes|patterns|gallery|utilities|home)\/[^\s?:)]+)(?:\?[^\s:)]*)?:(\d+)/);
  return m ? m[1] + ":" + m[2] : "";
} // end placeOf


// Appends one error to today's error log. Never throws; notes whether it worked.
function writeToLog(entry) {
  nodeDispatch("appendErrorLog", {
    entries: [{ where: entry.where, message: entry.message,
                place: entry.item ? (entry.place ? entry.place + "; " : "") + "item " + entry.item : entry.place }]
  }).then(() => { entry.logged = true; showBar(); })
    .catch(() => { entry.logged = false; showBar(); });
} // end writeToLog


/* ------------------------------------------------------------
   The error bar
   ------------------------------------------------------------ */
function showBar() {
  const bar = document.getElementById("errorBar");
  if (!bar) return;
  if (seen.length === 0) { bar.innerHTML = ""; showElement(bar, false); return; }

  bar.innerHTML = "";
  const head = document.createElement("div");
  head.className = "alert-head";
  const title = document.createElement("strong");
  title.textContent = seen.length === 1 ? "An error:" : seen.length + " different errors:";
  // Tick all: every error listed is acknowledged in the log and leaves the bar.
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "alert-dismiss";
  dismiss.textContent = "Tick all";
  dismiss.title = "Acknowledge every error listed; each is noted in the error log";
  dismiss.addEventListener("click", () => { for (const e of seen.splice(0)) tick(e); showBar(); });
  head.appendChild(title);
  head.appendChild(dismiss);
  bar.appendChild(head);

  const ul = document.createElement("ul");
  for (const e of seen.slice(-SHOWN())) {
    const li = document.createElement("li");
    li.textContent = e.where + ": " + e.message +
                     (e.place ? "  (" + e.place + ")" : "") +
                     (e.count > 1 ? "  [" + e.count + " times]" : "") + "  ";
    // Tick: acknowledge this one error (errorChecklist.js); it leaves the bar.
    const tickBtn = document.createElement("button");
    tickBtn.type = "button";
    tickBtn.className = "alert-dismiss";
    tickBtn.textContent = "Tick";
    tickBtn.title = "Acknowledge this error; it is noted in the error log";
    tickBtn.addEventListener("click", () => {
      // An error already gone from the list (a Tick pressed twice) is not looked for again: indexOf would say -1 and remove the last one.
      const position = seen.indexOf(e);
      if (position >= 0) seen.splice(position, 1);
      tick(e);
      showBar();
    });
    li.appendChild(tickBtn);
    ul.appendChild(li);
  }
  bar.appendChild(ul);

  // A line under the errors only when there is something to say: more errors
  // than are shown, or errors that could not be logged. (Logging that worked
  // is not mentioned: Barry, 30 November 2026.)
  const notLogged = seen.some((e) => e.logged === false);
  const footText = (seen.length > SHOWN() ? "...and " + (seen.length - SHOWN()) + " earlier. " : "") +
    (notLogged ? "Not written to the error log: the Node service is not running." : "");
  if (footText) {
    const foot = document.createElement("div");
    foot.className = "alert-foot";
    foot.textContent = footText;
    bar.appendChild(foot);
  }
  showElement(bar, true, "block");
} // end showBar


// Acknowledges one error in the log. Never throws: without the Node service
// the tick only clears the bar (the error stays open on Home > Errors).
function tick(e) {
  acknowledge(e.where + ": " + e.message).catch(() => {});
  forgetOpenError(e.where + ": " + e.message);
} // end tick


/* ------------------------------------------------------------
   Errors nothing caught
   ------------------------------------------------------------ */
window.addEventListener("error", (ev) => {
  // A failed <img> or <script> load also arrives here, with no error object.
  if (!ev.error && !ev.message) return;
  reportError("Uncaught error", ev.error || ev.message);
});
window.addEventListener("unhandledrejection", (ev) => {
  reportError("Uncaught error (in an async step)", ev.reason);
});

// end errorReport.js
