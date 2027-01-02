/* figureDraw.js
   ============================================================
   Figures Tab -- Drawing a Figure
   ============================================================
   Role:
     redrawFigure(), the one place a figure is drawn. Moved here from
     figureLayers.js (2026-11-01), unchanged.

   Drawing: visible layers bottom to top, i.e. drawOrder backwards.
   Every layer except the active one is dimmed (DIM_ALPHA()) while
   editing, and so are its green points (figurePoints.js). Dimming is
   skipped, and hidden layers are drawn, when drawState.final is set
   or the tab is in preview (Show All), or when redrawFigure is called
   with { dim: false }.

   Marks (Phase A4): while editing, the green points, the weld discs,
   the chosen layer's crossings and pale rings on the other layers'
   handles (so you can see what you can grab) are drawn over the
   layers. Show All draws the green points and weld discs only; Final
   draws none of them (they never print). Guides and templates are drawn
   in the editing view; Show All and Final draw them only when Show
   Templates is ticked (worklist item 4).

   Controls: the active layer's controls are built with the same
   buildParameterControls() the Draw tab uses.

   What is on screen, in front-to-back order (each its own canvas,
   stacked; see canvasLayerManager.js):
     interaction  the active object's handles (interactor.js)
     nodes        the small plus on the nail under the mouse
                  (figureWeldMarks.js, figurePointer.js)
     bbox         the centroid diamond, box and rotation handle
                  (figureCentroid.js)
     main canvas  the layers, then the marks (redrawFigure below)

   Exports:
     redrawFigure(tabId, { dim, marks })
   ============================================================ */

import { copyMaps } from "./figureRepeat.js";
import { drawGuides } from "/draw/drawGuides.js";
import { outputsNails } from "./figureModel.js";
import { beginStepPass, endStepPass, stepLayer } from "/ui/draw/drawStep.js";
import { reportError } from "/ui/errorReport.js";
import { resetCanvas, drawState, startClock, stopClock } from "/draw/drawState.js";
import { uiState }               from "/ui/uiState.js";
import { newBounds }              from "/draw/drawTransform.js";
import { refreshPoints, drawFigurePoints, armsOf } from "./figurePoints.js";
import { layersTopFirst, nailOf } from "./figureNails.js";
import { drawCentroid }           from "./figureCentroid.js";
import { drawWeldMarks, drawWeldRing } from "./figureWeldMarks.js";
import { drawCrossingMarks }      from "./figureMagic.js";
import { applyTransform }         from "/draw/drawTransform.js";
import { PointPickerPresets }     from "/ui/interactor.js";
import { updateLayerInfo }        from "./figureLayerPanel.js";
import { setting } from "/ui/settings.js";
import { markScale } from "/ui/canvasView.js";
import { isTemplateLayer } from "./figureModel.js";
import { drawContainerLayer } from "./figureContainers.js";
import { drawSlideHandles } from "./figureSlide.js";

// Alpha for layers that are not the active one.
const DIM_ALPHA = () => setting("dimOtherLayers");  // Utilities > Settings (S11); default 0.2
const SEE_POINT_RADIUS = () => setting("seePointSize") * markScale();   // See points: the dot on each nail  // Utilities > Settings (S11); default 2.5
const GRID_DIM_ALPHA = () => setting("dimGrid");   // the alignment grid stays readable behind the layer being worked on (S40, 7 December)  // Utilities > Settings (S11); default 0.6
// The other layers' handles: pale red rings (Phase A4).
const OTHER_HANDLE_COLOR = "rgba(201, 26, 9, 0.45)";


/* ============================================================
   redrawFigure(tabId)
   ------------------------------------------------------------
   Clears the canvas and draws every visible layer, bottom to top.
   A layer that throws is reported with its index and skipped.

   This is the one place a figure is drawn. Nearly every change ends
   by calling it: a slider, a handle drag (through
   instance.redrawHandler), a click, a weld. It draws in three passes:
     1. the layers (each object's own draw(), through drawLine)
     2. the marks: green points (figurePoints.js, after recomputing
        where the points now are), the chosen layer's crossings
        (figureMagic.js), the other layers' handles, the weld discs
        (figureWeldMarks.js)
     3. the centroid overlay
   { marks: false } leaves out pass 2: a picture of the figure alone (a
   thumbnail) has no green points, weld discs or crossing marks.
   ============================================================ */
export function redrawFigure(tabId, { dim = true, marks = true, exporting = false } = {}) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;
  // The crossing marks are trying welds and putting them back
  // (figureMagic.js): nothing is painted until they are done.
  if (tabState.tryingMarks) return;

  resetCanvas();

  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  // Preview (the Show All checkbox, not saved) and final mode draw every
  // layer at full strength, hidden ones included. Guide layers (templates,
  // figureTemplates.js) are left out of both.
  const showAll    = drawState.final || !!tabState.preview;
  const dimming    = dim && !showAll;
  const wasFinal   = drawState.final;

  // drawOrder is top first; paint bottom to top. The active layer is drawn
  // on top while it is chosen, without changing drawOrder (a view change;
  // drawOrder itself is the saved stacking).
  const active = figure.activeLayer;
  const paintOrder = figure.drawOrder.includes(active)
    ? [active, ...figure.drawOrder.filter((n) => n !== active)]
    : figure.drawOrder;
  beginStepPass();                     // stepping (drawStep.js): count lines from zero
  for (let k = paintOrder.length - 1; k >= 0; k--) {
    const i = paintOrder[k];
    // Guides and templates (worklist item 4, 19 December). The editing view always
    // draws them, since a layer welds to them there. Show All and the final drawing
    // (printing, the Snagit image) draw them only when Show Templates is ticked. The
    // alignment grid is left out of the final drawing (proposed default: it is not
    // printed; Barry to decide).
    const templateLayer = figure.layers[i].role === "guide" || figure.layers[i].role === "template";
    const layer = figure.layers[i];
    if (layer.deleted || (exporting && !outputsNails(layer))) continue;
    if (wasFinal && (layer.designOnly || (!templateLayer && !outputsNails(layer)))) continue;
    if (templateLayer && showAll && !tabState.showTemplates) continue;
    if (wasFinal && figure.layers[i].id === "alignmentGrid") continue;
    if (!figure.layers[i].visible && !showAll) continue;
    // A container draws its embedded figure through its own transform (figureContainers.js, 17 December).
    if (figure.layers[i].kind === "container") {
      drawContainerLayer(tabState, i, dimming && i !== figure.activeLayer, exporting);
      continue;
    }

    const inst = instances[i];
    stepLayer(i);                      // stepping: is this layer's every line counted?
    // save()/restore() bracket each layer so its alpha (dimming) and any
    // style it sets do not leak into the next layer.
    ctx.save();
    // A template artifact is never dimmed: it is what you attach to while
    // another layer is active (Phase A1).
    // The alignment grid is dimmed less (S40): its thin grey lines vanished at DIM_ALPHA.
    if (dimming && i !== figure.activeLayer && !inst.template) {
      ctx.globalAlpha = figure.layers[i].id === "alignmentGrid" ? GRID_DIM_ALPHA() : DIM_ALPHA();
    }
    // drawLine maps what the object draws through this layer's transform and
    // notes its extent in drawState.bounds. Both are null again afterwards.
    drawState.transform = figure.layers[i].transform || null;
    drawState.pointMarks = !!tabState.seePoints && !exporting;   // template point markers only when Show > Points is ticked
    drawState.bounds    = newBounds();
    drawState.collect   = [];                 // stitch ends, for the nail image (figureImage.js)
    // update() first: it brings the object's internal geometry in line
    // with its params (a slider or a handle may have changed them).
    if (wasFinal && templateLayer) drawState.final = false;   // TP8: a template as lines, not points
    inst.tabState   = tabState;               // a layer that reads other layers (figureRangeStitch.js) finds its figure here
    inst.layerIndex = i;
    try {
      inst.update(inst.params);
      if (!showAll && !exporting) drawGuides(inst);   // background guides, behind the object (draw/drawGuides.js)
      startClock(`Figure "${figure.name || tabId}", layer ${i + 1}`);   // time limit (drawState.js)
      inst.draw();
      for (const map of copyMaps(figure.layers[i].repeat)) {     // Live Repeat: the same layer again, elsewhere
        drawState.copy = map;
        inst.draw();
      }
      drawState.copy = null;
    } catch (err) {
      drawState.copy = null;
      if (exporting || wasFinal) {
        stopClock();
        drawState.final = wasFinal;
        drawState.pointMarks = false;
        drawState.bounds = drawState.transform = drawState.collect = null;
        ctx.restore();
        endStepPass();
        throw err;
      }
      // This layer is left out; the others still draw.
      reportError(`Figure "${figure.name || tabId}", layer ${i + 1} (${figure.layers[i].id})`, err,
                  "draw:" + figure.layers[i].id);   // the object's badge (S6)
    }
    stopClock();
    drawState.final     = wasFinal;
    inst.bounds         = drawState.bounds;    // kept for figureCentroid.js
    inst.stitchEnds     = drawState.collect;   // kept for figureImage.js
    drawState.transform = null;
    drawState.pointMarks = false;
    drawState.bounds    = null;
    drawState.collect   = null;
    ctx.restore();
  }

  endStepPass();                       // stepping: bring the slider and readout up to date

  // The marks. Points follow their layers, so refresh first. Final draws no
  // marks (they never print); Show All only the points and welds; a picture of
  // the figure itself (a thumbnail, a test's comparison) asks for none.
  refreshPoints(tabState);
  if (!wasFinal && marks) {
    if (tabState.seePoints) drawSeePoints(tabState);   // under the green points and weld discs
    drawFigurePoints(tabState, { showAll, dimming });
    if (!showAll) {
      drawCrossingMarks(tabId);
      drawOtherHandles(tabState);
      drawSlideHandles(tabState);      // the rings that slide the chosen wedges
    }
    drawWeldMarks(tabState);
    drawWeldRing(tabState);          // during a handle drag: where it would weld if released now
  }

  // The active layer's centroid, and its box and rotation handle when selected.
  drawCentroid(tabState);

  // The caption's layer label (a ruler shows its length there, which a drag changes).
  if (uiState.figures.activeSubtab === tabId) updateLayerInfo(tabId);

  // Tells the Show welds panel (figureWeldPanel.js) and anything else that follows the figure that it changed.
  window.dispatchEvent(new Event("figureredrawn"));

} // end redrawFigure


/* ------------------------------------------------------------
   drawSeePoints(tabState)
   See points (Barry, 7 December): every nail of every layer that can
   be welded (figureNails.js layersTopFirst: visible, not deleted, not
   the alignment grid; guides left out) as a small dot on top of the
   lines, in the layer's own colour, so you can see exactly where a
   weld can go. Drawn before the weld discs and green points, which
   stay on top. Only shows; clicks and right-clicks work as always.
   ------------------------------------------------------------ */
function drawSeePoints(tabState) {
  const figure = tabState.figure;
  ctx.save();
  for (const li of layersTopFirst(tabState)) {
    if (figure.layers[li].role === "guide") continue;
    const xform = figure.layers[li].transform || null;
    ctx.fillStyle   = tabState.instances[li].params?.color || "#000000";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth   = 1;
    for (const arm of armsOf(tabState.instances[li])) {
      for (let i = arm.from; i <= arm.to; i++) {
        const at = nailOf(arm, i, xform);
        ctx.beginPath();
        ctx.arc(at.x, at.y, SEE_POINT_RADIUS(), 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
} // end drawSeePoints


/* ------------------------------------------------------------
   drawOtherHandles(tabState)
   Pale red rings on the handles of every visible layer but the chosen
   one (whose handles the interactor draws in full), so it shows what
   can be grabbed: pressing one makes its layer the chosen one and
   drags it (figurePointer.js). Same size as a handle.
   ------------------------------------------------------------ */
function drawOtherHandles(tabState) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  ctx.save();
  ctx.lineWidth   = 1.5;
  ctx.strokeStyle = OTHER_HANDLE_COLOR;
  figure.layers.forEach((layer, i) => {
    if (i === figure.activeLayer || !layer || layer.deleted || !layer.visible) return;
    // TP4: a template's handles are locked until it is chosen (all of a
    // catalog template's layers count as chosen with it, TP6).
    if (isTemplateLayer(layer) && !(layer.group && layer.group === figure.layers[figure.activeLayer]?.group)) return;
    for (const pt of instances[i]?.params?.points || []) {
      const c = applyTransform(layer.transform || null, pt);
      ctx.beginPath();
      ctx.arc(c.x, c.y, PointPickerPresets.handleRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.restore();
} // end drawOtherHandles

// end figureDraw.js
