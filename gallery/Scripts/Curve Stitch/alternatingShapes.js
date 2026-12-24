/* ============================================================
   Alternating Shapes (Barry, 6 November 2026)
   ============================================================
   A grid of cells in which two shapes alternate like a chequerboard: the
   top row starts with the joined-parabola star (the shape of Joined
   Parabolas), then a circle, then the star again; the next row starts
   with a circle.

   Each cell is set by four tips: left, top, right, bottom. A tip on an
   inside edge is shared by the two cells either side of it, and every
   tip is a handle, so one drag reshapes two neighbours at once, as in
   manyRowsColumns.js.

     Star    four corner stitches, from tip to tip with their apex at the
             cell's centre (the four-pointed star of Joined Parabolas).
     Circle  a closed curve through the four tips, stitched with chords
             (each point to the point Skip further round).

   Width, Height and Scale stretch the tips (drags survive); a new Columns
   or Rows, or Reset, makes them afresh.

   HOW IT WORKS, IN THREE STEPS
     1. seedTips makes one flat list of tips, params.points.
     2. cellTips picks out of that list the four tips of one cell.
     3. drawShape turns those four tips into stitch lines and draws them.
   Because two neighbouring cells pick the same tip out of the same list,
   dragging it changes both.

   WHERE THE TIPS SIT IN THE LIST (cols 3, rows 2)

        +---0---+---1---+---2---+      horizontal edges, line 0
        9      10      11      12      vertical edges, row 0
        +---3---+---4---+---5---+      horizontal edges, line 1
       13      14      15      16      vertical edges, row 1
        +---6---+---7---+---8---+      horizontal edges, line 2

   All the tips on horizontal edges come first (numbers 0 to 8 here), then
   all those on vertical edges (9 to 16). So the first cell has top 0,
   bottom 3, left 9 and right 10.

   HOW TO ADD A SHAPE
     Add its name to SHAPES, add an "if" for it in shapePairs that returns
     its stitch lines, and it appears in the selects of
     alternatingShapesDefined.js.

   READING NOTES FOR THE LANGUAGE
     a % b          the remainder of a divided by b.
     x ? y : z      y if x is true, otherwise z.
     ...list        the items of list, one by one: pairs.push(...more) adds
                    each of more's items to pairs.
     { x, y }       a point. { left, top } is short for
                    { left: left, top: top }.
     (a) => b       a small function that takes a and gives back b.
     this           inside name() { ... } in an object, that object.

   Exports for alternatingShapesDefined.js: seedTips, cellTips,
   cellOrder, roundPoints, SHAPES, drawShape, stretchTips.
   ============================================================ */
import { drawPairs }     from "/draw/drawUtilities.js";
import { corner, chords, pairwise } from "/draw/connectors.js";
import { armInteractor } from "/ui/interactor.js";
import { redraw } from "/ui/scriptRedraw.js";

const X0 = 120, Y0 = 100;            // the grid's top-left corner when made afresh

// The kinds of shape a cell can hold. shapePairs draws each of them.
export const SHAPES = ["star", "circle", "petals", "diamond"];


/* seedTips: params.points made afresh. First the tips on the horizontal
   edges, row by row ((rows+1) lines of cols tips), then the tips on the
   vertical edges (rows lines of cols+1 tips). Changed in place, so the
   interactor's reference to the array stays good. */
export function seedTips(params) {
  const C = params.cols, R = params.rows;
  // w and h: the size of one cell as drawn, after Scale.
  const w = params.width * params.scale, h = params.height * params.scale;
  params.points.length = 0;              // empty the list, keeping the same list
  // Horizontal edges. R rows of cells have R + 1 horizontal lines (hence
  // "<="). A tip sits in the middle of an edge: half a cell along (c + 0.5).
  for (let r = 0; r <= R; r++)
    for (let c = 0; c < C; c++) params.points.push({ x: X0 + (c + 0.5) * w, y: Y0 + r * h });
  // Vertical edges: C + 1 of them in each row of cells, half a cell down.
  for (let r = 0; r < R; r++)
    for (let c = 0; c <= C; c++) params.points.push({ x: X0 + c * w, y: Y0 + (r + 0.5) * h });
} // end seedTips


/* stretchTips: every tip moved so the cell size goes from (oldW, oldH) to
   (newW, newH), measured from the grid's top-left corner. */
export function stretchTips(points, oldW, oldH, newW, newH) {
  if (!oldW || !oldH) return;            // nothing to measure from
  // Each tip keeps its place measured in cells: its distance from the
  // corner is multiplied by (new size / old size). A dragged tip stays
  // dragged, in proportion.
  for (const p of points) {
    p.x = X0 + (p.x - X0) * newW / oldW;
    p.y = Y0 + (p.y - Y0) * newH / oldH;
  }
} // end stretchTips


/* cellTips: the four tips of cell (r, c) and its centre (their average). */
export function cellTips(params, r, c) {
  const C = params.cols, v = params.points;
  // vStart: how many horizontal-edge tips there are, which is where the
  // vertical-edge tips begin in the list. r is the row, c the column,
  // both counted from 0.
  const vStart = (params.rows + 1) * C;
  const top = v[r * C + c], bottom = v[(r + 1) * C + c];
  const left = v[vStart + r * (C + 1) + c], right = v[vStart + r * (C + 1) + c + 1];
  // The centre is not a tip and has no handle: it is worked out each time.
  const centre = { x: (top.x + bottom.x + left.x + right.x) / 4, y: (top.y + bottom.y + left.y + right.y) / 4 };
  return { left, top, right, bottom, centre };
} // end cellTips


/* cellOrder: which shape, 0 (first) or 1 (second), cell (r, c) gets.
   chequer: alternating along a row, each row starting with the other;
   rows: whole rows alternate; columns: whole columns alternate; first: all first. */
export function cellOrder(alternate, r, c) {
  if (alternate === "rows")    return r % 2;
  if (alternate === "columns") return c % 2;
  if (alternate === "first")   return 0;
  return (r + c) % 2;
} // end cellOrder


/* roundPoints: n points on a closed curve through the four tips, starting
   at the right tip and going round. The curve follows the tips: drag one
   and that side of the circle stretches. size shrinks it toward the centre. */
export function roundPoints(t, n, size = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    // a: the angle of point i, in radians (2 * PI is a full turn).
    const a = 2 * Math.PI * i / n, cs = Math.cos(a), sn = Math.sin(a);
    // Which two tips this quarter of the curve runs between: right or left,
    // bottom or top. (On the screen y grows downward.)
    const side = cs >= 0 ? t.right : t.left, updown = sn >= 0 ? t.bottom : t.top;
    // The point is the centre plus a share of the way to each of the two
    // tips: cs of one, sn of the other. With the tips evenly placed this is
    // an ordinary circle.
    pts.push({
      x: t.centre.x + size * (Math.abs(cs) * (side.x - t.centre.x) + Math.abs(sn) * (updown.x - t.centre.x)),
      y: t.centre.y + size * (Math.abs(cs) * (side.y - t.centre.y) + Math.abs(sn) * (updown.y - t.centre.y))
    });
  }
  return pts;
} // end roundPoints


/* toward: point p moved fraction f of the way to the centre q. */
function toward(p, q, f) {
  // f 0: p itself. f 1: q. f 0.5: halfway.
  return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f };
} // end toward


/* shapePairs: the stitch lines of one shape in one cell. s holds the
   shape's settings: kind, steps, skip, size (1: tips to tips; less: shrunk
   toward the centre).
     star     corner stitches tip to tip, apex at the centre
     circle   chords round a closed curve through the tips
     petals   corner stitches tip to tip, apex out at the cell's corner
              (the star turned inside out: a curved square)
     diamond  the four edges tip to tip, each stitched to the opposite edge */
function shapePairs(t, s) {
  // What comes back is a list of stitch lines, each a pair of points
  // [from, to]. Nothing is drawn here.
  //
  // f: how far to pull the four tips in. size 1 gives 0 (stay on the
  // tips); size 0.6 gives 0.4 of the way to the centre.
  const f = 1 - s.size;
  // L, T, Rt, B: the four tips after that (Rt, not R: R means rows elsewhere).
  const L = toward(t.left, t.centre, f), T = toward(t.top, t.centre, f);
  const Rt = toward(t.right, t.centre, f), B = toward(t.bottom, t.centre, f);
  const c = t.centre, n = Math.max(3, Math.round(s.steps));   // at least 3
  // chords: joins each point round the curve to the one "skip" further on.
  if (s.kind === "circle") return chords(roundPoints(t, n, s.size), { skip: Math.max(1, Math.round(s.skip)) });
  // corner(a, apex, b, n): the parabola stitched between sides a-apex and
  // apex-b, with n stitches.
  if (s.kind === "petals") {
    const out = [L, T, Rt, B], pairs = [];
    for (let i = 0; i < 4; i++) {
      const a = out[i], b = out[(i + 1) % 4];
      const apex = { x: a.x + b.x - c.x, y: a.y + b.y - c.y };   // the cell corner opposite the centre
      pairs.push(...corner(a, apex, b, n));
    }
    return pairs;
  }
  if (s.kind === "diamond") {
    // line(a, b): n + 1 evenly spaced points from a to b. pairwise joins
    // the first of one row to the first of the other, and so on.
    const line = (a, b) => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }));
    return [...pairwise(line(L, T), line(B, Rt)), ...pairwise(line(T, Rt), line(L, B))];
  }
  // Anything else is the star: four parabolas, each with its apex at the
  // centre.
  return [...corner(L, c, T, n), ...corner(T, c, Rt, n), ...corner(Rt, c, B, n), ...corner(B, c, L, n)];
} // end shapePairs


/* drawShape: one shape in one cell, in its colour. */
export function drawShape(t, s) {
  drawPairs(shapePairs(t, s), s.color, s.lineWidth);
} // end drawShape


/* keepTips: the update step both versions share: a new Columns or Rows,
   or a Reset, makes the tips afresh; a new Width, Height or Scale stretches them. */
export function keepTips(info, params) {
  // info is the script's scriptInfo; _state remembers what the tips were
  // made for: counts C and R, and cell size w and h.
  const s = info._state;
  const w = params.width * params.scale, h = params.height * params.scale;
  if (!s.seeded || params.cols !== s.C || params.rows !== s.R) {
    seedTips(params);
    Object.assign(s, { seeded: true, C: params.cols, R: params.rows });
    armInteractor(info);
  } else if (w !== s.w || h !== s.h) {
    stretchTips(params.points, s.w, s.h, w, h);
  }
  s.w = w; s.h = h;                      // remembered for the next change
} // end keepTips


export const scriptInfo = {
  title: "Alternating Shapes",
  interactive: true,

  // The settings. Each control writes into the entry of the same name.
  // alternate: which cells get which shape (see cellOrder).
  params: {
    cols: 5, rows: 4, width: 90, height: 90, scale: 1, alternate: "chequer",
    steps: 15, circlePoints: 36, circleSkip: 11,
    color: "#0044cc", circleColor: "#aa5500", lineWidth: 1,
    points: []
  },

  // "range" is a slider, "select" a drop-down list, "macro" a ready-made
  // control whose usual settings can be overridden.
  help: {
    cols: "Number of cells across. Changing it rebuilds the grid and loses any drags.",
    rows: "Number of cells down. Changing it rebuilds the grid and loses any drags.",
    width: "Width of each cell. Dragged points are stretched with it.",
    height: "Height of each cell. Dragged points are stretched with it.",
    scale: "Makes all the cells larger or smaller both ways.",
    alternate: "Where the circles go: chequerboard, every other row, every other column, or none (all stars).",
    circlePoints: "Number of points round each circle. More gives a denser web.",
    circleSkip: "Each point of a circle is joined to the one this many further round.",
  },
  controls: {
    cols:         { widget: "range", label: "Columns",       min: 1,   max: 10,  step: 1 },
    rows:         { widget: "range", label: "Rows",          min: 1,   max: 10,  step: 1 },
    width:        { widget: "range", label: "Width",         min: 20,  max: 300, step: 1 },
    height:       { widget: "range", label: "Height",        min: 20,  max: 300, step: 1 },
    scale:        { widget: "range", label: "Scale",         min: 0.5, max: 2,   step: 0.05 },
    alternate:    { widget: "select", label: "Alternate",    options: ["chequer", "rows", "columns", "first"] },
    steps:        { widget: "macro", type: "steps", label: "Star steps" },
    circlePoints: { widget: "range", label: "Circle points", min: 6,   max: 120, step: 1 },
    circleSkip:   { widget: "range", label: "Circle skip",   min: 1,   max: 60,  step: 1 },
    color:        { widget: "macro", type: "color" },
    circleColor:  { widget: "macro", type: "color", label: "Circle colour" },
    lineWidth:    { widget: "macro", type: "lineWidth", max: 6 },
    reset: {
      widget: "button", label: "Reset", fullRow: true,
      action() {
        /* Make the tips afresh, losing any drags. */
        this._state.seeded = false;
        redraw(this);
      }
    }
  },

  _state: { seeded: false, C: null, R: null, w: null, h: null },

  /* init: the tips, if there are none yet. */
  init() {
    if (this.params.points.length === 0) this.update(this.params);
  },

  /* update: keep the tips up to date (see keepTips). */
  update(params) {
    keepTips(this, params);
  },

  /* draw: every cell, star or circle by its place. */
  draw() {
    const p = this.params;
    // The settings of the two shapes, bundled so drawShape can take either.
    const star   = { kind: "star",   steps: p.steps, size: 1, color: p.color, lineWidth: p.lineWidth };
    const circle = { kind: "circle", steps: p.circlePoints, skip: p.circleSkip, size: 1, color: p.circleColor, lineWidth: p.lineWidth };
    // Every cell, row by row: find its tips, choose its shape, draw it.
    for (let r = 0; r < p.rows; r++)
      for (let c = 0; c < p.cols; c++) drawShape(cellTips(p, r, c), cellOrder(p.alternate, r, c) === 0 ? star : circle);
  }
};

/* redrawHandler: bring the tips up to date, then draw. The app calls it
   after a control or a handle changes something, having wiped the canvas,
   which is why nothing here clears it. */
scriptInfo.redrawHandler = () => {
  scriptInfo.update(scriptInfo.params);
  scriptInfo.draw();
};

/* runPattern: the entry point the script runner calls. */
export function runPattern() {
  scriptInfo.init();
  scriptInfo.redrawHandler();
}
