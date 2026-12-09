/* utilities/artifacts/scaffoldEllipse.js
   ============================================================
   Scaffold artifact: Circle / Ellipse (registry name scaffoldEllipse)
   ============================================================
   A circle or ellipse to hang other layers on. One artifact for both
   (Barry, 2026-12-03: with handles and controls they are the same):
   with Keep a circle ticked, either radius handle sets both radii.

   Handles (params.points): the centre, the width handle (to the right
   of the centre) and the height handle (above it). Dragging the centre
   moves the whole shape; the radius handles stay on their axes.

   Attach points: the centre (it is a handle, so a dropped handle snaps
   to it as to any handle). Outline: the rim, everywhere: a handle
   dropped on it holds there and slides round it like a bead.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, spanCount, spanControls, withSpanDefaults, drawSpanPoints } from "./artifactShared.js";

const RIM_STEPS = 120;      // the rim is drawn and searched as this many short straight pieces

export const scaffoldEllipse = {
  name:        "Circle / Ellipse",
  id:          "scaffoldEllipse",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Drop a handle anywhere on the rim to hold it there and slide round it, or on the centre.",
  handleNames: ["centre", "width", "height"],
  interactive: true,
  elements:    null,

  params: {
    center: { x: 400, y: 400 }, rx: 150, ry: 150,
    circle: true,
    color:  SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    circle: { widget: "checkbox", label: "Keep a circle" },
    color:  { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) {
      p.points.push({ x: p.center.x, y: p.center.y },
                    { x: p.center.x + p.rx, y: p.center.y },
                    { x: p.center.x, y: p.center.y - p.ry });
    }
    // TP3: the rim is one closed span with its own number of points.
    withSpanDefaults(p, 1, 24);
    this.controls = { ...scaffoldEllipse.controls, ...spanControls(1) };
  },

  update() {
    const p = this.params, [centre, wide, high] = p.points;
    // The centre handle moved: the shape moves, the radius handles with it.
    const dx = centre.x - p.center.x, dy = centre.y - p.center.y;
    if (dx || dy) {
      wide.x += dx; wide.y += dy; high.x += dx; high.y += dy;
      p.center = { x: centre.x, y: centre.y };
    }
    // Read the radii from the handles; which one changed decides a circle's radius.
    const rx = Math.max(5, Math.hypot(wide.x - p.center.x, wide.y - p.center.y));
    const ry = Math.max(5, Math.hypot(high.x - p.center.x, high.y - p.center.y));
    if (p.circle) {
      const r = Math.abs(rx - p.rx) >= Math.abs(ry - p.ry) ? rx : ry;
      p.rx = r; p.ry = r;
    } else {
      p.rx = rx; p.ry = ry;
    }
    // The radius handles sit back on their axes.
    wide.x = p.center.x + p.rx; wide.y = p.center.y;
    high.x = p.center.x;        high.y = p.center.y - p.ry;
  },

  rim() {
    const p = this.params, out = [];
    for (let i = 0; i <= RIM_STEPS; i++) {
      const a = 2 * Math.PI * i / RIM_STEPS;
      out.push({ x: p.center.x + p.rx * Math.cos(a), y: p.center.y + p.ry * Math.sin(a) });
    }
    return out;
  },

  infrastructure() {
    const points = this.rim();
    // The rim is drawn and searched as RIM_STEPS short pieces; its points
    // (span1 of them, TP3) are spaced by length round it (byLength,
    // figurePoints.js armPoint), so a weld keeps its place on the rim when
    // the number changes.
    const n = spanCount(this.params, 1, 24);
    return [{ id: "rim", points, byLength: true, steps: n, from: 0, to: n, outline: true }];
  },

  attachPoints() { return []; },          // the centre is a handle; the rim is all outline

  draw() {
    const r = this.rim(), color = this.params.color;
    for (let i = 0; i < r.length - 1; i++) drawLine(r[i], r[i + 1], color, 1.5);
    drawSpanPoints(this.infrastructure(), color);
  }
};

// end scaffoldEllipse.js
