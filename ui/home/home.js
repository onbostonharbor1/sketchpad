/* home.js
   ============================================================
   Home Tab -- Public Entry Point and Lifecycle
   ============================================================
   Role:
     Public entry point for the Home tab. Owns exactly four things:

       1. HomeTabSpec -- the object consumed by setUI.js to drive
          tab activation (init / restore / save).

       2. Lifecycle functions -- initHomeTab(), restoreHomeTab().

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
import { manifest }                          from "/ui/manifest.js";
import { reportError } from "/ui/errorReport.js";
import { resetHomeState }                    from "/ui/home/homeState.js";
import { loadHomeManifest, loadHomeManifest_async } from "/ui/home/homeManifest.js";
import { setHomeSubtabs, switchHomeView } from "/ui/home/homeNav.js";
import {
  clearHomeCaption,
  setHomeCaption,
  wireHomeCommandsButton
}                                            from "/ui/home/homeCommands.js";


import { showElement } from "/ui/visibility.js";
import { wordKey } from "/ui/toolKeys.js";
import { uiState } from "/ui/uiState.js";
/* ============================================================
   Constants
   ============================================================ */
const HOME_VIEW_CATEGORIES = "categories";


/* ============================================================
   HomeTabSpec
   ============================================================ */
export const HomeTabSpec = {
  name:    "home",
  theme:   "theme-home",
  regions: ["subtabs", "sketchpad", "caption", "text", "action"],

  init:    initHomeTab,
  restore() { restoreHomeTab(); },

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
  setHomeHelpKey();
  setHomeSketchpad();

  ensureHomeSavedState();
  switchHomeView(uiState.home.saved.view).catch((err) => reportError("home: switch view", err));

  loadHomeManifest();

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

  setHomeHelpKey();
  setHomeSketchpad();
  ensureHomeSavedState();
  setHomeSubtabs();
  loadHomeManifest();
  switchHomeView(uiState.home.saved.view);

} // end restoreHomeTab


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

/* setHomeHelpKey: the Help key under the Commands button (#buttonExtras, which clearDivs empties when another tab
   comes up). It opens Help (help/browser.html) in a browser tab, in the click itself, before anything is awaited, so a
   pop-up blocker lets it through. */
function setHomeHelpKey() {
  const buttonDiv = document.getElementById("buttonExtras");
  if (!buttonDiv) throw new Error("setHomeHelpKey: #buttonExtras not found");
  buttonDiv.appendChild(wordKey("homeHelpKey", "Help", "Open Help in a browser tab", () => {
    window.open("/help/browser.html", "sketchpadHelp");
  }));
} // end setHomeHelpKey

/* setHomeSketchpad: empties the canvas area and hides its wrapper, which holds the icon bar and its zoom keys. Home has no canvas, so no keys (worklist item 272, Barry 31 December). Both starting and returning to Home call it. */
function setHomeSketchpad() {
  const el = document.getElementById("sketchpad");
  if (!el) throw new Error("setHomeSketchpad: #sketchpad not found");
  el.innerHTML = "";
  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, false);
} // end setHomeSketchpad
