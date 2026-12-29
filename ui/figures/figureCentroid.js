/* figureCentroid.js
   ============================================================
   Figures Tab -- Centroid, Bounding Box and Rotation (Phase 7b)
   ============================================================
   Role:
     Moves and turns a whole layer. The active layer shows a small diamond
     at its centroid. Drag the diamond to move the layer. Click it to select
     it: a padded bounding box appears with one round rotation handle on a
     stem above the top edge. Drag that handle to turn the layer about the
     centroid. With the diamond selected the arrow keys move the layer 1 px
     (10 with Shift).

     Nothing in the object changes. Moving or turning only edits the
     layer's transform (layer.transform = { angle, tx, ty }, see
     draw/drawTransform.js); the object keeps drawing in its own coordinates
     and drawLine maps them. So a handle, a stitch count, a slider all keep
     meaning what they meant.

   Where things come from:
     bounds    drawLine notes every end it draws into drawState.bounds while
               a layer draws; redrawFigure keeps the result in
               instance.bounds (object space, before the transform).
     centroid  the center of those bounds. (The center of the bounding box,
               not an average of the points: it is cheap, steady while the
               shape is edited, and the same for every object.)
     box       the bounds grown by BOX_PAD() on every side, turned by the
               layer's angle.

   Rules:
     * Only the active layer has a centroid, and only while it is visible.
       Show All (preview) and final mode hide it.
     * A press on the centroid or the rotation handle wins over an object
       handle, a green point or a weld under it (centroidHit; the
       interactor and figurePointer.js ask).
     * Selecting a layer, hiding it, or selecting a green point deselects.
       The selection is tabState.centroidSelected (not saved).
     * Resizing (S41, 7 December): while the diamond is selected, each
       corner of the box has a small square. Drag one and the layer
       grows or shrinks about its centroid, keeping its proportions, by
       how far the mouse is from the centroid now against at the press.
       It is a scale in the layer's transform, so the object itself is
       untouched; welded partners follow as for a move or a turn.
     * Stretching (TP1, 9 December): each side of the box has a small
       square at its middle. Drag one and the layer stretches along the
       direction from the centroid to that side, by how far the mouse is
       along it now against at the press; across it nothing changes. A
       turned layer stretches along its own turned sides. A stretched
       layer's transform keeps all four numbers (m, drawTransform.js),
       circles draw as ellipses, and welded partners follow as for any
       other change.
     * A set of layers (TP1): Ctrl+click a layer's number to add it to the
       chosen layer, or take it out again (tabState.groupLayers, view
       state, not saved; choosing a layer with a plain click empties it).
       Then the diamond, box and squares are those of the whole set: the
       box is square to the canvas around all of them, and a move, turn,
       resize or stretch is one map of the canvas given to every layer of
       the set (mapTransform), so welds among them stay met. Welds to
       layers outside the set follow as usual.
     * A sealed template (a single layer or a group of layers) and an inserted figure (a container) show the
       diamond and the box too (22 December), but take only a move (the diamond, the arrow keys) and a turn (the
       handle on the stem): no corner squares and no side squares are drawn or grabbed. Size stays with the Scale
       slider. A sealed template group is moved and turned whole, every layer of it by one map, so its welds stay met.
     * Not built: snapping the angle with Shift.

   The drawing goes on the "bbox" overlay canvas, which is otherwise
   unused in Figures. The mouse is read from window, like interactor.js, so
   an object with no handles still works.

   Welds (Phase 8): moving or turning a layer moves its welded points, so
   applyMap() below takes a snapshot of them first and lets their
   partners follow afterwards (figureWeldMove.js). A turn is handed to the
   partners as a plain shift of each point, which is exact for the points
   themselves but means a welded partner is shifted, not turned.

   Mouse button: only the left button starts a move or turn (fixed
   2026-10-31, Phase 8 next pass; a right-press on the diamond used to
   start a move, the same bug fixed earlier in interactor.js and
   figurePointer.js).

   A worked example of a turn: the diamond is at (300, 300), the press
   on the rotation handle at (300, 250), straight above it, so
   angle0 = atan2(-50, 0) = -90 degrees. The mouse moves to (350, 300),
   straight right: now = atan2(0, 50) = 0 degrees. The layer is turned
   by now - angle0 = +90 degrees about (300, 300): a quarter turn
   clockwise on screen.

   Exports:
     activateCentroid(tabId, redraw)
     deactivateCentroid()
     centroidHit(tabState, x, y)
     drawCentroid(tabState)
     groupMembers(tabState)       the chosen layer and any added with Ctrl+click
     centreOfLayers(tabState, members)   the centre of the box around those layers, canvas pixels
     toggleGroupLayer(tabId, i)   adds layer i to the set, or takes it out
     markFreshTemplate(tabState, group)   notes a just-inserted template group, which shows a faint dashed box (item 41)
     mapLayers(tabId, starts, map, redraw)   one canvas map given to several layers
     anySealed(ts)
   ============================================================ */

import { canvasLayerManager } from "/ui/canvasLayerManager.js";
import { uiState }            from "/ui/uiState.js";
import { refreshInteractor }  from "/ui/interactor.js";
import { drawState }          from "/draw/drawState.js";
import {
  newTransform,
  applyTransform,
  mapTransform,
  mapAbout,
  stretchMap
} from "/draw/drawTransform.js";
import { snapshotWeldMembers, startStep, followOrStop } from "./figureWeldMove.js";
import { shapeOf, carryRigidPartners } from "./figureRigidCarry.js";
import { showWeldNotice } from "./figurePointer.js";
import { handleLandingTarget, weldHandleDrop } from "./figureWelds.js";
import { drawWeldMarks, WELD_DISC_RADIUS } from "./figureWeldMarks.js";
import { chainAfterWeld } from "./figureChain.js";
import { rememberForUndo } from "./figureUndo.js";
import { midpoint } from "/draw/drawUtilities.js";
// figureDraw.js imports this file too; redrawFigure is only used inside a
// function body, after every module has loaded, so the loop is harmless.
import { redrawFigure } from "./figureDraw.js";
import { setting } from "/ui/settings.js";
import { isTemplateLayer, groupOf } from "./figureModel.js";
import { guidesFollowing, withFamilyOfGuide } from "./figureWedges.js";
import { selectLayer } from "./figureLayers.js";
import { editorOnScreen } from "./figureHost.js";

const BOX_PAD     = () => setting("boxPad");     // box margin around the bounds, canvas pixels  // Utilities > Settings (S11); default 6
const STEM        = () => setting("rotationStem");    // from the box's top edge up to the rotation handle  // Utilities > Settings (S11); default 26
const DIAMOND     = () => setting("centroidSize");     // half-size of the centroid diamond  // Utilities > Settings (S11); default 7
const HANDLE_R    = () => setting("rotationHandle");     // radius of the rotation handle  // Utilities > Settings (S11); default 6
const CORNER      = () => setting("cornerSquare");     // half-size of a corner's resize square (S41)  // Utilities > Settings (S11); default 4
const CORNER_REACH = () => setting("cornerGrab");    // its grab range: small, so a handle at the corner of the bounds (a Line's end, 8.5 px away) still wins  // Utilities > Settings (S11); default 6
const MIN_SIZE    = 0.05;  // a resize never shrinks a layer to nothing
const HIT_RADIUS  = () => setting("centroidGrab");     // grab range of the diamond and of the handle  // Utilities > Settings (S11); default 9
const NUDGE       = () => setting("nudge");     // arrow key step; Shift makes it 10  // Utilities > Settings (S11); default 1
const NUDGE_SHIFT = () => setting("nudgeShift");  // Utilities > Settings (S11); default 10
const COLOR       = "#1565c0";
const COLOR_ON    = "#FE8A18";   // selected (same orange as an active handle)

let controller = null;   // AbortController of the active listeners


/* ------------------------------------------------------------
   groupMembers(tabState) -> [layer index, ...]
   The layers the box acts on: the chosen layer first, then any added to
   it with Ctrl+click (TP1), leaving out deleted, hidden or locked ones.
   ------------------------------------------------------------ */
export function groupMembers(ts) {

  const figure = ts?.figure;
  if (!figure) return [];
  const usable = (i) => {
    const layer = figure.layers[i];
    return layer && !layer.deleted && !layer.locked && layer.visible;
  };
  const list = [figure.activeLayer, ...(ts.groupLayers || [])];
  // Item 6 (13 December): a template that is chosen takes the objects welded to it with it, so resizing,
  // turning or moving the template changes them to match. Found through welds, directly or through others.
  const chosen = figure.layers[figure.activeLayer];
  if (chosen && isTemplateLayer(chosen)) list.push(...welded(figure, figure.activeLayer));
  // A sealed template moves and turns as one unit with the other layers of its group (22 December).
  if (chosen && isTemplateLayer(chosen) && chosen.sealed) list.push(...groupOf(figure, figure.activeLayer));
  return [...new Set(list)].filter(usable);

} // end groupMembers


// anySealed(ts): true when a layer of the chosen group is sealed (16 December), or is a container
// (sealed from outside, 17 December). Such a layer takes a move and a turn only (22 December), so its
// corner and side squares are not drawn and not hit; its size is the Scale slider's.
export function anySealed(ts) {
  return groupMembers(ts).some((i) => ts.figure.layers[i]?.sealed || ts.figure.layers[i]?.kind === "container");
} // end anySealed

/* welded(figure, index): the layers joined to layer index by welds, directly or through other layers (not index). */
function welded(figure, index) {
  const found = new Set();
  const todo  = [index];
  while (todo.length) {
    const li = todo.shift();
    for (const w of figure.welds || []) {
      const layers = w.members.map((m) => m.layer);
      if (!layers.includes(li)) continue;
      for (const other of layers) {
        if (other !== index && !found.has(other)) { found.add(other); todo.push(other); }
      }
    }
  }
  return [...found];
} // end welded


/* toggleGroupLayer(tabId, i): Ctrl+click on layer i's number (figureLayerPanel.js).
   The chosen layer itself is never taken out. */
export function toggleGroupLayer(tabId, i) {

  const ts = uiState.figures.tabs[tabId];
  if (!ts?.figure || i === ts.figure.activeLayer) return;
  // A template changes only while it is the chosen layer (TP4), so it never joins a set.
  if (isTemplateLayer(ts.figure.layers[i])) return;
  const set = new Set(ts.groupLayers || []);
  if (set.has(i)) set.delete(i); else set.add(i);
  ts.groupLayers = [...set];
  ts.centroidSelected = ts.groupLayers.length > 0;   // a set shows its box at once
  drawCentroid(ts);

} // end toggleGroupLayer


/* ============================================================
   Fresh templates (item 41, Barry 22 December)
   ------------------------------------------------------------
   A template just inserted shows a faint dashed box around it, like a container's. It is manipulated like one:
   a press on the box chooses the template, then the diamond, box and handle move and turn it. The box goes once a
   change occurs to any object in it (a handle dragged, a slider, a weld, a green point, a deletion): the template's
   signature, kept in tabState.freshTemplates when it was inserted, no longer matches. Moving, turning or sizing the
   whole template is not a change (the transform is left out of the signature). Undo brings the box back, since the
   signature matches again. The notes are view state and are not saved.
   ============================================================ */
export function markFreshTemplate(ts, group) {
  ts.freshTemplates = ts.freshTemplates || {};
  ts.freshTemplates[group] = templateSignature(ts.figure, group);
  drawCentroid(ts);
} // end markFreshTemplate


/* templateSignature: the template group's layers (without their transforms), the points on them and the welds that
   touch them, as one string. */
function templateSignature(figure, group) {
  const members = figure.layers.map((l, i) => i).filter((i) => figure.layers[i].group === group);
  const layers  = members.map((i) => {
    const { transform, ...rest } = figure.layers[i];
    return rest;
  });
  // A point's x and y (and dx, dy) are where it is on the canvas: they follow a move or a turn, so they are left out.
  const points = (figure.points || []).filter((p) => members.includes(p.layer)).map((p) => {
    const { x, y, dx, dy, ...rest } = p;
    return rest;
  });
  const welds  = (figure.welds || []).filter((w) => w.members.some((m) => members.includes(m.layer)));
  return JSON.stringify({ layers, points, welds });
} // end templateSignature


/* freshBoxes: the faint boxes to show now: one per fresh template group still unchanged, as { group, corners } in canvas pixels. */
function freshBoxes(ts) {
  const figure = ts.figure;
  const found  = [];
  if (!figure || ts.preview || drawState.final) return found;
  for (const [key, signature] of Object.entries(ts.freshTemplates || {})) {
    const group   = Number(key);
    const members = figure.layers.map((l, i) => i).filter((i) => figure.layers[i].group === group && !figure.layers[i].deleted && figure.layers[i].visible);
    if (!members.length || templateSignature(figure, group) !== signature) continue;
    const drawn = members.filter((i) => ts.instances?.[i]?.bounds && isFinite(ts.instances[i].bounds.minX));
    if (!drawn.length) continue;
    const all = canvasBoundsOf(ts, drawn);
    const x0 = all.minX - BOX_PAD(), x1 = all.maxX + BOX_PAD();
    const y0 = all.minY - BOX_PAD(), y1 = all.maxY + BOX_PAD();
    found.push({ group, first: members[0], corners: [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }] });
  }
  return found;
} // end freshBoxes


/* freshBoxAt: the fresh template whose box outline is within reach of (x, y), or null. */
function freshBoxAt(ts, x, y) {
  for (const box of freshBoxes(ts)) {
    const near = box.corners.some((p, k) => {
      const q  = box.corners[(k + 1) % 4];
      const dx = q.x - p.x, dy = q.y - p.y;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - p.x) * dx + (y - p.y) * dy) / len2));
      return Math.hypot(p.x + t * dx - x, p.y + t * dy - y) < CORNER_REACH();
    });
    if (near) return box;
  }
  return null;
} // end freshBoxAt


/* ------------------------------------------------------------
   geometry(tabState)
   Where everything is, in canvas pixels, or null when there is no
   centroid right now (no layer, hidden, nothing drawn, Show All).
   Returns { center, corners[4], sides[4], stemFrom, handle }.
   corners go round from the top left; sides[k] is the middle of the side
   from corners[k] to corners[k + 1] (top, right, bottom, left).
   ------------------------------------------------------------ */
function geometry(ts) {

  if (!ts || !ts.figure || ts.preview || drawState.final) return null;

  const figure  = ts.figure;
  const members = groupMembers(ts).filter((i) => {
    const b = ts.instances?.[i]?.bounds;
    return b && isFinite(b.minX);
  });
  if (!members.length || members[0] !== figure.activeLayer) return null;

  if (members.length === 1) {
    // One layer: everything is worked out in object space (where the
    // bounds are), then each spot is sent to the canvas through the layer's
    // transform. That is why the box turns with the layer instead of
    // staying square to the screen.
    const b  = ts.instances[members[0]].bounds;
    const t  = figure.layers[members[0]].transform || null;
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    const size = t?.scale || 1;                    // the margin and stem keep their canvas size on a resized layer
    const pad  = BOX_PAD() / size;
    const x0 = b.minX - pad, x1 = b.maxX + pad;
    const y0 = b.minY - pad, y1 = b.maxY + pad;
    return finish(applyTransform(t, { x: cx, y: cy }), [
      applyTransform(t, { x: x0, y: y0 }),
      applyTransform(t, { x: x1, y: y0 }),
      applyTransform(t, { x: x1, y: y1 }),
      applyTransform(t, { x: x0, y: y1 })
    ], applyTransform(t, { x: cx, y: y0 }), applyTransform(t, { x: cx, y: y0 - STEM() / size }));
  }

  // A set of layers: a box square to the canvas around every member's
  // turned box.
  const all = canvasBoundsOf(ts, members);
  const x0 = all.minX - BOX_PAD(), x1 = all.maxX + BOX_PAD();
  const y0 = all.minY - BOX_PAD(), y1 = all.maxY + BOX_PAD();
  const cx = (x0 + x1) / 2;
  const sealed = members.some((i) => figure.layers[i].sealed || figure.layers[i].kind === "container");
  return finish(sealed ? centreOfLayers(ts, members) : { x: cx, y: (y0 + y1) / 2 },   // a sealed group turns about the sliders' centre
                [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }],
                { x: cx, y: y0 }, { x: cx, y: y0 - STEM() });

} // end geometry


/* canvasBoundsOf(ts, members): the box, square to the canvas, around the turned bounds of every layer in members. */
function canvasBoundsOf(ts, members) {
  const all = newBoundsBox();
  for (const i of members) {
    const b = ts.instances[i].bounds;
    const t = ts.figure.layers[i].transform || null;
    for (const p of [{ x: b.minX, y: b.minY }, { x: b.maxX, y: b.minY },
                     { x: b.maxX, y: b.maxY }, { x: b.minX, y: b.maxY }]) {
      const q = applyTransform(t, p);
      all.minX = Math.min(all.minX, q.x); all.maxX = Math.max(all.maxX, q.x);
      all.minY = Math.min(all.minY, q.y); all.maxY = Math.max(all.maxY, q.y);
    }
  }
  return all;
} // end canvasBoundsOf


/* centreOfLayers(ts, members): the centre of a set of layers in canvas pixels: the average of the layers' own
   centroids (each as the diamond of a single layer shows it). A move, a turn or a resize of the whole set leaves
   this point where the map puts it, so turning a group about it does not make the group wander (the centre of
   the box around it would, as the box changes shape while it turns). The diamond of a sealed group and the
   sliders of a template group use it. Null when none of the layers has been drawn yet. */
export function centreOfLayers(ts, members) {
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (const i of members) {
    const b = ts.instances?.[i]?.bounds;
    if (!b || !isFinite(b.minX)) continue;
    const c = applyTransform(ts.figure.layers[i].transform || null, { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 });
    sumX += c.x;
    sumY += c.y;
    count++;
  }
  return count ? { x: sumX / count, y: sumY / count } : null;
} // end centreOfLayers


// An empty box for growing (as newBounds in drawTransform.js).
function newBoundsBox() {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
} // end newBoundsBox

// finish: the geometry object, with the middles of the four sides added.
function finish(center, corners, stemFrom, handle) {
  const sides = corners.map((p, k) => {
    return midpoint(p, corners[(k + 1) % 4]);
  });
  return { center, corners, sides, stemFrom, handle };
} // end finish


/* sideAt: the index of the side square within reach of (x, y), or -1 (TP1). */
function sideAt(g, x, y) {
  return g.sides.findIndex((p) => Math.hypot(p.x - x, p.y - y) < CORNER_REACH());
} // end sideAt


/* cornerAt: the index of the box corner within reach of (x, y), or -1. */
function cornerAt(g, x, y) {
  return g.corners.findIndex((p) => Math.hypot(p.x - x, p.y - y) < CORNER_REACH());
} // end cornerAt


/* resizeCursor(dx, dy): the CSS resize cursor for a box corner or side in the direction (dx, dy) from the centroid, in
   canvas pixels (y points down): ew, nwse, ns or nesw by the direction's angle modulo 180 degrees. */
function resizeCursor(dx, dy) {
  const degrees = ((Math.atan2(dy, dx) * 180 / Math.PI) % 180 + 180) % 180;
  if (degrees < 22.5 || degrees >= 157.5) return "ew-resize";
  if (degrees < 67.5)  return "nwse-resize";
  if (degrees < 112.5) return "ns-resize";
  return "nesw-resize";
} // end resizeCursor


/* boxCursorAt(ts, x, y): the cursor for a press at canvas point (x, y) on the selected layer's box: a resize cursor
   over a corner or a side square, or null. Offered only where the press is: the box is selected, the layer is not a
   sealed template, and the rotation handle (which outranks them) is not under the mouse. */
export function boxCursorAt(ts, x, y) {
  const g = geometry(ts);
  if (!g || !ts.centroidSelected || anySealed(ts)) return null;
  if (Math.hypot(g.handle.x - x, g.handle.y - y) < HIT_RADIUS()) return null;
  const corner = cornerAt(g, x, y);
  if (corner >= 0) return resizeCursor(g.corners[corner].x - g.center.x, g.corners[corner].y - g.center.y);
  const side = sideAt(g, x, y);
  if (side >= 0) return resizeCursor(g.sides[side].x - g.center.x, g.sides[side].y - g.center.y);
  return null;
} // end boxCursorAt


/* ============================================================
   centroidHit(tabState, x, y)
   ------------------------------------------------------------
   True when canvas point (x, y) is on the diamond, or on the rotation
   handle while the diamond is selected.
   ============================================================ */
export function centroidHit(ts, x, y) {

  const g = geometry(ts);
  if (!g) return false;

  if (Math.hypot(g.center.x - x, g.center.y - y) < HIT_RADIUS()) return true;
  if (!ts.centroidSelected) return false;
  if (Math.hypot(g.handle.x - x, g.handle.y - y) < HIT_RADIUS()) return true;
  if (anySealed(ts)) return false;       // a sealed template or a container has no squares: no resize, no stretch (22 December)
  return cornerAt(g, x, y) >= 0 || sideAt(g, x, y) >= 0;

} // end centroidHit


/* ============================================================
   drawCentroid(tabState)
   ------------------------------------------------------------
   Clears the overlay and draws the diamond (and, when selected, the box,
   stem and rotation handle) of the active layer.
   ============================================================ */
export function drawCentroid(ts) {

  const canvas = canvasLayerManager.get("bbox");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, canvas.width, canvas.height);

  c.save();                              // faint dashed boxes of untouched templates (item 41)
  c.strokeStyle = COLOR;
  c.globalAlpha = 0.35;
  c.lineWidth   = 1;
  c.setLineDash([3, 5]);
  for (const box of freshBoxes(ts)) {
    c.beginPath();
    box.corners.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
    c.closePath();
    c.stroke();
  }
  c.restore();

  const g = geometry(ts);
  if (!g) return;

  const on = !!ts.centroidSelected;

  if (on) {
    c.save();
    c.strokeStyle = COLOR;
    c.lineWidth   = 1;
    c.setLineDash([5, 4]);
    c.beginPath();
    g.corners.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
    c.closePath();
    c.stroke();
    c.setLineDash([]);

    c.beginPath();                       // stem
    c.moveTo(g.stemFrom.x, g.stemFrom.y);
    c.lineTo(g.handle.x, g.handle.y);
    c.stroke();

    // A sealed template or a container has no squares at all (22 December): its size is the Scale slider's.
    const squares = anySealed(ts) ? [] : [...g.corners, ...g.sides];
    for (const p of squares) {   // resize squares (S41) and stretch squares (TP1)
      c.fillStyle = "white";
      c.fillRect(p.x - CORNER(), p.y - CORNER(), CORNER() * 2, CORNER() * 2);
      c.lineWidth = 1.5;
      c.strokeRect(p.x - CORNER(), p.y - CORNER(), CORNER() * 2, CORNER() * 2);
    }
    c.lineWidth = 1;

    c.beginPath();                       // rotation handle
    c.arc(g.handle.x, g.handle.y, HANDLE_R(), 0, Math.PI * 2);
    c.fillStyle = "white";
    c.fill();
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  c.save();                              // the diamond, always
  c.beginPath();
  c.moveTo(g.center.x,           g.center.y - DIAMOND());
  c.lineTo(g.center.x + DIAMOND(), g.center.y);
  c.lineTo(g.center.x,           g.center.y + DIAMOND());
  c.lineTo(g.center.x - DIAMOND(), g.center.y);
  c.closePath();
  c.fillStyle   = on ? COLOR_ON : COLOR;
  c.fill();
  c.strokeStyle = "white";
  c.lineWidth   = 1.5;
  c.stroke();
  c.restore();

  // A weld at the centroid shows over the diamond: its disc is drawn again on this layer (27 December).
  drawWeldMarks(ts, c, { x: g.center.x, y: g.center.y, r: DIAMOND() + WELD_DISC_RADIUS() });

} // end drawCentroid


/* ============================================================
   mapLayers(tabId, starts, map, redraw)
   ------------------------------------------------------------
   Gives every layer in starts (a Map: layer index -> its transform at
   the start of the drag) the canvas map, without replacing the layer
   objects, so everything holding a layer sees it (TP1). Phase 8: the
   layers' welded points are snapshotted first, then let follow once
   redraw() has moved everything and refreshed the points; a weld
   outside the set that would come apart stops the step (D1). Returns
   the stop message, or "".
   ============================================================ */
export function mapLayers(tabId, starts, map, redraw = () => redrawFigure(tabId)) {

  const ts = uiState.figures.tabs[tabId];
  const layers = [...starts.keys()];
  rememberForUndo(tabId, "transform:" + layers.join(","));   // a drag or a run of arrow presses is one undo step
  const snapshot = snapshotWeldMembers(ts.figure, layers);
  const before   = shapeOf(ts, layers);     // to tell a move of the whole object from a stretch
  const start    = startStep(ts.figure);   // put back if a weld would come apart (D1, 8 December)
  for (const [i, from] of starts) {
    const layer = ts.figure.layers[i];
    if (!layer.transform) layer.transform = newTransform();
    const t = mapTransform(map, from);
    if (!t.m) delete layer.transform.m;               // a stretch taken back off
    if (t.scale === undefined) delete layer.transform.scale;
    Object.assign(layer.transform, t);
  }
  redraw();
  carryRigidPartners(ts, layers, snapshot, before);   // a partner held at two spots gets the same move
  refreshInteractor();
  const stopped = followOrStop(tabId, layers.length === 1 ? layers[0] : layers, snapshot, start);
  if (stopped) { refreshInteractor(); showWeldNotice(stopped); }
  return stopped;

} // end mapLayers


/* dropWeld(tabId, layers, redraw): the layers were moved whole and let go. If a handle of one now lies near another
   layer's handle, the layers are moved the last few pixels so the two sit exactly together, and the handles are welded as a
   dragged handle dropped there is welded (weldHandleDrop). The ring that showed the target is taken off. */
function dropWeld(tabId, layers, redraw) {
  const ts = uiState.figures.tabs[tabId];
  const hadRing = !!ts.weldRing;
  ts.weldRing = null;
  const landing = handleLandingTarget(tabId, layers);
  if (!landing) { if (hadRing) redraw(); return; }
  const starts = new Map(layers.map((i) => [i, { ...(ts.figure.layers[i].transform || newTransform()) }]));
  mapLayers(tabId, starts, { a: 1, b: 0, c: 0, d: 1, e: landing.dx, f: landing.dy }, redraw);
  const result = weldHandleDrop(tabId, landing.layer, landing.h, "centroid move");
  redraw();
  if (result) { showWeldNotice(result.message); chainAfterWeld(tabId, landing.layer); }
} // end dropWeld


/* ============================================================
   activateCentroid(tabId, redraw)
   ------------------------------------------------------------
   Starts listening. redraw() redraws the whole figure (which also redraws
   the guides). Replaces any earlier activation.
   ============================================================ */
export function activateCentroid(tabId, redraw) {

  deactivateCentroid();

  controller = new AbortController();
  const { signal } = controller;

  const tabState = () => uiState.figures.tabs[tabId];

  // Only while this figure is the one on screen.
  const live = () =>
    editorOnScreen(tabId) &&
    !!tabState()?.figure;

  const coords = (e) => {
    const main = window.drawCanvas;
    const rect = main.getBoundingClientRect();
    return {
      x:  (e.clientX - rect.left) * (main.width  / rect.width),
      y:  (e.clientY - rect.top)  * (main.height / rect.height),
      in: e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top  && e.clientY <= rect.bottom
    };
  };

  // The layers being moved, turned, resized or stretched: the chosen one,
  // and any added to it (TP1).
  // A guide that follows a wedge family moves with it, without counting toward the box or the centroid;
  // and the family moves with its guide when the guide is the one chosen.
  const startsOf = (ts) => {
    const members = withFamilyOfGuide(ts.figure, groupMembers(ts));
    return new Map([...members, ...guidesFollowing(ts.figure, members)].map((i) =>
      [i, { ...(ts.figure.layers[i].transform || newTransform()) }]));
  };

  const applyMap = (ts, starts, map) => mapLayers(tabId, starts, map, redraw);

  const moveMap = (dx, dy) => ({ a: 1, b: 0, c: 0, d: 1, e: dx, f: dy });

  let drag = null;   // { kind: "move"|"turn"|"size"|"stretch", from, starts, center, angle0, d0, axis }

  // Every move is computed from where the drag STARTED (drag.starts and
  // drag.from), not from the previous mouse position. Small rounding
  // errors therefore never pile up over a long drag.
  //
  // Press order of precedence: the rotation handle (only while
  // selected), a corner, a side, then the diamond, then anywhere else on
  // the canvas, which deselects.
  window.addEventListener("mousedown", (e) => {
    // Left button only, like the interactor and the points-mode handlers:
    // a right-press on the diamond must not start a move.
    if (e.button !== 0) return;
    if (!live()) return;
    const ts = tabState();
    const m  = coords(e);
    const g  = geometry(ts);
    // A press on an untouched template's faint box chooses the template (item 41); its diamond and box then work.
    if (!(g && Math.hypot(g.center.x - m.x, g.center.y - m.y) < HIT_RADIUS())) {
      const fresh = freshBoxAt(ts, m.x, m.y);
      if (fresh) {
        selectLayer(tabId, fresh.first);
        ts.centroidSelected = true;
        drawCentroid(ts);
        return;
      }
    }
    const sealed = anySealed(ts);   // a sealed template or a container moves and turns, and takes no size or stretch (22 December)

    if (g && ts.centroidSelected &&
        Math.hypot(g.handle.x - m.x, g.handle.y - m.y) < HIT_RADIUS()) {
      drag = {
        kind:   "turn",
        starts: startsOf(ts),
        center: g.center,
        angle0: Math.atan2(m.y - g.center.y, m.x - g.center.x)
      };
      return;
    }

    // A corner of the box (S41): the layer is resized by the ratio of the
    // mouse's distance from the centroid now to its distance at the press.
    if (g && !sealed && ts.centroidSelected && cornerAt(g, m.x, m.y) >= 0) {
      const center = g.center;
      const starts = startsOf(ts);
      drag = {
        kind:   "size",
        starts,
        center,
        d0:     Math.max(1, Math.hypot(m.x - center.x, m.y - center.y))
      };
      return;
    }

    // A side of the box (TP1): a stretch along the direction from the
    // centroid to that side's middle, by the ratio of how far the mouse is
    // along that direction now to how far it was at the press.
    // A sealed template takes no stretch (16 December): its sides are not offered.
    const k = g && ts.centroidSelected && !sealed ? sideAt(g, m.x, m.y) : -1;
    if (k >= 0) {
      const sx = g.sides[k].x - g.center.x, sy = g.sides[k].y - g.center.y;
      const len = Math.max(1e-9, Math.hypot(sx, sy));
      const axis = { x: sx / len, y: sy / len };
      drag = {
        kind:   "stretch",
        starts: startsOf(ts),
        center: g.center,
        axis,
        d0:     Math.max(1, (m.x - g.center.x) * axis.x + (m.y - g.center.y) * axis.y)
      };
      return;
    }

    if (g && Math.hypot(g.center.x - m.x, g.center.y - m.y) < HIT_RADIUS()) {
      drag = {
        kind:   "move",
        from:   m,
        starts: startsOf(ts)
      };
      if (!ts.centroidSelected) {
        ts.centroidSelected = true;
        drawCentroid(ts);
      }
      return;
    }

    // A press anywhere else on the canvas deselects.
    if (m.in && ts.centroidSelected) {
      ts.centroidSelected = false;
      drawCentroid(ts);
    }
  }, { signal });

  window.addEventListener("mousemove", (e) => {
    if (!drag || !live()) return;
    const ts = tabState();
    const m  = coords(e);
    const c  = drag.center;

    if (drag.kind === "move") {
      applyMap(ts, drag.starts, moveMap(m.x - drag.from.x, m.y - drag.from.y));
      // The dashed ring shows the handle the layer would weld to if let go now, as a dragged handle does.
      const landing = handleLandingTarget(tabId, [...drag.starts.keys()]);
      const ring    = landing ? { x: landing.target.x, y: landing.target.y } : null;
      if ((ring?.x ?? null) !== (ts.weldRing?.x ?? null) || (ring?.y ?? null) !== (ts.weldRing?.y ?? null)) {
        ts.weldRing = ring;
        redraw();
      }
    } else if (drag.kind === "size") {
      const f = Math.hypot(m.x - c.x, m.y - c.y) / drag.d0;
      const startSize = Math.min(...[...drag.starts.values()].map((t) => t.scale ?? 1));
      const factor = Math.max(MIN_SIZE / startSize, f);
      applyMap(ts, drag.starts, mapAbout(c.x, c.y, { a: factor, b: 0, c: 0, d: factor }));
    } else if (drag.kind === "stretch") {
      const along = (m.x - c.x) * drag.axis.x + (m.y - c.y) * drag.axis.y;
      const factor = Math.max(MIN_SIZE, along / drag.d0);
      applyMap(ts, drag.starts, stretchMap(c.x, c.y, drag.axis.x, drag.axis.y, factor));
    } else {
      // Math.atan2(dy, dx) is the direction from the centroid to the mouse,
      // as an angle. The layer turns by how far that direction has swung
      // since the press (see the worked example in the header).
      const d = Math.atan2(m.y - c.y, m.x - c.x) - drag.angle0;
      applyMap(ts, drag.starts, mapAbout(c.x, c.y, { a: Math.cos(d), b: Math.sin(d), c: -Math.sin(d), d: Math.cos(d) }));
    }
  }, { signal });

  window.addEventListener("mouseup", () => {
    const finished = drag;
    drag = null;
    if (finished?.kind === "move") dropWeld(tabId, [...finished.starts.keys()], redraw);
  }, { signal });

  // Arrow keys move the layer while the diamond is selected.
  window.addEventListener("keydown", (e) => {
    if (!live()) return;
    const ts = tabState();
    if (!ts.centroidSelected || !geometry(ts)) return;

    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    const step = e.shiftKey ? NUDGE_SHIFT() : NUDGE();
    let dx = 0;
    let dy = 0;
    switch (e.key) {
      case "ArrowLeft":  dx = -step; break;
      case "ArrowRight": dx =  step; break;
      case "ArrowUp":    dy = -step; break;
      case "ArrowDown":  dy =  step; break;
      default: return;
    }

    e.preventDefault();
    applyMap(ts, startsOf(ts), moveMap(dx, dy));
  }, { signal });

} // end activateCentroid


/* ============================================================
   deactivateCentroid()
   ------------------------------------------------------------
   Removes all four listeners with one abort. Safe to call when
   nothing is active.
   ============================================================ */
export function deactivateCentroid() {

  if (controller) {
    controller.abort();
    controller = null;
  }

} // end deactivateCentroid

// end figureCentroid.js
