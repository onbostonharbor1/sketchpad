/* figureEditors.js
   ============================================================
   Figures Tab -- Editing inside a container (stage 5, 17 December)
   ============================================================
   Role:
     To change what is inside a container, you enter it (Barry, 17 December:
     the container's contents are not sealed once you move in). Entering
     pushes a new editor over the old one: the figure you were on is put
     aside, unchanged, and the container's figure becomes the figure on the
     tab. Leaving writes what you did back into the container and brings the
     outer figure back, as it was. Containers inside containers push again,
     so the editors form a stack.

     Undo is per editor (Barry, 17 December: "Undo is per editor"). Each
     editor has its own undo and redo stacks; entering starts empty ones, and
     leaving puts back the stacks of the editor you return to. Entering is not
     an undo step. Leaving is one, in the outer figure, when the visit changed
     something (its redo steps then go): Undo there puts the container and the
     layers its welds moved back as they were (item 124).

     While an editor is open, the figure on the tab is the innermost one. Save
     writes the outermost figure with every open editor's changes written into
     it (rootFigureOf, figureModel.js), so a save inside a container saves the
     whole figure. Before that, prepareRootForSave does for each open editor
     what Leave would do to the figure around it (its box worked out again,
     and the welds on the box following), without leaving: the open editor
     and every undo stack stay as they were.

     A locked container, and a wedge, cannot be entered (Build 506).

   The stack is tabState.editors: a list of { figure, index, undo, redo, snapshot,
   parentBefore, enteredSnapshot }, the figure being the parent that was on the tab,
   index the container's layer in it, parentBefore a copy of the parent as it was on
   entering, and enteredSnapshot the editor's figure as text, to tell on leaving
   whether it changed.

   Exports:
     enterContainer(tabId, index)
     leaveContainer(tabId)
     editorDepth(tabState)
     rootFigureOf(tabState)       passed on from figureModel.js
     prepareRootForSave(tabId)
   ============================================================ */

import { debugLog } from "/ui/debugLog.js";
import { uiState } from "/ui/uiState.js";
import { rebuildInstances } from "./figureLayers.js";
import { redrawFigure } from "./figureDraw.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { forgetEmbedded } from "./figureContainers.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { rootFigureOf, snapshotOfFigure } from "./figureModel.js";
import { rememberCopy } from "./figureUndo.js";
export { rootFigureOf };

/* enterContainer(tabId, index): opens the container at layer index for
   editing. Returns false when that layer is not a container. */
export function enterContainer(tabId, index) {
  debugLog(() => `enter container layer ${index}`);
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return false;
  const figure = tabState.figure;
  const layer  = figure.layers[index];
  if (!layer || layer.locked || layer.wedge || layer.kind !== "container" || layer.deleted || !layer.figure) return false;

  if (!tabState.editors) tabState.editors = [];
  // The welded points on the container's box, before the edit (worklist item 4): leaving settles the welds from these.
  // parentBefore: a copy of the outer figure as it is now. The container's own figure is edited in place, so
  // without a copy the outer figure could not be put back as it was (item 124). enteredSnapshot, taken once the
  // editor is drawn, tells on leaving whether anything inside changed.
  tabState.editors.push({ figure, index, undo: tabState.undo, redo: tabState.redo, snapshot: snapshotWeldMembers(figure, index),
                          parentBefore: structuredClone(figure), enteredSnapshot: null });
  tabState.undo = undefined;             // a fresh pair of stacks for this editor (undo.js makes them when needed)
  tabState.redo = undefined;
  forgetEmbedded(layer.figure);
  tabState.figure = layer.figure;
  tabState.groupLayers = [];
  tabState.selectedPoint    = null;
  tabState.centroidSelected = false;
  rebuildInstances(tabId);
  renderLayerPanel(tabId);
  redrawFigure(tabId);
  tabState.editors[tabState.editors.length - 1].enteredSnapshot = snapshotOfFigure(tabState.figure);
  return true;
} // end enterContainer


/* leaveContainer(tabId): closes the innermost editor. Its figure is written
   back into the container it came from, and the outer figure is shown again
   with its own undo stacks. When the visit changed something, the outer figure
   gets one undo step for it and its redo steps are dropped (item 124). Returns false when no editor is open. */
export function leaveContainer(tabId) {
  debugLog("leave container");
  const tabState = uiState.figures.tabs[tabId];
  const frame = tabState?.editors?.pop();
  if (!frame) return false;
  const edited = snapshotOfFigure(tabState.figure) !== frame.enteredSnapshot;   // anything changed inside (item 124)
  frame.figure.layers[frame.index].figure = tabState.figure;   // the editor's figure, back into its container
  forgetEmbedded(tabState.figure);                              // lines may have been added or removed inside (worklist item 1)
  tabState.figure = frame.figure;
  tabState.undo = frame.undo;
  tabState.redo = frame.redo;
  tabState.groupLayers = [];
  tabState.selectedPoint    = null;
  tabState.centroidSelected = false;
  rebuildInstances(tabId);
  renderLayerPanel(tabId);
  redrawFigure(tabId);                                        // the outer draw refreshes the container's box (extent)
  propagateAfterChange(tabId, frame.index, frame.snapshot);   // then the welds on the box follow it (worklist item 4)
  // One undo step in the outer figure for the whole visit, with the layers the welds moved: Undo there puts the
  // container and its neighbours back, and a Redo from before the visit is gone. A visit that changed nothing
  // leaves the outer undo and redo as they were.
  if (edited) rememberCopy(tabId, frame.parentBefore);
  return true;
} // end leaveContainer


/* editorDepth(tabState): how many editors are open (0 for the outermost figure). */
export function editorDepth(tabState) {
  return tabState?.editors?.length || 0;
} // end editorDepth


/* prepareRootForSave(tabId): the outermost figure, ready to save. From the innermost editor outward,
   each figure around an open container is drawn once (so the container's box, and its box points, are
   worked out from what is inside, even for a box that was empty) and the welds on the box follow, as
   on Leave. The tab is put back to the open editor afterwards, whatever happens. */
export function prepareRootForSave(tabId) {
  const tabs = uiState.figures.tabs;
  const editor = tabs[tabId];
  const root = rootFigureOf(editor);
  if (!editor.editors?.length) return root;
  try {
    for (const frame of [...editor.editors].reverse()) {
      forgetEmbedded(frame.figure.layers[frame.index].figure);
      tabs[tabId] = { figure: frame.figure, selectedPoint: null, centroidSelected: false };   // for a moment, the figure around it
      rebuildInstances(tabId);
      redrawFigure(tabId, { marks: false });
      propagateAfterChange(tabId, frame.index, frame.snapshot);
      frame.snapshot = snapshotWeldMembers(frame.figure, frame.index);       // where the box is now, for the next Leave
    }
  } finally {
    tabs[tabId] = editor;
    redrawFigure(tabId);
  }
  return root;
} // end prepareRootForSave
// end figureEditors.js
