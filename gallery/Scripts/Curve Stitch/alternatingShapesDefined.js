/* ============================================================
   Alternating Shapes, each defined (Barry, 6 November 2026)
   ============================================================
   The grid of alternatingShapes.js, but each of the two shapes is yours
   to define: its kind (star, circle, petals, diamond), steps (points
   round a circle), skip (circles only), size (1: tip to tip; less:
   shrunk toward the centre), colour and line. The second shape can be
   the same kind as the first with other settings, a variation of it:
   a star at size 0.6, say, between full stars.

   Grid, tips, handles and alternation come from alternatingShapes.js.
   Read that file first: this one is short because it borrows the work.

   WHAT IS BORROWED
     keepTips    makes or stretches the list of tips
     cellTips    the four tips of one cell
     cellOrder   whether a cell gets the first shape or the second
     drawShape   draws one shape in one cell
     SHAPES      the names offered in the two "shape" lists

   WHAT IS ITS OWN
     Its settings and controls: two full sets, one starting with "a" for
     the first shape and one with "b" for the second. draw() bundles each
     set into an object with the names drawShape expects (kind, steps,
     skip, size, color, lineWidth).
   ============================================================ */
import { cellTips, cellOrder, drawShape, keepTips, SHAPES } from "./alternatingShapes.js";
import { redraw } from "/ui/scriptRedraw.js";


export const scriptInfo = {
  title: "Alternating Shapes, each defined",
  interactive: true,

  // The settings. cols to alternate are about the grid; the a... entries
  // describe the first shape, the b... entries the second.
  params: {
    cols: 5, rows: 4, width: 90, height: 90, scale: 1, alternate: "chequer",
    aKind: "star",   aSteps: 15, aSkip: 1,  aSize: 1,   aColor: "#0044cc", aLine: 1,
    bKind: "star",   bSteps: 10, bSkip: 1,  bSize: 0.6, bColor: "#aa5500", bLine: 1,
    points: []
  },

  // "range" is a slider, "select" a drop-down list, "macro" a ready-made
  // control. Each control writes into the params entry of the same name.
  help: {
    cols: "How many cells across. A new number lays the grid out afresh, so dragged tips are lost.",
    rows: "How many cells down. A new number lays the grid out afresh, so dragged tips are lost.",
    width: "Width of each cell. Dragged tips keep their places in proportion.",
    height: "Height of each cell. Dragged tips keep their places in proportion.",
    scale: "Grows or shrinks the whole grid from its top left corner.",
    alternate: "How the two shapes take turns: like a chequerboard, by whole rows, by whole columns, or first shape only.",
    aKind: "Which figure the first shape is: star, circle, petals or diamond.",
    aSteps: "Fineness of the first shape: stitches per corner for star and petals, points round a circle, stitches per side for diamond.",
    aSkip: "Circle only. Each point of the first shape is joined to the one this many further round.",
    aSize: "At 1 the first shape reaches the cell's tips. Less pulls it in toward the centre; more pushes it beyond.",
    aLine: "Thickness of the first shape's lines.",
    bKind: "Which figure the second shape is: star, circle, petals or diamond.",
    bSteps: "Fineness of the second shape: stitches per corner for star and petals, points round a circle, stitches per side for diamond.",
    bSkip: "Circle only. Each point of the second shape is joined to the one this many further round.",
    bSize: "At 1 the second shape reaches the cell's tips. Less pulls it in toward the centre; more pushes it beyond.",
    bLine: "Thickness of the second shape's lines.",
  },
  controls: {
    cols:      { widget: "range", label: "Columns",       min: 1,   max: 10,  step: 1 },
    rows:      { widget: "range", label: "Rows",          min: 1,   max: 10,  step: 1 },
    width:     { widget: "range", label: "Width",         min: 20,  max: 300, step: 1 },
    height:    { widget: "range", label: "Height",        min: 20,  max: 300, step: 1 },
    scale:     { widget: "range", label: "Scale",         min: 0.5, max: 2,   step: 0.05 },
    alternate: { widget: "select", label: "Alternate",    options: ["chequer", "rows", "columns", "first"] },
    aKind:     { widget: "select", label: "First shape",  options: SHAPES },
    aSteps:    { widget: "range", label: "First steps",   min: 3,   max: 120, step: 1 },
    aSkip:     { widget: "range", label: "First skip",    min: 1,   max: 60,  step: 1 },
    aSize:     { widget: "range", label: "First size",    min: 0.1, max: 1.5, step: 0.05 },
    aColor:    { widget: "macro", type: "color", label: "First colour" },
    aLine:     { widget: "range", label: "First line",    min: 0.25, max: 6,  step: 0.25 },
    bKind:     { widget: "select", label: "Second shape", options: SHAPES },
    bSteps:    { widget: "range", label: "Second steps",  min: 3,   max: 120, step: 1 },
    bSkip:     { widget: "range", label: "Second skip",   min: 1,   max: 60,  step: 1 },
    bSize:     { widget: "range", label: "Second size",   min: 0.1, max: 1.5, step: 0.05 },
    bColor:    { widget: "macro", type: "color", label: "Second colour" },
    bLine:     { widget: "range", label: "Second line",   min: 0.25, max: 6,  step: 0.25 },
    reset: {
      widget: "button", label: "Reset", fullRow: true,
      action() {
        /* Make the tips afresh, losing any drags. */
        this._state.seeded = false;
        redraw(this);
      }
    }
  },

  // What keepTips remembers: whether tips exist, and the counts and cell
  // size they were made for.
  _state: { seeded: false, C: null, R: null, w: null, h: null },

  /* init: the tips, if there are none yet. */
  init() {
    if (this.params.points.length === 0) this.update(this.params);
  },

  /* update: keep the tips up to date. */
  update(params) {
    keepTips(this, params);
  },

  /* draw: every cell, with the first or second shape by its place. */
  draw() {
    const p = this.params;
    // a and b: each shape's settings under the names drawShape reads.
    const a = { kind: p.aKind, steps: p.aSteps, skip: p.aSkip, size: p.aSize, color: p.aColor, lineWidth: p.aLine };
    const b = { kind: p.bKind, steps: p.bSteps, skip: p.bSkip, size: p.bSize, color: p.bColor, lineWidth: p.bLine };
    // Every cell, row by row. cellOrder gives 0 for the first shape and 1
    // for the second, according to the Alternate list.
    for (let r = 0; r < p.rows; r++)
      for (let c = 0; c < p.cols; c++) drawShape(cellTips(p, r, c), cellOrder(p.alternate, r, c) === 0 ? a : b);
  }
};

/* redrawHandler: bring the tips up to date, then draw. The app wipes the
   canvas before calling it. */
scriptInfo.redrawHandler = () => {
  scriptInfo.update(scriptInfo.params);
  scriptInfo.draw();
};

/* runPattern: the entry point the script runner calls. */
export function runPattern() {
  scriptInfo.init();
  scriptInfo.redrawHandler();
}
