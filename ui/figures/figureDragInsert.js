/* ui/figures/figureDragInsert.js
   ============================================================
   Figures Tab -- drag a Line or a Parabola onto the figure (worklist 107)
   ============================================================
   Role:
     A press on the Line or Parabola button, dragged onto the canvas,
     adds the object there and moves it with the mouse: a Line by its
     middle, a Parabola by the corner where its two arms join. While it
     moves, an end point or midpoint of it that comes within the weld
     snap radius of one on another object snaps onto it (the dashed
     ring shows where), and the release welds it. A release off the
     canvas, or Esc, takes the object out again. The whole drag, welds
     included, is one undo step. A click on the button still inserts
     the object at its usual place (figuresNav.js).

     A Parabola's points here are the two outer ends and the corner
     (its "midpoint"), not the middle of each arm.

   Exports:
     dragFromButton(button, tabId, key)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { applyTransform } from "/draw/drawTransform.js";
import { insertLayer } from "./figureLayers.js";
import { redrawFigure } from "./figureDraw.js";
import { weldHandleDrop } from "./figureWelds.js";
import { rememberForUndo, holdUndo, undoFigure } from "./figureUndo.js";
import { showWeldNotice, coords, onTheCanvas } from "./figurePointer.js";

// A press that moves less than this, in page pixels, is a click.
const CLICK = 5;

// Each object's own snapping points (handle numbers), the one it is carried by first.
const OWN = { drawLine: [2, 0, 1], parabola: [1, 0, 4] };

// A Parabola's handles that are the middle of one arm: nothing snaps to them.
const ARM_MIDDLES = [2, 5];


/* addCarried: inserts the object for a drag; a Parabola with its corner joined. */
function addCarried(tabId, key) {
  const tabState = uiState.figures.tabs[tabId];
  rememberForUndo(tabId);                       // one undo step for the whole drag
  holdUndo(tabId, () => {
    insertLayer(tabId, key);
    if (key !== "parabola") return;
    // Joined far from everything, so the corner cannot catch another object's handle.
    const index = tabState.figure.layers.length - 1;
    tabState.figure.layers[index].transform.tx = 1e6;
    weldHandleDrop(tabId, index, 1, "drag insert");
  });
  return tabState.figure.layers.length - 1;
} // end addCarried


/* targets: the points of the other objects the carried one can snap to, in canvas pixels. */
function targets(tabState, carried) {
  const out = [];
  tabState.figure.layers.forEach((layer, li) => {
    const instance = tabState.instances[li];
    if (li === carried || !layer.visible || layer.deleted || layer.role === "guide" || instance?.alignmentGrid) return;
    (instance?.params?.points || []).forEach((point, h) => {
      if (layer.id === "parabola" && ARM_MIDDLES.includes(h)) return;
      out.push(applyTransform(layer.transform || null, point));
    });
  });
  return out;
} // end targets


/* carry: moves the object to the mouse, then onto the nearest target in reach. */
function carry(tabId, drag, at) {
  const tabState = uiState.figures.tabs[tabId];
  const layer    = tabState.figure.layers[drag.layer];
  const points   = tabState.instances[drag.layer].params.points;
  const own      = OWN[drag.key];

  layer.transform.tx = at.x - points[own[0]].x;
  layer.transform.ty = at.y - points[own[0]].y;

  let best = null, bestD = uiState.figures.snapRadius;
  const others = targets(tabState, drag.layer);
  for (const h of own) {
    const p = applyTransform(layer.transform, points[h]);
    for (const t of others) {
      const d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d <= bestD) { bestD = d; best = { h, spot: t, dx: t.x - p.x, dy: t.y - p.y }; }
    }
  }
  if (best) { layer.transform.tx += best.dx; layer.transform.ty += best.dy; }

  tabState.weldRing = best ? { x: best.spot.x, y: best.spot.y } : null;
  redrawFigure(tabId);
} // end carry


/* release: welds every point of the object that is sitting on a target. */
function release(tabId, drag) {
  const tabState = uiState.figures.tabs[tabId];
  const layer    = tabState.figure.layers[drag.layer];
  const points   = tabState.instances[drag.layer].params.points;
  const others   = targets(tabState, drag.layer);
  const messages = [];
  tabState.weldRing = null;
  holdUndo(tabId, () => {
    for (const h of OWN[drag.key]) {
      const p = applyTransform(layer.transform, points[h]);
      if (!others.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < 0.01)) continue;
      const result = weldHandleDrop(tabId, drag.layer, h);
      if (result) messages.push(result.message);
    }
  });
  if (messages.length) showWeldNotice([...new Set(messages)].join(" "));
  redrawFigure(tabId);
} // end release


/* dragFromButton: arms button so that a drag from it places the object key. */
export function dragFromButton(button, tabId, key) {
  let dragged = false;                          // the click that may follow a drag is not an insert

  button.addEventListener("click", (e) => {
    if (dragged) e.stopImmediatePropagation();
    dragged = false;
  }, { capture: true });

  button.addEventListener("mousedown", (down) => {
    if (down.button !== 0) return;
    down.preventDefault();                      // no text selection while dragging
    dragged = false;
    let drag = null;
    const watch = new AbortController();

    const end = (at) => {
      watch.abort();
      if (!drag) return;
      if (at && onTheCanvas(at)) release(tabId, drag);
      else {
        uiState.figures.tabs[tabId].weldRing = null;
        undoFigure(tabId);
      }
    };

    window.addEventListener("mousemove", (e) => {
      if (!dragged && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < CLICK) return;
      dragged = true;
      if (e.buttons === 0) { end(null); return; }   // the release was never seen
      if (!drag) {
        if (!onTheCanvas(e)) return;
        drag = { key, layer: addCarried(tabId, key) };
      }
      carry(tabId, drag, coords(e));
    }, { signal: watch.signal });

    window.addEventListener("mouseup", (e) => { if (e.button === 0) end(e); }, { signal: watch.signal });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") end(null); }, { signal: watch.signal });
  });
} // end dragFromButton
