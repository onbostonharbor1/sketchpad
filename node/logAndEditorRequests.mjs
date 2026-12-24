/* ===========================================================
   logAndEditorRequests.mjs  (Node.js)
   -----------------------------------------------------------
   Requests that list and read the files in ./utilities/logfiles, append to the error
   log there, and open a project file in VS Code.
   Called by the dispatcher in sketchpadService.mjs.
   =========================================================== */

import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { assertDirectoryExists, assertFileExists } from "./serviceFileHelpers.mjs";


/* ===========================================================
   TASK: listLogFiles

   DESCRIPTION
   -----------
   Returns newest N log files from ./utilities/logfiles.

   Payload (optional):
     { limit : 10 }

   Returns:
     {
       request: "listLogFiles",
       status: "ok",
       dir: "<absolute dir>",
       limit: <number>,
       files: [
         { name, mtimeMs, mtimeIso, size }
       ]
     }
=========================================================== */
export async function listLogFiles(payload = {}) {

  const limitRaw = payload.limit;
  const limit = (typeof limitRaw === "number" && limitRaw > 0) ? limitRaw : 10;

  const logDir = path.resolve("./utilities/logfiles");
  fs.mkdirSync(logDir, { recursive: true });

  const entries = fs.readdirSync(logDir, { withFileTypes: true });

  const files = [];

  for (const ent of entries) {
    if (!ent.isFile()) continue;

    const name = ent.name;

    // You can broaden this later if needed.
    if (!name.toLowerCase().endsWith(".txt")) continue;

    const full = path.join(logDir, name);
    const st = fs.statSync(full);

    files.push({
      name,
      mtimeMs: st.mtimeMs,
      mtimeIso: new Date(st.mtimeMs).toISOString(),
      size: st.size
    });
  }

  // newest first
  files.sort((a, b) => b.mtimeMs - a.mtimeMs);

  const sliced = files.slice(0, limit);

  return {
    request: "listLogFiles",
    status: "ok",
    dir: logDir,
    limit,
    files: sliced
  };

} // end listLogFiles


/* ===========================================================
   TASK: deleteLogFiles (9 December 2026)
   -----------------------------------------------------------
   Deletes log files the person has agreed to delete (Show Logs offers
   the ones older than Settings > Housekeeping > Keep logs). Only plain
   .txt files directly in utilities/logfiles; anything else is refused.
     payload:  { names: ["errors_2026-10-01.txt", ...] }
     returns:  { status: "ok", deleted: [names] }
=========================================================== */
export async function deleteLogFiles(payload = {}) {
  const names = payload.names;
  if (!Array.isArray(names)) throw new Error("deleteLogFiles: names must be a list");
  const logDir  = path.resolve("./utilities/logfiles");
  const deleted = [];
  for (const name of names) {
    if (typeof name !== "string" || !/^[\w.-]+\.txt$/.test(name)) throw new Error("deleteLogFiles: not a log file name: " + name);
    const full = path.join(logDir, name);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) { fs.unlinkSync(full); deleted.push(name); }
  }
  return { request: "deleteLogFiles", status: "ok", deleted };
} // end deleteLogFiles


/* ===========================================================
   TASK: readLogFile

   DESCRIPTION
   -----------
   Reads one logfile from ./utilities/logfiles and returns text.

   Payload:
     { name : "<filename>" }

   Returns:
     {
       request: "readLogFile",
       status: "ok",
       name: "<filename>",
       text: "<file contents>"
     }
=========================================================== */
export async function readLogFile(payload = {}) {

  const name = payload.name;

  if (typeof name !== "string" || name.trim() === "") {
    throw new Error("readLogFile: name missing/invalid");
  }

  // fail-fast: disallow path separators
  if (name.indexOf("/") >= 0 || name.indexOf("\\") >= 0) {
    throw new Error("readLogFile: invalid name (no path separators allowed): " + name);
  }

  const logDir = path.resolve("./utilities/logfiles");
  assertDirectoryExists(logDir, "readLogFile: log dir missing: " + logDir);

  const full = path.join(logDir, name);
  assertFileExists(full, "readLogFile: file missing: " + full);

  const text = fs.readFileSync(full, "utf8");

  return {
    request: "readLogFile",
    status: "ok",
    name,
    text
  };

} // end readLogFile


/* ===========================================================
   TASK: openInEditor

   DESCRIPTION
   -----------
   Opens a source file of this project in a desktop editor.

   payload: { editor: "vscode", file: "/drawRegistry/x.js" }

   SAFETY
   ------
   The service listens on localhost only, but it still refuses
   anything that is not an existing file inside the project folder
   (the current directory), anything under node_modules or .git,
   and any file name with characters other than letters, digits
   and  _ . - / space. The editor command comes from a fixed list,
   never from the request.
   =========================================================== */
// To offer another editor, add its command name(s) here and a button
// in makeNotesItem (ui/menuCmds.js).
const EDITOR_COMMANDS = {
  vscode: ["code"]
};


/* openInEditor: the request (see the header above). */
export async function openInEditor(payload = {}) {

  const editor = payload.editor;
  const file   = payload.file;

  if (!Object.prototype.hasOwnProperty.call(EDITOR_COMMANDS, editor)) {
    throw new Error("openInEditor: unknown editor: " + editor);
  }
  if (typeof file !== "string" || !/^[A-Za-z0-9_.\-\/ ]+$/.test(file)) {
    throw new Error("openInEditor: invalid file name");
  }
  if (file.split("/").includes("..")) {
    throw new Error("openInEditor: invalid file name");
  }

  const root = path.resolve(".");
  const full = path.resolve(root, "." + (file.startsWith("/") ? file : "/" + file));
  const rel  = path.relative(root, full);

  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error("openInEditor: file is outside the project");
  }
  const parts = rel.split(path.sep);
  if (parts.includes("node_modules") || parts.includes(".git")) {
    throw new Error("openInEditor: file not allowed: " + rel);
  }
  assertFileExists(full, "openInEditor: file missing: " + full);

  // Try each command name in turn; the first one that starts wins.
  const candidates = EDITOR_COMMANDS[editor];
  let lastError = null;

  for (const cmd of candidates) {
    const outcome = await launchDetached(cmd, [full]);
    if (outcome === "ok") {
      return { request: "openInEditor", status: "ok", editor, file: rel };
    }
    lastError = outcome;
  }

  throw new Error(
    "openInEditor: could not start " + candidates.join(" or ") +
    " (" + lastError + "). Is it on the PATH?"
  );

} // end openInEditor


// Starts a command detached from this service. Resolves "ok" when it
// started (or is still running after a moment), else a short reason.
function launchDetached(cmd, args) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };

    // On Windows, "code" is a .cmd file, which needs a shell. The file
    // name was validated above, and the command name is from a fixed list.
    // Through the Windows shell a name with a space (or &, ^, brackets) must be quoted or it is split.
    const windows = process.platform === "win32";
    const passed  = windows ? args.map((arg) => (/[\s&^()]/.test(arg) ? '"' + arg + '"' : arg)) : args;

    const child = spawn(cmd, passed, {
      detached: true,
      stdio: "ignore",
      shell: windows,
      windowsHide: true
    });

    child.on("error", (e) => finish(e.code || "error"));
    child.on("exit", (code) => finish(code === 0 || code === null ? "ok" : "exit code " + code));
    setTimeout(() => { child.unref(); finish("ok"); }, 1200);
  });
} // end launchDetached


/* ===========================================================
   TASK: appendErrorLog

   DESCRIPTION
   -----------
   Appends errors reported by the app (ui/errorReport.js) to today's
   error log, ./utilities/logfiles/errors_<YYYY-MM-DD>.txt. A new file
   starts with a heading line. Each error is one line, beginning with
   its time, then where it happened, the message, and the file and line:

       2026-11-02 14:03:11  Figure "star", layer 3 (parabola): x is undefined  (ui/figures/figureDraw.js:104)

   Payload:
     { entries: [ { where, message, place } ] }

   Returns:
     { request: "appendErrorLog", status: "ok", name: "<filename>", added: <number> }
=========================================================== */
export async function appendErrorLog(payload = {}) {

  const entries = payload.entries;
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error("appendErrorLog: entries missing or empty");
  }

  const logDir = path.resolve("./utilities/logfiles");
  fs.mkdirSync(logDir, { recursive: true });

  const now  = new Date();
  const pad  = (n) => String(n).padStart(2, "0");
  const day  = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  const time = day + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
  const name = "errors_" + day + ".txt";
  const full = path.join(logDir, name);

  // One line per error: newlines inside the text would split it.
  const oneLine = (v) => String(v === undefined || v === null ? "" : v).replace(/[\r\n]+/g, " ").slice(0, 500);

  let text = "";
  if (!fs.existsSync(full)) text += "ERRORS reported by Sketchpad on " + day + " (one line each, oldest first)\n";
  for (const e of entries) {
    const place = oneLine(e && e.place);
    text += time + "  " + oneLine(e && e.where) + ": " + oneLine(e && e.message) + (place ? "  (" + place + ")" : "") + "\n";
  }
  fs.appendFileSync(full, text, "utf8");

  return { request: "appendErrorLog", status: "ok", name, added: entries.length };

} // end appendErrorLog


/* ===========================================================
   TASK: appendTraceLog

   DESCRIPTION
   -----------
   Appends debug-log lines (the Log checkbox, ui/debugLog.js) to
   ./utilities/logfiles/trace_<date>.txt. One line per entry; a newline inside an
   entry is turned into a space. Only written while the Log checkbox is on.

   PAYLOAD
   -------
     entries: array of strings (non-empty)

   RETURNS
   -------
     { request: "appendTraceLog", status: "ok", name: "<filename>", added: <number> }
   =========================================================== */

export async function appendTraceLog(payload = {}) {

  const entries = payload.entries;
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error("appendTraceLog: entries missing or empty");
  }

  const logDir = path.resolve("./utilities/logfiles");
  fs.mkdirSync(logDir, { recursive: true });

  const now  = new Date();
  const pad  = (n) => String(n).padStart(2, "0");
  const day  = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  const time = day + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds()) + "." + String(now.getMilliseconds()).padStart(3, "0");
  const name = "trace_" + day + ".txt";
  const full = path.join(logDir, name);

  const oneLine = (v) => String(v === undefined || v === null ? "" : v).replace(/[\r\n]+/g, " ").slice(0, 4000);

  let text = "";
  if (!fs.existsSync(full)) text += "TRACE from the debug log on " + day + " (one line each, oldest first)\n";
  for (const e of entries) text += time + "  " + oneLine(e) + "\n";
  fs.appendFileSync(full, text, "utf8");

  return { request: "appendTraceLog", status: "ok", name, added: entries.length };
} // end appendTraceLog


/* ===========================================================
   TASK: appendStartupLog

   DESCRIPTION
   -----------
   Appends one start-up time to today's start-up log,
   ./utilities/logfiles/startup_<YYYY-MM-DD>.txt. Start-up times are not
   errors: they are kept apart from the error log, so they never raise
   the Home errors bar. A new file starts with a heading line. Each
   start-up is one line, beginning with its time:

       2026-12-14 15:53:05  Sketchpad shown 6641 ms after the page began loading

   Payload:
     { ms: <number> }   milliseconds from the start of the page load to
                        the first painted frame of Sketchpad

   Returns:
     { request: "appendStartupLog", status: "ok", name: "<filename>", added: 1 }
=========================================================== */
export async function appendStartupLog(payload = {}) {

  const ms = payload.ms;
  if (typeof ms !== "number" || !isFinite(ms) || ms < 0) {
    throw new Error("appendStartupLog: ms missing or not a number");
  }

  const logDir = path.resolve("./utilities/logfiles");
  fs.mkdirSync(logDir, { recursive: true });

  const now  = new Date();
  const pad  = (n) => String(n).padStart(2, "0");
  const day  = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  const time = day + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
  const name = "startup_" + day + ".txt";
  const full = path.join(logDir, name);

  let text = "";
  if (!fs.existsSync(full)) text += "START-UP TIMES reported by Sketchpad on " + day + " (one line each, oldest first)\n";
  text += time + "  Sketchpad shown " + Math.round(ms) + " ms after the page began loading\n";
  fs.appendFileSync(full, text, "utf8");

  return { request: "appendStartupLog", status: "ok", name, added: 1 };

} // end appendStartupLog
