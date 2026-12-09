/* utilitiesCommands.js
   ============================================================
   Utilities Tab -- Commands Button and Caption Bar
   ============================================================
   Role:
     Owns the "Utilities Maintenance" side panel and the caption bar
     (title plus the "v" menu) for a utility. What the menu items do is
     in utilitiesActions.js.

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). That is utilities.js.
     * Does NOT render utilities or navigate: utilitiesDisplay.js, utilitiesNav.js.

   Caption menu, top to bottom: Help, Show Script, Notes, Edit
   Manifest, Archive.

   Exports:
     wireUtilitiesCommandsButton()
     setUtilitiesCaption()
     getUtilitiesCaptionMenuItems()
   ============================================================ */

import { setCaptionBar } from "/ui/caption.js";
import { menuManager } from "/ui/menuManager.js";
import { makeHelpItem, makeShowScriptItem, makeNotesItem, makeEditManifestItem, makeArchiveItem } from "/ui/menuCmds.js";
import { scriptUndoMenuItems } from "/ui/scriptUndo.js";
import { showScriptOffcanvas } from "/ui/scriptView.js";
import { setCommandsPanel } from "/ui/commandsButton.js";
import { setInstrumenting, clearTimings, formatTimings } from "/ui/instrument.js";
import { editUtilitiesManifestItem, archiveUtilitiesItem } from "./utilitiesActions.js";


/* ============================================================
   wireUtilitiesCommandsButton()
   ============================================================ */
/* wireUtilitiesCommandsButton: the Commands button opens the Utilities Maintenance panel
   (setCommandsPanel in commandsButton.js), which here also has the timings (ui/instrument.js). */
export function wireUtilitiesCommandsButton() {

  setCommandsPanel({
    title:    "Utilities Maintenance",
    idPrefix: "utilities",
    refreshTab: async () => {
      const { initUtilityTab } = await import("/ui/utilities/utilities.js");
      await initUtilityTab(false);
    },
    extraHtml: `
      <div class="cmdButtonRow">
        <select id="utilitiesNewCatLibrary" title="The library the new category goes in">
          <option value="patterns">Patterns</option>
          <option value="gallery/Scripts">Gallery &gt; Scripts</option>
          <option value="gallery/Ideabook">Gallery &gt; Ideabook</option>
          <option value="gallery/Patterns">Gallery &gt; Patterns</option>
          <option value="drawRegistry">Draw</option>
          <option value="utilities/Tools">Utilities &gt; Tools</option>
          <option value="utilities/Lab">Utilities &gt; Lab</option>
        </select>
        <button id="utilitiesNewCategory" class="cmdButton" type="button">New category...</button>
      </div>
      <label><input type="checkbox" id="utilitiesTimingsOn"> Record timings</label>
      <div class="cmdButtonRow">
        <button id="utilitiesTimingsShow" class="cmdButton" type="button">Show timings</button>
        <button id="utilitiesTimingsClear" class="cmdButton" type="button">Clear timings</button>
      </div>
      <pre id="utilitiesTimingsReport" class="utilitiesRebuildReport"></pre>`,
    wireExtra: () => { wireTimings(); wireNewCategory(); }
  });

} // end wireUtilitiesCommandsButton


/* wireNewCategory: New category... (TP13, Barry 9 December). Figures and
   Templates make a category with Save As; every other library needed its
   folder made by hand. Asks for the name, and the Node service makes the
   folder (newCategory in node/writerRequests.mjs, with Save As's name rules)
   and gives it a place in the library's order. A category shows in the
   lists once it has its first item. For Draw the Patterns folder of the
   same name is made too. */
function wireNewCategory() {
  document.getElementById("utilitiesNewCategory").addEventListener("click", async () => {
    const select  = document.getElementById("utilitiesNewCatLibrary");
    const library = select.value;
    const shown   = select.options[select.selectedIndex].textContent;
    const name    = window.prompt("Name of the new category in " + shown + ":", "");
    if (name === null || name.trim() === "") return;
    try {
      const { nodeDispatch } = await import("/ui/nodeLayer.js");
      const reply = await nodeDispatch("newCategory", { library, name: name.trim() });
      window.alert("Created. It will appear when it has its first item." +
                   (reply.alsoPatterns ? "\nPatterns has a folder of the same name too." : ""));
      const { manifest } = await import("/ui/manifest.js");
      manifest.clearCache();
    } catch (err) {
      window.alert("Not created.\n\n" + err.message);
    }
  });
} // end wireNewCategory


/* wireTimings: the Record timings box and its two buttons. */
function wireTimings() {
  const timingsOn     = document.getElementById("utilitiesTimingsOn");
  const timingsReport = document.getElementById("utilitiesTimingsReport");

  timingsOn.checked = uiState.instrument.on;
  timingsOn.addEventListener("change", () => setInstrumenting(timingsOn.checked));
  document.getElementById("utilitiesTimingsShow")
    .addEventListener("click", () => { timingsReport.textContent = formatTimings(); });
  document.getElementById("utilitiesTimingsClear")
    .addEventListener("click", () => { clearTimings(); timingsReport.textContent = ""; });
} // end wireTimings


/* ============================================================
   setUtilitiesCaption(options)
   ============================================================ */
/* setUtilitiesCaption: the caption for the utility shown: its category and title, and the menu. */
export function setUtilitiesCaption({ title, path, subtab, category, manifestPath, entryPath, status }) {

  const finalTitle =
    (category && category.trim() !== "")
      ? (category + ": " + (title || "(untitled)"))
      : (title || "(untitled)");

  const scriptPath =
    (subtab && category && entryPath)
      ? `/utilities/${subtab}/${category}/${entryPath}`
      : "";

  setCaptionBar({
    targetId: "caption",
    title:    finalTitle,
    onPrev:   null,
    onNext:   null,

    onMenu: async (anchor) => {
      if (!manifestPath) throw new Error("setUtilitiesCaption: manifestPath missing");
      if (!entryPath)    throw new Error("setUtilitiesCaption: entryPath missing");

      const info = {
        helpKey:      `utilities/${subtab}/${category}/${entryPath}`,
        isScript:     true,
        scriptPath,
        manifestPath,
        matchField:   "path",
        matchValue:   entryPath,
        filename:     entryPath,
        title:        title  || "",
        status:       status || ""
      };

      const items = await getUtilitiesCaptionMenuItems(info);
      menuManager.open(items, anchor);
    }
  });

} // end setUtilitiesCaption


/* ============================================================
   getUtilitiesCaptionMenuItems(info)
   ============================================================ */
/* getUtilitiesCaptionMenuItems: the caption menu for a utility (Help, Show Script, Edit Manifest, Archive ...). */
export async function getUtilitiesCaptionMenuItems(info) {

  if (!info) throw new Error("getUtilitiesCaptionMenuItems: info missing");

  return [
    await makeHelpItem("utilities", info.helpKey),
    makeShowScriptItem(info, showScriptOffcanvas),
    await makeNotesItem(info.isScript ? info.scriptPath : null, info.filename || info.title),
    makeEditManifestItem(() => editUtilitiesManifestItem(info)),
    makeArchiveItem(() => archiveUtilitiesItem(info)),
    ...scriptUndoMenuItems()          // S34: Edit, Undo, Redo when the script has sliders or handles
  ];

} // end getUtilitiesCaptionMenuItems

// end utilitiesCommands.js
