/* ui/logRetention.js
   ------------------------------------------------------------
   Keep logs for (Settings > Housekeeping, keepLogsDays): logs older than
   that many days are deleted by themselves, with no button and no prompt
   (12 December, Barry: "auto delete them"). Run at start-up for manifest
   checks and other logs, and when Show Logs opens, which also covers
   error logs. An error log that holds an error not yet ticked
   (uiState.openErrors) is never deleted. Empty setting: keep every log.
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { setting } from "/ui/settings.js";
import { nodeListLogFiles, nodeReadLogFile, nodeDispatch } from "/ui/nodeLayer.js";

/* pruneOldLogs(includeErrorLogs): deletes the old logs. Error logs are
   considered only when includeErrorLogs is true (Show Logs), because only
   then is uiState.openErrors known. Returns the names deleted. */
export async function pruneOldLogs(includeErrorLogs) {
  const days = setting("keepLogsDays");
  if (!days) return [];
  const all = (await nodeListLogFiles(10000)).files || [];
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const old = [];
  for (const f of all) {
    if (f.mtimeMs >= cutoff) continue;
    if (f.name.startsWith("errors_")) {
      if (!includeErrorLogs) continue;
      const text = (await nodeReadLogFile(f.name)).text || "";
      if (uiState.openErrors.some((e) => text.includes(e.key))) continue;   // an open error lives here
    }
    old.push(f.name);
  }
  if (!old.length) return [];
  const report = await nodeDispatch("deleteLogFiles", { names: old });
  return report.deleted || [];
} // end pruneOldLogs
