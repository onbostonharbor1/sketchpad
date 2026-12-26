/* draw/drawPolygonOutline.js
   ============================================================
   The free polygon: its drawing and its corner rules (worklist 155; drawRegistry/shapes/polygon.js)
   ------------------------------------------------------------
   Exports:
     drawPolygonOutline(params)          the outline and stitch lines through the corners
     startPolygonCorners(params)         the working state: the corners and slider values as they are now
     updatePolygonCorners(params, state) applies a corner drag, a change of Sides and the sliders to the corners
   ============================================================ */

import { StringThing } from "/classes/classes.js";
import { ringDraw }    from "/draw/ringShared.js";
import { rotated }     from "/draw/shapers.js";

/* pointsWithCorners(corners, n): about n points round the closed outline, and every corner among them (19 December:
   alongCorners could step over a corner, so the drawn outline cut past the handles). Each side gets its corner, then
   the points between that share its length. */
function pointsWithCorners(corners, n) {
  const count = Math.max(corners.length, Math.round(n));
  const sides = corners.map((a, i) => [a, corners[(i + 1) % corners.length]]);
  const lengths = sides.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y));
  const total = lengths.reduce((s, l) => s + l, 0) || 1;
  const out = [];
  sides.forEach(([a, b], i) => {
    out.push({ x: a.x, y: a.y });
    const between = Math.max(0, Math.round(count * lengths[i] / total) - 1);
    for (let j = 1; j <= between; j++) {
      const f = j / (between + 1);
      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    }
  });
  return out;
} // end pointsWithCorners

/* movedCorner(points, seen): the index of the first corner that differs from its place in seen, or -1. */
function movedCorner(points, seen) {
  for (let i = 0; i < points.length && i < seen.length; i++) {
    if (Math.abs(points[i].x - seen[i].x) > 1e-9 || Math.abs(points[i].y - seen[i].y) > 1e-9) return i;
  }
  return -1;
} // end movedCorner

/* applySliders(p, state): Rotate, Scale, Move X and Move Y (19 December). Rotate and Scale act about the centre
   of the corners (their mean); Move X and Move Y move every corner. Each slider moves the corners by the change since its
   last value, so the corners do not drift when a slider is set again. state.slid holds those last values. */
function applySliders(p, state) {
  if (!state.slid) return;
  const n = p.points.length;
  const c = { x: p.points.reduce((s, q) => s + q.x, 0) / n, y: p.points.reduce((s, q) => s + q.y, 0) / n };
  const turn = Number(p.turn) || 0;
  if (turn !== state.slid.turn) {
    rotated(p.points, c, turn - state.slid.turn).forEach((q, i) => { p.points[i].x = q.x; p.points[i].y = q.y; });
    state.slid.turn = turn;
  }
  const zoom = Number(p.zoom) || 1;
  if (zoom !== state.slid.zoom) {
    const k = zoom / state.slid.zoom;
    p.points.forEach((q) => { q.x = c.x + (q.x - c.x) * k; q.y = c.y + (q.y - c.y) * k; });
    state.slid.zoom = zoom;
  }
  const sx = Number(p.translateX) || 0, sy = Number(p.translateY) || 0;
  if (sx !== state.slid.translateX || sy !== state.slid.translateY) {
    const dx = sx - state.slid.translateX, dy = sy - state.slid.translateY;
    p.points.forEach((q) => { q.x += dx; q.y += dy; });
    state.slid.translateX = sx;
    state.slid.translateY = sy;
  }
} // end applySliders

/* regularAbout(points, sides): sides corners on a circle about the centre of points, at the mean
   distance of points from that centre, the first corner where points[0] is. Used when Regular is
   ticked and Sides changes. */
function regularAbout(points, sides) {
  const n = points.length;
  const cx = points.reduce((sum, q) => sum + q.x, 0) / n;
  const cy = points.reduce((sum, q) => sum + q.y, 0) / n;
  const r = points.reduce((sum, q) => sum + Math.hypot(q.x - cx, q.y - cy), 0) / n;
  const a0 = Math.atan2(points[0].y - cy, points[0].x - cx);
  const out = [];
  for (let k = 0; k < sides; k++) {
    const a = a0 + 2 * Math.PI * k / sides;
    out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return out;
} // end regularAbout

/* drawPolygonOutline(params): the points round the outline (steps of them), then the outline and stitch lines
   (ringDraw). */
export function drawPolygonOutline(params) {
  const thing = new StringThing(params);
  ringDraw(thing, pointsWithCorners(thing.points, Number(thing.steps) || 3), true);
} // end drawPolygonOutline


/* startPolygonCorners(params): seen is the corners as the last update left them; slid is the sliders' last values,
   as the corners were last set for them (saved corners already carry them). */
export function startPolygonCorners(params) {
  return {
    seen: params.points.map((q) => ({ x: q.x, y: q.y })),
    slid: { turn: Number(params.turn) || 0, zoom: Number(params.zoom) || 1,
            translateX: Number(params.translateX) || 0, translateY: Number(params.translateY) || 0 }
  };
} // end startPolygonCorners


/* updatePolygonCorners(params, state): runs after each change. Ticked Regular: a corner dragged since the last update
   moves the whole polygon by its move (a translate); a change to Sides rebuilds the regular polygon about its centre.
   Unticked: a corner dragged moves alone (its sides follow by themselves), and the first such drag sets freed, which
   greys Regular. */
export function updatePolygonCorners(p, state) {
  if (!state.seen) state.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
  const sides = Math.max(3, Math.round(Number(new StringThing(p).sides) || 3));
  const moved = movedCorner(p.points, state.seen);      // the corner dragged since the last update, or -1

  if (p.regular !== false) {
    if (moved >= 0) {
      const dx = p.points[moved].x - state.seen[moved].x;
      const dy = p.points[moved].y - state.seen[moved].y;
      p.points.forEach((q, i) => { q.x = state.seen[i].x + dx; q.y = state.seen[i].y + dy; });
    }
    if (p.points.length !== sides) p.points = regularAbout(p.points, sides);
  } else if (moved >= 0) {
    p.freed = true;
  }
  applySliders(p, state);
  state.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
} // end updatePolygonCorners

// end drawPolygonOutline.js
