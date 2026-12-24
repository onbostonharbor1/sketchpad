/* figurePointer.js
   ============================================================
   Figures Tab -- Mouse and Keyboard (Phase A4, 2026-12-06)
   ============================================================
   Role:
     Everything the mouse and keys do on a figure besides dragging the
     chosen layer's handles (interactor.js) and its centroid
     (figureCentroid.js). Points mode is gone (Barry, 2026-12-05); all
     of this works in the one normal mode.

   Press (left button), first match wins:
     the centroid diamond        left to figureCentroid.js
     a weld disc (any layer)     selects the weld, then a drag:
                                   - if any member sits mid-line, slides
                                     the weld point along a line, nail to
                                     nail (see "Sliding" below);
                                   - if every member is at its own handle
                                     (an end-to-end join), drags that
                                     handle freely and the others follow
                                     (interactor.js), reshaping them; the
                                     alignment grid snaps it, Shift drags
                                     freely
     a green point (any layer)   selects it; a drag slides it along its
                                 line, nail to nail. Its layer becomes
                                 the chosen one when you let go
     a handle of the chosen      left to interactor.js
     layer
     a handle of another layer   that layer becomes the chosen one
                                 (drawn on top, its sliders shown) and
                                 the same press drags the handle
     a nail of any layer         a click (a press that does not move)
                                 marks it with a green point, selects it
                                 and makes its layer the chosen one
     anything else               clears the selection
   Alt-press on a weld slides it along its line; a plain press moves the
   welded group with the mouse (12 December).

   Sliding: the line is the one, among the weld's lines, whose
   direction at the point best matches the way you drag (Barry: "self
   evident"), decided after the first CLICK_SLOP() pixels and kept until
   you let go. The layer owning that line does not move; every other
   member follows by the follow rule (figureWeldMove.js). The small
   plus shows where the point is. A move that would pull another weld
   apart is refused, with a message, and the point stays.

   Keys, with a green point or weld selected:
     Delete, Backspace   removes it (a weld goes with its points; nothing
                         moves). Deleting always takes a key: no click
                         deletes anything
     arrow keys          step it to the neighbouring nail in the arrow's
                         direction, choosing the line the same way as a
                         drag; Shift steps 10 nails. A ring wraps round.
                         An end-to-end join is a handle: the arrows nudge
                         it 1 px (interactor.js), as they nudge any handle
     Escape              clears the selection
   Handles keep their own arrow nudge (interactor.js). Ctrl+Z and
   Ctrl+Y are figureUndo.js.

   Right-click: welds where lines of two or more layers meet
   (figureWelds.js weldAtClick). The browser's own menu is suppressed
   over the canvas. Ctrl+right-click ticks or unticks See points
   (figuresNav.js setSeePoints) instead.

   Hover: the small plus marks the nail under the mouse (within the hit
   radius), where a click would put a green point.

   Listening: every listener is on the window, registered with { signal }
   from one AbortController, so deactivateFigureInput() removes them all
   at once. The press listener runs in the capture phase, before the
   interactor's and the centroid's, so it can take a press (a weld or a
   green point) away from them by stopping the event there. Only
   events over the drawing canvas count (inside #sketchpad-stack).

   The drag in progress (drag, pending) is kept outside the activation:
   choosing a layer rebuilds the panel, which activates these listeners
   afresh, and a drag must survive that.

   Exports:
     activateFigureInput(tabId, redraw)
     deactivateFigureInput()
     showWeldNotice(message)
     ensureWeldNotice()
     isErrorNote(message)
   ============================================================ */

import { enterContainer } from "./figureEditors.js";
import { containerBoxPoints } from "./figureContainers.js";
import { editorOnScreen } from "./figureHost.js";
import { uiState }        from "/ui/uiState.js";
import { applyTransform, translateTransform } from "/draw/drawTransform.js";
import { slideWedge } from "/draw/wedgeSlide.js";
import { PointPickerPresets, pressInteractor, clearInteractorSelection } from "/ui/interactor.js";
import { addAnchoredPoint, deletePoint, armsOf, nailNumberOf } from "./figurePoints.js";
import { nearestNail, nearestNailOnArm, nailsAt, stepAlong, layersTopFirst } from "./figureNails.js";
import { weldAt, greenAt, weldAtClick, WELD_REACH, GREEN_REACH } from "./figureWelds.js";
import { crossingMarksStale } from "./figureMagic.js";
import { setSeePoints } from "./figuresNav.js";
import { weldOf, weldPlace, pointByN, apartPoints, newlyApart } from "./figureWeldModel.js";
import { redrawFigure } from "./figureDraw.js";
import { memberHandle, slideWeldPoint, slideBoxPoint, trialState, restoreTrial, weldDragStep, weldGrabMember, movesAsWhole, declaresWhole } from "./figureWeldMove.js";
import { centroidHit }     from "./figureCentroid.js";
import { pivotWeldedLayers } from "./figureCurvePivot.js";
import { spreadHandles, familyOfChosen, outwardOf, spreadOf, setFamilySpread, showSpreadOnSlider } from "./figureSpread.js";
import { selectLayer }     from "./figureLayers.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { rememberForUndo, rememberCopy } from "./figureUndo.js";
import { setPlacingLine, placeStart, placeMove, placeEnd } from "./figurePlaceLine.js";
import { showPlus, clearPlus } from "./figureWeldMarks.js";
import { layerLabel, layerName, isTemplateLayer } from "./figureModel.js";
import { setting } from "/ui/settings.js";
import { debugLog } from "/ui/debugLog.js";

const CLICK_SLOP        = () => setting("clickSlop");    // canvas pixels a press may move and still be a click  // Utilities > Settings (S11); default 4
const RIGHT_CLICK_REACH = 8;    // a right-click weld reaches at least this far, whatever the hit radius
const SHIFT_STEPS       = () => setting("nailsPerShift");   // nails per arrow press with Shift  // Utilities > Settings (S11); default 10
const REFUSED_MOVE      = "Not moved: it would pull another weld apart.";
const PINNED_WELD       = "Pinned: this weld does not slide, and Delete does not remove it.";

let controller = null;   // AbortController of the active listeners
let drag       = null;   // { tabId, n, from, choices, choice, moved, layerWhenDone }
let pending    = null;   // { tabId, nail, from }: a press on a nail that may become a click


/* ------------------------------------------------------------
   showWeldNotice(message, keepTick)
   A note in the caption bar (a weld made or refused, a move refused,
   what is selected). keepTick true: a note that reports trouble from
   elsewhere (ui/notice.js) keeps its Tick, whatever its first words. 13 December (Barry: "only error messages have
   ticks"; "messages that are not error messages are ephemeral and
   disappear at the next mouse click (or press)"): an error note (a
   refusal, stop or lock, see isErrorNote) keeps its Tick until it is
   ticked or replaced. Any other note has no Tick and is removed by the
   next mouse press or key press.
   ------------------------------------------------------------ */
export function showWeldNotice(message, keepTick = false) {
  const notice = ensureWeldNotice();
  if (!notice) return;
  notice.textContent = "";
  const text = document.createElement("span");
  text.className   = "figureWeldNoticeText";
  text.textContent = message;
  if (keepTick || isErrorNote(message)) {
    const tickButton = document.createElement("button");
    tickButton.type        = "button";
    tickButton.className   = "alert-dismiss";
    tickButton.textContent = "Tick";
    tickButton.title       = "Dismiss this note";
    tickButton.addEventListener("click", () => { notice.textContent = ""; });
    notice.append(tickButton, text);   // Tick first: a long note scrolls, and the button stays in sight
  } else {
    notice.append(text);
    clearNoticeOnNextPress(notice, text);
  }
} // end showWeldNotice


/* isErrorNote(message): true for a note that reports a refusal, stop or lock (the error notes that keep their
   Tick). The notes are written in this build, so they are told apart by how they begin.
   "Not duplicated" (a layer that was locked or hidden, 21 December) is news: it goes with the next action, without a Tick. */
const ERROR_NOTE_START = /^(Stopped|Not moved|Not archived|Locked|Pinned|Could not|Cannot|Can't|Not (?!duplicated))/;
export function isErrorNote(message) {
  return ERROR_NOTE_START.test(String(message || ""));
} // end isErrorNote


/* clearNoticeOnNextPress(notice, text): an ephemeral note goes at the next mouse press or key press (13 December).
   Listeners are added once per note and removed when they fire. */
function clearNoticeOnNextPress(notice, text) {
  const clear = () => {
    document.removeEventListener("pointerdown", clear, true);
    document.removeEventListener("keydown", clear, true);
    if (notice.contains(text)) notice.textContent = "";
  };
  document.addEventListener("pointerdown", clear, true);
  document.addEventListener("keydown", clear, true);
} // end clearNoticeOnNextPress


/* ------------------------------------------------------------
   ensureWeldNotice()
   The note's place in the caption bar, made empty if it is not there
   yet (figuresNav.js makes it with the caption, so it is there before
   the first note). Its size is fixed in css/wrapper.css, so a note
   arriving, wrapping or being ticked away never moves the canvas: a
   drag that starts just as a note appears goes where the mouse goes.
   ------------------------------------------------------------ */
export function ensureWeldNotice() {
  const caption = document.getElementById("caption");
  if (!caption) return null;
  let notice = document.getElementById("figureWeldNotice");
  if (!notice) {
    notice = document.createElement("span");
    notice.id = "figureWeldNotice";
    // In the one row: title, Line and Parabola, the notice (taking the space left), then the buttons at the right.
    const buttons = caption.querySelector(".caption-buttons");
    caption.insertBefore(notice, buttons);        // with no buttons yet (null) it goes at the end
  }
  return notice;
} // end ensureWeldNotice


/* ------------------------------------------------------------
   Small helpers
   ------------------------------------------------------------ */

// Where a mouse event is, in canvas pixels (the canvas may be shown larger
// or smaller than its own size).
function coords(e) {
  const main = window.drawCanvas;
  const rect = main.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (main.width / rect.width),
           y: (e.clientY - rect.top)  * (main.height / rect.height) };
} // end coords

// Where a mouse event happened on the page, kept so it can be turned into
// canvas pixels again later (coords) if the page has moved under it.
function clientSpot(e) {
  return { clientX: e.clientX, clientY: e.clientY };
} // end clientSpot

// True when the event is over the drawing canvas, not a panel or menu.
function onTheCanvas(e) {
  return !!(e.target && e.target.closest && e.target.closest("#sketchpad-stack"));
} // end onTheCanvas

/* xformOf: return the layer transform used for pointer coordinate conversion. */
function xformOf(tabState, layerIndex) {
  return tabState.figure.layers[layerIndex]?.transform || null;
} // end xformOf

// The handle of the layer within the interactor's grab distance of (x, y), or -1.
function handleAt(tabState, layerIndex, x, y) {
  // A sealed template has no handles (16 December): nothing can be grabbed on it.
  const layer = tabState.figure?.layers?.[layerIndex];
  if (layer?.locked || (isTemplateLayer(layer) && layer.sealed)) return -1;
  const pts = tabState.instances?.[layerIndex]?.params?.points || [];
  for (let h = 0; h < pts.length; h++) {
    const c = applyTransform(xformOf(tabState, layerIndex), pts[h]);
    if (Math.hypot(c.x - x, c.y - y) < PointPickerPresets.hitTolerance) return h;
  }
  return -1;
} // end handleAt

// The first layer other than the chosen one, top first, with a handle at (x, y).
// A template's handles are locked unless its layer is the chosen one (TP4):
// they are left out here, so a press on one does nothing.
function otherLayerHandleAt(tabState, x, y) {
  for (const li of layersTopFirst(tabState)) {
    if (li === tabState.figure.activeLayer) continue;
    if (isTemplateLayer(tabState.figure.layers[li]) && !sameGroup(tabState.figure, li)) continue;
    const h = handleAt(tabState, li, x, y);
    if (h >= 0) return { layer: li, h };
  }
  return null;
} // end otherLayerHandleAt

// sameGroup: the layer is in the chosen layer's catalog template (TP6), whose
// handles can all be grabbed while it is chosen.
function sameGroup(figure, li) {
  const g = figure.layers[li]?.group;
  return !!g && g === figure.layers[figure.activeLayer]?.group;
} // end sameGroup

// "layers 1, 3, a": the layers of a weld, by their strip labels.
function weldNames(figure, weld) {
  const layers = [...new Set(weld.members.map((m) => m.layer))];
  // Each layer by its number (or letter) and the name the strip shows (20 December, worklist item 15).
  return "layers " + layers.map((li) => layerLabel(figure, li) + " (" + layerName(figure, li) + ")").join(", ");
} // end weldNames


/* weldIsFree: true when point n is in a weld every member of which sits at
   its own handle (an end-to-end join), which drags freely. */
function weldIsFree(tabState, n) {
  const weld = weldOf(tabState.figure, n);
  if (!weld) return false;
  return weld.members.every((m) => {
    const p = pointByN(tabState.figure, m.n);
    return p && memberHandle(tabState, p) >= 0;
  });
} // end weldIsFree


/* ============================================================
   lineChoices(tabState, n)
   ------------------------------------------------------------
   The lines point n can slide along, each with the nail it is on:
   [{ layer, arm, i, n }], n being the member on that line. A green
   point has its own line. A weld point has every line of its members
   that has a nail on the spot, except on a layer with two members in
   the weld (a tied corner cannot carry the point away from itself)
   and on hidden or guide layers.
   ============================================================ */
function lineChoices(tabState, n) {
  const figure = tabState.figure;
  const point  = pointByN(figure, n);
  if (!point) return [];
  const weld = weldOf(figure, n);

  if (!weld) {
    const arm = armsOf(tabState.instances?.[point.layer]).find((a) => a.id === point.arm);
    return arm ? [{ layer: point.layer, arm, i: nailNumberOf(point, arm), n }] : [];
  }

  const at  = weldPlace(figure, weld);
  const out = [];
  for (const m of weld.members) {
    const layer = figure.layers[m.layer];
    if (!layer || layer.deleted || !layer.visible || layer.role === "guide") continue;
    if (weld.members.filter((o) => o.layer === m.layer).length > 1) continue;
    for (const { arm, i } of nailsAt(tabState, m.layer, at.x, at.y)) out.push({ layer: m.layer, arm, i, n: m.n });
  }
  return out;
} // end lineChoices


/* bestStep: of all the choices, the one whose neighbouring nail lies best in
   the direction (vx, vy): { choice, i }, or null if none lies that way. */
function bestStep(tabState, choices, vx, vy) {
  let best = null;
  for (const c of choices) {
    const s = stepAlong(c.arm, c.i, xformOf(tabState, c.layer), vx, vy);
    if (s && (!best || s.score > best.score)) best = { choice: c, i: s.i, score: s.score };
  }
  return best;
} // end bestStep


/* ============================================================
   dragGroup(tabId, m)
   ------------------------------------------------------------
   A plain drag on a weld: the welded group moves with the mouse, rigidly
   (carryWeldedGroup). The first step past the click slop is one undo step.
   ============================================================ */
function dragGroup(tabId, m) {
  if (!drag.moved) {
    drag.from = coords(drag.pressedAt);
    if (Math.hypot(m.x - drag.from.x, m.y - drag.from.y) < CLICK_SLOP()) return;
    drag.moved = true;
    drag.last  = drag.from;
    rememberForUndo(tabId);
  }
  const dx = m.x - drag.last.x;
  const dy = m.y - drag.last.y;
  drag.last = m;
  // Item 48: a weld that holds a curve point cannot move; the layer welded to it turns about it to face the mouse.
  if (pivotWeldedLayers(uiState.figures.tabs[tabId], drag.n, m)) {
    redrawFigure(tabId);
    return;
  }
  const stopped = weldDragStep(tabId, drag.n, dx, dy);
  if (stopped) showWeldNotice(stopped);
  redrawFigure(tabId);
} // end dragGroup


/* ============================================================
   dragAlongBox(tabId, m)
   ------------------------------------------------------------
   Alt + drag on a weld that holds a point of a frame's (container's) box (item 39, Barry 22 December): the weld
   slides along the side it is on, to the place nearest the mouse. It cannot leave the side, so it stops at the
   corner. The frame stays; the line welded there follows. A slide that would pull another weld apart is put back.
   ============================================================ */
function dragAlongBox(tabId, m) {
  const ts     = uiState.figures.tabs[tabId];
  const figure = ts.figure;
  const point  = pointByN(figure, drag.n);
  const layer  = point && figure.layers[point.layer];
  if (!layer) return;
  if (!drag.moved) {
    drag.from = coords(drag.pressedAt);
    if (Math.hypot(m.x - drag.from.x, m.y - drag.from.y) < CLICK_SLOP()) return;
    drag.moved = true;
    rememberForUndo(tabId);
  }
  const side = (containerBoxPoints(layer, layer.extent) || [])[point.side];
  if (!side) return;
  let nearest = point.k, nearestDist = Infinity;
  side.forEach((q, k) => {
    const d = Math.hypot(q.x - m.x, q.y - m.y);
    if (d < nearestDist) { nearestDist = d; nearest = k; }
  });
  if (nearest === point.k) return;

  const apartBefore = apartPoints(figure, setting("solverTolerance"));
  const trial       = trialState(figure);
  slideBoxPoint(tabId, drag.n, nearest);
  if (newlyApart(figure, apartBefore, setting("solverTolerance"))) {
    restoreTrial(ts, trial);
    showWeldNotice(REFUSED_MOVE);
  }
  redrawFigure(tabId);
} // end dragAlongBox


/* dragSpread(tabId, m): a drag of a spread handle (figureSpread.js, item 51). The mouse's movement along the grabbed
   wedge's outward direction, from where the press was, is added to the spread it had; every wedge of the chosen
   family takes that spread. Spread does not go below zero. */
function dragSpread(tabId, m) {
  const ts = uiState.figures.tabs[tabId];
  if (!drag.moved) {
    drag.from = coords(drag.pressedAt);
    if (Math.hypot(m.x - drag.from.x, m.y - drag.from.y) < CLICK_SLOP()) return;
    drag.moved = true;
    rememberForUndo(tabId);
  }
  const direction = outwardOf(ts.figure.layers[drag.layer]);
  const along = (m.x - drag.from.x) * direction.x + (m.y - drag.from.y) * direction.y;
  setFamilySpread(tabId, familyOfChosen(ts), Math.max(0, drag.startSpread + along));
  redrawFigure(tabId);
  showSpreadOnSlider(spreadOf(ts.figure.layers[drag.layer]));
} // end dragSpread


/* spreadHandleAt: the chosen family's spread handle within reach of (x, y): { layer }, or null. */
function spreadHandleAt(ts, x, y) {
  let best = null;
  for (const handle of spreadHandles(ts)) {
    const d = Math.hypot(handle.x - x, handle.y - y);
    if (d <= SPREAD_REACH && (!best || d < best.d)) best = { d, layer: handle.layer };
  }
  return best;
} // end spreadHandleAt


const SPREAD_REACH = 10;     // px: a press this near a spread handle grabs it


/* wedgeAt(ts, x, y, reach): the break-apart wedge whose outer side's middle (its rest point, through its layer's
   transform) is within reach of (x, y): { layer, bisector }, or null. */
const WEDGE_REACH = 24;
/* wedgeAt: find the nearest draggable wedge within the pointer radius. */
function wedgeAt(tabState, x, y, reach) {
  let best = null;
  tabState.figure.layers.forEach((l, i) => {
    if (!l || l.deleted || !l.visible || l.locked || !l.bisector) return;
    const at = applyTransform(l.transform || null, l.bisector.rest);
    const d = Math.hypot(at.x - x, at.y - y);
    if (d <= reach && (!best || d < best.d)) best = { d, layer: i, bisector: l.bisector };
  });
  return best ? { layer: best.layer, bisector: best.bisector } : null;
} // end wedgeAt


/* ============================================================
   dragWedge(tabId, m)
   ------------------------------------------------------------
   A press on a wedge of a break-apart Inverse Star slides the whole wedge along its bisector, as Draw's slide
   does: the mouse's movement is projected on the bisector (on the canvas, through the layer's transform), and
   every handle of the wedge's group moves by that much. Each weld moves once (weldDragStep moves its members).
   ============================================================ */
function dragWedge(tabId, m) {
  const ts     = uiState.figures.tabs[tabId];
  const figure = ts.figure;
  const layer  = figure.layers[drag.layer];
  if (!drag.moved) {
    drag.from = coords(drag.pressedAt);
    if (Math.hypot(m.x - drag.from.x, m.y - drag.from.y) < CLICK_SLOP()) return;
    drag.moved = true;
    drag.last  = drag.from;
    rememberForUndo(tabId);
  }
  // The bisector on the canvas: the centre and the point one unit along it, both through the layer's transform.
  const b  = drag.bisector;
  const t  = layer.transform || null;
  const c0 = applyTransform(t, b.c);
  const c1 = applyTransform(t, { x: b.c.x + b.dir.x, y: b.c.y + b.dir.y });
  const sx = c1.x - c0.x, sy = c1.y - c0.y;
  const len = Math.hypot(sx, sy) || 1;
  const dx = m.x - drag.last.x, dy = m.y - drag.last.y;
  drag.last = m;
  const s = (dx * sx + dy * sy) / len;          // the mouse's movement along the bisector
  if (s === 0) return;
  // One slide rule for Draw and Figures (draw/wedgeSlide.js). The grabbed wedge takes the new slide; with Rigid ticked
  // every wedge takes the same slide. Each wedge then moves by its own change through weldDragStep, so its welds hold.
  const list = wedgeFirstLayers(figure);
  const which = list.findIndex((i) => figure.layers[i].group === layer.group);
  if (which < 0) return;
  const slides = list.map((i) => slideOfLayer(figure.layers[i]));
  const next = slideWedge(slides, which, slides[which] + s, layer.rigid !== false);
  list.forEach((i, k) => {
    const d = next[k] - slides[k];
    if (d === 0) return;
    const bisector = figure.layers[i].bisector;
    moveWedgeWelded(tabId, figure.layers[i].group, d * bisector.dir.x, d * bisector.dir.y);
  });
  redrawFigure(tabId);
} // end dragWedge

/* wedgeFirstLayers(figure): one layer index per break-apart wedge (the first piece of each group that has a bisector). */
function wedgeFirstLayers(figure) {
  const seen = new Map();
  figure.layers.forEach((l, i) => { if (l && !l.deleted && l.bisector && !seen.has(l.group)) seen.set(l.group, i); });
  return [...seen.values()];
} // end wedgeFirstLayers

/* slideOfLayer(layer): the wedge's slide now, the distance its translation runs along its bisector. */
function slideOfLayer(layer) {
  const t = layer.transform || { tx: 0, ty: 0 };
  return t.tx * layer.bisector.dir.x + t.ty * layer.bisector.dir.y;
} // end slideOfLayer

/* moveWedgeWelded(tabId, group, dx, dy): moves every layer of one wedge (layer group) by dx, dy, once each. The wedge's
   pieces are welded to each other at several points, so following the welds moved each piece once per weld (three
   times here, 17 December); the pieces are moved whole instead. Welds to other layers are not followed: wedges have none. */
function moveWedgeWelded(tabId, group, dx, dy) {
  const figure = uiState.figures.tabs[tabId].figure;
  figure.layers.forEach((l) => {
    if (!l || l.deleted || l.locked || l.group !== group) return;
    l.transform = translateTransform(l.transform, dx, dy);
  });
} // end moveWedgeWelded


/* ============================================================
   moveAlong(tabId, choice, i)
   ------------------------------------------------------------
   Slides the point on choice's line to nail i (slideWeldPoint), then
   checks that no weld which was whole has come apart; if one has,
   puts everything back. True if the point moved.
   ============================================================ */
function moveAlong(tabId, choice, i) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const apartBefore = apartPoints(figure, setting("solverTolerance"));
  const trial       = trialState(figure);

  slideWeldPoint(tabId, choice.n, choice.layer, choice.arm, i);

  const pulledApart = newlyApart(figure, apartBefore, setting("solverTolerance"));
  if (pulledApart) {
    restoreTrial(tabState, trial);
    return false;
  }
  choice.i = i;
  return true;
} // end moveAlong


/* deleteSelected: Delete on a selected green point or weld. */
function deleteSelected(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const n        = tabState.selectedPoint;
  debugLog(() => `delete point ${n}`);
  if (!pointByN(figure, n)) return false;
  const weld = weldOf(figure, n);
  if (weld && weld.pinned) { showWeldNotice(PINNED_WELD); return false; }   // refused: no undo step
  rememberForUndo(tabId);
  if (weld) {
    for (const m of [...weld.members]) deletePoint(figure, m.n);
    showWeldNotice("Weld removed.");
    debugLog(() => `weld removed: points ${weld.members.map((m) => m.n).join(",")}`);
  } else {
    deletePoint(figure, n);
  }
  tabState.selectedPoint = null;
  return true;
} // end deleteSelected


/* stepSelected: an arrow key on a selected green point or weld. */
function stepSelected(tabId, vx, vy, steps) {
  const tabState = uiState.figures.tabs[tabId];
  const n = tabState.selectedPoint;
  const before = structuredClone(tabState.figure);
  let moved = false;
  for (let k = 0; k < steps; k++) {
    const best = bestStep(tabState, lineChoices(tabState, n), vx, vy);
    if (!best) break;
    if (!moveAlong(tabId, best.choice, best.i)) { showWeldNotice(REFUSED_MOVE); break; }
    moved = true;
  }
  if (moved) rememberCopy(tabId, before, "point:" + n);   // a run of presses is one undo step; a refused one leaves none
} // end stepSelected


/* selectPoint: selects a green point or weld and says so in the caption. */
function selectPoint(tabState, n) {
  const figure = tabState.figure;
  tabState.selectedPoint    = n;
  tabState.centroidSelected = false;
  clearInteractorSelection();                    // the arrow keys are the point's now
  const weld = weldOf(figure, n);
  if (weld) showWeldNotice("Weld: " + weldNames(figure, weld) + ". Drag moves it; Alt + drag slides it along a line; Delete removes it.");
  else      showWeldNotice("Green point on layer " + layerLabel(figure, pointByN(figure, n).layer) + ". Drag it along its line; Delete removes it.");
} // end selectPoint


/* markNail: a click on a nail: a green point there (or the one already
   there), selected, and its layer chosen. */
function markNail(tabId, nail) {
  debugLog(() => "green point on nail " + JSON.stringify(nail));
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  let point = figure.points.find((p) => p.layer === nail.layer && p.kind === "anchored" &&
                                        p.arm === nail.arm.id && Math.abs(p.f - nail.i / nail.arm.steps) < 1e-9);
  if (!point) {
    rememberForUndo(tabId);
    point = addAnchoredPoint(figure, { layer: nail.layer, arm: nail.arm.id, f: nail.i / nail.arm.steps, x: nail.x, y: nail.y });
  }
  if (figure.activeLayer !== nail.layer) selectLayer(tabId, nail.layer);   // clears the selection, so first
  selectPoint(tabState, point.n);
} // end markNail


/* insideBox: true when point p is inside the four-cornered box (corners in order round it). The point is
   on the same side of every edge; a box with no area holds nothing. */
function insideBox(p, corners) {
  const sides = corners.map((a, j) => {
    const b = corners[(j + 1) % 4];
    return (p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x);   // which side of edge a-b the point is on
  });
  const bothSides = sides.some((v) => v > 0) && sides.some((v) => v < 0);
  return !bothSides && sides.some((v) => v !== 0);
} // end insideBox


/* ============================================================
   activateFigureInput(tabId, redraw)
   ------------------------------------------------------------
   redraw() redraws the whole figure. Replaces any earlier
   activation. Called by renderLayerPanel (figureLayerPanel.js) after
   it has armed the interactor.
   ============================================================ */
export function activateFigureInput(tabId, redraw) {

  deactivateFigureInput();
  controller = new AbortController();
  const { signal } = controller;

  const tabState = () => uiState.figures.tabs[tabId];
  const live = () => editorOnScreen(tabId) && !!tabState()?.figure;
  const hitRadius = () => uiState.figures.hitRadius;

  // A double-click inside a container's box opens it for editing (Build 506). The chosen layer is
  // tried first, then the layers from the top.
  window.addEventListener("dblclick", (e) => {
    if (!live() || !onTheCanvas(e) || e.button !== 0) return;
    const figure = tabState().figure;
    const p = coords(e);
    for (const i of new Set([figure.activeLayer, ...figure.drawOrder])) {
      const layer = figure.layers[i];
      if (!layer?.visible || layer.deleted || layer.kind !== "container") continue;
      const corners = containerBoxPoints(layer, layer.extent)?.map((side) => side[0]);
      if (!corners) continue;
      if (insideBox(p, corners)) {
        enterContainer(tabId, i);
        return;
      }
    }
  }, { signal });

  // ---- a button held, for the crossing marks ---------------------------
  // While any mouse button is held (a drag, a slider) the crossing marks are
  // not drawn; on the release they are worked out again if the figure has
  // changed (figureMagic.js). Capture, so this runs before anything else
  // can stop the event.
  window.addEventListener("mousedown", () => {
    const ts = tabState();
    if (ts) ts.mouseHeld = true;
  }, { signal, capture: true });
  const released = () => {
    const ts = tabState();
    if (!ts || !ts.mouseHeld) return;
    ts.mouseHeld = false;
    if (live() && crossingMarksStale(ts)) redraw();
  };
  window.addEventListener("mouseup", released, { signal, capture: true });
  // A release outside the window is never seen; the next move with no button
  // down counts as it.
  window.addEventListener("mousemove", (e) => { if (e.buttons === 0) released(); }, { signal, capture: true });

  // ---- press ----------------------------------------------------------
  window.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || !live() || !onTheCanvas(e)) return;
    const ts = tabState();
    const m  = coords(e);
    const take = () => { e.stopImmediatePropagation(); e.preventDefault(); };   // the press is ours alone
    pending = null;
    clearPlus();

    // Draw a Line (the pencil key): the press is one end, the release the other.
    if (uiState.figures.placingLine) {
      take();
      drag = placeStart(tabId, m);
      return;
    }

    if (ts.figure.layers[ts.figure.activeLayer]?.locked) { take(); return; }
    if (centroidHit(ts, m.x, m.y)) return;

    // A weld disc with Alt held slides the weld along its line (12 December: Alt-drag is the slide; a locked weld
    // does not slide). A plain press on a weld moves its welded group with the mouse (dragGroup).
    if (e.altKey) {
      const weld = weldAt(ts, m.x, m.y, WELD_REACH);
      if (weld) {
        take();
        selectPoint(ts, weld.members[0].n);
        const boxMember = weld.members.map((mm) => pointByN(ts.figure, mm.n)).find((q) => q && q.kind === "box");
        if (weld.pinned) showWeldNotice(PINNED_WELD);
        else if (boxMember) drag = { tabId, mode: "slideBox", n: boxMember.n, from: m, pressedAt: clientSpot(e), moved: false };   // along the frame (item 39)
        else drag = { tabId, mode: "slide", n: weld.members[0].n, from: m, pressedAt: clientSpot(e), choices: lineChoices(ts, weld.members[0].n), choice: null, moved: false, layerWhenDone: null };
        redraw();
        return;
      }
    }

    // A press on a handle of the chosen layer is left to the interactor (a handle drag, which lengthens its arm)
    // before the weld disc is considered. A welded end point is a handle, so it is dragged this way.
    // A welded corner of a ticked Rectangular rectangle goes to the weld drag (below), which moves the whole rectangle.
    const heldWeld = e.altKey ? null : weldAt(ts, m.x, m.y, WELD_REACH);
    const grabLayer = heldWeld ? weldGrabMember(ts, heldWeld).layer : -1;
    const wholeWeld = grabLayer >= 0 && declaresWhole(ts.instances?.[grabLayer]) && movesAsWhole(ts, grabLayer);
    if (!e.altKey && !wholeWeld && handleAt(ts, ts.figure.activeLayer, m.x, m.y) >= 0 && ts.figure.layers[ts.figure.activeLayer]?.visible) {
      // A welded handle is selected as its weld (the press is still a drag for the interactor, which moves the handle).
      if (heldWeld) selectPoint(ts, weldGrabMember(ts, heldWeld).n);
      else if (ts.selectedPoint !== null) { ts.selectedPoint = null; redraw(); }
      return;
    }

    if (!e.altKey) {
      // A press on a spread handle (item 51) pulls the chosen wedge family apart.
      const spreadHandle = spreadHandleAt(ts, m.x, m.y);
      if (spreadHandle) {
        take();
        drag = { tabId, mode: "spread", n: -1, layer: spreadHandle.layer, startSpread: spreadOf(ts.figure.layers[spreadHandle.layer]), from: m, pressedAt: clientSpot(e), choices: [], choice: null, moved: false, layerWhenDone: null };
        redraw();
        return;
      }

      // A press on a wedge's outer side (its rest point, as Draw's slide handle) slides that wedge along its bisector.
      const wedge = wedgeAt(ts, m.x, m.y, WEDGE_REACH);
      if (wedge) {
        take();
        drag = { tabId, mode: "wedge", n: -1, layer: wedge.layer, bisector: wedge.bisector, from: m, pressedAt: clientSpot(e), choices: [], choice: null, moved: false, layerWhenDone: null };
        redraw();
        return;
      }

      // A weld disc: the welded group moves with the mouse.
      const weld = weldAt(ts, m.x, m.y, WELD_REACH);
      if (weld) {
        take();
        const grab = weldGrabMember(ts, weld);
        selectPoint(ts, grab.n);
        drag = { tabId, mode: "group", n: grab.n, layer: grab.layer, from: m, pressedAt: clientSpot(e), choices: [], choice: null, moved: false, layerWhenDone: null };
        redraw();
        return;
      }

      // A green point.
      const green = greenAt(ts, m.x, m.y, GREEN_REACH);
      if (green) {
        take();
        selectPoint(ts, green.n);
        drag = { tabId, n: green.n, from: m, pressedAt: clientSpot(e), choices: lineChoices(ts, green.n), choice: null, moved: false, layerWhenDone: green.layer };
        redraw();
        return;
      }
    }

    // A handle of the chosen layer: the interactor's.
    if (handleAt(ts, ts.figure.activeLayer, m.x, m.y) >= 0 && ts.figure.layers[ts.figure.activeLayer]?.visible) {
      if (ts.selectedPoint !== null) { ts.selectedPoint = null; redraw(); }
      return;
    }

    // A handle of another layer: choose that layer and drag in one motion.
    const other = otherLayerHandleAt(ts, m.x, m.y);
    if (other) {
      take();
      ts.selectedPoint = null;
      selectLayer(tabId, other.layer);
      pressInteractor(m.x, m.y, e.altKey);
      return;
    }

    // A nail: a click there marks it (on release).
    const nail = nearestNail(ts, m.x, m.y, hitRadius());
    if (nail) pending = { tabId, nail, from: m, pressedAt: clientSpot(e) };

    if (ts.selectedPoint !== null) { ts.selectedPoint = null; redraw(); }
  }, { signal, capture: true });

  // ---- move -----------------------------------------------------------
  window.addEventListener("mousemove", (e) => {
    if (!live()) return;
    const ts = tabState();
    const m  = coords(e);

    // A release that was never seen (the tab changed under the mouse, a dialog): a move with no button ends it.
    if (e.buttons === 0) { drag = null; pending = null; }

    if (drag && drag.tabId === tabId && drag.mode === "place") { placeMove(tabId, drag, m); return; }
    if (drag && drag.tabId === tabId && drag.mode === "group") { dragGroup(tabId, m); return; }
    if (drag && drag.tabId === tabId && drag.mode === "wedge") { dragWedge(tabId, m); return; }
    if (drag && drag.tabId === tabId && drag.mode === "spread") { dragSpread(tabId, m); return; }
    if (drag && drag.tabId === tabId && drag.mode === "slideBox") { dragAlongBox(tabId, m); return; }
    if (drag && drag.tabId === tabId) {
      if (!drag.moved) {
        // Where the press was, on the canvas as it is laid out now: a note in
        // the caption may have wrapped onto another line since the press and
        // moved the canvas down the page.
        drag.from = coords(drag.pressedAt);
        if (Math.hypot(m.x - drag.from.x, m.y - drag.from.y) < CLICK_SLOP()) return;
        drag.moved = true;
        // The line: the one that best matches the way the mouse set off.
        const best = bestStep(ts, drag.choices, m.x - drag.from.x, m.y - drag.from.y);
        drag.choice = best ? best.choice : drag.choices[0] || null;
        if (!drag.choice) { drag = null; return; }
        drag.before = structuredClone(ts.figure);
      }
      const c    = drag.choice;
      const near = nearestNailOnArm(c.arm, m.x, m.y, xformOf(ts, c.layer));
      if (near.i !== c.i) {
        if (!moveAlong(tabId, c, near.i)) showWeldNotice(REFUSED_MOVE);
        else if (drag.before) {                       // the whole drag is one step, from its first move that holds
          rememberCopy(tabId, drag.before);
          drag.before = null;
        }
        redraw();
      }
      const p = pointByN(ts.figure, drag.n);
      if (p) showPlus(p.x, p.y);                   // where the point is
      return;
    }

    // Hover: the small plus on the nail a click would mark.
    if (e.buttons !== 0 || !onTheCanvas(e)) { clearPlus(); return; }
    const overSomething =
      weldAt(ts, m.x, m.y, WELD_REACH) || greenAt(ts, m.x, m.y, GREEN_REACH) ||
      (ts.figure.layers[ts.figure.activeLayer]?.visible && handleAt(ts, ts.figure.activeLayer, m.x, m.y) >= 0) ||
      otherLayerHandleAt(ts, m.x, m.y) || centroidHit(ts, m.x, m.y);
    const nail = overSomething ? null : nearestNail(ts, m.x, m.y, hitRadius());
    if (nail) showPlus(nail.x, nail.y);
    else      clearPlus();
  }, { signal });

  // ---- release --------------------------------------------------------
  window.addEventListener("mouseup", (e) => {
    if (e.button !== 0) return;                       // another button's release does not end the drag
    if (drag && drag.tabId === tabId) {
      const done = drag;
      drag = null;
      clearPlus();
      if (done.mode === "place") { placeEnd(tabId, done, coords(e)); redraw(); return; }
      // A green point's layer becomes the chosen one (choosing it now, not at
      // the press, keeps the panel from being rebuilt mid-drag).
      const ts = tabState();
      if (ts && done.layerWhenDone !== null && ts.figure.activeLayer !== done.layerWhenDone) {
        selectLayer(tabId, done.layerWhenDone);
        selectPoint(ts, done.n);
      }
      // A spread handle moved the wedges without the Spread slider: the panel is built again, so its controls start from where the wedges are now (23 December, review).
      if (ts && done.mode === "spread" && done.moved) renderLayerPanel(tabId);
      redraw();
      return;
    }
    if (pending && pending.tabId === tabId && live()) {
      const was = pending;
      pending = null;
      const m = coords(e);
      was.from = coords(was.pressedAt);   // the canvas may have moved since the press (see the drag above)
      if (Math.hypot(m.x - was.from.x, m.y - was.from.y) < CLICK_SLOP()) {
        markNail(tabId, was.nail);
        redraw();
      }
    }
  }, { signal });

  // ---- keys -----------------------------------------------------------
  window.addEventListener("keydown", (e) => {
    if (!live()) return;
    const ts = tabState();
    if (e.key === "Escape" && uiState.figures.placingLine) { setPlacingLine(false); return; }
    if (ts.selectedPoint === null || ts.selectedPoint === undefined) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      if (deleteSelected(tabId)) redraw();
      return;
    }
    if (e.key === "Escape") {
      ts.selectedPoint = null;
      redraw();
      return;
    }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const v = arrows[e.key];
    if (!v) return;
    if (weldIsFree(ts, ts.selectedPoint)) return;   // an end-to-end join: the interactor nudges its handle
    e.preventDefault();
    stepSelected(tabId, v[0], v[1], e.shiftKey ? SHIFT_STEPS() : 1);
    redraw();
  }, { signal });

  // ---- right-click: weld ------------------------------------------------
  window.addEventListener("contextmenu", (e) => {
    if (!live() || !onTheCanvas(e)) return;
    e.preventDefault();                          // no browser menu over the canvas
    // Ctrl+right-click ticks or unticks See points (Barry, 7 December); it
    // never welds.
    if (e.ctrlKey) {
      setSeePoints(tabId, !tabState().seePoints);
      return;
    }
    const m = coords(e);
    const result = weldAtClick(tabId, m.x, m.y, Math.max(hitRadius(), RIGHT_CLICK_REACH));
    showWeldNotice(result.message);
    redraw();
  }, { signal });

} // end activateFigureInput


/* deactivateFigureInput: removes every listener with one abort, and the plus. */
export function deactivateFigureInput() {
  if (controller) {
    controller.abort();
    controller = null;
  }
  clearPlus();
} // end deactivateFigureInput

// end figurePointer.js
