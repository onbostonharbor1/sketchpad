/* utilities/artifacts/templates/templateGrid.js
   ============================================================
   Template Grid: a draw registry object (registry name templateGrid)
   ============================================================
   Rows and columns of points between four free corners. Its corners are
   handles, so the grid can be stretched and skewed; the points stay evenly
   spaced between them. Each row is noted as an arm (noteArm), so Figures
   can attach to every grid point.

   Handles (params.points): corner 1 to corner 4, clockwise from the top left.
   Row r (row1 at the top) runs from the left edge to the right edge.
   ============================================================ */

import { drawLine }        from "/draw/drawUtilities.js";
import { noteArm }         from "/draw/infrastructure.js";
import { TEMPLATE_COLOR, drawAttachMarker, lerpPoint } from "../artifactShared.js";

/* rowEnds: the two ends of row r (0 = top), on the left and right edges. */
function rowEnds(points, rows, r) {
  const [tl, tr, br, bl] = points;
  const f = r / (rows - 1);
  return { a: lerpPoint(tl, bl, f), b: lerpPoint(tr, br, f) };
} // end rowEnds

export default {
  params: {
    rows: 4, columns: 4,
    color: TEMPLATE_COLOR,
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

  draw() {
    const p = this.params, rows = p.rows, cols = p.columns, color = p.color;
    const steps = cols - 1;
    const grid = [];
    for (let r = 0; r < rows; r++) {
      const { a, b } = rowEnds(p.points, rows, r);
      noteArm({ id: "row" + (r + 1), a, b, steps, from: 0, to: steps });
      grid.push(Array.from({ length: cols }, (_, c) => lerpPoint(a, b, c / steps)));
    }
    for (let r = 0; r < rows; r++) drawLine(grid[r][0], grid[r][cols - 1], color, 1.5);   // rows
    for (let c = 0; c < cols; c++) drawLine(grid[0][c], grid[rows - 1][c], color, 1.5);   // columns
    for (const row of grid) for (const pt of row) drawAttachMarker(pt, color);
  }
};
