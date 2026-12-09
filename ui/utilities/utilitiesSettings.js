/* utilitiesSettings.js
   ============================================================
   Utilities > Settings (S11, Barry, 8 December 2026)
   ============================================================
   The Settings page: every setting of ui/settings.js, in its groups, in
   #text. Each row has the setting's name, a box for its value, its unit,
   and Reset. A change is saved at once to utilities/settings.json and
   takes effect at once (canvas size: at the next start). Reset takes the
   setting out of the file, back to its default, which is shown beside it.

   For the "New objects" settings each row says which Draw objects have
   a setting of that name, since only those are affected (an object with
   no radius is not given one).

   Exports:
     showSettingsPage()
   ============================================================ */

import { uiState }   from "/ui/uiState.js";
import { SETTINGS, setting, changeSetting, resetSetting } from "/ui/settings.js";

/* objectsWith: the names of the Draw objects whose parameters include param. */
function objectsWith(param) {
  return Object.values(window.drawRegistry || {})
    .filter((entry) => entry && !entry.template && !entry.artifact && entry.params &&
                       Object.prototype.hasOwnProperty.call(entry.params, param))
    .map((entry) => entry.name || entry.id)
    .sort((a, b) => a.localeCompare(b));
} // end objectsWith


/* ============================================================
   showSettingsPage()
   ============================================================ */
export function showSettingsPage() {
  const text = document.getElementById("text");
  if (!text) throw new Error("showSettingsPage: #text missing");
  text.innerHTML = "";

  const page = document.createElement("div");
  page.className = "settingsPage";
  const intro = document.createElement("p");
  intro.textContent = "Changes are saved at once in utilities/settings.json and take effect at once. " +
                      "Reset puts a setting back to its default (shown in brackets) and takes it out of the file.";
  page.appendChild(intro);

  for (const group of SETTINGS) {
    const heading = document.createElement("h4");
    heading.textContent = group.group;
    page.appendChild(heading);

    const table = document.createElement("table");
    table.className = "settingsTable";
    for (const item of group.items) table.appendChild(settingRow(item));
    page.appendChild(table);
  }
  text.appendChild(page);
} // end showSettingsPage


/* settingRow: one table row: name, value box, unit and default, Reset, note. */
function settingRow(item) {
  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.textContent = item.label;
  row.appendChild(nameCell);

  const valueCell = document.createElement("td");
  const input = document.createElement("input");
  input.id = "setting_" + item.key;
  if (item.kind === "boolean") {
    input.type = "checkbox";
    input.checked = !!setting(item.key);
  } else if (item.kind === "text") {
    input.type = "text";
    input.style.width = "8em";
    input.placeholder = "(own)";
    input.value = setting(item.key) || "";
  } else {
    input.type = "number";
    input.style.width = "6em";
    if (item.min !== undefined) input.min = item.min;
    if (item.max !== undefined) input.max = item.max;
    if (item.step !== undefined) input.step = item.step;
    const v = setting(item.key);
    input.value = v === null || v === undefined ? "" : v;
    if (item.kind === "optional") input.placeholder = "(own)";
  }
  valueCell.appendChild(input);
  row.appendChild(valueCell);

  const unitCell = document.createElement("td");
  const shownDefault = item.kind === "boolean" ? (item.default ? "on" : "off")
                     : (item.default === null || item.default === "" ? "own" : item.default);
  unitCell.textContent = (item.unit ? item.unit + " " : "") + "(" + shownDefault + ")";
  row.appendChild(unitCell);

  const resetCell = document.createElement("td");
  const reset = document.createElement("button");
  reset.type = "button";
  reset.textContent = "Reset";
  reset.disabled = uiState.settings[item.key] === undefined;
  resetCell.appendChild(reset);
  row.appendChild(resetCell);

  const noteCell = document.createElement("td");
  noteCell.className = "settingsNote";
  const notes = [];
  if (item.note) notes.push(item.note);
  if (item.param) notes.push("Affects: " + (objectsWith(item.param).join(", ") || "no object"));
  noteCell.textContent = notes.join(" ");
  row.appendChild(noteCell);

  // A change: read the box, keep it, refresh the Reset button.
  input.addEventListener("change", async () => {
    let value;
    if (item.kind === "boolean") value = input.checked;
    else if (item.kind === "text") value = input.value.trim();
    else if (input.value === "") value = null;
    else value = Number(input.value);
    if (typeof value === "number" && !Number.isFinite(value)) return;
    if (item.kind === "number" && value === null) { await resetSetting(item.key); }
    else if (value === null || value === "") { await resetSetting(item.key); }
    else await changeSetting(item.key, value);
    reset.disabled = uiState.settings[item.key] === undefined;
  });

  reset.addEventListener("click", async () => {
    await resetSetting(item.key);
    const v = setting(item.key);
    if (item.kind === "boolean") input.checked = !!v;
    else input.value = v === null || v === undefined ? "" : v;
    reset.disabled = true;
  });

  return row;
} // end settingRow

// end utilitiesSettings.js
