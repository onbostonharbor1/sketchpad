/* ===========================================================
   showLogs.js  - Utilities/Tools script (runPattern)
   -----------------------------------------------------------
   PURPOSE
   -------
   Show the newest log files in a radio list (Action panel), in three
   groups: error logs (errors_<date>.txt, written by ui/errorReport.js),
   manifest checks (manifestMaintenance_*.txt), and any others.
   Selecting a radio displays the log in #text. The newest is shown first.

   Keep logs (9 December): when Utilities > Settings > Housekeeping >
   Keep logs for is set, the logs older than that many days are offered
   for deletion at the top of the list, with a button; nothing is
   deleted until it is pressed and confirmed. An error log that still has
   an error not yet ticked (uiState.openErrors) is never offered.

   Node tasks used:
     - listLogFiles
     - readLogFile
     - deleteLogFiles
=========================================================== */

import { nodeListLogFiles, nodeReadLogFile, nodeDispatch } from "/ui/nodeLayer.js";
import { uiState } from "/ui/uiState.js";
import { setting } from "/ui/settings.js";
import { escapeHtml } from "/ui/htmlText.js";

export async function runPattern() {

  const action = document.getElementById("action");
  if (!action) throw new Error("showLogs: #action missing");

  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("showLogs: #text missing");

  action.innerHTML = "";
  textDiv.innerHTML = "Loading log list...";

  await offerOldLogs(action);
  const report = await nodeListLogFiles(30);
  if (!report || report.status !== "ok") {
    throw new Error("showLogs: listLogFiles failed: " + JSON.stringify(report));
  }

  const files = report.files;
  if (!Array.isArray(files)) {
    throw new Error("showLogs: listLogFiles returned files that is not an array");
  }

  renderRadioList(action, files, async (name) => {
    const r = await nodeReadLogFile(name);
    if (!r || r.status !== "ok") {
      throw new Error("showLogs: readLogFile failed: " + JSON.stringify(r));
    }
    renderLogText(textDiv, r.text, name);
  });

  // Default behavior: auto-select newest (first) if any.
  if (files.length > 0) {
    const firstName = files[0].name;
    selectRadioAndLoad(action, firstName);
  } else {
    textDiv.innerHTML = "(No .txt log files found in utilities/logfiles)";
  }

} // end runPattern


/* offerOldLogs: the logs older than Keep logs for (Settings), less any error
   log holding an error not yet ticked, offered for deletion with a button. */
async function offerOldLogs(actionDiv) {
  const days = setting("keepLogsDays");
  if (!days) return;
  const all = (await nodeListLogFiles(10000)).files || [];
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const old = [];
  for (const f of all) {
    if (f.mtimeMs >= cutoff) continue;
    if (f.name.startsWith("errors_")) {
      const text = (await nodeReadLogFile(f.name)).text || "";
      if (uiState.openErrors.some((e) => text.includes(e.key))) continue;   // an open error lives here
    }
    old.push(f.name);
  }
  if (!old.length) return;

  const box = document.createElement("div");
  box.className = "ctrl-field";
  const note = document.createElement("div");
  note.textContent = old.length + (old.length === 1 ? " log is" : " logs are") + " older than " + days + (days === 1 ? " day." : " days.");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Delete them";
  button.title = old.join("\n");
  button.addEventListener("click", async () => {
    if (!window.confirm("Delete " + old.length + " old log file(s)?\n\n" + old.join("\n"))) return;
    await nodeDispatch("deleteLogFiles", { names: old });
    await runPattern();                 // the list again, without them
  });
  box.append(note, button);
  actionDiv.appendChild(box);
} // end offerOldLogs


function renderRadioList(actionDiv, files, onSelect) {

  const wrap = document.createElement("div");

  const groupName = "utilities-logfiles";

  // Three groups, each newest first. Every file goes in exactly one.
  const groups = [
    { title: "Error logs",      test: (n) => n.startsWith("errors_") },
    { title: "Manifest checks", test: (n) => n.startsWith("manifestMaintenance_") },
    { title: "Other logs",      test: () => true }
  ];
  const placed = new Set();
  let i = 0;
  for (const g of groups) {
    const inGroup = files.filter((f) => !placed.has(f) && f && typeof f.name === "string" && g.test(f.name));
    if (!inGroup.length) continue;
    inGroup.forEach((f) => placed.add(f));

    const header = document.createElement("div");
    header.textContent = g.title + " (newest first):";
    header.style.margin = "8px 0 4px";
    header.style.fontWeight = "bold";
    wrap.appendChild(header);

    for (const f of inGroup) addRow(f, i++);
  }
  actionDiv.appendChild(wrap);

  // One radio button and its label, added to wrap.
  function addRow(f, i) {

    const row = document.createElement("div");
    row.className = "ctrl-field";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = groupName;
    input.value = f.name;
    input.id = "logradio-" + i;

    const label = document.createElement("label");
    label.className = "ctrl-label";
    label.htmlFor = input.id;

    // label text: filename (and optional size)
    label.textContent = formatLogLabel(f.name);


    input.addEventListener("change", async () => {
      if (input.checked) {
        await onSelect(input.value);
      }
    });

    row.appendChild(label);
    row.appendChild(input);
    wrap.appendChild(row);
  } // end addRow

} // end renderRadioList


function selectRadioAndLoad(actionDiv, fileName) {

  const radios = actionDiv.querySelectorAll("input[type='radio']");
  for (let i = 0; i < radios.length; i++) {
    const r = radios[i];
    if (r.value === fileName) {
      r.checked = true;
      r.dispatchEvent(new Event("change"));
      return;
    }
  }

  throw new Error("showLogs: radio not found for: " + fileName);

} // end selectRadioAndLoad

function formatLogLabel(filename) {
  return String(filename)
    .replace(/^newGalleryImages_/, "")
    .replace(/^errors_/, "")
    .replace(/^manifestMaintenance_/, "")
    .replace(/\.txt$/i, "");
} // end formatLogLabel

function renderLogText(textDiv, text, name) {

  // Newest at top is already handled by the list ordering.
  // For display, preserve whitespace.
  const safe = escapeHtml(String(text));

  textDiv.innerHTML =
    "<div style='margin-bottom:8px;'><b>" + escapeHtml(name) + "</b></div>" +
    "<pre style='white-space:pre-wrap; margin:0;'>" + safe + "</pre>";

} // end renderLogText


