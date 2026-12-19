/* drawRegistry/shapes/polygon.js
   ============================================================
   Polygon (18 December: a free polygon)
   ============================================================
   Made once as a regular polygon: sides corners on a circle of radius
   radius about midpoint, the first corner at the top (the StringThing
   names: midpoint, radius, sides, steps, outline, stitch, skip, factor). After that its corners are the
   object: params.points, one handle per corner. Nothing turns a moved polygon
   back into a regular one. Its other settings are StringThing's defaults
   (classes/classes.js); params keeps only its differences from them.
     sides   changing it adds corners at the end of the list (a new corner is
             midway between the last corner and the first), or removes them
             from the end
     steps   points round the outline, corner to corner
     outline, stitch, skip, factor, colour, line width: as the other shapes
             (ringShared.js), and every side is drawn with the same settings.
   The outline and stitch lines are drawn by ringDraw in draw/ringShared.js.
   ============================================================ */

import { StringThing }                          from "/classes/classes.js";
import { STITCHES, upgradeOldStitch, ringDraw } from "/draw/ringShared.js";
import { regularCorners }                       from "/draw/curves.js";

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

window.drawRegistry_polygon = {
  name:        "Polygon",
  id:          "polygon",
  version:     3,                        // whole numbers; raise when params change meaning (2: corners are the handles; 3: size is radius, the rest from StringThing)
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
    color:     "#0044cc",
    points:    []                       // the corners, each a handle; made by init, then kept
  },

  controls: {
    sides:     { widget: "range", min: 3, max: 24, step: 1, label: "Sides" },
    rectangular: { widget: "checkbox", label: "Rect.", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    square:    { widget: "checkbox", label: "Square", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    steps:     { widget: "range", min: 3, max: 400, step: 1, label: "Steps" },
    outline:   { widget: "checkbox", label: "Outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "range", min: 1, max: 100, step: 1, label: "Skip", belongsToGroup: "chords" },
    factor:    { widget: "range", min: -10, max: 10, step: 0.1, label: "Factor", belongsToGroup: "timesTable" },
    color:     { widget: "colorPicker", label: "Color" },
    lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line wid." }
  },

  /* init: makes the corners once, from midpoint, radius and sides (StringThing's names). Saved corners are kept as they are. */
  init() {
    const p = this.params;
    upgradeOldStitch(p);
    if (p.points.length === 0) {
      const thing = new StringThing(p);
      p.points = regularCorners(thing.midpoint, thing.radius, Math.max(3, Math.round(Number(thing.sides) || 5))).map((q) => ({ ...q }));
    }
  },

  /* update: Sides adds corners at the end of the list (midway between the last and the first) or removes them
     from the end. */
  update() {
    const p = this.params;
    const sides = Math.max(3, Math.round(Number(new StringThing(p).sides) || 3));
    while (p.points.length < sides) {
      const first = p.points[0], last = p.points[p.points.length - 1];
      p.points.push({ x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 });
    }
    while (p.points.length > sides) p.points.pop();
  },

  /* draw: the points round the outline (steps of them), then the outline and stitch lines (ringDraw). */
  draw() {
    const thing = new StringThing(this.params);
    ringDraw(thing, pointsWithCorners(thing.points, Number(thing.steps) || 3), true);
  }
};

// end polygon.js
