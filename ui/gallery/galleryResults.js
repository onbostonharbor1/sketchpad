/* galleryResults.js
   ============================================================
   Gallery Tab -- Results Display and Navigation
   ============================================================
   Role:
     Owns everything related to showing a selected item in the
     Results view and navigating between items with prev/next.

   Architectural rules:
     * Does NOT build or activate subtabs. That is galleryNav.js.
     * Does NOT build the caption bar. That is galleryCommands.js.
     * Reads and writes galleryState.js via getters and setters.
     * All uiState writes go through this file for result-related
       state (activeDomain, activeCategory, activeItem, saved).

   Exports:
     ideabookScriptName(filename), ideabookScriptPath(category, entry), ideabookHasScript(category, entry),
     toggleIdeabookScript(category)     Ideabook hint scripts (Run script)
     showGalleryResultsImages(domain, category, startIndex)
     showGalleryResultsScripts(category, index)
     galleryScriptKey(category, entry), RECENT_SCRIPTS   a script's Recent id and its Recent list's name
     showPrevGalleryItem(domain)
     showNextGalleryItem(domain)
     showGalleryImage(domain, category, entry)
     normalizeGalleryEntryPath(category, entry)
   ============================================================ */

import { reportError } from "/ui/errorReport.js";
import { debugLog } from "/ui/debugLog.js";
import { drawState }              from "/draw/drawState.js";
import { runScriptByPath, moveCanvasTo } from "/ui/scriptRunner.js";
import { overlayManager }         from "/ui/overlay.js";
import { disarmInteractor }       from "/ui/interactor.js";
import { clearDivs } from "/ui/uiUtilities.js";
import { renderThumbnailGrid, markSelectedThumbnail } from "/ui/thumbnails.js";
import {
  getCurrentList,
  getCurrentIndex,
  getCurrentCategory,
  setCurrentDomain,
  setCurrentCategory,
  setCurrentList,
  setCurrentIndex
}                                 from "./galleryState.js";
import { getGalleryCache }        from "/ui/gallery/gallery.js";
import { setGalleryCaption }   from "./galleryCommands.js";
import { nodeListIdeabookScripts } from "/ui/nodeLayer.js";
import { noteRecentId } from "/ui/categories.js";
import { noteOpened } from "/ui/recentAll.js";
import { galleryThumb } from "/ui/thumbnailSettings.js";


import { showElement } from "/ui/visibility.js";
import { uiState } from "/ui/uiState.js";
/* ============================================================
   Constants
   ============================================================ */
const DOMAIN_SCRIPTS = "Scripts";
export const RECENT_SCRIPTS = "galleryScripts";   // the name of the Recent list of the Gallery scripts page (ui/categories.js)


/* ============================================================
   showGalleryResultsImages(domain, category, startIndex)
   ============================================================ */
/* showGalleryResultsImages: shows one picture of a category, from startIndex, with Prev and Next. */
export async function showGalleryResultsImages(domain, category, startIndex) {

  clearDivs();

  const cache = getGalleryCache();
  if (!cache) throw new Error("showGalleryResultsImages: gallery cache not loaded");

  const domainMap = cache[domain];
  if (!domainMap) throw new Error("showGalleryResultsImages: unknown domain: " + domain);

  const list = domainMap[category];
  if (!Array.isArray(list) || list.length === 0)
    throw new Error("showGalleryResultsImages: empty or missing category: " + category);

  let idx = startIndex;
  if (idx < 0 || idx >= list.length) idx = 0;

  setCurrentDomain(domain);
  setCurrentCategory(category);
  setCurrentList(list);
  setCurrentIndex(idx);

  uiState.gallery.activeDomain   = domain;
  uiState.gallery.activeCategory = category;
  uiState.gallery.activeItem     = list[idx];

  const saved = { view: "results", domain, category, index: idx };
  uiState.gallery.saved = saved;
  sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(saved));

  renderThumbnailGrid(
    "action",
    list,
    (entry) => `./gallery/${domain}/${category}/images/thumb_${entry.filename}.png`,
    async (_, i) => {
      setCurrentIndex(i);
      uiState.gallery.activeItem  = list[i];
      uiState.gallery.saved.index = i;
      sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(uiState.gallery.saved));

      showGalleryImage(domain, category, list[i]);
      setGalleryCaption(domain, category);
      markSelectedThumbnail("action", i);
    }
  );

  markSelectedThumbnail("action", idx);
  showGalleryImage(domain, category, list[idx]);
  setGalleryCaption(domain, category);

} // end showGalleryResultsImages


/* ============================================================
   galleryScriptKey(category, entry)
   ============================================================ */
/* galleryScriptKey: a script's lasting id, the badge key of its card; Recent keeps the scripts by it. */
export function galleryScriptKey(category, entry) {
  return "file:/gallery/Scripts/" + category + "/" + (entry.path || entry.filename + ".js");
} // end galleryScriptKey


/* ============================================================
   showGalleryResultsScripts(category, index)
   ============================================================ */
/* showGalleryResultsScripts: runs one script of a category on the canvas, with Prev and Next. */
export async function showGalleryResultsScripts(category, index) {

  clearDivs();

  const cache = getGalleryCache();
  if (!cache) throw new Error("showGalleryResultsScripts: gallery cache not loaded");

  const list = cache.Scripts[category];
  if (!Array.isArray(list) || list.length === 0)
    throw new Error("showGalleryResultsScripts: empty or missing category: " + category);

  let idx = index;
  if (idx < 0 || idx >= list.length) idx = 0;

  setCurrentDomain(DOMAIN_SCRIPTS);
  setCurrentCategory(category);
  setCurrentList(list);
  setCurrentIndex(idx);

  uiState.gallery.activeDomain   = DOMAIN_SCRIPTS;
  uiState.gallery.activeCategory = category;
  uiState.gallery.activeItem     = list[idx];

  const saved = { view: "results", domain: DOMAIN_SCRIPTS, category, index: idx };
  uiState.gallery.saved = saved;
  sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(saved));

  // Worklist item 275: every way of showing a script (a card, a Recent card, Next, Prev) comes through here,
  // so the script just run is first in Recent whichever way it was opened.
  noteRecentId(RECENT_SCRIPTS, galleryScriptKey(category, list[idx]));
  // and first in Home's Recent, which shows what was opened in any tab (worklist item 276).
  noteOpened("gallery", galleryScriptKey(category, list[idx]), list[idx].title || list[idx].filename, galleryThumb(DOMAIN_SCRIPTS, category, list[idx].filename));

  await showGalleryScript(category, list[idx]);
  setGalleryCaption(DOMAIN_SCRIPTS, category);

} // end showGalleryResultsScripts


/* ============================================================
   showPrevGalleryItem(domain)
   ============================================================ */
/* showPrevGalleryItem: shows the item before the current one (the first wraps to the last). */
export async function showPrevGalleryItem(domain) {

  const list = getCurrentList();
  if (!list || !list.length) throw new Error("showPrevGalleryItem: currentList is empty");

  const oldIndex = getCurrentIndex();
  const newIndex = (oldIndex <= 0) ? list.length - 1 : oldIndex - 1;
  setCurrentIndex(newIndex);

  uiState.gallery.activeItem  = list[newIndex];
  uiState.gallery.saved.index = newIndex;
  sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(uiState.gallery.saved));

  const category = getCurrentCategory();

  if (domain === DOMAIN_SCRIPTS) {
    await showGalleryResultsScripts(category, newIndex);
    setGalleryCaption(domain, category);
    return;
  }
  showGalleryImage(domain, category, list[newIndex]);
  setGalleryCaption(domain, category);
  markSelectedThumbnail("action", newIndex);

} // end showPrevGalleryItem


/* ============================================================
   showNextGalleryItem(domain)
   ============================================================ */
/* showNextGalleryItem: shows the item after the current one (the last wraps to the first). */
export async function showNextGalleryItem(domain) {

  const list = getCurrentList();
  if (!list || !list.length) return;

  const oldIndex = getCurrentIndex();
  const newIndex = (oldIndex >= list.length - 1) ? 0 : oldIndex + 1;
  setCurrentIndex(newIndex);

  uiState.gallery.activeItem  = list[newIndex];
  uiState.gallery.saved.index = newIndex;
  sessionStorage.setItem("sketchpad.gallery.saved", JSON.stringify(uiState.gallery.saved));

  const category = getCurrentCategory();

  if (domain === DOMAIN_SCRIPTS) {
    await showGalleryResultsScripts(category, newIndex);
  } else {
    showGalleryImage(domain, category, list[newIndex]);
    markSelectedThumbnail("action", newIndex);
  }
  setGalleryCaption(domain, category);

} // end showNextGalleryItem


/* ============================================================
   showGalleryImage(domain, category, entry)
   ============================================================ */
/* showGalleryImage: puts one picture in #text. */
export function showGalleryImage(domain, category, entry) {

  const text = document.getElementById("text");
  if (!text) throw new Error("showGalleryImage: #text not found");

  text.innerHTML = "";
  if (!entry) return;

  const relPath  = normalizeGalleryEntryPath(category, entry);
  const fullPath = `/gallery/${domain}/${category}/${relPath}`;

  const img = document.createElement("img");
  img.src             = fullPath;
  img.alt             = entry.title || entry.filename || entry.path || "(image)";
  showElement(img, true, "block");
  img.style.maxWidth  = drawState.canvasWidth  + "px";
  img.style.maxHeight = drawState.canvasHeight + "px";
  img.style.margin    = "0 auto";

  text.appendChild(img);

} // end showGalleryImage


/* ============================================================
   showGalleryScript(category, entry)
   ============================================================ */
/* showGalleryScript: loads and runs one gallery script, with its controls. */
async function showGalleryScript(category, entry) {

  if (!category)        throw new Error("showGalleryScript: category missing");
  if (!entry)           throw new Error("showGalleryScript: entry missing");
  if (!entry.filename)  throw new Error("showGalleryScript: entry.filename missing");

  const textDiv   = document.getElementById("text");
  const actionDiv = document.getElementById("action");
  const sketchDiv = document.getElementById("sketchpad");

  if (!textDiv)   throw new Error("showGalleryScript: #text not found");
  if (!actionDiv) throw new Error("showGalleryScript: #action not found");
  if (!sketchDiv) throw new Error("showGalleryScript: #sketchpad not found");

  textDiv.innerHTML   = "";
  actionDiv.innerHTML = "";
  sketchDiv.innerHTML = "";

  // Use the manifest path (which carries the .js and the exact file case).
  // The old code used entry.filename, which has no extension: Vite filled in
  // the ".js" in development, but a plain web server answers 404.
  let relPath = normalizeGalleryEntryPath(category, entry);
  if (!/\.js$/i.test(relPath)) relPath += ".js";
  const scriptPath = `/gallery/Scripts/${category}/${relPath}`;

  try {
    await runScriptByPath(scriptPath, "canvas", {
      canvasRegionId: "sketchpad",
      enableControls: true
    });
  } catch (err) {
    throw new Error("showGalleryScript: execute error: " + err.message);
  }

} // end showGalleryScript


/* ============================================================
   Ideabook hint scripts
   ------------------------------------------------------------
   An Ideabook image may have a hint script: a sketch, in Sketchpad's
   own drawing functions, of how the image might be built. It is the
   file of the same name in the category's scripts folder:
       gallery/Ideabook/Pursuit/IMG_8500.JPG
       gallery/Ideabook/Pursuit/scripts/IMG_8500.js
   (with & , # ? % + ; in the image's name written as _: ideabookScriptName).
   The caption's Run script button (galleryCommands.js) is greyed when
   the image has none. Pressed, it opens the script in an overlay, the
   drawing beside its sliders (S25, 2026-12-04); Close returns to the
   picture. (Until then it drew in place of the picture and became
   "Show image".)
   ============================================================ */

// The script's file name for an image: the image's name, with the few
// characters the dev server will not serve in a file name (& , # ? % + ;)
// replaced by "_". ("Mandala, Modern & Boho" -> "Mandala_ Modern _ Boho")
export function ideabookScriptName(filename) {
  return String(filename).replace(/[&,#?%+;]/g, "_");
} // end ideabookScriptName

// The app path of an image's hint script (it may not exist).
export function ideabookScriptPath(category, entry) {
  return "/gallery/Ideabook/" + encodeURIComponent(category) + "/scripts/" +
         encodeURIComponent(ideabookScriptName(entry.filename)) + ".js";
} // end ideabookScriptPath


// True if the image has a hint script. The category's list is asked of
// the Node service once and kept; without the service, nothing has one.
export async function ideabookHasScript(category, entry) {
  if (!entry || !entry.filename) return false;
  const known = uiState.gallery.ideabookScripts;
  if (!known[category]) {
    try { known[category] = (await nodeListIdeabookScripts(category)).names || []; }
    catch (err) { return false; }          // no service: leave unknown, try again next time
  }
  return known[category].includes(ideabookScriptName(entry.filename));
} // end ideabookHasScript


// Run script (S25, 2026-12-04): the hint script in an overlay over the page,
// its drawing on the left and its sliders in a column on the right. The
// canvas moves into the overlay while it is open and back when Close (x)
// is pressed; the picture never left the page, so nothing else changes.
// No Prev or Next inside: Close returns to the picture.
export async function toggleIdeabookScript(category) {
  const entry = uiState.gallery.activeItem;
  if (!entry) return;

  overlayManager.show("forms",
    "<div id='hintScriptView' style='display:flex; gap:12px; align-items:flex-start;'>" +
      "<div id='hintScriptCanvas' style='flex:1 1 auto; min-width:0; text-align:center;'></div>" +
      "<div id='hintScriptControls' style='flex:0 0 330px; max-height:76vh; overflow-y:auto;'></div>" +
    "</div>");
  const titleEl = document.getElementById("overlayTitle");
  if (titleEl) titleEl.textContent = "Hint script: " + (entry.filename || "");
  const panel = document.getElementById("overlayPanel");
  panel.style.width = "92vw";  panel.style.maxWidth  = "92vw";
  panel.style.height = "86vh"; panel.style.maxHeight = "86vh";
  showElement(document.getElementById("overlayContainer"), true, "block");

  // The canvas fits the overlay while it is there (its drawing size is unchanged).
  const canvas = window.drawCanvas;
  const keptStyle = canvas ? canvas.getAttribute("style") || "" : "";

  // Close puts the canvas back where the page keeps it. (The overlay's own
  // Close handler, overlay.js, has already emptied the overlay by then.)
  const closeButton = document.getElementById("overlayClose");
  closeButton.addEventListener("click", () => {
    disarmInteractor();
    if (canvas) {
      canvas.setAttribute("style", keptStyle);
      moveCanvasTo("sketchpad");
    }
    setGalleryCaption("Ideabook", category);
  }, { once: true });

  try {
    const hint = ideabookScriptPath(category, entry);
    debugLog(() => "Opening Ideabook hint " + hint);
    await runScriptByPath(hint, "canvas", {
      canvasRegionId:   "hintScriptCanvas",
      controlsRegionId: "hintScriptControls",
      enableControls:   true
    });
  } catch (err) {
    reportError("Ideabook hint " + category + "/" + entry.filename, err,
      "file:/gallery/Ideabook/" + category + "/" + entry.path);
    if (document.getElementById("hintScriptView")) closeButton.click();
    return;
  }
  if (document.getElementById("hintScriptView")) {
    if (canvas) { canvas.style.maxWidth = "100%"; canvas.style.height = "74vh"; canvas.style.width = "auto"; }   // as large as the overlay allows
  }
} // end toggleIdeabookScript


/* ============================================================
   normalizeGalleryEntryPath(category, entry)
   ============================================================ */
/* normalizeGalleryEntryPath: an entry's file as a path from the project root. */
export function normalizeGalleryEntryPath(category, entry) {

  let p = entry.path || entry.filename;
  if (!p) throw new Error("normalizeGalleryEntryPath: entry missing path/filename");

  if (p.startsWith("./")) p = p.slice(2);

  const prefix = category + "/";
  if (p.startsWith(prefix)) p = p.slice(prefix.length);

  return p;

} // end normalizeGalleryEntryPath
