/* drawActions.js
   ============================================================
   Draw Tab -- What the Menu Items Do
   ============================================================
   Role:
     The Draw caption menu's commands: PNG and pattern, copy, reset,
     and saved settings (secondaries).

   Exports:
     createPngFromActiveDrawObject()
     createPatternFromActiveDrawObject()
     copyActiveDrawObject()
     resetActiveDrawObject()
     saveActiveDrawObjectAsSecondary()
     saveActiveSecondaryObject()
     archiveActiveSecondaryObject()
     deleteActiveSecondaryObject()
   ============================================================ */

import { makeDrawInstance, registryKeyOf } from "/ui/draw/drawInstance.js";
import { armInteractor, disarmInteractor } from "/ui/interactor.js";
import { rememberDrawStep } from "/ui/draw/drawUndo.js";
import { createGalleryPatternPng, createPatternScript } from "/ui/draw/drawExport.js";
import { saveSecondary, archiveSecondary, deleteSecondary } from "/ui/draw/secondaryObjects.js";
import { uiState } from "/ui/uiState.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE } from "/ui/thumbnailSettings.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes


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
  rememberDrawStep(tabId);          // S34: Reset is one undo step (drawUndo.js)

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
  await import(/* @vite-ignore */`${original.file}?t=${Date.now()}`);   // entry.file: drawRegistry.js
  const reloaded = window[globalName];
  window[globalName]       = oldGlobal;
  window.drawRegistry[key] = original;
  if (!reloaded || !reloaded.params) throw new Error("Reset: reloading " + original.file + " gave no params");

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
  showNotice("Secondary object created.", "news");

} // end saveActiveDrawObjectAsSecondary


/* saveActiveSecondaryObject: saves the open saved-settings object (a secondary) with its present settings. */
export async function saveActiveSecondaryObject(menuContext) {

  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];

  if (!info || !info.secondary) {
    showNotice("Not a secondary object.");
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

  showNotice("Saved.", "news");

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
  showNotice("Archived.", "news");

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
  showNotice("Deleted.", "news");

} // end deleteActiveSecondaryObject

// end drawActions.js
