/* figureHost.js
   ============================================================
   Figures Tab -- where an editor session is shown (Build 528, item 43)
   ============================================================
   Role:
     The Figures editor works on sessions in uiState.figures.tabs[tabId]. A session is shown by a host: the
     Figures tab (the default), or a subtab of Utilities (Barry, 22 December: a template is edited in a tab
     of Utilities, with the editing of a Figures tab, and other kinds of artifact will need the same).
     A session says which with tabState.host: "figures" (or nothing) or "utilities". A Utilities session
     is shown by its own subtab, built beside the other Utilities subtabs (utilitiesNav.js).

     Everything that asked "is the Figures tab showing this figure?" asks editorOnScreen(tabId) here instead,
     so the mouse, the keys, the notes and the canvas view work the same in either host.

   Kinds of artifact:
     ARTIFACT_KINDS says, for each kind of artifact, which library (folder) holds its files and what to call it.
     The session's tabState.library names the kind ("templates" today). A new kind (frames, backgrounds) is one
     more entry here, a catalog folder, and its list card in Utilities. opensInEditor is false for a kind that is
     not a figure (an image, say), which then has no editor session.

   Exports:
     ARTIFACT_KINDS            the kinds, by library
     kindOf(tabState)          the kind entry of a session, or null for an ordinary figure
     hostOf(tabState)          "figures" or "utilities"
     onScreenEditorId()        the session now showing in the active main tab, or null
     editorOnScreen(tabId)     true when that session is showing
     showEditor(tabId)         shows a session in its host
     showEditorInUtilities(tabId)   shows a session in the Utilities tab
     leaveUtilitiesEditor()    gives Figures back the subtab it had before an editor took over
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { snapshotOfFigure, rootFigureOf } from "./figureModel.js";


export const ARTIFACT_KINDS = {
  templates: { kind: "template", label: "Template", tabMark: "T ", opensInEditor: true }
};


/* kindOf: the kind entry for this session's library, or null when it is an ordinary figure. */
export function kindOf(tabState) {
  return ARTIFACT_KINDS[tabState?.library] || null;
} // end kindOf


/* hostOf: which tab shows this session. */
export function hostOf(tabState) {
  return tabState?.host === "utilities" ? "utilities" : "figures";
} // end hostOf


/* onScreenEditorId: the id of the editor session showing now, or null. In Figures it is the active subtab (when
   that is a figure of Figures); in Utilities it is the active subtab when that is an editor session. */
export function onScreenEditorId() {
  if (uiState.activeTab === "figures") {
    const id = uiState.figures.activeSubtab;
    const tab = uiState.figures.tabs[id];
    return tab?.figure && hostOf(tab) === "figures" ? id : null;
  }
  if (uiState.activeTab === "utilities") {
    const id = uiState.utilities?.activeUtilityTabId;
    const tab = uiState.figures.tabs[id];
    return tab?.figure && hostOf(tab) === "utilities" ? id : null;
  }
  return null;
} // end onScreenEditorId


/* editorOnScreen: true when session tabId is the one showing. */
export function editorOnScreen(tabId) {
  return onScreenEditorId() === tabId;
} // end editorOnScreen


/* showEditor: shows the session in its host. */
export async function showEditor(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState) return;
  if (hostOf(tabState) === "utilities") {
    const { switchUtilityTab } = await import("/ui/utilities/utilitiesNav.js");
    await switchUtilityTab(tabId);
  } else {
    const { switchToFigureTab } = await import("/ui/figures/figuresNav.js");
    switchToFigureTab(tabId);
  }
} // end showEditor


/* showEditorInUtilities: the Figures screen for a session, built inside the Utilities tab: the tool row, the
   Show group, the Figures Commands panel and the canvas, then the figure itself (switchToFigureTab). The caller
   (switchUtilityTab) has cleared the shared regions. */
export async function showEditorInUtilities(tabId) {
  const figures = uiState.figures;
  if (hostOf(figures.tabs[figures.activeSubtab]) === "figures") figures.subtabBeforeUtilities = figures.activeSubtab;
  const { buildEditorRegions } = await import("/ui/figures/figures.js");
  const { setCommandsButtonLabel } = await import("/ui/commandsButton.js");
  const { wireFiguresCommandsButton } = await import("/ui/figures/figuresCommands.js");
  const { switchToFigureTab } = await import("/ui/figures/figuresNav.js");
  buildEditorRegions();
  setCommandsButtonLabel("Figures Commands");
  wireFiguresCommandsButton();
  switchToFigureTab(tabId);
} // end showEditorInUtilities


/* leaveUtilitiesEditor: while a Utilities session is the active subtab of uiState.figures, Figures' own code reads
   it there. Puts back the subtab Figures had (Categories if that has gone). */
export function leaveUtilitiesEditor() {
  const figures = uiState.figures;
  const current = figures.tabs[figures.activeSubtab];
  if (current && hostOf(current) === "figures") return;
  const before = figures.subtabBeforeUtilities;
  figures.activeSubtab = before && figures.tabs[before] && hostOf(figures.tabs[before]) === "figures" ? before : "tab-categories";
} // end leaveUtilitiesEditor


// The two events other files send because they cannot import the navigation (they are imported by it): show a
// session, and close one. Wired once, when this file loads, so they work whichever tab asked.
document.addEventListener("figure-show", (e) => {
  if (uiState.figures.tabs[e.detail.tabId]) showEditor(e.detail.tabId);
});
document.addEventListener("figure-close", async (e) => {
  const { closeTab } = await import("/ui/figures/figuresNav.js");
  // unchangedSince (Archive, item 123): the figure as it was when the close was asked for. A tab edited while the
  // listener waited for the navigation to load is left open.
  const tab = uiState.figures.tabs[e.detail.tabId];
  if (tab && e.detail.unchangedSince !== undefined && snapshotOfFigure(rootFigureOf(tab)) !== e.detail.unchangedSince) return;
  closeTab(e.detail.tabId, { force: e.detail.force === true });
});

// end figureHost.js
