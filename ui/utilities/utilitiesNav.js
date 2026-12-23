/* utilitiesNav.js
   ============================================================
   Utilities Tab -- Subtab Construction and Navigation
   ============================================================
   Role:
     Owns everything related to building the Utilities subtab
     bar and switching between tabs (Tools / Lab / Artifacts / Settings / Result).
     Settings (S11) shows every setting of ui/settings.js (utilitiesSettings.js).
     Artifacts (Phase A1) lists the template artifacts and shows one
     (utilitiesArtifacts.js).

   Architectural rules:
     * Does NOT own the TabSpec, init(), restore(), or save().
       Those live in utilities.js.
     * Does NOT render utility content or execute scripts.
       That lives in utilitiesDisplay.js.
     * Does NOT build caption bars or menu items.
       Those live in utilitiesCommands.js.
     * Reads state via getters from utilitiesState.js.

   Exports:
     setUtilitySubtabs()
     activateUtilitySubtab(tabId)
     switchUtilityTab(tabId)
   ============================================================ */

import { buildSubtabBar, activateSubtab } from "/ui/resultsViewController.js";
import { setCommandsButtonLabel } from "/ui/commandsButton.js";
import { getHasRunUtility }               from "./utilitiesState.js";
import { uiState }                       from "/ui/uiState.js";
import { hostOf, leaveUtilitiesEditor, showEditorInUtilities } from "/ui/figures/figureHost.js";
import { figureTabLabel, closeTab }      from "/ui/figures/figuresNav.js";


/* ============================================================
   Constants
   ============================================================ */
const TAB_TOOLS  = "tab-tools";
const TAB_LAB    = "tab-lab";
const TAB_RESULT    = "tab-result";
const TAB_ARTIFACTS = "tab-artifacts";
const TAB_SETTINGS  = "tab-settings";   // S11, 8 December
const CSS_CLASS  = "utilities-subtabs";


/* editorTabs: one subtab for each editor session that Utilities shows (Build 528, item 43): the template being
   edited, with a close mark. The session lives in uiState.figures.tabs with host "utilities" (figureHost.js). */
function editorTabs() {
  const found = [];
  for (const tabId of Object.keys(uiState.figures.tabs)) {
    const session = uiState.figures.tabs[tabId];
    if (!session.figure || hostOf(session) !== "utilities") continue;
    found.push({
      id:      tabId,
      label:   figureTabLabel(tabId),
      onClick: () => switchUtilityTab(tabId),
      onClose: () => closeTab(tabId)
    });
  }
  return found;
} // end editorTabs


/* ============================================================
   buildUtilitiesAdapter()
   ============================================================ */
/* buildUtilitiesAdapter: the description of the Utilities subtabs (Tools, Lab, Artifacts, Settings, Result) for the shared subtab
   builder. */
function buildUtilitiesAdapter() {
  return {
    cssClass: CSS_CLASS,

    getActiveId() {
      return uiState.utilities?.activeUtilityTabId || TAB_TOOLS;
    },

    tabs: [
      {
        id:    TAB_TOOLS,
        label: "Tools",
        async onClick() {
          setCommandsButtonLabel("Utilities Commands");
          await switchUtilityTab(TAB_TOOLS);
        }
      },
      {
        id:    TAB_LAB,
        label: "Lab",
        async onClick() {
          setCommandsButtonLabel("Utilities Commands");
          await switchUtilityTab(TAB_LAB);
        }
      },
      {
        id:    TAB_ARTIFACTS,
        label: "Templates",       // the template catalog (TP10; Artifacts until 9 December)
        async onClick() {
          setCommandsButtonLabel("Utilities Commands");
          await switchUtilityTab(TAB_ARTIFACTS);
        }
      },
      {
        id:    TAB_SETTINGS,
        label: "Settings",
        async onClick() {
          setCommandsButtonLabel("Utilities Commands");
          await switchUtilityTab(TAB_SETTINGS);
        }
      },
      ...editorTabs(),
      {
        id:        TAB_RESULT,
        label:     "Result",
        condition: () => getHasRunUtility(),
        async onClick() {
          setCommandsButtonLabel("Utilities Commands");
          await switchUtilityTab(TAB_RESULT);
        }
      }
    ]
  };
} // end buildUtilitiesAdapter


/* ============================================================
   setUtilitySubtabs()
   ============================================================ */
/* setUtilitySubtabs: builds the Utilities subtab bar. */
export async function setUtilitySubtabs() {
  buildSubtabBar(buildUtilitiesAdapter());
} // end setUtilitySubtabs


/* ============================================================
   activateUtilitySubtab(tabId)
   ============================================================ */
/* activateUtilitySubtab: marks one Utilities subtab as active. */
export function activateUtilitySubtab(tabId) {
  activateSubtab(CSS_CLASS, tabId);
} // end activateUtilitySubtab


/* ============================================================
   switchUtilityTab(tabId)
   ============================================================ */
/* switchUtilityTab: shows one Utilities subtab and remembers it. */
export async function switchUtilityTab(tabId) {

  if (!tabId) throw new Error("switchUtilityTab: tabId missing");

  uiState.utilities.activeUtilityTabId = tabId;

  const { clearDivs } = await import("/ui/uiUtilities.js");
  const { disarmInteractor } = await import("/ui/interactor.js");
  disarmInteractor();                  // an artifact being tried out has live handles
  clearDivs();

  // An editor session (Build 528): the Figures screen, built here. Every other subtab gives Figures its own
  // subtab back and puts the Utilities Commands panel back.
  const isEditor = uiState.figures.tabs[tabId] && hostOf(uiState.figures.tabs[tabId]) === "utilities";
  if (isEditor) {
    await setUtilitySubtabs();          // the bar, with this session's subtab
    await showEditorInUtilities(tabId);
    activateUtilitySubtab(tabId);
    return;
  }
  leaveUtilitiesEditor();
  const { wireUtilitiesCommandsButton } = await import("/ui/utilities/utilitiesCommands.js");
  wireUtilitiesCommandsButton();
  setCommandsButtonLabel("Utilities Commands");
  await setUtilitySubtabs();            // the bar follows the sessions that are open

  if (tabId === TAB_SETTINGS) {
    const { showSettingsPage } = await import("/ui/utilities/utilitiesSettings.js");
    showSettingsPage();

  } else if (tabId === TAB_ARTIFACTS) {
    const { showArtifactList } = await import("/ui/utilities/utilitiesArtifacts.js");
    await showArtifactList();

  } else if (tabId === TAB_TOOLS) {
    const { setUtilityCategories } = await import("/ui/utilities/utilitiesDisplay.js");
    await setUtilityCategories("Tools");

  } else if (tabId === TAB_LAB) {
    const { setUtilityCategories } = await import("/ui/utilities/utilitiesDisplay.js");
    await setUtilityCategories("Lab");

  } else if (tabId === TAB_RESULT) {
    const subtab   = uiState.utilities.lastUtilitySubtab;
    const entry    = uiState.utilities.activeUtilityItem;
    const category = uiState.utilities.activeUtilityCategory;

    if (!subtab || !entry || !category)
      throw new Error("switchUtilityTab(tab-result): missing subtab/category/entry");

    const { runUtilityEntry } = await import("/ui/utilities/utilitiesDisplay.js");
    await runUtilityEntry(subtab, category, entry);
  }

  activateUtilitySubtab(tabId);

} // end switchUtilityTab
