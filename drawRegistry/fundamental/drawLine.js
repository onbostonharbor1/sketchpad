/* drawRegistry/fundamental/drawLine.js
   Line: a straight line with draggable ends and a middle handle that
   moves it whole. S38 (Barry, 6 December: in curve stitch a line is a
   series of points, not just two ends): Steps sets how many even pieces
   it is cut into (15 steps: 16 points, ends included), and in Final the
   points are what is shown; a saved Line without a count has 1 step,
   just its ends, and draws as before. Until 9 December the setting was
   numPoints, counting the points; init turns a saved count into steps.
   Size and Turn are one-time moves of the two ends about the middle:
   nothing they do is kept apart from the ends themselves, so a saved
   Line opens with them back at 1 and 0. A weld on a point between
   the ends keeps its fraction along the line when the count changes. */
import { Line, Point, StringThing } from "/classes/classes.js";
import { drawALine, drawLine }      from "/draw/drawUtilities.js";
import { renameOldParams }          from "/draw/renameOldParams.js";

window.drawRegistry_line = {
  name:        "Line",
  id:          "drawLine",
  version:     1,   // whole numbers; raise when params change meaning (saved figures record it)
  handleNames: ["pt1", "pt2", "midpoint"],   // what each params.points entry is, by index (saved with handle discs)
  firstOrder:  true,
  source:      "internal",
  tags:        ["Geometry", "Primitive"],
  description: "Draws a line with draggable endpoints and midpoint.",
  hover:       "",

  background: null,
  overlays:   [],
  transforms: [],
  elements:   null,

  interactive: true,
  params: {
    pt1:       { x: 200, y: 200 },
    pt2:       { x: 400, y: 400 },
    midpoint:  { x: 300, y: 300 },
    color:     "#0044cc",
    lineWidth: 2,
    steps:     15,       // S38: pieces along the line, so 16 points, ends included (since 8 December: with only its ends a
                         // Line has nothing to weld to where it crosses something; a Line saved without a count gets 1, below)
    scale:     1,        // S38: Size, a one-time move of the ends (back to 1 when opened)
    rotate:    0,        // S38: Turn in degrees, likewise (back to 0)
    points:    [] // [0]=pt1, [1]=pt2, [2]=midpoint for the overlay system
  },

  controls: {
    color:     { widget: "color", label: "Color" },
    lineWidth: { widget: "range", min: 0.5, max: 2.5, step: 0.5, label: "Line width" },
    steps:     { widget: "range", min: 1, max: 59, step: 1, label: "Steps" },
    scale:     { widget: "range", min: 0.25, max: 3, step: 0.05, label: "Size" },
    rotate:    { widget: "range", min: -180, max: 180, step: 1, label: "Turn" }
    // The handles are dragged on the canvas (interactor.js)
  },

  init() {
    const p = this.params;

    // A Line saved before 9 December counted its points (numPoints); one
    // saved before S38 has no count and is its two ends only (1 step).
    // Size and Turn start from where they rest, whatever the file says.
    renameOldParams(p, { numPoints: "steps" }, { numPoints: (n) => n - 1 });
    if (p.steps === undefined) p.steps = 1;
    p.scale  = 1;
    p.rotate = 0;
    this.lastScale  = 1;
    this.lastRotate = 0;

    // Seed the points array for the interactive overlay
    if (p.points.length === 0) {
      p.points.push({ x: p.pt1.x, y: p.pt1.y });
      p.points.push({ x: p.pt2.x, y: p.pt2.y });
      p.points.push({ x: p.midpoint.x, y: p.midpoint.y });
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

    // Initial sync of the JSON-safe midpoint
    const mid = line.midpoint();
    p.midpoint = { x: mid.x, y: mid.y };
    p.points[2] = { x: mid.x, y: mid.y };
  },

  /**
   * Infrastructure for Figures points mode: the lines that can carry
   * numbered points. A Line is one arm with just its two end points.
   * Each arm: { id, a, b, steps, from, to }. Candidate points sit at
   * t = i / steps for i = from..to along a -> b.
   */
  infrastructure() {
    const p = this.params;
    const steps = Math.max(1, Math.round(Number(p.steps) || 1));
    return [{ id: "line", a: p.pt1, b: p.pt2, steps, from: 0, to: steps }];
  },

  /* moveEnds: Size and Turn (S38). When either slider has moved since the
     last update, both ends are scaled by the change in Size and turned by
     the change in Turn about the middle, as if they had been dragged. */
  moveEnds() {
    const p = this.params;
    const scale  = Number(p.scale)  || 1;
    const rotate = Number(p.rotate) || 0;
    if (scale === this.lastScale && rotate === this.lastRotate) return;
    const factor = scale / (this.lastScale || 1);
    const turn   = (rotate - this.lastRotate) * Math.PI / 180;
    this.lastScale  = scale;
    this.lastRotate = rotate;
    const mid = { x: (p.points[0].x + p.points[1].x) / 2, y: (p.points[0].y + p.points[1].y) / 2 };
    const cos = Math.cos(turn), sin = Math.sin(turn);
    for (const k of [0, 1]) {
      const dx = (p.points[k].x - mid.x) * factor, dy = (p.points[k].y - mid.y) * factor;
      p.points[k] = { x: mid.x + dx * cos - dy * sin, y: mid.y + dx * sin + dy * cos };
    }
  },

  update(incoming) {
    const p = this.params;
    const { line, thing } = this.elements;

    // 0. Size and Turn move the ends (S38)
    this.moveEnds();

    // 1. Handle Point Interaction (The definitive source)
    if (incoming.points) {
      const incomingMid = new Point(p.points[2].x, p.points[2].y);
      const prevMid     = line.midpoint();

      if (!incomingMid.isSame(prevMid)) {
        // Midpoint was dragged: move the whole line
        line.moveMidpointTo(incomingMid);
      } else {
        // Endpoints were dragged: update geometry directly
        line.setStart(new Point(p.points[0].x, p.points[0].y));
        line.setEnd(new Point(p.points[1].x, p.points[1].y));
      }

      // 2. Sync authoritative geometry back to JSON-safe params
      const start = line.startPt();
      const end   = line.endPt();
      const mid   = line.midpoint();

      p.pt1 = { x: start.x, y: start.y };
      p.pt2 = { x: end.x,   y: end.y   };
      p.midpoint = { x: mid.x, y: mid.y };

      // Update overlay array to match recalculated geometry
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
    if (count === 2) { drawALine(thing.color, thing.lineWidth, line); return; }   // as before S38
    // S38: one piece between each pair of points, so Final shows every point
    // and the nail image has a nail at each.
    const a = line.startPt(), b = line.endPt();
    for (let k = 0; k < count - 1; k++) {
      const t0 = k / (count - 1), t1 = (k + 1) / (count - 1);
      drawLine(new Point(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0),
               new Point(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1), thing.color, thing.lineWidth);
    }
  }
};
