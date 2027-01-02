/* ui/setUI.js
   ------------------------------------------------------------
   Sketchpad Tab Orchestrator (TabSpec Architecture)
   ------------------------------------------------------------
   How a tab comes back (the one convention, S10, 7 December):
     * A tab keeps what it needs to come back in uiState[tab], written
       the moment it changes (Barry's rule: state is written through,
       so nothing has to be saved on the way out). Where it was left,
       the view and the item open, goes in uiState[tab].saved.
     * On a return, setUI decides: if uiState[tab].needsUpdate (its
       files changed), init(true); else if uiState[tab].saved is set,
       restore(), which shows that view again; else init(false).
     * Every TabSpec has init(restored); a tab that sets saved also has
       restore(). Home, Draw, Patterns, Gallery and Utilities have both;
       Figures keeps its subtabs in uiState.figures.tabs and its init
       shows them, so it has no restore. There are no save() hooks: they
       were never called, and went on 7 December.
     * Each switch empties the shared regions first (clearDivs) and ends
       by putting every recorded show / hide back (applyVisibility).
   ------------------------------------------------------------
*/

import { layoutCanvasView } from "/ui/canvasView.js";
import { debugLog } from "/ui/debugLog.js";
import { reportError } from "/ui/errorReport.js";
import { HomeTabSpec }     from "/ui/home/home.js";
import { DrawTabSpec }     from "/ui/draw/draw.js";
import { PatternsTabSpec } from "/ui/patterns/patterns.js";
import { GalleryTabSpec }  from "/ui/gallery/gallery.js";
import { UtilityTabSpec }  from "/ui/utilities/utilities.js";
import { FiguresTabSpec }  from "/ui/figures/figures.js";

import { clearDivs } from "/ui/uiUtilities.js";
import { initMenuManager }  from "./menuManager.js";
import { initOverlay }      from "./overlay.js";
import { initCanvasLayers } from "./canvasLayerManager.js";
import { uiState }          from "/ui/uiState.js";
import { disableAllNextPrevOverlays } from "./nextPrevOverlay.js";
import { timed }                from "/ui/instrument.js";

import { showElement, applyVisibility } from "/ui/visibility.js";
const START = "START_APP";

/* ============================================================
   Tab Registry
=========================================================== */
const TabRegistry = {
  home:      HomeTabSpec,
  draw:      DrawTabSpec,
  patterns:  PatternsTabSpec,
  gallery:   GalleryTabSpec,
  utilities: UtilityTabSpec,
  figures:   FiguresTabSpec
};

/* ============================================================
   Helpers
=========================================================== */
function setActiveTab(tabKey) {
  const buttons = document.querySelectorAll("#mainTabs .nav-link");
  buttons.forEach((btn) => {
    if (!btn.id) return;
    const key = mapTabIdToKey(btn.id);
    if (key === tabKey) btn.classList.add("active");
    else btn.classList.remove("active");
  });
} // end setActiveTab

/* mapTabIdToKey: a tab button's id as the tab's name ("draw-tab" gives "draw"). */
function mapTabIdToKey(tabId) {
  const map = {
    "home-tab":      "home",
    "draw-tab":      "draw",
    "patterns-tab":  "patterns",
    "gallery-tab":   "gallery",
    "figures-tab":   "figures",
    "utilities-tab": "utilities"
  };
  return map[tabId] || null;
} // end mapTabIdToKey

/* applyTheme: sets the page's colour theme for the tab. */
function applyTheme(tabKey) {
  const wrapper = document.getElementById("wrapper");
  if (!wrapper) throw new Error("applyTheme: #wrapper missing");

  const themeClasses = [
    "theme-home", "theme-draw", "theme-patterns",
    "theme-gallery", "theme-figures", "theme-utilities"
  ];
  themeClasses.forEach((cls) => wrapper.classList.remove(cls));

  const themeMap = {
    home:      "theme-home",
    draw:      "theme-draw",
    patterns:  "theme-patterns",
    gallery:   "theme-gallery",
    figures:   "theme-figures",
    utilities: "theme-utilities"
  };

  const themeClass = themeMap[tabKey];
  if (themeClass) wrapper.classList.add(themeClass);
} // end applyTheme

/* ============================================================
   Lifecycle: Restore & Init
=========================================================== */
async function restoreTab(tabKey) {
  const spec = TabRegistry[tabKey];
  if (!spec || !spec.restore) {
    throw new Error("restoreTab: missing TabSpec.restore for " + tabKey);
  }
  clearDivs();
  await spec.restore();
} // end restoreTab

/* initTab: clears the page and starts a tab (restored true after a rebuild). */
async function initTab(tabKey, restored = false) {
  const spec = TabRegistry[tabKey];
  if (!spec || !spec.init) {
    throw new Error("initTab: missing TabSpec.init for " + tabKey);
  }
  clearDivs();
  await spec.init(restored);
} // end initTab

/* ============================================================
   activateTab(tabKey)
=========================================================== */
/* activateTab: shows a tab by the decision order: needsUpdate, then init; else saved, then restore; else init. */
async function activateTab(tab) {
  let tabKey = tab;

  if (tab === START) {
    tabKey = "home";
    if (uiState.home && uiState.home.needsUpdate) {
      await initTab(tabKey, true);
      uiState.home.needsUpdate = false;     // only once the rebuild worked: a failed one is tried again next time
    } else {
      await initTab(tabKey, false);
    }
  } else {
    if (uiState[tabKey] && uiState[tabKey].needsUpdate) {
      await initTab(tabKey, true);
      uiState[tabKey].needsUpdate = false;  // only once the rebuild worked: a failed one is tried again next time
    } else {
      const saved = uiState[tabKey] && uiState[tabKey].saved;
      if (saved) {
        await restoreTab(tabKey);
      } else {
        await initTab(tabKey, false);
      }
    }
  }

  uiState.activeTab = tabKey;
  setActiveTab(tabKey);
  applyVisibility();      // S13: the regions as the state says, after the tab rebuilt them
  window.dispatchEvent(new Event("tabchange"));   // the status line (ui/statusLine.js)
  layoutCanvasView();     // the zoom and position this tab (or this figure) had (ui/canvasView.js)
} // end activateTab

/* ============================================================
   setUI(tabName)
   PUBLIC ENTRY
============================================================ */
/* Tab switches run one at a time. Every call takes a ticket number. A call
   that is still waiting when a newer call arrives is dropped, so clicking
   several tabs quickly ends on the tab clicked last, with that tab's
   content, colors and active button. (Before, two switches ran at the same
   time and could leave one tab's content under another tab's colors.) */
let activationChain = Promise.resolve();
let latestTicket    = 0;

/* setUI: switches tab; a newer click replaces one still waiting, and switches run one at a time. */
export function setUI(tab) {
  debugLog(() => "tab " + tab);
  const ticket = ++latestTicket;

  const result = activationChain.then(() => {
    if (ticket !== latestTicket) return undefined;   // replaced by a newer click
    return activateWithReport(tab);
  });

  // One failed switch must not block the ones after it.
  activationChain = result.catch(() => {});

  return result;
} // end setUI

/* activateWithReport: switches to a tab through runSetUI, timed; a failure is reported with the stage that was running and thrown on. */
async function activateWithReport(tab) {
  // Stage names the step that was running if something throws, so a
  // failure at startup says where, not just what.
  const progress = { stage: "start" };
  try {
    await timed("tab switch " + tab, () => runSetUI(tab, progress));
  } catch (e) {
    reportError(`Switching to the ${tab} tab (stage "${progress.stage}")`, e);
    throw e;
  }
} // end activateWithReport


/* runSetUI: the work of one tab switch, noting each stage so a failure can say where it stopped. */
async function runSetUI(tab, progress) {
  progress.stage = "disable overlays";
  disableAllNextPrevOverlays();

  let tabName = (tab === START) ? START : tab;

  if (tabName !== START && !TabRegistry[tabName]) {
    throw new Error("setUI: unknown tab " + tabName);
  }

  // 1. Apply theme
  progress.stage = "apply theme";
  applyTheme(tabName === START ? "home" : tabName);

  // 2. Activate
  progress.stage = "activate " + tabName;
  await activateTab(tabName);

  // 3. Handle launch intents. The target tab's init reads the request and
  // clears it (Draw: consumeLaunchIfForDraw; Figures: consumeLaunchIfForFigures),
  // so it must still be pending when that tab activates. If the target never
  // read it, it is cleared here so it cannot go stale.
  progress.stage = "launch intent";
  if (!uiState.launch || uiState.launch.pending !== true) return;
  const targetTab = uiState.launch.targetTab;
  // Run the target tab now, inside this switch. (Calling setUI here would
  // queue behind this very switch; awaiting that would never finish.)
  if (uiState.activeTab !== targetTab) await runSetUI(targetTab, progress);
  uiState.launch.pending     = false;
  uiState.launch.sourceTab   = null;
  uiState.launch.targetTab   = null;
  uiState.launch.sourceType  = null;
  uiState.launch.registryKey = null;
  uiState.launch.figurePath  = null;
  uiState.launch.itemKey     = null;
} // end runSetUI

/* --- Tab Handling Logic --- */
function handleTabChange(eventOrId) {
  const tabId =
    typeof eventOrId === "string"
      ? eventOrId
      : (eventOrId && eventOrId.target && eventOrId.target.id);

  // Note: ensure mapTabIdToKey is also available here
  const tabKey = (typeof mapTabIdToKey === "function") ? mapTabIdToKey(tabId) : tabId;
  if (!tabKey) return;

  setUI(tabKey);
} // end handleTabChange
/* --------------------------- */

/* rememberView: on leaving the page (a refresh included), keeps the tab and subtab in sessionStorage. */
function rememberView() {
  try {
    const tab = uiState.activeTab;
    if (!tab || !TabRegistry[tab]) return;
    const active = document.querySelector("#subtabs .nav-link.active");
    sessionStorage.setItem("sketchpad.view", JSON.stringify({ tab, subtab: active ? active.textContent.trim() : null }));
  } catch (err) { /* storage refused: the next start is Home, as before */ }
} // end rememberView

/* savedView: { tab, subtab } kept by rememberView, or null when there is none or it names no tab. */
function savedView() {
  try {
    const view = JSON.parse(sessionStorage.getItem("sketchpad.view") || "null");
    return view && TabRegistry[view.tab] && view.tab !== "home" ? view : null;
  } catch (err) { return null; }
} // end savedView

/* showSubtab: clicks the button of the saved subtab (found by its label) if the page has one. A figure or Draw item's own
   subtab is gone after a refresh, so those stay on the tab's first subtab. */
function showSubtab(view) {
  if (!view.subtab) return;
  const buttons = [...document.querySelectorAll("#subtabs .nav-link")];
  const button = buttons.find((b) => b.textContent.trim() === view.subtab);
  if (button && !button.classList.contains("active")) button.click();
} // end showSubtab

/* onDomContentLoaded: start-up: menus, overlays, canvas layers, the registry check, the tab buttons, then the
   Home tab. */
async function onDomContentLoaded() {
  initMenuManager();
  initOverlay();
  initCanvasLayers();

  // 1. Tab state (open figures, drawn items) is not rehydrated on refresh: every tab starts fresh. Only where
  // Barry was is kept: the tab and, when its button is a fixed one, the subtab (28 December).
  window.addEventListener("pagehide", rememberView);

  // 2. Define tabButtons (This was the missing line causing the error!)
  const tabButtons = document.querySelectorAll("#mainTabs .nav-link");

  // 3. Wire up the main tab buttons
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      handleTabChange(btn.id);
    });
  });

  // 4. Determine the landing tab. A failure here would otherwise leave a
  // blank page, so show the stage that failed (also logged by setUI).
  try {
    const view = savedView();
    if (view) {
      await setUI(view.tab);
      showSubtab(view);
    } else {
      await setUI(START);
    }
  } catch (e) {
    const box = document.getElementById("text");
    if (box) {
      showElement(box, true, "block");
      box.textContent = "Sketchpad failed to start. See the console for the stage that failed: " + e.message;
    }
  }
} // end onDomContentLoaded


window.addEventListener("DOMContentLoaded", onDomContentLoaded);
