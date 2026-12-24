/* drawRegistry/shapes/polygon.js
   ============================================================
   Polygon (18 December: a free polygon; 19 December: the Regular box)
   ============================================================
   Made once as a regular polygon: sides corners on a circle of radius
   radius about midpoint, the first corner at the top (the StringThing
   names: midpoint, radius, sides, steps, outline, stitch, skip, factor). After that its corners are the
   object: params.points, one handle per corner. Its other settings are StringThing's defaults
   (classes/classes.js); params keeps only its differences from them.
     regular  ticked (the default): a corner drag moves the whole polygon (a translate),
              so it stays regular, and sides rebuilds it as a regular polygon about its
              centre. Unticked: a corner drag moves only that corner; the two sides
              that meet it follow. Older saves with no regular count as ticked.
     freed    set by the first unticked drag that moves a corner. Regular is then greyed
              and cannot be ticked again. Sides is greyed while Regular is unticked.
     sides   while Regular is ticked: rebuilds the regular polygon with that many corners.
             (Unticked, Sides is greyed and does nothing.)
     steps   points round the outline, corner to corner
     outline, stitch, skip, factor, colour, line width: as the other shapes
             (ringShared.js), and every side is drawn with the same settings.
   The outline and stitch lines are drawn by ringDraw in draw/ringShared.js.
   ============================================================ */

import { StringThing }                          from "/classes/classes.js";
import { STITCHES, upgradeOldStitch, ringDraw } from "/draw/ringShared.js";
import { regularCorners }                       from "/draw/curves.js";
import { rotated }                              from "/draw/shapers.js";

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

window.drawRegistry_polygon = {
  name:        "Polygon",
  id:          "polygon",
  version:     4,                        // whole numbers; raise when params change meaning (2: corners are the handles; 3: size is radius, the rest from StringThing; 4: Regular, a corner drag translates when ticked)
  firstOrder:  true,
  source:      "internal",
  tags:        ["shape"],
  description: "A polygon, made regular and then free: each corner is a handle.",
  status:      "",
  hover:       "",
  background:  null,
  overlays:    [],
  transforms:  [],
  elements:    null,
  interactive: true,

  // Only the differences from StringThing's defaults (midpoint 250,250; radius 200; steps 20; color black).
  params: {
    midpoint:  { x: 300, y: 300 },      // where a new polygon is made (its centre); used only when it is made
    radius:    150,                     // its radius when it is made; used only when it is made
    steps:     120,
    divisions: 2,                       // magic points per side: 2 is the midpoint (19 December, worklist item 1)
    turn:      0,                       // Rotate (degrees) about the centre of the corners (19 December)
    zoom:      1,                       // Scale about the centre of the corners (19 December)
    translateX:    0,                       // Move X: moves every corner (19 December)
    translateY:    0,                       // Move Y: moves every corner (19 December)
    wave:      0,
    waveCount: 8,
    shake:     0,
    color:     "#0044cc",
    regular:   true,                    // Regular: a corner drag translates the whole polygon (19 December)
    freed:     false,                   // set by an unticked drag that moves a corner; then Regular is greyed
    points:    []                       // the corners, each a handle; made by init, then kept
  },

  controls: {
    regular:   { widget: "checkbox", label: "Regular", disabledWhen: { key: "freed", value: true,
                 why: "Greyed since a corner was dragged on its own: the polygon is no longer regular." } },
    sides:     { widget: "macro", type: "count", label: "Sides", min: 3, disabledWhen: { key: "regular", value: false } },
    rectangular: { widget: "checkbox", label: "Rect.", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    square:    { widget: "checkbox", label: "Square", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    steps: { widget: "macro", type: "steps" },
    divisions: { widget: "range", min: 1, max: 5, step: 1, label: "Magic points" },
    turn:      { widget: "range", min: -180, max: 180, step: 1, label: "Rotate (°)" },
    zoom:      { widget: "range", min: 0.1, max: 3, step: 0.05, label: "Scale" },
    translateX:    { widget: "macro", type: "translateX" },
    translateY:    { widget: "macro", type: "translateY" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    wave:      { widget: "macro", type: "wave" },
    waveCount: { widget: "macro", type: "waveCount" },
    shake:     { widget: "macro", type: "shake" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init: makes the corners once, from midpoint, radius and sides (StringThing's names). Saved corners are kept as they
     are. An object saved before Regular has none: it counts as ticked (as Rectangular does). */
  init() {
    const p = this.params;
    upgradeOldStitch(p);
    if (p.regular === undefined) p.regular = true;
    if (p.points.length === 0) {
      const thing = new StringThing(p);
      p.points = regularCorners(thing.midpoint, thing.radius, Math.max(3, Math.round(Number(thing.sides) || 5))).map((q) => ({ ...q }));
    }
    this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));    // the corners as the last update left them
    // The sliders' last values, as the corners were last set for them (saved corners already carry them).
    this.slid = { turn: Number(p.turn) || 0, zoom: Number(p.zoom) || 1, translateX: Number(p.translateX) || 0, translateY: Number(p.translateY) || 0 };
  },

  /* update: runs after each change. Ticked Regular: a corner dragged since the last update moves the whole
     polygon by its move (a translate); a change to Sides rebuilds the regular polygon about its centre.
     Unticked: a corner dragged moves alone (its sides follow by themselves), and the first such drag
     sets freed, which greys Regular. */
  update() {
    const p = this.params;
    if (!this.seen) this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
    const sides = Math.max(3, Math.round(Number(new StringThing(p).sides) || 3));
    const moved = movedCorner(p.points, this.seen);      // the corner dragged since the last update, or -1

    if (p.regular !== false) {
      if (moved >= 0) {
        const dx = p.points[moved].x - this.seen[moved].x;
        const dy = p.points[moved].y - this.seen[moved].y;
        p.points.forEach((q, i) => { q.x = this.seen[i].x + dx; q.y = this.seen[i].y + dy; });
      }
      if (p.points.length !== sides) p.points = regularAbout(p.points, sides);
    } else if (moved >= 0) {
      p.freed = true;
    }
    applySliders(p, this);
    this.seen = p.points.map((q) => ({ x: q.x, y: q.y }));
  },

  /* draw: the points round the outline (steps of them), then the outline and stitch lines (ringDraw). */
  draw() {
    const thing = new StringThing(this.params);
    ringDraw(thing, pointsWithCorners(thing.points, Number(thing.steps) || 3), true);
  }
};

// end polygon.js
