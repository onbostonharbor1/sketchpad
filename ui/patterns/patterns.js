/* patterns.js
   ============================================================
   Patterns Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Patterns tab. Owns exactly
     three things:

       1. PatternsTabSpec -- the object consumed by setUI.js to
          drive tab activation (init / restore / save).

       2. Lifecycle functions -- initPatternsTab(), restorePatternsTab(), rehydratePatternsState().

       3. Cache loading -- ensurePatternsManifestLoaded().

   What does NOT live here:
     * Subtab construction and category rendering -- patterns/patternsNav.js
     * Pattern display and prev/next navigation   -- patterns/patternsDisplay.js
     * Caption bar, menu items, commands panel    -- patterns/patternsCommands.js
     * Shared module-level state variables        -- patterns/patternsState.js
   ============================================================ */

import { manifest }                from "/ui/manifest.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import {
  resetPatternsState,
  setCurrentCategory,
  setCurrentIndex
}                                  from "/ui/patterns/patternsState.js";
import { setPatternsSubtabs, addPatternSubtab, showCategoryList } from "/ui/patterns/patternsNav.js";
import { showSelectedPattern, patternKey } from "/ui/patterns/patternsDisplay.js";
import { reportError } from "/ui/errorReport.js";
import { wirePatternsCommandsButton } from "/ui/patterns/patternsCommands.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   Constants
   ============================================================ */
const PATTERN_ID    = "patterns-pattern";


/* ============================================================
   PatternsTabSpec
   ============================================================ */
export const PatternsTabSpec = {
  name:   "patterns",
  theme:  "theme-patterns",
  regions: ["caption", "text", "sketchpad", "action"],

  init:    initPatternsTab,
  restore: restorePatternsTab,

  buildCaption:  () => {},
  buildText:     () => {},
  buildSketchpad: () => {},
  buildAction:   () => {}
};


/* ============================================================
   ensurePatternsManifestLoaded()
   ============================================================ */
/* ensurePatternsManifestLoaded: reads the Patterns lists. */
export async function ensurePatternsManifestLoaded() {
  await manifest.get("patterns");
} // end ensurePatternsManifestLoaded


/* ============================================================
   initPatternsTab(restored)
   ============================================================ */
/* initPatternsTab: starts the Patterns tab: reads the lists and builds the subtabs and the categories view. */
export async function initPatternsTab(restored) {

  if (!uiState.patterns) uiState.patterns = {};

  // Remove the "Pattern" subtab if it exists
  const patternBtn = document.querySelector(`[data-tab-id="${PATTERN_ID}"]`);
  if (patternBtn) patternBtn.parentElement.remove();

  setCommandsButtonLabel("Patterns Commands");
  wirePatternsCommandsButton();

  await ensurePatternsManifestLoaded();

  setPatternsSubtabs();

  if (restored && uiState.patterns.saved) {
    await restorePatternsTab();
    return;
  }

  resetPatternsState();

  uiState.patterns.activeCategory = null;
  uiState.patterns.activeItem     = null;
  uiState.patterns.saved = {
    view:           "categories",
    activeCategory: null,
    activeItem:     null
  };

  await showCategoryList();
  await consumeLaunchIfForPatterns();

  if (!initPatternsTab._registered) {
    manifest.register("patterns", () => restorePatternsTab());
    initPatternsTab._registered = true;
  }

} // end initPatternsTab


/* ============================================================
   consumeLaunchIfForPatterns()
   ============================================================ */
/* consumeLaunchIfForPatterns: if Home's Recent asked for a pattern (uiState.launch, sourceType "pattern"), clears
   the request and shows the pattern; true when it did. The request holds the pattern's lasting id (patternKey); a
   pattern no longer in its category is reported. (Worklist item 276.) */
async function consumeLaunchIfForPatterns() {

  const launch = uiState.launch;
  if (!launch.pending || launch.targetTab !== "patterns") return false;

  const key = launch.itemKey;
  launch.pending     = false;
  launch.sourceTab   = null;
  launch.targetTab   = null;
  launch.sourceType  = null;
  launch.itemKey     = null;

  const cache = manifest.getCategoryMap("patterns") || {};
  for (const category of Object.keys(cache)) {
    const index = cache[category].findIndex((entry) => patternKey(category, entry.filename) === key);
    if (index < 0) continue;
    setCurrentCategory(category);
    setCurrentIndex(index);
    uiState.patterns.activeCategory = category;
    uiState.patterns.activeItem     = index;
    uiState.patterns.saved = { view: "pattern", activeCategory: category, activeItem: index };
    addPatternSubtab(category);
    await showSelectedPattern(category, index);
    return true;
  }

  reportError("Opening a pattern from Home's Recent", new Error("the pattern is no longer in Patterns: " + key));
  return false;

} // end consumeLaunchIfForPatterns


/* ============================================================
   restorePatternsTab()
   ============================================================ */
/* restorePatternsTab: shows the Patterns tab again as it was left. */
export async function restorePatternsTab() {

  const saved = uiState.patterns?.saved;
  if (!saved) return initPatternsTab(false);

  setCommandsButtonLabel("Patterns Commands");
  wirePatternsCommandsButton();
  await ensurePatternsManifestLoaded();
  setPatternsSubtabs();

  if (await consumeLaunchIfForPatterns()) return;

  if (saved.view === "pattern") {
    const cat   = saved.activeCategory;
    const cache = manifest.getCategoryMap("patterns");
    const list  = cache?.[cat] || [];

    if (list.length === 0) {
      await showCategoryList();
      return;
    }

    let idx = saved.activeItem;
    if (typeof idx !== "number" || idx < 0) idx = 0;
    if (idx >= list.length) idx = list.length - 1;

    setCurrentCategory(cat);
    setCurrentIndex(idx);
    uiState.patterns.activeCategory  = cat;
    uiState.patterns.activeItem      = idx;
    uiState.patterns.saved.activeItem = idx;

    addPatternSubtab(cat);
    await showSelectedPattern(cat, idx);
  } else {
    await showCategoryList();
  }

} // end restorePatternsTab


/* ============================================================
   rehydratePatternsState()
   ============================================================ */
/* rehydratePatternsState: brings back the Patterns state kept in the browser session, if any. */
export function rehydratePatternsState() {

  const saved = sessionStorage.getItem("sketchpad.patterns.saved");
  if (!saved) return;

  if (!uiState.patterns) uiState.patterns = {};

  const parsed = JSON.parse(saved);
  uiState.patterns.saved = parsed;

  setCurrentCategory(parsed.activeCategory || null);
  setCurrentIndex(parsed.activeItem || null);

} // end rehydratePatternsState
