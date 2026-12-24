/* ui/figures/figureSweep.js
   ============================================================
   Figures Tab -- Sweep a setting of the chosen layer (worklist 62)
   ============================================================
   Role:
     Draw's Sweep panel (drawSweep.js), for the chosen layer of a
     figure. Each picture is the whole figure with that layer's setting
     changed and the welds followed, as a slider would do it; the
     figure is then put back exactly (trialState, restoreTrial), so
     looking disturbs nothing. A click on a picture is one change and
     one undo step.

   Exports:
     openFigureSweep(tabId)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { openSweepPanel, asStored, smallCopy } from "/ui/draw/drawSweep.js";
import { snapshotWeldMembers, propagateAfterChange, trialState, restoreTrial } from "./figureWeldMove.js";
import { redrawFigure } from "./figureDraw.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { rememberForUndo } from "./figureUndo.js";
import { isSealedTemplate } from "./figureSealedControls.js";
import { showNotice } from "/ui/notice.js";


/* change: gives the layer the slider values in set, and lets the welds follow. */
function change(tabId, layerIndex, info, set) {
  const figure   = uiState.figures.tabs[tabId].figure;
  const snapshot = snapshotWeldMembers(figure, layerIndex);
  Object.assign(info.parameters, asStored(info, set));
  redrawFigure(tabId);
  propagateAfterChange(tabId, layerIndex, snapshot);
} // end change


/* openFigureSweep: the Sweep panel for the chosen layer. */
export function openFigureSweep(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const layerIndex = tabState?.figure?.activeLayer;
  const layer      = tabState?.figure?.layers[layerIndex];
  const instance   = tabState?.instances?.[layerIndex];
  if (!instance || layer.locked || isSealedTemplate(layer)) {
    showNotice("Choose a layer that is not locked or sealed to sweep.", "news");
    return;
  }
  const info = { drawRegistry: instance, parameters: instance.params };

  openSweepPanel({
    info,
    picture: (overrides, size) => {
      const before = trialState(tabState.figure);
      change(tabId, layerIndex, info, overrides);
      redrawFigure(tabId);
      const src = smallCopy(size);
      restoreTrial(tabState, before);
      return src;
    },
    done:  () => redrawFigure(tabId),
    apply: (set) => {
      // The layer may have gone since the panel opened (undo, delete).
      if (tabState.instances?.[layerIndex] !== instance) return;
      rememberForUndo(tabId);
      change(tabId, layerIndex, info, set);
      renderLayerPanel(tabId);       // the sliders at the new values
      redrawFigure(tabId);
    }
  });
} // end openFigureSweep
