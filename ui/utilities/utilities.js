/* utilities.js
   ============================================================
   Utilities Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Utilities tab. Owns exactly
     three things:

       1. UtilityTabSpec -- the object consumed by setUI.js to
          drive tab activation (init / restore / save).

       2. Lifecycle functions -- initUtilityTab(), restoreUtilityTab(),
          saveUtilityState(), refreshUtilitiesFromManifestEdit().

       3. Cache loading -- loads manifest data for Tools and Lab
          domains during init and restore.

   What does NOT live here:
     * Subtab construction and navigation     -> utilities/utilitiesNav.js
     * Category display and utility execution -> utilities/utilitiesDisplay.js
     * Caption bar and menu items             -> utilities/utilitiesCommands.js
     * Shared module-level state variables    -> utilities/utilitiesState.js
   ============================================================ */

import { manifest }                          from "/ui/manifest.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import { clearDivs } from "/ui/uiUtilities.js";
import {
  resetUtilitiesState,
  setHasRunUtility,
  getHasRunUtility
}                                            from "/ui/utilities/utilitiesState.js";
import {
  setUtilitySubtabs,
  switchUtilityTab
}                                            from "/ui/utilities/utilitiesNav.js";
import { wireUtilitiesCommandsButton }       from "/ui/utilities/utilitiesCommands.js";
import { displayUtilityResult }              from "/ui/utilities/utilitiesDisplay.js";


/* ============================================================
   UtilityTabSpec
   ============================================================ */
export const UtilityTabSpec = {
  theme:   "theme-utilities",
  init:    initUtilityTab,
  save:    saveUtilityState,
  restore: restoreUtilityTab,

  action:    () => {},
  caption:   () => {},
  sketchpad: () => {},
  subtabs:   setUtilitySubtabs,
  text:      () => {}
};


/* ============================================================
   ensureUtilitiesCacheLoaded()
   ============================================================ */
/* ensureUtilitiesCacheLoaded: reads the Tools and Lab lists. */
async function ensureUtilitiesCacheLoaded() {
  await manifest.get("utilities/Tools");
  await manifest.get("utilities/Lab");
} // end ensureUtilitiesCacheLoaded


/* ============================================================
   getUtilitiesCache()
   ============================================================ */
/* getUtilitiesCache: the Tools and Lab lists, each as { category: [entries] }. */
export function getUtilitiesCache() {
  return {
    Tools: manifest.getCategoryMap("utilities/Tools"),
    Lab:   manifest.getCategoryMap("utilities/Lab")
  };
} // end getUtilitiesCache


/* ============================================================
   initUtilityTab(restored)
   ============================================================ */
/* initUtilityTab: starts the Utilities tab: reads the lists and builds the subtabs and the first view. */
export async function initUtilityTab(restored = false) {

  clearDivs();
  setCommandsButtonLabel("Utilities Commands");
  wireUtilitiesCommandsButton();

  uiState.utilities = uiState.utilities || {
    activeUtilityTabId:    "tab-tools",
    activeUtilityItem:     null,
    lastResult:            "",
    lastUtilitySubtab:     null,
    saved:                 null
  };

  await ensureUtilitiesCacheLoaded();

  // "Has a utility run" stays true for the whole session once it is true:
  // the Result subtab must stay visible when you come back to the tab.
  // (It used to be reset to false on every init. The tab then returned to
  // Result while the Result button was hidden, so no subtab looked active.)
  if (restored && uiState.utilities.saved) {
    setHasRunUtility(uiState.utilities.saved.hasRunUtility || false);
  }

  await setUtilitySubtabs();

  let tabId = uiState.utilities.activeUtilityTabId || "tab-tools";

  if (restored && uiState.utilities.saved) {
    const s = uiState.utilities.saved.activeUtilityTabId;
    if (s) tabId = s;

    if (tabId === "tab-result") {
      const subtab   = uiState.utilities.lastUtilitySubtab;
      const category = uiState.utilities.activeUtilityCategory;
      const entry    = uiState.utilities.activeUtilityItem;

      if (subtab && category && entry && entry.path) {
        const cache  = getUtilitiesCache();
        const domain = (subtab === "Tools") ? cache.Tools
                     : (subtab === "Lab")   ? cache.Lab
                     : null;

        let found = null;
        if (domain && domain[category]) {
          found = domain[category].find(e => e.path === entry.path);
        }

        if (found) {
          uiState.utilities.activeUtilityItem = found;
        } else {
          console.warn("Utility item not found after restore/refresh:", entry.path);
          tabId = "tab-tools";
          uiState.utilities.activeUtilityTabId = tabId;
        }
      }
    }
  }

  uiState.utilities.activeUtilityTabId = tabId;
  await switchUtilityTab(tabId);

  if (!initUtilityTab._registered) {
    manifest.register("utilities/Tools", () => refreshUtilitiesFromManifestEdit());
    manifest.register("utilities/Lab",   () => refreshUtilitiesFromManifestEdit());
    initUtilityTab._registered = true;
  }

} // end initUtilityTab


/* ============================================================
   restoreUtilityTab()
   ============================================================ */
/* restoreUtilityTab: shows the Utilities tab again as it was left. */
async function restoreUtilityTab() {

  setCommandsButtonLabel("Utilities Commands");
  wireUtilitiesCommandsButton();

  const saved = uiState.utilities.saved;

  if (!saved) {
    await initUtilityTab(false);
    return;
  }

  setHasRunUtility(saved.hasRunUtility || false);

  await setUtilitySubtabs();

  const tabId = saved.activeUtilityTabId || "tab-tools";
  uiState.utilities.activeUtilityTabId = tabId;

  await switchUtilityTab(tabId);

  if (tabId === "tab-result" && saved.lastResult) {
    displayUtilityResult(saved.lastResult);
  }

} // end restoreUtilityTab


/* ============================================================
   saveUtilityState()
   ============================================================ */
/* saveUtilityState: the Utilities tab's remembered state (subtab, category, item). */
export function saveUtilityState() {

  const s = {
    activeUtilityTabId:   uiState.utilities.activeUtilityTabId,
    lastUtilitySubtab:    uiState.utilities.lastUtilitySubtab    || null,
    lastUtilityCategory:  uiState.utilities.activeUtilityCategory || null,
    lastUtilityItem:      uiState.utilities.activeUtilityItem     || null,
    lastResult:           uiState.utilities.lastResult            || "",
    hasRunUtility:        getHasRunUtility()
  };

  uiState.utilities.saved = s;
  return s;

} // end saveUtilityState


/* ============================================================
   refreshUtilitiesFromManifestEdit()
   ============================================================ */
/* refreshUtilitiesFromManifestEdit: reads the Utilities and Home lists again after an edit. */
export async function refreshUtilitiesFromManifestEdit() {

  manifest.invalidate("utilities/Tools");
  manifest.invalidate("utilities/Lab");
  manifest.invalidate("home");
  await ensureUtilitiesCacheLoaded();

  const subtab   = uiState.utilities.lastUtilitySubtab;
  const category = uiState.utilities.activeUtilityCategory;
  const entry    = uiState.utilities.activeUtilityItem;

  if (subtab && category && entry && entry.path) {
    const cache  = getUtilitiesCache();
    const domain = (subtab === "Tools") ? cache.Tools
                 : (subtab === "Lab")   ? cache.Lab
                 : null;

    if (!domain)
      throw new Error("refreshUtilitiesFromManifestEdit: invalid subtab '" + String(subtab) + "'");

    const list = domain[category];
    if (!Array.isArray(list))
      throw new Error("refreshUtilitiesFromManifestEdit: missing category '" + String(category) + "' in " + subtab);

    const found = list.find(e => e && e.path === entry.path);

    if (!found)
      throw new Error(
        "refreshUtilitiesFromManifestEdit: active entry not found after reload: " +
        subtab + "/" + category + "/" + entry.path
      );

    uiState.utilities.activeUtilityItem = found;
  }

  await restoreUtilityTab();

} // end refreshUtilitiesFromManifestEdit


/* ============================================================
   Legacy Exports (Compatibility)
   ============================================================ */
export async function loadCategory(categoryName) {
  if (!categoryName) { await switchUtilityTab("tab-tools"); return; }
  const key = categoryName.toLowerCase();
  if (key === "tools")  return await switchUtilityTab("tab-tools");
  if (key === "lab")    return await switchUtilityTab("tab-lab");
  if (key === "result") return await switchUtilityTab("tab-result");
  await switchUtilityTab("tab-tools");
} // end loadCategory

/* runUtilityItem: not used: utilities run through onUtilityItemClick (throws if called). */
export async function runUtilityItem(name) {
  throw new Error("runUtilityItem is not wired; items run via onUtilityItemClick.");
} // end runUtilityItem

export const utilityDivs = {
  activeDivs: ["subtabs"],
  theme:      "theme-utilities",
  action:     () => { const el = document.getElementById("action");    if (el) el.innerHTML = ""; },
  caption:    () => {},
  sketchpad:  () => { const el = document.getElementById("sketchpad"); if (el) el.innerHTML = ""; },
  subtabs:    setUtilitySubtabs,
  text:       () => { const el = document.getElementById("text");      if (el) el.innerHTML = ""; }
};
