/* figureChain.js
   ============================================================
   Figures Tab -- Chain Steps (item 148, 26 December)
   ============================================================
   Role:
     Figures Commands has a Chain Steps tick box (one field on the figure, figure.chainSteps, written only when
     ticked). While it is ticked, a Steps change on a layer reaches every layer connected to it by welds:
       - Connected means welded, all the way through: A welded to B, B to C, so A reaches C.
       - The chain runs only between stitch layers. It never goes through, or into, a template, a guide or a
         container (a break-apart wedge is a container, and its group row already shares its Steps).
       - Every layer reached takes the changed layer's Steps, held to the narrowest range of the layers
         reached (the highest of their minimums up to the lowest of their maximums). When those ranges do not
         overlap the change is refused, with a note.
       - A locked layer is left as it is, with a note.
     No list of chained layers is stored: the connected set is worked out each time. Removing a weld changes
     nothing; the layers keep their Steps and are independent again. Template spans (span1...) are not chained.

   Exports:
     takesSteps(layer)                           a live stitch layer of a plain object with Steps
     stepsRange(instance)                        the Steps range the object allows, { min, max }
     chainedLayers(figure, start)                the stitch layers connected to layer start (start included)
     chainStepsChange(tabId, start, value)       lays Steps value on the connected layers; returns what it did
     applyChainSteps(tabId, start)               the whole job for a tick or a new weld: set, redraw, follow welds
     setChainSteps(tabId, on)                    the tick box: one undo step; ticking applies the active Steps
     chainAfterWeld(tabId, mover)                a layer welded on while ticked takes the Steps of the layer it joins
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showNotice } from "/ui/notice.js";
import { expandSchema } from "/ui/controls/builders/conventions.js";
import { weldOf } from "./figureWeldModel.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure } from "./figureDraw.js";
import { rememberForUndo } from "./figureUndo.js";
import { renderLayerPanel } from "./figureLayerPanel.js";

const FALLBACK_MIN = 1;      // a layer whose object declares no Steps range
const FALLBACK_MAX = 400;


/* chainable: true for a layer the chain may pass through: a live stitch layer of a plain object that has Steps. */
function chainable(layer) {
  return !!layer && !layer.deleted && layer.role === "stitch" && layer.kind !== "container" &&
         !layer.wedge && !!layer.params && typeof layer.params.steps === "number";
} // end chainable


/* takesSteps: the same test under the name figureMatch.js uses: a live stitch layer of a plain object with Steps. */
export function takesSteps(layer) {
  return chainable(layer);
} // end takesSteps


/* chainedLayers: the layer numbers of the stitch layers connected to layer start through figure.welds, start first.
   Returns just [start] when start is not a stitch layer. */
export function chainedLayers(figure, start) {
  if (!chainable(figure.layers[start])) return [start];
  const reached = [start];
  const seen = new Set(reached);
  for (let next = 0; next < reached.length; next++) {
    const here = reached[next];
    for (const weld of figure.welds || []) {
      if (!weld.members.some((m) => m.layer === here)) continue;
      for (const m of weld.members) {
        if (seen.has(m.layer) || !chainable(figure.layers[m.layer])) continue;
        seen.add(m.layer);
        reached.push(m.layer);
      }
    }
  }
  return reached;
} // end chainedLayers


/* stepsRange: the Steps range an instance's object allows, { min, max }. */
export function stepsRange(instance) {
  const control = instance && instance.controls ? expandSchema(instance.controls).steps : null;
  return {
    min: control && Number.isFinite(control.min) ? control.min : FALLBACK_MIN,
    max: control && Number.isFinite(control.max) ? control.max : FALLBACK_MAX
  };
} // end stepsRange


/* chainStepsChange: lays Steps value on every layer connected to start (start included), clamped to the narrowest
   range of the layers it reaches. Locked layers are left out. Nothing is redrawn and no weld is followed here: the
   caller snapshots the welded points of result.layers first, then redraws and follows them (applyChainSteps does).
   Returns { layers, value, refused, notes }:
     layers   the numbers of the layers to snapshot: start, and every layer whose Steps changed
     value    the Steps start now holds (value, or value held to the range)
     refused  true when the ranges do not overlap: nothing was changed
     notes    sentences for the person (a locked layer skipped, a value held to the range) */
export function chainStepsChange(tabId, start, value) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState.figure;
  const connected = chainedLayers(figure, start);
  const notes = [];
  const reached = connected.filter((i) => {
    if (i !== start && figure.layers[i].locked) { notes.push("Layer " + (i + 1) + " is locked and keeps its Steps."); return false; }
    return true;
  });
  const ranges = reached.map((i) => stepsRange(tabState.instances[i]));
  const low = Math.max(...ranges.map((r) => r.min));
  const high = Math.min(...ranges.map((r) => r.max));
  if (low > high) {
    return { layers: [start], value: figure.layers[start].params.steps, refused: true,
             notes: ["The layers welded together do not share a range of Steps, so nothing changed."] };
  }
  const held = Math.min(high, Math.max(low, Math.round(value)));
  if (held !== value && reached.length > 1) notes.push("Steps held to " + held + ", the most the welded layers allow.");
  const changed = [start];
  for (const i of reached) {
    const params = figure.layers[i].params;
    if (params.steps === held && i !== start) continue;
    params.steps = held;
    const instanceParams = tabState.instances[i]?.params;
    if (instanceParams && instanceParams !== params) instanceParams.steps = held;
    if (i !== start) changed.push(i);
  }
  return { layers: changed, value: held, refused: false, notes };
} // end chainStepsChange


/* applyChainSteps: sets every layer connected to start to start's Steps now, redraws, and lets the welds follow. The
   caller has taken the undo step. */
export function applyChainSteps(tabId, start) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState.figure;
  const before = snapshotWeldMembers(figure, chainedLayers(figure, start));   // points as they are before the redraw
  const result = chainStepsChange(tabId, start, figure.layers[start].params.steps);
  if (result.notes.length) showNotice(result.notes.join(" "));
  if (result.refused) return result;
  redrawFigure(tabId);
  propagateAfterChange(tabId, start, before);
  renderLayerPanel(tabId);
  return result;
} // end applyChainSteps


/* setChainSteps: the tick box. One field on the figure, written only when ticked. Ticking sets every layer connected
   to the active layer to its Steps at once (one undo step); unticking changes nothing. */
export function setChainSteps(tabId, on) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState?.figure;
  if (!figure) return;
  rememberForUndo(tabId);
  if (on) {
    figure.chainSteps = true;
    if (figure.activeLayer >= 0 && chainable(figure.layers[figure.activeLayer])) applyChainSteps(tabId, figure.activeLayer);
  } else {
    delete figure.chainSteps;
  }
} // end setChainSteps


/* chainAfterWeld: a weld was just made (the weld of the selected point). While Chain Steps is ticked, the layers of
   that weld and the layers connected to them take the Steps of the layer the moving layer joined. mover is the layer
   that was dropped, or null for a right-click weld (then the weld's first layer is the one joined). */
export function chainAfterWeld(tabId, mover = null) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState?.figure;
  if (!figure || !figure.chainSteps || tabState.selectedPoint === null || tabState.selectedPoint === undefined) return;
  const weld = weldOf(figure, tabState.selectedPoint);
  if (!weld) return;
  const layers = [...new Set(weld.members.map((m) => m.layer))].filter((i) => chainable(figure.layers[i]));
  if (layers.length < 2) return;
  const joined = layers.find((i) => i !== mover) ?? layers[0];
  applyChainSteps(tabId, joined);
} // end chainAfterWeld
