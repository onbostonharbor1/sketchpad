/* utilities/artifacts/scaffoldGrid.js
   ============================================================
   Scaffold artifact: Grid (registry name scaffoldGrid)
   ============================================================
   Rows and columns of attach points to hang other layers on, a
   scaffold version of manyRowsColumns. Its four corners are free
   handles, so the grid can be stretched and skewed; the points stay
   evenly spaced between them.

   Handles (params.points): corner 1 to corner 4, clockwise from the
   top left. Row r (row1 at the top) runs from the left edge to the
   right edge; its points are the grid points of that row.

   Attach points: every grid point. No outline: a handle must be
   dropped on a point. Dragging something attached to a point that is
   not a corner moves the whole grid (the point has no handle of its
   own).
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, lerpPoint } from "./artifactShared.js";

export const scaffoldGrid = {
  name:        "Grid",
  id:          "scaffoldGrid",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Rows and columns of points between four free corners. Drop a handle on a point to hold it there.",
  handleNames: ["corner 1", "corner 2", "corner 3", "corner 4"],
  interactive: true,
  elements:    null,

  params: {
    rows: 4, columns: 4,
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    rows:    { widget: "range", min: 2, max: 12, step: 1, label: "Rows:" },
    columns: { widget: "range", min: 2, max: 12, step: 1, label: "Columns:" },
    color:   { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) {
      p.points.push({ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 550 }, { x: 250, y: 550 });
    }
  },

  update() {},

  // The two ends of row r (0 = top), on the left and right edges.
  rowEnds(r) {
    const [tl, tr, br, bl] = this.params.points;
    const f = r / (this.params.rows - 1);
    return { a: lerpPoint(tl, bl, f), b: lerpPoint(tr, br, f) };
  },

  infrastructure() {
    const steps = this.params.columns - 1, out = [];
    for (let r = 0; r < this.params.rows; r++) {
      const { a, b } = this.rowEnds(r);
      out.push({ id: "row" + (r + 1), a, b, steps, from: 0, to: steps, outline: false });
    }
    return out;
  },

  attachPoints() {
    const steps = this.params.columns - 1, out = [];
    for (let r = 0; r < this.params.rows; r++) {
      for (let c = 0; c <= steps; c++) out.push({ arm: "row" + (r + 1), t: c / steps });
    }
    return out;
  },

  draw() {
    const color = this.params.color, rows = this.params.rows, cols = this.params.columns;
    const grid = [];
    for (let r = 0; r < rows; r++) {
      const { a, b } = this.rowEnds(r);
      grid.push(Array.from({ length: cols }, (_, c) => lerpPoint(a, b, c / (cols - 1))));
    }
    for (let r = 0; r < rows; r++) drawLine(grid[r][0], grid[r][cols - 1], color, 1.5);        // rows
    for (let c = 0; c < cols; c++) drawLine(grid[0][c], grid[rows - 1][c], color, 1.5);        // columns
    for (const row of grid) for (const pt of row) drawAttachMarker(pt, color);
  }
};

// end scaffoldGrid.js
