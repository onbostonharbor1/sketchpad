/* homeManifest.js
   ============================================================
   Home Tab -- Manifest Loading and Grouping
   ============================================================
   Role:
     Owns everything related to loading /home/manifest.json,
     grouping its entries by status, and refreshing the grouped
     data after a manifest edit.

   Architectural rules:
     * Does NOT render category frames. homeNav.js.
     * Does NOT display results. homeResults.js.
     * Reads and writes homeState.js via getters and setters.
     * refreshHomeCategoriesFromManifestEdit() is the single
       re-entry point after any Home manifest mutation.

   Exports:
     badgeKeyOf(entry)
     loadHomeManifest()
     loadHomeManifest_async()
     groupHomeEntriesByStatus(list)
     refreshHomeCategoriesFromManifestEdit()
   ============================================================ */

import { nodeDispatch } from "/ui/nodeLayer.js";
import { manifest }   from "/ui/manifest.js";
import { fileLayer }  from "/ui/fileLayer.js";
import { setHomeManifestGrouped } from "./homeState.js";
import { refreshBadges } from "/ui/openErrors.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   Constants
   ============================================================ */
const HOME_VIEW_CATEGORIES = "categories";
const HOME_VIEW_SCRAPBOOK  = "scrapbook";
const HOME_VIEW_RESULTS    = "results";


/* ============================================================
   loadHomeManifest()
   ============================================================ */
/* loadHomeManifest: loadHomeManifest_async without waiting for it; a failure is reported. */
export function loadHomeManifest() {
  loadHomeManifest_async().catch((err) => {
    console.error("Home manifest load FAILED", err);
    throw err;
  });
} // end loadHomeManifest


/* ============================================================
   loadHomeManifest_async()
   ============================================================
   Home's manifest is a flat array at /home/manifest.json with
   no directoryRegistry.json. It bypasses manifest.get() to
   avoid the directoryRegistry probe, and stores directly into
   manifest.cache["home"] so invalidate("home") can clear it.
   ============================================================ */
export async function loadHomeManifest_async() {

  let data;

  if (Object.prototype.hasOwnProperty.call(manifest.cache, "home")) {
    data = manifest.cache["home"];
  } else {
    // The Home list is worked out by the Node service from the folders
    // (listHomeItems, node/libraryIndex.mjs). Without the service (a
    // read-only copy) the last home/manifest.json is read instead.
    try {
      const r = await nodeDispatch("listHomeItems", {});
      if (!Array.isArray(r.items)) throw new Error("listHomeItems: no list in the answer");
      data = r.items;
    } catch (err) {
      data = await fileLayer.loadJSON("/home/manifest.json");
    }
    if (!Array.isArray(data)) {
      throw new Error("Home manifest must be a flat array (got non-array)");
    }
    manifest.cache["home"] = data;
  }

  // An item ticked Scrapbook (Edit Manifest) is listed on Home > Scrapbook; every other item in Categories.
  const grouped          = groupHomeEntriesByStatus(data.filter((entry) => !entry?.scrapbook));
  const scrapbookGrouped = groupHomeEntriesByStatus(data.filter((entry) => entry?.scrapbook === true));
  setHomeManifestGrouped(grouped);
  uiState.home.scrapbookGrouped = scrapbookGrouped;
  uiState.home.scrapbookKeys = Object.values(scrapbookGrouped).flat().map(badgeKeyOf);

  const view = uiState.home?.saved?.view;
  if (view === HOME_VIEW_CATEGORIES || view === HOME_VIEW_SCRAPBOOK) {
    const { renderHomeCategories, renderHomeScrapbook } = await import("/ui/home/homeNav.js");
    if (view === HOME_VIEW_CATEGORIES) renderHomeCategories(grouped); else renderHomeScrapbook(scrapbookGrouped);
  }
  refreshBadges();    // the subtab marks follow the lists

} // end loadHomeManifest_async


/* badgeKeyOf: the item an entry stands for in the open errors (ui/openErrors.js): "draw:<key>" or "file:<path>". */
export function badgeKeyOf(entry) {
  return entry.sourceType === "drawRegistry" ? "draw:" + entry.registryKey : (entry.path ? "file:" + entry.path : "");
} // end badgeKeyOf


/* ============================================================
   rereadHomeList()
   ============================================================
   Forget the cached Home list and read it again; loadHomeManifest_async
   redraws Home > Categories (or Scrapbook) if that is the view on screen.
   Called each time one of them is shown.
   ============================================================ */
export async function rereadHomeList() {
  delete manifest.cache["home"];
  await loadHomeManifest_async();
} // end rereadHomeList


/* ============================================================
   groupHomeEntriesByStatus(list)
   ============================================================ */
/* groupHomeEntriesByStatus: the Home list grouped by status ({ Queue: [...], fix: [...] }). */
export function groupHomeEntriesByStatus(list) {

  const grouped = {};

  list.forEach((entry) => {
    if (!entry || typeof entry !== "object") {
      throw new Error("Home manifest contains a non-object entry");
    }

    const status = entry.status;
    if (typeof status !== "string") return;
    if (status.trim() === "")       return;

    if (!grouped[status]) grouped[status] = [];
    grouped[status].push(entry);
  });

  return grouped;

} // end groupHomeEntriesByStatus


/* ============================================================
   refreshHomeCategoriesFromManifestEdit()
   ============================================================ */
/* refreshHomeCategoriesFromManifestEdit: reads the Home list again after an edit and shows it. */
export async function refreshHomeCategoriesFromManifestEdit() {

  manifest.invalidate("home");

  await loadHomeManifest_async();

  const { ensureHomeSavedState } = await import("/ui/home/home.js");
  ensureHomeSavedState();

  if (uiState.home.saved.view !== HOME_VIEW_RESULTS) return;

  const active = uiState.home.saved.activeEntry;
  if (!active) return;

  const entryPath = active.path;
  if (!entryPath) {
    throw new Error("refreshHomeCategoriesFromManifestEdit: activeEntry.path missing");
  }

  const data  = manifest.cache["home"] || [];
  const match = data.find((e) => e && e.path === entryPath);

  const { switchHomeView } = await import("/ui/home/homeNav.js");

  if (!match) {
    uiState.home.saved.view         = HOME_VIEW_CATEGORIES;
    uiState.home.saved.activeStatus = null;
    uiState.home.saved.activeIndex  = null;
    uiState.home.saved.activeEntry  = null;
    await switchHomeView(HOME_VIEW_CATEGORIES);
    return;
  }

  const status = match.status;
  if (typeof status !== "string" || status.trim() === "") {
    uiState.home.saved.view         = HOME_VIEW_CATEGORIES;
    uiState.home.saved.activeStatus = null;
    uiState.home.saved.activeIndex  = null;
    uiState.home.saved.activeEntry  = null;
    await switchHomeView(HOME_VIEW_CATEGORIES);
    return;
  }

  if (typeof match.title === "string") active.title  = match.title;
  if (typeof match.file  === "string") active.file   = match.file;
  active.status = String(match.status);
  if (match.scrapbook === true) active.scrapbook = true; else delete active.scrapbook;

  uiState.home.saved.activeStatus = active.status;

} // end refreshHomeCategoriesFromManifestEdit
