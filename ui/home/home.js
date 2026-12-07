/* home.js
   ============================================================
   Home Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Home tab. Owns exactly four things:

       1. HomeTabSpec -- the object consumed by setUI.js to drive
          tab activation (init / restore / save).

       2. Lifecycle functions -- initHomeTab(), restoreHomeTab(),
          saveHomeState().

       3. Region builder stubs -- setHomeText(), setHomeAction(),
          setHomeSketchpad().

       4. State guard -- ensureHomeSavedState(). Exported so that
          sub-modules can call it via dynamic import.

   What does NOT live here:
     * Subtabs and category view           -> home/homeNav.js
     * Manifest loading and grouping       -> home/homeManifest.js
     * Results display and rendering       -> home/homeResults.js
     * Caption bar and commands offcanvas  -> home/homeCommands.js
     * Shared module-level state variables -> home/homeState.js
   ============================================================ */

import { clearDivs } from "/ui/uiUtilities.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import { setCaptionBar }                     from "/ui/caption.js";
import { manifest }                          from "/ui/manifest.js";
import { showHomeAlert } from "/ui/homeAlert.js";
import { resetHomeState }                    from "/ui/home/homeState.js";
import { loadHomeManifest, loadHomeManifest_async } from "/ui/home/homeManifest.js";
import {
  setHomeSubtabs,
  switchHomeView,
  renderHomeCategoriesIfReady
}                                            from "/ui/home/homeNav.js";
import {
  clearHomeCaption,
  setHomeCaption,
  wireHomeCommandsButton
}                                            from "/ui/home/homeCommands.js";


import { showElement } from "/ui/visibility.js";
/* ============================================================
   Constants
   ============================================================ */
const HOME_VIEW_CATEGORIES = "categories";
const HOME_VIEW_RESULTS    = "results";


/* ============================================================
   HomeTabSpec
   ============================================================ */
export const HomeTabSpec = {
  name:    "home",
  theme:   "theme-home",
  regions: ["subtabs", "sketchpad", "caption", "text", "action"],

  init:    initHomeTab,
  restore() { restoreHomeTab(); },
  save:    saveHomeState,

  buildSubtabs:   setHomeSubtabs,
  clearCaption:   clearHomeCaption,
  buildCaption:   setHomeCaption,
  buildText:      setHomeText,
  buildAction:    setHomeAction,
  buildSketchpad: setHomeSketchpad
};


/* ============================================================
   ensureHomeSavedState()
   ============================================================ */
/* ensureHomeSavedState: makes sure Home's remembered state exists, starting on Categories. */
export function ensureHomeSavedState() {

  if (!uiState.home)
    throw new Error("ensureHomeSavedState: uiState.home missing");

  if (!uiState.home.saved) {
    uiState.home.saved = {
      view:         HOME_VIEW_CATEGORIES,
      activeStatus: null,
      activeIndex:  null,
      activeEntry:  null
    };
  }

} // end ensureHomeSavedState


/* ============================================================
   initHomeTab(restored)
   ============================================================ */
/* initHomeTab: starts the Home tab: subtabs, caption, the alert bar and the Home list. */
export function initHomeTab(restored = false) {

  resetHomeState();

  clearDivs();
  setCommandsButtonLabel("Home Commands");
  wireHomeCommandsButton();

  setHomeSubtabs();
  setHomeCaption("Home");
  setHomeText("Home tab: loading...");
  setHomeAction();
  setHomeSketchpad();

  ensureHomeSavedState();
  switchHomeView(uiState.home.saved.view);

  loadHomeManifest();
  showHomeAlert();

  if (!initHomeTab._registered) {
    manifest.register("home", () => {
      if (uiState.activeTab === "home") {
        loadHomeManifest_async();
      }
    });
    initHomeTab._registered = true;
  }

} // end initHomeTab


/* ============================================================
   restoreHomeTab()
   ============================================================ */
/* restoreHomeTab: shows the Home tab again in the view it was left in. */
function restoreHomeTab() {

  clearDivs();
  setCommandsButtonLabel("Home Commands");
  wireHomeCommandsButton();

  ensureHomeSavedState();
  setHomeSubtabs();
  loadHomeManifest();
  showHomeAlert();
  switchHomeView(uiState.home.saved.view);

} // end restoreHomeTab


/* ============================================================
   saveHomeState()
   ============================================================ */
/* saveHomeState: Home's remembered state (the view and the item open). */
export function saveHomeState() {
  ensureHomeSavedState();
  return uiState.home.saved;
} // end saveHomeState


/* ============================================================
   clearHomeLocalState()
   ============================================================ */
/* clearHomeLocalState: forgets Home's working values (the grouped list and the render count). */
export function clearHomeLocalState() {
  resetHomeState();
} // end clearHomeLocalState


/* ============================================================
   Region builder stubs
   ============================================================ */
function setHomeText(message) {
  const el = document.getElementById("text");
  if (!el) throw new Error("setHomeText: #text not found");
  el.innerHTML = "";
  const div = document.createElement("div");
  div.textContent = message || "";
  el.appendChild(div);
} // end setHomeText

/* setHomeAction: empties #action (Home has no controls). */
function setHomeAction() {
  const el = document.getElementById("action");
  if (!el) throw new Error("setHomeAction: #action not found");
  el.innerHTML = "";
} // end setHomeAction

/* setHomeSketchpad: empties the canvas area and hides it. */
function setHomeSketchpad() {
  const el = document.getElementById("sketchpad");
  if (!el) throw new Error("setHomeSketchpad: #sketchpad not found");
  el.innerHTML = "";
  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, true, "block");
} // end setHomeSketchpad
