
/* drawRunner.js
   ------------------------------------------------------------
   Drawing Execution & Transformation Engine
   ------------------------------------------------------------
   Responsibilities:
     - Render active drawRegistry objects to the shared canvas
     - Manage the #sketchpad DOM and interaction overlay sync
     - Handle coordinate alignment for the interaction layer
     - Undo (S34): each draw wires the object's undo (drawUndo.js)
     (The export of a Draw object as a Pattern script is in ui/menuCmds.js.)
   ------------------------------------------------------------ */

import { withDrawPlace } from "/ui/draw/drawPlace.js";
import { drawVirtualPieces } from "/draw/drawVirtual.js";
import { drawGuides } from "/draw/drawGuides.js";
import { beginStepPass, endStepPass } from "/ui/draw/drawStep.js";
import { registryKeyOf } from "/ui/draw/drawInstance.js";
import { reportError } from "/ui/errorReport.js";
import { uiState }               from "/ui/uiState.js";
import { startClock, stopClock } from "/draw/drawState.js";
import { buildParameterControls } from "/ui/parameterControls.js";
import { markTabDirty }           from "/ui/draw/drawNav.js";
import { syncLayerToCanvas as syncOverlayToCanvas } from "/ui/canvasLayerManager.js";
import { canvasLayerManager } from "/ui/canvasLayerManager.js";
import { commitArmedDrawStep, wireDrawUndo } from "/ui/draw/drawUndo.js";

import { showElement } from "/ui/visibility.js";
import { refreshInteractor } from "/ui/interactor.js";
/**
 * drawActiveTab()
 * Core execution logic for the active Draw object.
 */

/**
 * drawActiveTab()
 * Core execution logic for the active Draw object.
 */
export function drawActiveTab() {
  const tabId = uiState.draw.activeSubtab;
  const info = uiState.draw.tabs[tabId];

  if (!info || info.type !== "object" || !info.drawRegistry) return;

  const entry = info.drawRegistry;

  // Ensure wrapper is visible
  const wrapper = document.getElementById("sketchpad-wrapper");
  if (wrapper) showElement(wrapper, true, "flex");

  const sketchpad = document.getElementById("sketchpad");
  if (!sketchpad) throw new Error("drawActiveTab: #sketchpad not found");

  sketchpad.innerHTML = "";

  const canvas = window.drawCanvas;
  if (!canvas) throw new Error("drawActiveTab: window.drawCanvas missing");

  sketchpad.appendChild(canvas);

  if (!ctx) throw new Error("drawActiveTab: global ctx missing");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Sync the interaction layer (and future layers) via canvasLayerManager
  syncOverlayToCanvas("interaction", canvas);
  syncOverlayToCanvas("guides", canvas);

  const state = uiState.draw.tabs[tabId];
  if (!state) throw new Error("drawActiveTab: missing tab state");

  state.redrawHandler = drawActiveTab;
  state.onParamChange = () => markTabDirty(tabId);

  // S34: a slider that changed the params since the controls were pressed
  // becomes one undo step (drawUndo.js).
  commitArmedDrawStep(tabId);

  buildParameterControls(withDrawPlace(state, () => drawActiveTab(tabId)), "tab-draw", true);
  wireDrawUndo(tabId, entry);       // handle moves, presses on the controls, Ctrl+Z

  try {
    const params = (state.parameters = entry.params);
    entry.update(params);
    beginStepPass();          // stepping view: count lines from zero (drawStep.js)
    startClock("Draw object " + entry.name);   // time limit (drawState.js)
    try {
      drawGuides(entry);          // guides go first, so they sit behind the object (draw/drawGuides.js, item 1)
      if (state.apart) drawVirtualPieces(entry);   // Break apart as a display, behind the object (item 3)
      entry.draw();
    } finally {
      stopClock();
    }
    endStepPass();

    // 10 December (fix 2): a slider or checkbox redraws the picture only; the red handles
    // are drawn again here, so they stay on the drawn corners (Square, Rotation, Line's Size).
    refreshInteractor();

    // --- NEW: Render the ghost skeleton for Line 1 ---
    renderTemplateGuides(entry);

  } catch (err) {
    reportError("Draw tab, " + entry.name, err, "draw:" + registryKeyOf(entry));   // its badge (S6)
  }
} // end drawActiveTab

/**
 * Renders the dashed templateing for the active drawing's primary arm.
 * Targets the 'guides' canvas layer managed by canvasLayerManager.
 */
function renderTemplateGuides(entry) {
  // 1. Safety check: Does this entry have a master template Line?
  if (!entry.elements || !entry.elements.l1) return;

  try {
    const guideCanvas = canvasLayerManager.get("guides");

    const gCtx = guideCanvas.getContext("2d");
    const l1 = entry.elements.l1;

    // 2. Clear the specific guides layer
    gCtx.clearRect(0, 0, guideCanvas.width, guideCanvas.height);

    // 3. Draw the ghost line
    gCtx.save();
    gCtx.strokeStyle = "rgba(180, 180, 180, 0.4)"; // Subtle gray
    gCtx.lineWidth = 1.5;
    gCtx.setLineDash([8, 4]); // Dashed

    gCtx.beginPath();
    gCtx.moveTo(l1.start.x, l1.start.y);
    gCtx.lineTo(l1.end.x, l1.end.y);
    gCtx.stroke();

    gCtx.restore();
  } catch (err) {
    // Fail silently if the guides layer isn't initialized yet
    console.warn("renderTemplateGuides: guides layer not available", err);
  }
} // end renderTemplateGuides

/**
 * setDrawSketchpad(item)
 */
/* setDrawSketchpad: makes the item's subtab active and draws it. */
export function setDrawSketchpad(item) {
  const tabId = "tab-" + item.name.replace(/\s+/g, "-").toLowerCase();
  uiState.draw.activeSubtab = tabId;
  drawActiveTab();
} // end setDrawSketchpad

/**
 * clearCanvas()
 */
/* clearCanvas: wipes the shared canvas. */
export function clearCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, window.drawCanvas.width, window.drawCanvas.height);
} // end clearCanvas
