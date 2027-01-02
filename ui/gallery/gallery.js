/* gallery.js
   ============================================================
   Gallery Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Gallery tab. Owns exactly
     three things:

       1. GalleryTabSpec -- the object consumed by setUI.js to
          drive tab activation (init / restore / save).

       2. Lifecycle functions -- initGalleryTab(), restoreGalleryTab().

       3. Cache loading -- ensureGalleryCacheLoaded().

   What does NOT live here:
     * Subtab construction and category rendering -> gallery/galleryNav.js
     * Results display and prev/next navigation  -> gallery/galleryResults.js
     * Caption bar, menu items, commands panel   -> gallery/galleryCommands.js
     * Shared module-level state variables       -> gallery/galleryState.js
   ============================================================ */

import { manifest }              from "/ui/manifest.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import { resetGalleryState } from "/ui/gallery/galleryState.js";
import {
  buildGallerySubtabs,
  activateGallerySubtab,
  clearGalleryCaption,
  showIdeabookCategories,
  showPatternsCategories,
  showScriptsCategories,
  ensureResultsSubtab
}                                from "/ui/gallery/galleryNav.js";
import {
  showGalleryResultsImages,
  showGalleryResultsScripts,
  galleryScriptKey
}                                from "/ui/gallery/galleryResults.js";
import { reportError } from "/ui/errorReport.js";
import { wireGalleryCommandsButton } from "/ui/gallery/galleryCommands.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   Constants
   ============================================================ */
const DOMAIN_IDEABOOK = "Ideabook";
const DOMAIN_PATTERNS = "Patterns";
const DOMAIN_SCRIPTS  = "Scripts";

const GALLERY_COMMAND = "Gallery Commands";

const SUBTAB_IDEABOOK = "gallery-ideabook";
const SUBTAB_RESULTS  = "gallery-results";


/* ============================================================
   GalleryTabSpec
   ============================================================ */
export const GalleryTabSpec = {
  name:  "gallery",
  theme: "theme-gallery",
  regions: ["caption", "text", "sketchpad", "action"],

  init:    initGalleryTab,
  restore: restoreGalleryTab,

  buildCaption:   () => {},
  buildText:      () => {},
  buildSketchpad: () => {},
  buildAction:    () => {}
};


/* ============================================================
   ensureGalleryCacheLoaded()
   ============================================================ */
/* ensureGalleryCacheLoaded: reads the lists of the three Gallery areas (Ideabook, Patterns, Scripts). */
export async function ensureGalleryCacheLoaded() {

  const domains = [DOMAIN_IDEABOOK, DOMAIN_PATTERNS, DOMAIN_SCRIPTS];
  for (const dom of domains) {
    await manifest.get(`gallery/${dom}`);
  }

} // end ensureGalleryCacheLoaded


/* ============================================================
   getGalleryCache()
   ============================================================ */
/* getGalleryCache: the three Gallery areas' lists, each as { category: [entries] }. */
export function getGalleryCache() {
  return {
    [DOMAIN_IDEABOOK]: manifest.getCategoryMap(`gallery/${DOMAIN_IDEABOOK}`),
    [DOMAIN_PATTERNS]: manifest.getCategoryMap(`gallery/${DOMAIN_PATTERNS}`),
    [DOMAIN_SCRIPTS]:  manifest.getCategoryMap(`gallery/${DOMAIN_SCRIPTS}`)
  };
} // end getGalleryCache


/* ============================================================
   initGalleryTab(restored)
   ============================================================ */
/* initGalleryTab: starts the Gallery tab: reads the lists and builds the subtabs and the first view. */
export async function initGalleryTab(restored) {

  if (!uiState.gallery)
    throw new Error("initGalleryTab: uiState.gallery missing");

  resetGalleryState();

  await ensureGalleryCacheLoaded();

  buildGallerySubtabs();
  setCommandsButtonLabel(GALLERY_COMMAND);
  wireGalleryCommandsButton();

  if (restored && uiState.gallery.saved) {
    await restoreGalleryTab();
    return;
  }

  uiState.gallery.activeDomain   = DOMAIN_IDEABOOK;
  uiState.gallery.activeCategory = null;
  uiState.gallery.activeItem     = null;
  uiState.gallery.activeSubtab   = "ideabook";

  uiState.gallery.saved = {
    view:     "categories",
    domain:   DOMAIN_IDEABOOK,
    category: null,
    index:    null
  };

  await showIdeabookCategories();
  activateGallerySubtab(SUBTAB_IDEABOOK);
  clearGalleryCaption();
  await consumeLaunchIfForGallery();

  if (!initGalleryTab._registered) {
    manifest.register("gallery/Ideabook", () => restoreGalleryTab());
    manifest.register("gallery/Patterns", () => restoreGalleryTab());
    manifest.register("gallery/Scripts",  () => restoreGalleryTab());
    initGalleryTab._registered = true;
  }

} // end initGalleryTab


/* ============================================================
   consumeLaunchIfForGallery()
   ============================================================ */
/* consumeLaunchIfForGallery: if Home's Recent asked for a script (uiState.launch, sourceType "galleryScript"),
   clears the request and runs the script, in the Results view; true when it did. The request holds the script's
   lasting id (galleryScriptKey); a script no longer in its category is reported. (Worklist item 276.) */
async function consumeLaunchIfForGallery() {

  const launch = uiState.launch;
  if (!launch.pending || launch.targetTab !== "gallery") return false;

  const key = launch.itemKey;
  launch.pending     = false;
  launch.sourceTab   = null;
  launch.targetTab   = null;
  launch.sourceType  = null;
  launch.itemKey     = null;

  const scripts = getGalleryCache()[DOMAIN_SCRIPTS] || {};
  for (const category of Object.keys(scripts)) {
    const index = scripts[category].findIndex((entry) => galleryScriptKey(category, entry) === key);
    if (index < 0) continue;
    ensureResultsSubtab(DOMAIN_SCRIPTS);
    activateGallerySubtab(SUBTAB_RESULTS);
    uiState.gallery.activeSubtab = "results";
    await showGalleryResultsScripts(category, index);
    return true;
  }

  reportError("Opening a script from Home's Recent", new Error("the script is no longer in the Gallery: " + key));
  return false;

} // end consumeLaunchIfForGallery


/* ============================================================
   restoreGalleryTab()
   ============================================================ */
/* restoreGalleryTab: shows the Gallery tab again as it was left. */
export async function restoreGalleryTab() {

  if (!uiState.gallery?.saved) return initGalleryTab(false);

  await ensureGalleryCacheLoaded();
  buildGallerySubtabs();
  setCommandsButtonLabel(GALLERY_COMMAND);
  wireGalleryCommandsButton();

  if (await consumeLaunchIfForGallery()) return;

  const saved = uiState.gallery.saved;

  if (saved.view === "categories") {
    if      (saved.domain === DOMAIN_IDEABOOK) await showIdeabookCategories();
    else if (saved.domain === DOMAIN_PATTERNS) await showPatternsCategories();
    else if (saved.domain === DOMAIN_SCRIPTS)  await showScriptsCategories();

    activateGallerySubtab(`gallery-${saved.domain.toLowerCase()}`);
    clearGalleryCaption();
    return;
  }

  if (saved.view === "results") {
    ensureResultsSubtab(saved.domain);
    activateGallerySubtab(SUBTAB_RESULTS);
    uiState.gallery.activeSubtab = "results";

    const cache = getGalleryCache();
    const list  = cache[saved.domain]?.[saved.category] || [];

    if (list.length === 0) {
      uiState.gallery.saved = { ...saved, view: "categories", index: null };
      if      (saved.domain === DOMAIN_IDEABOOK) return showIdeabookCategories();
      else if (saved.domain === DOMAIN_PATTERNS) return showPatternsCategories();
      return showScriptsCategories();
    }

    let idx = (typeof saved.index === "number") ? saved.index : 0;
    if (idx >= list.length) idx = list.length - 1;
    if (idx < 0)            idx = 0;

    uiState.gallery.saved.index = idx;
    uiState.gallery.activeItem  = list[idx];

    if (saved.domain === DOMAIN_SCRIPTS) {
      await showGalleryResultsScripts(saved.category, idx);
    } else {
      await showGalleryResultsImages(saved.domain, saved.category, idx);
    }
  }

} // end restoreGalleryTab


