/* drawRegistry/shapes/rectangle.js
   ============================================================
   Rectangle (rebuilt 9 December, Barry: two points and a rotation)
   ============================================================
   Defined by two opposite corners and a rotation, so it can only ever be
   a rectangle (four points could make any four-sided shape):
     points  two opposite corners, where they are drawn; they are also its
             two handles, so dragging one stretches the rectangle, the
             other corner and the angle staying put
     rotate  the angle of its sides, in degrees. Moving the slider turns
             the rectangle about its middle (both corners go round with it)
     square  ticked: the sides are kept equal, the first corner staying
             put and the second moving to the nearer square
     steps   points on each side, corner to corner, so the corners are
             always points (as on every line in the draw code)
   Colour and line width as everywhere. Everything else comes from
   StringThing's defaults.

   The code works out the four corners, makes the sides from them
   (createLinesFromNodesOuter) and puts the points on each side
   (createArms: steps per side, the same as Parabola and Inverse Star).
   The sides are drawn point to point, so Final shows the points, and
   they are the lines Figures welds to.
   ============================================================ */

import { Point, StringThing } from "/classes/classes.js";
import { createLinesFromNodesOuter, createArms } from "/draw/drawRegular.js";
import { drawLine } from "/draw/drawUtilities.js";

window.drawRegistry_rectangle = {
  name:        "Rectangle",
  id:          "rectangle",
  description: "A rectangle from two opposite corners and a rotation; Square keeps the sides equal.",
  interactive: true,

  params: {
    points: [{ x: 250, y: 250 }, { x: 550, y: 430 }],
    rotate: 0,
    square: false,
    steps:  10,
    color:  "#0044cc"
  },

  controls: {
    steps:     { widget: "range", min: 1, max: 60, step: 1, label: "Steps" },
    rotate:    { widget: "range", min: -180, max: 180, step: 1, label: "Rotation (°)" },
    square:    { widget: "checkbox", label: "Square" },
    color:     { widget: "color", label: "Color" },
    lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line width" }
  },

  // this.turnedTo: the angle the two corners are drawn at, so a change of the
  // Rotation slider can be turned into a turn about the middle. Set from the
  // saved rotate whenever the object is made (opening, undo), never saved.
  init() {
    this.turnedTo = Number(this.params.rotate) || 0;
  },

  update() {
    const p = this.params;
    const [a, b] = p.points;
    // The slider moved: both corners go round the middle by the change.
    const now = Number(p.rotate) || 0;
    if (now !== this.turnedTo) {
      const d = (now - this.turnedTo) * Math.PI / 180;
      const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      for (const q of p.points) {
        const x = q.x - c.x, y = q.y - c.y;
        q.x = c.x + x * Math.cos(d) - y * Math.sin(d);
        q.y = c.y + x * Math.sin(d) + y * Math.cos(d);
      }
      this.turnedTo = now;
    }
    // Square: both sides as long as the longer one, the first corner staying.
    if (p.square) {
      const { u, v } = this.axes();
      const dx = b.x - a.x, dy = b.y - a.y;
      const along = dx * u.x + dy * u.y, across = dx * v.x + dy * v.y;
      const side = Math.max(Math.abs(along), Math.abs(across));
      const su = Math.sign(along || 1) * side, sv = Math.sign(across || 1) * side;
      b.x = a.x + su * u.x + sv * v.x;
      b.y = a.y + su * u.y + sv * v.y;
    }
  },

  // The directions of the sides: u along the first side, v across it.
  axes() {
    const r = (Number(this.params.rotate) || 0) * Math.PI / 180;
    return { u: { x: Math.cos(r), y: Math.sin(r) }, v: { x: -Math.sin(r), y: Math.cos(r) } };
  },

  // The four corners, going round from the first: the other two are where
  // the sides from the given corners, along u and along v, meet.
  corners() {
    const [a, b] = this.params.points;
    const { u, v } = this.axes();
    const dx = b.x - a.x, dy = b.y - a.y;
    const along = dx * u.x + dy * u.y;
    return [new Point(a.x, a.y),
            new Point(a.x + along * u.x, a.y + along * u.y),
            new Point(b.x, b.y),
            new Point(b.x - along * u.x, b.y - along * u.y)];
  },

  // The points on each side, corner to corner.
  sides() {
    const thing = new StringThing(this.params);
    return createArms(thing, createLinesFromNodesOuter(this.corners()));
  },

  draw() {
    const p = this.params;
    for (const side of this.sides()) {
      for (let i = 0; i + 1 < side.length; i++) drawLine(side[i], side[i + 1], p.color, p.lineWidth ?? 1);
    }
  },

  // The lines Figures welds to: the four sides.
  infrastructure() {
    return this.sides().map((side, i) => ({
      id: "side" + (i + 1), points: side.map((q) => ({ x: q.x, y: q.y })),
      steps: side.length - 1, from: 0, to: side.length - 1
    }));
  }
};

// end rectangle.js
