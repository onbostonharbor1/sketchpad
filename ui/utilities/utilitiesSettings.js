/* utilitiesSettings.js
   ============================================================
   Utilities > Settings (S11, Barry, 8 December 2026)
   ============================================================
   The Settings page: every setting of ui/settings.js, in its groups, in
   #text. Each row has the setting's name with a ? (its hover text says
   what the setting does: the setting's help in ui/settings.js), a box
   for its value, its unit with the default in brackets, and Reset. A
   change is saved at once to utilities/settings.json and takes effect at
   once (canvas size: at the next start). Reset takes the setting out of
   the file, back to its default.

   At the head: the build number, date and branch (ui/build.js). The Print
   Image group (the nail image's settings) starts with an inches-to-pixels
   box (Build 503, moved there 21 December): type inches, read the pixels
   at 300 dots per inch, the nail image's resolution.

   Each group is dressed as a category frame (21 December): a border with
   rounded corners and a coloured header bar that is the group's name. It
   still opens and closes (css/wrapper.css, .settingsSection).

   Exports:
     showSettingsPage()
   ============================================================ */

import { BUILD } from "/ui/build.js";
import { uiState }   from "/ui/uiState.js";
import { SETTINGS, setting, changeSetting, resetSetting } from "/ui/settings.js";

// The group that holds the nail image's settings; the inches-to-pixels box goes at its head.
const PRINT_IMAGE_GROUP = "Print Image";


/* inchesToPixels: "Inches to Pixels (300 DPI)", a number box for inches, and the pixels beside it. */
function inchesToPixels() {
  const row = document.createElement("label");
  const inches = document.createElement("input");
  inches.type = "number";
  inches.min = "0";
  inches.step = "any";
  inches.style.width = "100px";
  const pixels = document.createElement("output");
  inches.oninput = () => {
    const readable = inches.value && inches.validity.valid;
    pixels.textContent = readable ? " = " + Number((inches.valueAsNumber * 300).toFixed(6)) + " pixels" : "";
  };
  row.append("Inches to Pixels (300 DPI) ", inches, pixels);
  return row;
} // end inchesToPixels


/* ============================================================
   showSettingsPage()
   Builds the Settings page in #text.
   ============================================================ */
export function showSettingsPage() {
  const text = document.getElementById("text");
  if (!text) throw new Error("showSettingsPage: #text missing");
  text.innerHTML = "";

  const page = document.createElement("div");
  page.className = "settingsPage";

  // The build number, date and branch (ui/build.js), at the head of the page.
  const build = document.createElement("p");
  build.className = "settingsBuild";
  build.textContent = "Sketchpad build " + BUILD.number + ", " + BUILD.date + " · " + BUILD.branch;
  page.appendChild(build);

  // Each group is an accordion: a <details> whose summary is the group's name (11 December).
  for (const group of SETTINGS) {
    const section = document.createElement("details");
    section.className = "settingsSection";
    // 13 December (Barry): the groups start closed, and each keeps its open or closed state across tab switches.
    uiState.settingsOpen = uiState.settingsOpen || {};
    section.open = uiState.settingsOpen[group.group] === true;
    section.addEventListener("toggle", () => { uiState.settingsOpen[group.group] = section.open; });

    const summary = document.createElement("summary");
    summary.textContent = group.group;
    section.appendChild(summary);

    const body = document.createElement("div");
    body.className = "settingsBody";
    if (group.group === PRINT_IMAGE_GROUP) body.appendChild(inchesToPixels());

    const table = document.createElement("table");
    table.className = "settingsTable";
    for (const item of group.items) table.appendChild(settingRow(item));
    body.appendChild(table);
    section.appendChild(body);
    page.appendChild(section);
  }
  text.appendChild(page);
} // end showSettingsPage


/* settingRow: one table row: name, value box, unit and default, Reset, note. */
function settingRow(item) {
  const row = document.createElement("tr");

  // The name, and a ? whose hover text says what the setting does (Barry, 9 December).
  const nameCell = document.createElement("td");
  nameCell.textContent = item.label + " ";
  const help = document.createElement("span");
  help.className   = "settingsHelp";
  help.textContent = "?";
  help.title       = (item.help || item.label) + " Reset puts back the default, shown in brackets.";
  nameCell.appendChild(help);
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
    if (item.kind === "optional") input.placeholder = "(" + (item.emptyMeans || "own") + ")";
  }
  valueCell.appendChild(input);
  row.appendChild(valueCell);

  const unitCell = document.createElement("td");
  const shownDefault = item.kind === "boolean" ? (item.default ? "on" : "off")
                     : (item.default === null || item.default === "" ? (item.emptyMeans || "own") : item.default);
  unitCell.textContent = (item.unit ? item.unit + " " : "") + "(" + shownDefault + ")";
  row.appendChild(unitCell);

  const resetCell = document.createElement("td");
  const reset = document.createElement("button");
  reset.type = "button";
  reset.textContent = "Reset";
  reset.disabled = uiState.settings[item.key] === undefined;
  resetCell.appendChild(reset);
  row.appendChild(resetCell);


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
