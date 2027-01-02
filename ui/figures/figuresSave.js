/* figuresSave.js
   ============================================================
   Figures Tab -- Save, Save As and Open (Phase 10)
   ============================================================
   Role:
     Saves a figure through the Node service and opens a saved one.
     A saved figure is a JSON file, figures/<category>/<name>.json,
     with its status in the category's manifest.json (the Node side
     is node/figureFiles.mjs).

   What is saved: the figure's plain data (figureModel.js), nothing
   else. The live drawing objects are rebuilt when a figure is
   opened (rebuildInstances in figureLayers.js). View state (the
   selection, Show All, the undo stacks) is not saved.

   Asking: Save As asks for the category and name in its own dialog (figureSaveDialog.js,
   20 December). A name that is already used in that category is not replaced until you
   confirm (still the browser's confirm box).

   Showing a figure after saving or opening is figuresNav.js's job. This
   file asks for it with a "figure-show" event on document (detail.tabId),
   which figuresNav.js listens for; importing figuresNav here would make
   a loop of imports.

   Also here, because they work on the saved file or on a copy of the
   figure: Duplicate Figure (Figures Commands panel), Reset and Archive (Figures caption menu). Archive closes
   the figure's tab (13 December) by a "figure-close" event.

   Templates (TP10, 9 December): the same save, open, reset and archive
   serve the template catalog, templates/<category>/<name>.json in the
   figure file format. A figure subtab opened from there (Utilities >
   Templates > Edit) has tabState.library = "templates", and its Save,
   Save As, Reset and Archive work in that folder; every other figure's
   library is "figures". Nothing is copied: each step takes the library.
   libraryOf(tabState) says which.

   Exports:
     saveFigureAs(tabId)
     saveFigureTab(tabId)           Save: same place if saved before
     openSavedFigure(category, fileName)
     isSavedFigure(tabState)        true when the file exists (saved or opened)
     copyFigureTab(tabId)
     resetFigureTab(tabId)          back to the last saved version
     archiveFigureTab(tabId)        archive or delete the saved file
     libraryOf(tabState)            "figures" or "templates" (TP10)
     saveFigureTo(tabId, root, category, name)   one save into a library
   ============================================================ */

import { debugLog } from "/ui/debugLog.js";
import { noteOpened } from "/ui/recentAll.js";
import { uiState }                   from "/ui/uiState.js";
import { nodeDispatch }              from "/ui/nodeLayer.js";
import { getFiguresRegistry }        from "./figuresState.js";
import { snapshotOfFigure, nextFigureTabId, nextUntitledName, checkFigureFormat, hasUnsavedChanges } from "./figureModel.js";
import { rootFigureOf, prepareRootForSave } from "./figureEditors.js";
import { rememberCopy } from "./figureUndo.js";
import { reportError } from "/ui/errorReport.js";
import { hostOf, showEditor } from "./figureHost.js";
import { rebuildInstances } from "./figureLayers.js";
import { prepareFigure } from "./figurePrepare.js";
import { redrawFigure }     from "./figureDraw.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE, figureThumb } from "/ui/thumbnailSettings.js";
import { archiveItem }               from "/ui/archiveItem.js";
import { askArchiveOrDelete }         from "/ui/archiveDialog.js";
import { rebuildAllManifests }       from "/ui/rebuildSync.js";
import { setting } from "/ui/settings.js";
import { manifest } from "/ui/manifest.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { askSaveAs } from "./figureSaveDialog.js";
import { updateSaveKey } from "./figuresNav.js";


/* ------------------------------------------------------------
   saveFigureTab(tabId)
   Save. A figure that has been saved or opened goes to the same
   category and name (replacing the file); a new one asks, as Save As.
   ------------------------------------------------------------ */
export async function saveFigureTab(tabId) {

  const figure = rootFigureOf(uiState.figures.tabs[tabId]);
  if (!figure) return false;

  if (figure.category && uiState.figures.tabs[tabId].savedSnapshot !== undefined) {
    return await sendSave(tabId, figure.category, figure.name, true, libraryOf(uiState.figures.tabs[tabId]));
  }
  return await saveFigureAs(tabId);

} // end saveFigureTab


/* libraryOf(tabState): where this figure's file lives: "templates" for one
   opened from the template catalog (TP10), else "figures". */
export function libraryOf(tabState) {
  return tabState?.library === "templates" ? "templates" : "figures";
} // end libraryOf


/* saveFigureTo(tabId, root, category, name): one save into a library,
   asking before a file of that name is replaced. Save as template uses it
   with root "templates" (TP10). */
export async function saveFigureTo(tabId, root, category, name) {
  debugLog(() => `save figure ${root}/${category}/${name}`);
  return await sendSave(tabId, category, name, false, root);
} // end saveFigureTo


/* ------------------------------------------------------------
   saveFigureAs(tabId)
   Asks for a category and a name (the Save As dialog), then saves. Returns true when
   the file was written.
   ------------------------------------------------------------ */
export async function saveFigureAs(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  const figure   = rootFigureOf(tabState);
  if (!figure) return false;

  const root     = libraryOf(tabState);
  const known    = root === "templates" ? (await templateCategories()) : (getFiguresRegistry() || []);

  // The Save As dialog (figureSaveDialog.js, 20 December), in place of two prompt boxes.
  const answer = await askSaveAs({
    heading:    root === "templates" ? "Save template as" : "Save figure as",
    categories: known,
    category:   figure.category || known[0] || "",
    name:       figure.name
  });
  if (!answer) return false;                           // Cancel

  return await sendSave(tabId, answer.category, answer.name, false, root);

} // end saveFigureAs


/* templateCategories: the template catalog's categories (folders), for the Save As list. */
async function templateCategories() {
  try {
    await manifest.get("templates");
    return manifest.getRegistry("templates") || [];
  } catch (err) {
    return [];
  }
} // end templateCategories


/* ------------------------------------------------------------
   sendSave(tabId, category, name, overwrite, root)
   One round trip. If the service says the name is taken and this
   was not already a replace, asks, then sends again with overwrite.
   root: "figures", or "templates" (TP10). A save into another library
   than the figure's own (Save as template from a figure) writes the
   file and leaves the figure as it is: same name, same place.
   ------------------------------------------------------------ */
// R1 (17 December): a saved rectangle keeps only its two opposite corners (a, b) and its
// rotation; its four corners are rebuilt on opening. Containers hold whole figures, so this walks into them.
function storeRectanglePairs(figure) {
  for (const layer of figure.layers || []) {
    if (layer.kind === "container" && layer.figure) storeRectanglePairs(layer.figure);
    if (layer.id === "rectangle" && layer.params && layer.params.a && layer.params.b) delete layer.params.points;
  }
} // end storeRectanglePairs


/* openEditorOf(root, category, name, exceptTabId): the id of an editor, other than exceptTabId, that has the file
   root/category/name open, or null. Whatever shows it, a Figures subtab or a Utilities session. */
function openEditorOf(root, category, name, exceptTabId) {
  for (const [id, tab] of Object.entries(uiState.figures.tabs)) {
    if (id === exceptTabId) continue;
    const figure = rootFigureOf(tab);
    if (figure && figure.category === category && figure.name === name && libraryOf(tab) === root && tab.savedSnapshot !== undefined) return id;
  }
  return null;
} // end openEditorOf


/* sendSave: writes the whole figure (the outermost one, even from inside a container) to
   root/category/name.json through the Node service. overwrite says whether an existing file may be
   replaced. False when it was not saved; the notice says why. */
async function sendSave(tabId, category, name, overwrite, root = "figures") {

  const tabState = uiState.figures.tabs[tabId];
  const figure   = prepareRootForSave(tabId);  // the whole figure, even when a container is open (17 December)

  // A copy with the new name and category, so a refused save leaves the
  // figure as it was.
  const toSave = structuredClone(figure);
  toSave.name     = name;
  toSave.category = category;
  // The figure as sent, kept now: a change made while the file is being written then still counts as unsaved.
  const sentSnapshot = snapshotOfFigure(toSave);
  // The picture is of this version, the one the file holds, and not of whatever the figure has become by the time
  // the file is written (item 127).
  const submitted = structuredClone(toSave);
  storeRectanglePairs(toSave);     // R1: a rectangle is saved as its two opposite corners

  // A file that later versions could not read is worse than no file.
  const problems = checkFigureFormat(toSave);
  if (problems.length) {
    showNotice("The figure was not saved: its data is not in the expected form.\n\n" + problems.slice(0, 8).join("\n"));
    return false;
  }

  // A destination another editor has open is refused (item 120): two editors on one file overwrite each other's work.
  if (!overwrite) {
    const other = openEditorOf(root, category, name, tabId);
    if (other) {
      showNotice("The figure was not saved: " + category + "/" + name + " is open in another editor. Close that one first, or choose another name.");
      return false;
    }
  }

  let reply;
  try {
    reply = await nodeDispatch("saveFigure", { category, name, figure: toSave, overwrite, root });
    if (reply.status === "exists") {
      if (!window.confirm("\"" + name + "\" already exists in " + category + ". Replace it?")) return false;
      reply = await nodeDispatch("saveFigure", { category, name, figure: toSave, overwrite: true, root });
    }
  } catch (err) {
    showNotice("The figure was not saved.\n\n" + err.message);
    return false;
  }
  if (reply.status !== "ok") {
    showNotice("The figure was not saved.\n\n" + (reply.message || reply.status));
    return false;
  }

  if (reply.metadataWarning) showNotice(reply.metadataWarning);

  // Save as template from a figure: the file is written, the figure itself
  // keeps its own name and place.
  const ownLibrary = root === libraryOf(tabState);
  if (ownLibrary) {
    figure.name     = name;
    figure.category = category;
    tabState.savedSnapshot = sentSnapshot;
  }
  uiState.figures.needsUpdate = true;                   // the Categories list reloads when next shown
  if (root === "templates") manifest.clearCache();      // the catalog lists afresh

  // The manifest changed (a new entry, or a refreshed title): rebuild everything so Home lists it too.
  try {
    await rebuildAllManifests();
    await writeFigureThumbnail(tabId, category, name, root, submitted);
  } catch (err) {
    reportError("The figure was saved, but its category list or picture was not brought up to date", err);
  }
  if (!ownLibrary) return true;

  // Tell figuresNav.js to show the figure again, so the subtab and caption
  // carry the new name. (An event, not an import: figuresNav imports the
  // files that import this one.)
  document.dispatchEvent(new CustomEvent("figure-show", { detail: { tabId } }));
  return true;

} // end sendSave


/* ------------------------------------------------------------
   writeFigureThumbnail(tabId, category, name, root, version)
   After a save, the picture for the category list: the figure as Show All
   draws it (hidden layers included), cropped and scaled to THUMB_FILE_SIZE.
   The picture is always of the whole figure, drawn from a detached copy:
   version (the figure as the save sent it, so edits made while the file was
   being written do not change the picture), or else a copy of the figure
   as it is now. The figure, its instances and any open containers are put
   back afterwards. A failure here is reported
   in the error bar; the figure itself is already saved.
   ------------------------------------------------------------ */
async function writeFigureThumbnail(tabId, category, name, root = "figures", version = null) {

  const tabState = uiState.figures.tabs[tabId];
  const canvas   = document.getElementById("sharedCanvas");
  if (!tabState || !canvas) return;

  const original = { figure: tabState.figure, instances: tabState.instances, editors: tabState.editors };
  let pngBase64;
  const wasPreview = tabState.preview;
  try {
    tabState.figure = version || structuredClone(rootFigureOf(tabState));
    tabState.editors = [];
    rebuildInstances(tabId);
    tabState.preview = true;
    redrawFigure(tabId, { marks: false });      // the figure alone: no green points or weld discs
    pngBase64 = buildCanvasThumbnailBase64(canvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);
  } finally {
    Object.assign(tabState, original);
    tabState.preview = wasPreview;
    redrawFigure(tabId);
  }

  try {
    await nodeDispatch("writeThumbnail", { kind: root, category, name, pngBase64 });
  } catch (err) {
    reportError("Writing thumbnail " + root + "/" + category + "/" + name, err);
  }

} // end writeFigureThumbnail


/* ------------------------------------------------------------
   openSavedFigure(category, fileName, root, host)
   Opens a saved figure for editing. Two requests for the same file at the same time (a double click) share one
   open, so there is one editor and not two that could overwrite each other (item 120). The open is kept in
   uiState.figures.pendingOpens, keyed by host, library, category and file name, until it has finished,
   whether it worked or not. A Utilities session and a Figures tab of the same file are separate, as before.
   ------------------------------------------------------------ */
export function openSavedFigure(category, fileName, root = "figures", host = "figures") {

  const pending = uiState.figures.pendingOpens;
  const key     = [host, root, category, fileName].join("|");
  if (pending[key]) return pending[key];

  if (root === "figures" && host === "figures") {      // an ordinary saved figure: first in Home's Recent (worklist item 276)
    noteOpened("figures", "file:/figures/" + category + "/" + fileName, fileName.replace(/\.json$/i, ""), figureThumb(category, fileName.replace(/\.json$/i, "")));
  }
  const job = openSavedFigureNow(category, fileName, root, host).finally(() => { delete pending[key]; });
  pending[key] = job;
  return job;

} // end openSavedFigure


/* ------------------------------------------------------------
   openSavedFigureNow(category, fileName, root, host)
   Reads the file, makes a new figure subtab for it and rebuilds
   the live objects. A figure that is already open is just shown.
   root "templates" opens a template of the catalog for editing (TP10).
   ------------------------------------------------------------ */
async function openSavedFigureNow(category, fileName, root, host) {

  // The figure's name is its file name without ".json". (The manifest title
  // can be changed with Edit Manifest; the name must stay the file's, or Save
  // would write a second file.)
  const source = root + "/" + category + "/" + fileName;
  const title = fileName.replace(/\.json$/i, "");

  for (const [id, tab] of Object.entries(uiState.figures.tabs)) {
    const f = rootFigureOf(tab);
    if (f && f.category === category && f.name === title && libraryOf(tab) === root && hostOf(tab) === host) {
      await showEditor(id);
      return id;
    }
  }

  let figure;
  try {
    const res = await fetch("/" + root + "/" + encodeURIComponent(category) + "/" + encodeURIComponent(fileName), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    figure = await res.json();
    if (!figure || !Array.isArray(figure.layers) || !Array.isArray(figure.points) || !Array.isArray(figure.drawOrder)) {
      throw new Error("the file is not a figure");
    }
    // Reads every layer, point and weld, so a damaged entry (a null in a list) fails here, by name. It also
    // registers the templates and artifacts first, or a file with a template layer would be reported as using
    // an unknown object when it is the first thing opened (6 December). The same step prepares every insert (item 121).
    prepareFigure(figure);
  } catch (err) {
    reportError("Reading or validating " + source, err, "file:/" + source);
    showNotice("Could not open " + category + "/" + fileName + ".\n\n" + err.message);
    return null;
  }

  figure.name     = title;
  figure.category = category;

  // The subtabs as they are now, after the file was read (another may have opened meanwhile).
  const tabs = uiState.figures.tabs;
  const tabId = nextFigureTabId(uiState.figures);
  tabs[tabId] = {
    type:             "figure",
    figure,
    selectedPoint:    null,
    centroidSelected: false,
    seePoints:        setting("seePointsStart"),  // Settings (S11)
    showTemplates:    true,                       // Show Templates is ticked when a figure opens; Show All is not (worklist item 46)
    library:          root,                       // TP10: "templates" when editing a template
    ...(host === "utilities" ? { host } : {}),    // shown by a Utilities subtab (figureHost.js, Build 528)
    weldRing:         null                        // during a handle drag, where it would weld (figureWeldMarks.js)
  };

  try {
    rebuildInstances(tabId);
  } catch (err) {
    reportError("Rebuilding editor " + tabId + " for " + source, err, "file:/" + source);
    delete tabs[tabId];
    showNotice("The file passed validation, but Sketchpad could not build the editor for " + category + "/" + fileName + ".\n\n" + err.message);
    return null;
  }

  // The first draw (done at once) works out the points again, and gives an older file the box
  // midpoints it lacks; the figure as drawn is what counts as saved, so opening is not a change.
  await showEditor(tabId);
  tabs[tabId].savedSnapshot = snapshotOfFigure(figure);
  updateSaveKey(tabId);          // the first draw marked the subtab " *" before there was a snapshot to compare with
  debugLog(() => "Opened " + source + " in " + tabId + " with " + figure.layers.length + " layers");
  ensureFigureThumbnail(tabId, category, title, root)       // no await: the figure is already shown
    .catch((err) => reportError("Rendering thumbnail " + source, err));
  return tabId;

} // end openSavedFigureNow


/* ensureFigureThumbnail(tabId, category, name, root)
   A saved figure with no picture (made before icons existed, or copied in by hand) gets one when
   it is opened: the same picture a save writes (writeFigureThumbnail). A picture already there is kept. */
async function ensureFigureThumbnail(tabId, category, name, root = "figures") {
  if (root !== "figures") return;                  // template pictures are made by the template catalog
  try {
    const res = await fetch(figureThumb(category, name), { cache: "no-store" });
    if (res.ok) return;
  } catch (err) {
    // No answer from the server: make the picture anyway; the write reports its own failure.
  }
  await writeFigureThumbnail(tabId, category, name, root);
} // end ensureFigureThumbnail


/* ------------------------------------------------------------
   isSavedFigure(tabState)
   True when this figure has been saved or opened from a file, so
   a file for it exists (until Archive moves it away).
   ------------------------------------------------------------ */
export function isSavedFigure(tabState) {
  return !tabState?.editors?.length && !!tabState?.figure?.category && tabState.savedSnapshot !== undefined;
} // end isSavedFigure


/* ------------------------------------------------------------
   copyFigureTab(tabId)
   Duplicate Figure (Figures Commands panel): opens a copy of the figure in a
   new, anonymous subtab, as a new figure would be: named "Untitled N"
   (nextUntitledName), no category, unsaved. The first Save asks for a
   category and a name. The original is untouched.
   ------------------------------------------------------------ */
export function copyFigureTab(tabId) {

  const tabs = uiState.figures.tabs;
  const from = rootFigureOf(tabs[tabId]);
  if (!from) return null;

  const newId = nextFigureTabId(uiState.figures);
  tabs[newId] = {
    type:             "figure",
    figure:           structuredClone(from),
    selectedPoint:    null,
    centroidSelected: false,
    seePoints:        setting("seePointsStart"),  // Settings (S11)
    showTemplates:    true,                       // Show Templates is ticked when a figure opens; Show All is not (worklist item 46)
    ...(hostOf(tabs[tabId]) === "utilities" ? { host: "utilities" } : {}),   // a copy is shown where its original is
    weldRing:         null                        // during a handle drag, where it would weld (figureWeldMarks.js)
  };
  tabs[newId].figure.name     = nextUntitledName(tabs);   // anonymous: not named for the original
  tabs[newId].figure.category = null;                     // savedSnapshot stays unset, so it counts as unsaved

  rebuildInstances(newId);
  document.dispatchEvent(new CustomEvent("figure-show", { detail: { tabId: newId } }));
  return newId;

} // end copyFigureTab


/* ------------------------------------------------------------
   resetFigureTab(tabId)
   Throws away the changes since the last save: reads the saved file
   again and replaces the figure the way Open does (item 128): the file is
   prepared (prepareFigure), the live objects are rebuilt, the layer set and
   the selection are cleared, and the figure as first drawn counts as saved.
   If the rebuild fails the figure is put back as it was and no undo step is
   kept. Asks first.
   ------------------------------------------------------------ */
export async function resetFigureTab(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!isSavedFigure(tabState)) return false;
  debugLog(() => "reset figure " + tabId + " to " + libraryOf(tabState) + "/" + tabState.figure.category + "/" + tabState.figure.name);
  const figure = tabState.figure;

  if (!window.confirm("Discard the changes to \"" + figure.name + "\" since it was saved?")) return false;

  let saved;
  try {
    const res = await fetch("/" + libraryOf(uiState.figures.tabs[tabId]) + "/" + encodeURIComponent(figure.category) + "/" + encodeURIComponent(figure.name + ".json"), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    saved = await res.json();
    prepareFigure(saved);
  } catch (err) {
    showNotice("Could not read the saved figure.\n\n" + err.message);
    return false;
  }

  saved.name     = figure.name;
  saved.category = figure.category;
  // What the tab holds now, to put back if the new figure cannot be built, and a copy for Ctrl+Z to return to
  // the changes Reset threw away (Phase A4).
  const before = {
    figure: tabState.figure, instances: tabState.instances, selectedPoint: tabState.selectedPoint,
    centroidSelected: tabState.centroidSelected, groupLayers: tabState.groupLayers
  };
  const undoCopy = structuredClone(figure);
  tabState.figure           = saved;
  tabState.selectedPoint    = null;
  tabState.centroidSelected = false;
  tabState.groupLayers      = [];
  try {
    rebuildInstances(tabId);
  } catch (err) {
    Object.assign(tabState, before);
    reportError("Rebuilding editor " + tabId + " after Reset", err);
    showNotice("Reset failed: the saved figure could not be built, so the figure is as it was.\n\n" + err.message);
    return false;
  }
  rememberCopy(tabId, undoCopy);
  // The first draw works out the points again, and the figure as drawn is what counts as saved, as when opening.
  await showEditor(tabId);
  tabState.savedSnapshot = snapshotOfFigure(saved);
  updateSaveKey(tabId);
  return true;

} // end resetFigureTab


/* ------------------------------------------------------------
   archiveFigureTab(tabId)
   Archives or deletes the saved file, as asked (askArchiveOrDelete): archive moves it to
   figures/<category>/archive/; either way its manifest entry and thumbnail go (the same
   service call the other tabs use). The figure's tab then closes (13 December).
   ------------------------------------------------------------ */
export async function archiveFigureTab(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!isSavedFigure(tabState)) return false;
  debugLog(() => "archive figure " + libraryOf(tabState) + "/" + tabState.figure.category + "/" + tabState.figure.name);
  const figure = tabState.figure;

  // 13 December (Barry: "the tab for the archived function is removed"): the tab closes with the archive.
  // Any edits since the last save are named in the question, since they go with the tab.
  const unsaved = hasUnsavedChanges(tabState);
  const note = "The tab closes." + (unsaved ? " Its edits since the last save will be lost." : "");
  const choice = await askArchiveOrDelete({ name: figure.name, note });
  if (!choice) return false;

  // The figure as it was when the question was answered. The move takes a moment, and the tab can be edited or
  // closed meanwhile (item 123): the tab is closed afterwards only if it is the same tab and still unchanged.
  const askedAbout = snapshotOfFigure(rootFigureOf(tabState));

  try {
    await archiveItem({
      payload:   { manifestPath: "/" + libraryOf(tabState) + "/" + figure.category + "/manifest.json", filename: figure.name + ".json", mode: choice },
      showAlert: true
    });
  } catch (err) {
    showNotice("Not done.\n\n" + err.message);
    return false;
  }

  uiState.figures.needsUpdate = true;
  if (uiState.figures.tabs[tabId] !== tabState) return true;     // the tab was closed while the file moved: nothing to close
  delete tabState.savedSnapshot;                   // no file now
  if (snapshotOfFigure(rootFigureOf(tabState)) !== askedAbout) {
    showNotice("\"" + figure.name + "\" is " + (choice === "delete" ? "deleted" : "archived") + ". Its tab stays open because the figure was changed while the file moved.");
    return true;
  }
  // figuresNav.js closes the tab (forced: the question above already asked about unsaved edits).
  document.dispatchEvent(new CustomEvent("figure-close", { detail: { tabId, force: true, unchangedSince: askedAbout } }));
  return true;

} // end archiveFigureTab

// end figuresSave.js

// Ctrl+S (17 December): the figure on screen is saved, as the Save button does. Ctrl+S on the
// Categories tab does nothing (no figure there). Sent by figureUndo.js through the shared key handler.
document.addEventListener("figure-save-key", () => {
  const id = uiState.figures.activeSubtab;
  if (uiState.figures.tabs[id]?.figure) saveFigureTab(id);
});
