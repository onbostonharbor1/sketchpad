/* drawMenuCmds.js
   ============================================================
   Draw Tab -- Caption Bar, Menu Items, and Command Implementations
   ============================================================
   Role:
     Owns everything related to building the caption bar,
     constructing caption menu items, and implementing the
     draw command actions (save, copy, reset, secondary objects,
     maintenance offcanvas).

   Architectural rules:
     * Does NOT own lifecycle (init/restore/save). Those live
       in draw.js.
     * Does NOT render draw objects or navigate. Those live in
       draw/drawNav.js and drawRunner.js.
     * Uses dynamic imports where needed to avoid circular
       dependencies.

   Exports:
     updateDrawCaption(entry)
     getDrawCaptionMenuItems(entry)
     clearDrawCaption()
     setDrawAction()
     buildDrawMenuItems(menuContext)
     createPngFromActiveDrawObject(menuContext)
     createPatternFromActiveDrawObject(menuContext)
     copyActiveDrawObject()
     resetActiveDrawObject()
     saveActiveDrawObjectAsSecondary(menuContext)
     saveActiveSecondaryObject(menuContext)
     archiveActiveSecondaryObject(menuContext)
     wireDrawCommandsButton()
   ============================================================ */

import { menuManager }                from "/ui/menuManager.js";
import { openSweepPanel } from "/ui/draw/drawSweep.js";
import { startStepping } from "/ui/draw/drawStep.js";
import { makeDrawInstance, registryKeyOf } from "/ui/draw/drawInstance.js";
import { armInteractor, disarmInteractor } from "/ui/interactor.js";
import { setCaptionBar }              from "/ui/caption.js";
import { makeHelpItem, makeNotesItem } from "/ui/menuCmds.js";
import { createGalleryPatternPng, createPatternScript } from "/ui/draw/drawExport.js";
import { saveSecondary, archiveSecondary, deleteSecondary } from "/ui/draw/secondaryObjects.js";
import { uiState }                    from "/ui/uiState.js";
import { openHelpHomeOverlay }        from "/ui/help.js";
import { nodeRebuildAndValidateManifests } from "/ui/nodeLayer.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE } from "/ui/thumbnailSettings.js";
import { setCommandsButtonHandler } from "/ui/commandsButton.js";
import { showOffcanvas } from "/ui/offcanvas.js";
import { formatRebuildReportShared } from "/ui/rebuildSync.js";
import { hideOffcanvas } from "/ui/offcanvas.js";


/* ============================================================
   updateDrawCaption(entry)
   ------------------------------------------------------------
   Builds the full caption bar for a draw object tab.
   Title rule: entry.name
   No prev/next -- Draw uses subtabs, not a linear list.
   ============================================================ */
export function updateDrawCaption(entry) {

  if (!entry) {
    clearDrawCaption();
    return;
  }

  const title = entry.name || "(untitled)";

  setCaptionBar({
    targetId: "caption",
    title,

    // No onPrev / onNext -- Draw tab navigation is via subtabs.

    onMenu: async (anchor) => {
      const menuItems = await getDrawCaptionMenuItems(entry);
      menuManager.open(menuItems, anchor);
    }
  });

} // end updateDrawCaption


/* ============================================================
   getDrawCaptionMenuItems(entry)
   ------------------------------------------------------------
   Always present:
     Help, Save as PNG, Save as Pattern, Copy Object,
     Reset Parameters

   Primary object only (no info.secondary):
     Save as Secondary

   Secondary object only (info.secondary present):
     Save Secondary, Archive Secondary

   Always listed, greyed on a primary object:
     Delete Secondary
   ============================================================ */
export async function getDrawCaptionMenuItems(entry) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs?.[tabId];

  const menuContext = {
    id:       entry.id       || entry.name,
    category: entry.category || "uncategorized"
  };

  const registryKey = registryKeyOf(entry);

  const items = [
    await makeHelpItem("draw", null),
    await makeNotesItem(registryKey ? `/drawRegistry/${registryKey}.js` : null, entry.name),
    {
      label:    "Save as PNG",
      disabled: false,
      onClick:  () => createPngFromActiveDrawObject(menuContext)
    },
    {
      label:    "Save as Pattern",
      disabled: false,
      onClick:  () => createPatternFromActiveDrawObject(menuContext)
    },
    {
      label:    "Copy Object",
      disabled: false,
      onClick:  () => copyActiveDrawObject()
    },
    {
      label:    "Reset Parameters",
      disabled: false,
      onClick:  () => resetActiveDrawObject()
    },
    {
      label:    "Sweep a setting...",
      disabled: false,
      tooltip:  "Pictures of the object across a range of one setting; click one to use it.",
      onClick:  () => openSweepPanel()
    },
    {
      label:    "Step through the drawing",
      disabled: false,
      tooltip:  "Draw the object one line at a time; the current line is marked in red.",
      onClick:  () => startStepping()
    }
  ];

  if (info?.secondary) {
    items.push(
      {
        label:    "Save Secondary",
        disabled: false,
        onClick:  () => saveActiveSecondaryObject(menuContext)
      },
      {
        label:    "Archive Secondary",
        disabled: false,
        onClick:  () => archiveActiveSecondaryObject(menuContext)
      }
    );
  } else {
    items.push({
      label:    "Save as Secondary",
      disabled: false,
      onClick:  () => saveActiveDrawObjectAsSecondary(menuContext)
    });
  }

  items.push({
    label:    "Delete Secondary",
    disabled: !info?.secondary,
    tooltip:  info?.secondary
      ? "Delete these saved settings for good (file, picture and list entry)"
      : "Open a saved setting (the > beside an object's picture) to delete it",
    onClick:  () => deleteActiveSecondaryObject()
  });

  return items;

} // end getDrawCaptionMenuItems


/* ============================================================
   clearDrawCaption()
   ============================================================ */
/* clearDrawCaption: empties the caption bar. */
export function clearDrawCaption() {
  const el = document.getElementById("caption");
  if (el) el.innerHTML = "";
} // end clearDrawCaption


/* ============================================================
   setDrawAction()
   ------------------------------------------------------------
   No-op placeholder -- parameter controls are injected directly
   by the draw object's own init()/render().
   ============================================================ */
export function setDrawAction() {
  // Parameter controls are wired by drawRunner / parameterControls.
  // This function exists as the hook consumed by DrawTabSpec and
  // drawNav.switchTab(); it intentionally does nothing here.
} // end setDrawAction


/* ============================================================
   buildDrawMenuItems(menuContext)
   ------------------------------------------------------------
   Legacy descriptor format used by older callers.
   New code should use getDrawCaptionMenuItems() instead.
   ============================================================ */
export function buildDrawMenuItems(menuContext) {
  if (!menuContext) return [];

  return [
    {
      label:  "Save as PNG",
      action: () => createPngFromActiveDrawObject(menuContext)
    },
    {
      label:  "Save as Pattern",
      action: () => createPatternFromActiveDrawObject(menuContext)
    },
    {
      label:  "Copy Object",
      action: () => copyActiveDrawObject()
    },
    {
      label:  "Reset Parameters",
      action: () => resetActiveDrawObject()
    }
  ];
} // end buildDrawMenuItems


/* ============================================================
   createPatternFromActiveDrawObject(menuContext)
   ============================================================ */
/* createPatternFromActiveDrawObject: writes the open Draw object, with its present settings, as a pattern
   script (Save as Pattern). */
export async function createPatternFromActiveDrawObject(menuContext) {

  if (!menuContext) throw new Error("createPatternFromActiveDrawObject: menuContext missing");

  const category = menuContext.category;
  const idName   = menuContext.id;

  if (typeof category !== "string" || category.trim() === "")
    throw new Error("createPatternFromActiveDrawObject: menuContext.category missing/invalid");

  if (typeof idName !== "string" || idName.trim() === "")
    throw new Error("createPatternFromActiveDrawObject: menuContext.id missing/invalid");

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];

  if (!info || info.type !== "object")
    throw new Error("createPatternFromActiveDrawObject: active draw tab is not an object tab");

  const entry = info.drawRegistry;
  if (!entry) throw new Error("createPatternFromActiveDrawObject: drawRegistry entry missing");

  const params = info.parameters;
  if (!params) throw new Error("createPatternFromActiveDrawObject: active parameters missing");

  await createPatternScript({ category, idName, entry, params });

} // end createPatternFromActiveDrawObject


/* ============================================================
   copyActiveDrawObject()
   ============================================================ */
/* copyActiveDrawObject: opens a copy of the open object in a new subtab, with the same settings (Copy Object). */
export function copyActiveDrawObject() {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info || info.type !== "object") return;

  const entry     = info.drawRegistry;
  const newParams = structuredClone(info.parameters);
  const baseName  = entry.name.replace(/\s*\(Copy.*\)$/i, "").trim();

  const existing = Object.values(uiState.draw.tabs)
    .filter((t) =>
      t.type === "object" &&
      t.drawRegistry?.name?.startsWith(baseName)
    )
    .map((t) => t.drawRegistry.name);

  let nextNumber = 1;
  existing.forEach((name) => {
    const match = name.match(/\(Copy\s*(\d*)\)$/i);
    if (match) {
      const n = parseInt(match[1] || "1", 10);
      if (n >= nextNumber) nextNumber = n + 1;
    }
  });

  const newName = nextNumber === 1
    ? `${baseName} (Copy)`
    : `${baseName} (Copy ${nextNumber})`;

  // A new private copy of the same registry object, with the current
  // settings. (Spreading the tab's object, { ...entry }, lost its functions:
  // they live on the shared registry object it was made from.)
  const registryEntry = window.drawRegistry[registryKeyOf(entry)];
  const copy = makeDrawInstance(registryEntry, newParams);
  copy.name = newName;
  import("/ui/draw/drawNav.js").then((m) => {
    m.addDrawSubtab({ name: newName, entry: copy });
  });

} // end copyActiveDrawObject


/* ============================================================
   resetActiveDrawObject()
   ============================================================ */
/* resetActiveDrawObject: puts the open object's settings back to its defaults (Reset Parameters). */
export async function resetActiveDrawObject() {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info || info.type !== "object") return;

  const oldEntry = info.drawRegistry;
  const key = registryKeyOf(oldEntry);
  if (!key) throw new Error("Reset: registry key not found");

  // Fresh defaults: load the object's file again and take its params. The
  // shared registry object itself is kept (every open copy of it, here and
  // in Figures, is made from it), so only the defaults are borrowed and the
  // globals the reload overwrote are put back.
  const original   = window.drawRegistry[key];
  // The file sets a global, drawRegistry_<name>; the name is not always the
  // key (drawLine's file sets drawRegistry_line), so it is found by value.
  const globalName = Object.keys(window).find((name) => name.startsWith("drawRegistry_") && window[name] === original);
  if (!globalName) throw new Error("Reset: no drawRegistry_ global for " + key);
  const oldGlobal  = window[globalName];
  await import(/* @vite-ignore */`/drawRegistry/${key}.js?t=${Date.now()}`);
  const reloaded = window[globalName];
  window[globalName]       = oldGlobal;
  window.drawRegistry[key] = original;
  if (!reloaded || !reloaded.params) throw new Error("Reset: reloading /drawRegistry/" + key + ".js gave no params");

  const fresh = makeDrawInstance(original, reloaded.params);   // a private copy with the defaults
  info.drawRegistry  = fresh;
  info.parameters    = fresh.params;

  fresh.init();
  info.dirty = false;

  // The handles belong to the new copy: arm them, or they stay where the old
  // copy's handles were dragged to.
  if (fresh.interactive && fresh.params.points) {
    armInteractor(fresh);
  } else {
    disarmInteractor();
  }

  const { markTabClean } = await import("/ui/draw/drawNav.js");
  markTabClean(tabId);

  const { drawActiveTab } = await import("/ui/draw/drawRunner.js");
  drawActiveTab();

} // end resetActiveDrawObject


/* ============================================================
   createPngFromActiveDrawObject(menuContext)
   ============================================================ */
/* createPngFromActiveDrawObject: saves the canvas as a PNG in the Gallery (Save as PNG). */
export async function createPngFromActiveDrawObject(menuContext) {

  if (!menuContext) throw new Error("createPngFromActiveDrawObject: menuContext missing");

  const category = menuContext.category;
  const idName   = menuContext.id;

  if (typeof category !== "string" || category.trim() === "")
    throw new Error("createPngFromActiveDrawObject: menuContext.category missing/invalid");

  if (typeof idName !== "string" || idName.trim() === "")
    throw new Error("createPngFromActiveDrawObject: menuContext.id missing/invalid");

  const canvas = window.drawCanvas;
  if (!canvas) throw new Error("createPngFromActiveDrawObject: window.drawCanvas missing");

  await createGalleryPatternPng({ category, idName, canvas });

} // end createPngFromActiveDrawObject


/* ============================================================
   Secondary Object Commands
   ============================================================ */

export async function saveActiveDrawObjectAsSecondary(menuContext) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info) return;

  const name = prompt("Name for this variation?");
  if (!name) return;

  const primaryId = menuContext.registryKey || menuContext.id;
  const entry     = info.drawRegistry;

  const payload = {
    name,
    id:          primaryId,
    version:     entry.version,
    format:      1,
    createdBy:   "sketchpad-v1",
    category:    entry.category,
    firstOrder:  false,
    source:      "secondary",
    tags:        entry.tags        || [],
    description: entry.description || "",
    params:      info.parameters
  };

  const canvas = window.drawCanvas;
  if (!canvas) throw new Error("saveActiveDrawObjectAsSecondary: window.drawCanvas missing");

  const thumbBase64 = buildCanvasThumbnailBase64(canvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);
  await saveSecondary(primaryId, name, payload, thumbBase64);
  // The object now has saved settings: its item in Draw > Categories gets
  // the ">" button the next time the list is shown.
  const { updateSecondariesDiscovery } = await import("/ui/draw/drawNav.js");
  await updateSecondariesDiscovery();
  alert("Secondary object created.");

} // end saveActiveDrawObjectAsSecondary


/* saveActiveSecondaryObject: saves the open saved-settings object (a secondary) with its present settings. */
export async function saveActiveSecondaryObject(menuContext) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];

  if (!info || !info.secondary) {
    alert("Not a secondary object.");
    return;
  }

  const { primaryId, name } = info.secondary;
  const entry = info.drawRegistry;

  const payload = {
    name,
    id:          primaryId,
    version:     entry.version,
    format:      1,
    createdBy:   "sketchpad-v1",
    category:    entry.category,
    firstOrder:  false,
    source:      "secondary",
    tags:        entry.tags        || [],
    description: entry.description || "",
    params:      info.parameters
  };

  const canvas      = window.drawCanvas;
  const thumbBase64 = buildCanvasThumbnailBase64(canvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);
  await saveSecondary(primaryId, name, payload, thumbBase64);

  info.dirty = false;
  const { markTabClean } = await import("/ui/draw/drawNav.js");
  markTabClean(tabId);

  alert("Saved.");

} // end saveActiveSecondaryObject


/* archiveActiveSecondaryObject: moves the open saved-settings object to its archive folder, after asking. */
export async function archiveActiveSecondaryObject(menuContext) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info || !info.secondary) return;

  if (!confirm("Are you sure you want to archive this secondary object?")) return;

  await archiveSecondary(info.secondary.primaryId, info.secondary.filename);
  delete info.secondary;
  // The last saved setting may have gone: the ">" button follows.
  const { updateSecondariesDiscovery } = await import("/ui/draw/drawNav.js");
  await updateSecondariesDiscovery();
  await resetActiveDrawObject();
  alert("Archived.");

} // end archiveActiveSecondaryObject


/* deleteActiveSecondaryObject: deletes the open saved-settings object for
   good, after asking: its file, picture and list entry. The tab goes back to
   the object's defaults, as after Archive Secondary; when it was the last
   saved setting, the ">" button beside the object's picture goes. */
export async function deleteActiveSecondaryObject() {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info || !info.secondary) return;

  const { primaryId, filename, name } = info.secondary;
  if (!confirm("Delete the saved settings \"" + (name || filename) + "\" for good? This cannot be undone.")) return;

  await deleteSecondary(primaryId, filename);
  delete info.secondary;
  const { updateSecondariesDiscovery } = await import("/ui/draw/drawNav.js");
  await updateSecondariesDiscovery();
  await resetActiveDrawObject();
  alert("Deleted.");

} // end deleteActiveSecondaryObject


/* ============================================================
   wireDrawCommandsButton()
   ============================================================ */
/* wireDrawCommandsButton: the Commands button opens the Draw Maintenance panel. */
export function wireDrawCommandsButton() {

  setCommandsButtonHandler(() => {
    showOffcanvas({
      title: "Draw Maintenance",
      buildBody(container) {
        if (!container) return;

        container.innerHTML = `
          <div class="cmdButtonRow">
            <button id="drawRebuildValidateButton" class="cmdButton" type="button">
              Rebuild &amp; Validate
            </button>
          </div>

          <div class="cmdButtonRow">
            <button id="drawHelpButton" class="cmdButton" type="button">
              Help
            </button>
          </div>

          <div class="buttonSeparator"></div>

          <div id="drawRebuildReport" class="drawRebuildReport"></div>
        `;

        const rebuildBtn = document.getElementById("drawRebuildValidateButton");
        const helpBtn    = document.getElementById("drawHelpButton");
        const reportDiv  = document.getElementById("drawRebuildReport");

        if (rebuildBtn) {
          rebuildBtn.addEventListener("click", async () => {
            if (!reportDiv) return;
            reportDiv.textContent = "Running Global Rebuild...";

            const report = await nodeRebuildAndValidateManifests();

            const { syncSystemStateAfterRebuild } = await import("/ui/rebuildSync.js");
            await syncSystemStateAfterRebuild();

            const { initDrawTab } = await import("/ui/draw/draw.js");
            await initDrawTab(true);

            reportDiv.textContent = formatRebuildReportShared(report);
          });
        }

        if (helpBtn) {
          helpBtn.addEventListener("click", () => {
            hideOffcanvas();
            openHelpHomeOverlay();
          });
        }
      }
    });
  });

} // end wireDrawCommandsButton
