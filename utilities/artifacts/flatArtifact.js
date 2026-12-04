/* utilities/artifacts/flatArtifact.js
   ============================================================
   Scaffold artifact: a flattened template (registry name flatArtifact)
   ============================================================
   One object for every template Barry flattens from a figure (caption >
   Flatten into artifact..., ui/figures/figureFlatten.js; 2026-12-04).
   Its shape is data, not code: the figure's lines, each stored by where
   its two ends sat inside the figure's bounding box, as fractions from
   0 to 1 across (u) and down (v). The data is copied into the layer
   when the template is inserted, so a saved figure never depends on the
   file in utilities/artifacts/flat/ it came from.

   Handles: four free corners, clockwise from the top left, as for the
   scaffold Rectangle. Each line end is placed by mapping its (u, v)
   onto the four-sided shape the corners make ("bilinear": along the
   top and bottom edges by u, then between them by v). A midpoint stays
   a midpoint and a third stays a third, so lines that bisected the box
   still bisect it however the corners are pulled. Each line is drawn
   straight between its mapped ends; curves were stored as many short
   lines, so they bend with the shape. The Size slider grows or shrinks
   it about its centre.

   It is a scaffold: each stored line is an outline (a dropped handle
   slides along it), and the attach points worked out when it was
   flattened (line ends, corners, crossings) hold a dropped handle.

   params:
     title              the name it was flattened under
     segments           [[u1, v1, u2, v2], ...]
     attach             [[segment index, t], ...]  attach point t of the way along a segment
     width, height      its size when flattened, in pixels (where the corners start)
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, scaleAboutCentre, lerpPoint } from "./artifactShared.js";

export const flatArtifact = {
  name:        "Flattened template",
  id:          "flatArtifact",
  version:     1,
  artifact:    true,
  scaffold:    true,
  flat:        true,          // one object for many templates: listed by its files, not by itself
  category:    "artifacts",
  description: "A template flattened from a figure. Four free corners reshape the whole of it.",
  handleNames: ["corner 1", "corner 2", "corner 3", "corner 4"],
  interactive: true,
  elements:    null,

  params: {
    title: "", segments: [], attach: [], width: 300, height: 200,
    size: 100, appliedSize: 100,
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    size:  { widget: "range", min: 20, max: 300, step: 5, label: "Size (%):" },
    color: { widget: "colorPicker", label: "Color:" }
  },

  // A fresh one starts at its flattened size, centred on the canvas.
  init() {
    const p = this.params;
    if (!p.points.length) {
      const x0 = 400 - p.width / 2, y0 = 400 - p.height / 2, x1 = x0 + p.width, y1 = y0 + p.height;
      p.points.push({ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 });
    }
  },

  update() {
    const p = this.params;
    if (p.size !== p.appliedSize) {
      scaleAboutCentre(p.points, p.size / p.appliedSize);
      p.appliedSize = p.size;
    }
  },

  // Where (u, v) lands on the shape the four corners make.
  mapUV(u, v) {
    const [c1, c2, c3, c4] = this.params.points;
    const top    = lerpPoint(c1, c2, u);
    const bottom = lerpPoint(c4, c3, u);
    return lerpPoint(top, bottom, v);
  },

  // The stored lines, placed: [{ a, b }, ...].
  placedSegments() {
    return this.params.segments.map(([u1, v1, u2, v2]) => ({ a: this.mapUV(u1, v1), b: this.mapUV(u2, v2) }));
  },

  infrastructure() {
    return this.placedSegments().map((s, i) => ({ id: "s" + i, a: s.a, b: s.b, steps: 10, from: 0, to: 10, outline: true }));
  },

  attachPoints() {
    return this.params.attach.map(([seg, t]) => ({ arm: "s" + seg, t }));
  },

  draw() {
    const color = this.params.color;
    const placed = this.placedSegments();
    for (const s of placed) drawLine(s.a, s.b, color, 1.5);
    for (const [seg, t] of this.params.attach) {
      const s = placed[seg];
      if (s) drawAttachMarker(lerpPoint(s.a, s.b, t), color);
    }
  }
};

// end flatArtifact.js
