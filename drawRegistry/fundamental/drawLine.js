/* drawRegistry/fundamental/drawLine.js
   Line: two ends and a middle handle that moves the whole line.
   The params hold only the two ends. Colour, line width, steps and rotate
   come from StringThing's defaults (classes/classes.js), which the registry
   copies in for each key the object lacks. The middle is computed from the
   ends and stored with them, so it is never typed in.
   Rotate is a one-time move of the two ends about the middle: nothing it does
   is kept apart from the ends themselves, so a saved Line opens with it back at 0.
   Steps sets how many even pieces the line is cut into (points, ends included);
   in Final the points are what is shown. */
import { Line, Point, StringThing } from "/classes/classes.js";
import { drawALine, drawLine }      from "/draw/drawUtilities.js";
import { noteArm }                  from "/draw/infrastructure.js";

window.drawRegistry_line = {
  name:        "Line",
  id:          "drawLine",
  version:     2,   // whole numbers; raise when params change meaning (saved figures record it)
  firstOrder:  true,
  source:      "internal",
  tags:        ["Geometry", "Primitive"],
  description: "Draws a line with draggable endpoints and a middle handle that moves it whole.",
  hover:       "",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    pt1:    { x: 200, y: 200 },
    pt2:    { x: 400, y: 400 },
    points: []   // the handles: [0] = pt1, [1] = pt2, [2] = middle; init() fills them in
  },

  controls: {
    color:     { widget: "color", label: "Color" },
    lineWidth: { widget: "range", min: 0.5, max: 2.5, step: 0.5, label: "Line width" },
    steps:     { widget: "range", min: 1, max: 59, step: 1, label: "Steps" },
    rotate:    { widget: "range", min: -180, max: 180, step: 1, label: "Rotate" }
    // The handles are dragged on the canvas (interactor.js)
  },

  init() {
    const p = this.params;

    // Rotate starts from where it rests, whatever the file says.
    p.rotate = 0;
    this.lastRotate = 0;

    // The handles start from the ends.
    if (p.points.length === 0) {
      p.points.push({ x: p.pt1.x, y: p.pt1.y });
      p.points.push({ x: p.pt2.x, y: p.pt2.y });
    }

    const line = new Line(
      new Point(p.points[0].x, p.points[0].y),
      new Point(p.points[1].x, p.points[1].y)
    );

    const thing = new StringThing({
      color: p.color,
      lineWidth: p.lineWidth
    });

    this.elements = { line, thing };

    // The middle is computed, and written to its handle and to midpoint.
    const mid = line.midpoint();
    p.midpoint = { x: mid.x, y: mid.y };
    p.points[2] = { x: mid.x, y: mid.y };
  },

  /* moveEnds: Rotate. When it has moved since the last update, both ends turn
     by the change about the middle, as if they had been dragged. */
  moveEnds() {
    const p = this.params;
    const rotate = Number(p.rotate) || 0;
    if (rotate === this.lastRotate) return;
    const turn = (rotate - this.lastRotate) * Math.PI / 180;
    this.lastRotate = rotate;
    const mid = { x: (p.points[0].x + p.points[1].x) / 2, y: (p.points[0].y + p.points[1].y) / 2 };
    const cos = Math.cos(turn), sin = Math.sin(turn);
    for (const k of [0, 1]) {
      const dx = p.points[k].x - mid.x, dy = p.points[k].y - mid.y;
      p.points[k] = { x: mid.x + dx * cos - dy * sin, y: mid.y + dx * sin + dy * cos };
    }
  },

  update(incoming) {
    const p = this.params;
    const { line, thing } = this.elements;

    // 0. Rotate turns the ends
    this.moveEnds();

    // 1. Handle Point Interaction (The definitive source)
    if (incoming.points) {
      const incomingMid = new Point(p.points[2].x, p.points[2].y);
      const prevMid     = line.midpoint();

      if (!incomingMid.isSame(prevMid)) {
        // The middle was dragged: move the whole line
        line.moveMidpointTo(incomingMid);
      } else {
        // An end was dragged: update geometry directly
        line.setStart(new Point(p.points[0].x, p.points[0].y));
        line.setEnd(new Point(p.points[1].x, p.points[1].y));
      }

      // 2. Sync the geometry back to the JSON-safe params
      const start = line.startPt();
      const end   = line.endPt();
      const mid   = line.midpoint();

      p.pt1 = { x: start.x, y: start.y };
      p.pt2 = { x: end.x,   y: end.y   };
      p.midpoint = { x: mid.x, y: mid.y };

      p.points[0] = { ...p.pt1 };
      p.points[1] = { ...p.pt2 };
      p.points[2] = { ...p.midpoint };
    }

    // 3. Style Sync
    if (incoming.color) thing.color = incoming.color;
    if (incoming.lineWidth) {
      thing.lineWidth = Number(incoming.lineWidth);
      p.lineWidth = thing.lineWidth;
    }
  },

  draw() {
    const { line, thing } = this.elements;
    const count = Math.max(1, Math.round(Number(this.params.steps) || 1)) + 1;   // points, ends included
    noteArm({ id: "line", a: { x: line.startPt().x, y: line.startPt().y }, b: { x: line.endPt().x, y: line.endPt().y },
              steps: count - 1, from: 0, to: count - 1 });
    if (count === 2) { drawALine(thing.color, thing.lineWidth, line); return; }
    // One piece between each pair of points, so Final shows every point and the nail image has a nail at each.
    const a = line.startPt(), b = line.endPt();
    for (let k = 0; k < count - 1; k++) {
      const t0 = k / (count - 1), t1 = (k + 1) / (count - 1);
      drawLine(new Point(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0),
               new Point(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1), thing.color, thing.lineWidth);
    }
  }
};
