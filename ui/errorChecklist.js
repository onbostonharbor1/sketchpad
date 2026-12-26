/* ui/errorChecklist.js
   ------------------------------------------------------------
   Errors as a checklist (Tier A step 3).

   An error stays on the list until Barry ticks it. Ticking writes a line
   to the error log, so the log keeps the whole history and the list can
   be worked out again after a restart:

       2026-11-03 10:12:40  Draw tab, Cycloid: x is undefined  (draw/drawRegular.js:88)
       2026-11-03 10:20:02  Acknowledged: Draw tab, Cycloid: x is undefined

   An error is "open" while some line reporting it has no later
   Acknowledged line with the same text. The same error reported again
   after it was ticked is open again.

   The red error bar (ui/errorReport.js) is the one place errors show: it
   lists this session's errors and, at start-up, the open errors from the
   logs (25 December; the Home Errors subtab and the Home alert bar are
   gone), each with a Tick checkbox that writes the Acknowledged line.

   Old logs may hold "Purged: ..." lines (the Purge ticked button is gone);
   those errors still do not appear. The log lines themselves are kept.

   Exports:
     errorStates(logTexts)    pure: every error with { key, line, count, done }
     openErrors(logTexts)     pure: the texts of the error logs, oldest
                              first, in; the open errors out, as
                              { key, line, count }, oldest first
     acknowledge(key)         writes the Acknowledged line (Node service)
     readErrorStates()        reads every error log and returns errorStates
     readOpenErrors()         the same, open errors only
     parseMaintenanceSummary(text)  pure: a manifest check log in, its problem lines out
     readManifestProblems()   the problems the newest manifest check log lists
   ------------------------------------------------------------ */

import { nodeDispatch, nodeListLogFiles, nodeReadLogFile } from "/ui/nodeLayer.js";

const ACK = "Acknowledged: ";
const PURGED = "Purged: ";
const TIME = /^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) {2}(.*)$/;


/* errorStates: go through every log line in order and work out, for each
   different error, whether it is open or ticked. An error line makes its
   key open (and counts it); an Acknowledged line makes it ticked; a Purged
   line removes it altogether (Purge ticked, on Home > Errors). The key is
   the line without its time and without the "(file:line)" at the end, so
   the same error from another place in the code still matches.
   Returns [{ key, line, count, done }], oldest first. */
export function errorStates(logTexts) {
  const all = new Map();                        // key -> { key, line, count, done }
  for (const text of logTexts) {
    for (const raw of String(text).split(/\r?\n/)) {
      const m = TIME.exec(raw);
      if (!m) continue;                         // the heading line, or blank
      const rest = m[2];
      if (rest.startsWith(ACK)) {
        const e = all.get(rest.slice(ACK.length));
        if (e) e.done = true;
        continue;
      }
      if (rest.startsWith(PURGED)) {
        all.delete(rest.slice(PURGED.length));
        continue;
      }
      const key = rest.replace(/ {2}\([^()]*\)$/, "");
      const old = all.get(key);
      if (old && !old.done) { old.count++; old.line = raw; }
      else {
        all.delete(key);                        // reported again after a tick: open again, at the end
        all.set(key, { key, line: raw, count: 1, done: false });
      }
    }
  }
  return [...all.values()];
} // end errorStates


/* openErrors: the errors not yet ticked, as { key, line, count }. */
export function openErrors(logTexts) {
  return errorStates(logTexts).filter((e) => !e.done).map(({ key, line, count }) => ({ key, line, count }));
} // end openErrors


/* acknowledge: write "Acknowledged: <key>" to today's error log. key is the
   error as openErrors gives it, or "where: message" from the error bar. */
export async function acknowledge(key) {
  await nodeDispatch("appendErrorLog", { entries: [{ where: "Acknowledged", message: key, place: "" }] });
} // end acknowledge


/* readErrorStates: every error from every error log the service lists,
   read oldest first, with its state (errorStates). Without the Node
   service, an empty list. */
export async function readErrorStates() {
  let files;
  try {
    files = (await nodeListLogFiles(1000)).files || [];
  } catch (err) {
    return [];
  }
  const names = files.map((f) => f.name).filter((n) => n.startsWith("errors_")).sort();
  const texts = [];
  for (const name of names) {
    try { texts.push((await nodeReadLogFile(name)).text || ""); }
    catch (err) { /* a log that cannot be read is skipped */ }
  }
  return errorStates(texts);
} // end readErrorStates


/* readOpenErrors: the errors not yet ticked. */
export async function readOpenErrors() {
  return (await readErrorStates()).filter((e) => !e.done);
} // end readOpenErrors


/* parseMaintenanceSummary: the problems listed at the top of a manifest check log, which starts

       PROBLEMS: 2
         patterns/circles: "ghost.js" is listed in manifest.json but the file is missing
         ...
       ADDED: 1

   Pure: the log text in, the problem lines out. */
export function parseMaintenanceSummary(text) {
  const lines = String(text).split(/\r?\n/);
  const at = lines.findIndex((l) => /^PROBLEMS: \d+/.test(l));
  if (at < 0) return [];
  const problems = [];
  for (let i = at + 1; i < lines.length && lines[i].startsWith("  "); i++) problems.push(lines[i].trim());
  return problems;
} // end parseMaintenanceSummary


/* readManifestProblems: the problems in the newest manifest check log (manifestMaintenance_*.txt, written by
   Rebuild & Validate and at start-up); none without the Node service or a log. */
export async function readManifestProblems() {
  try {
    const files = (await nodeListLogFiles(60)).files || [];
    const newest = files.find((f) => f.name.startsWith("manifestMaintenance_"));
    if (!newest) return [];
    return parseMaintenanceSummary((await nodeReadLogFile(newest.name)).text || "");
  } catch (err) {
    return [];
  }
} // end readManifestProblems

// end errorChecklist.js
