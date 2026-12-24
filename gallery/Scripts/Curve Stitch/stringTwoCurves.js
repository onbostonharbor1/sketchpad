/* ============================================================
   String Two Curves (stringify, first try; worklist 67)
   ============================================================
   Two curves you shape by dragging, strung nail to nail: each
   curve carries the same number of nails, and thread joins nail i
   of one to nail i of the other. A trial of "stitch layer to
   layer" before it is built into Figures.

   Each curve has four handles: its two ends and two that pull its
   shape (a cubic curve). points[0..3] are the first curve,
   points[4..7] the second.

   Settings: Steps, nails per curve less one. Shift, how far along
   the second curve each thread's other nail is moved. Reverse,
   counts the second curve from its far end, which crosses the
   threads. Curves, draws the two curves themselves.
   ============================================================ */
import { pairwise, polyline } from "/draw/connectors.js";
import { drawPairs } from "/draw/drawUtilities.js";

export const scriptInfo = {
  title: "String Two Curves",
  interactive: true,

  params: {
    steps:     40,
    shift:     0,
    reverse:   true,
    curves:    true,
    color:     "#1c4fd6",
    lineWidth: 1,
    points: [
      { x: 80,  y: 100 }, { x: 250, y: 320 }, { x: 450, y: 20 },  { x: 650, y: 120 },
      { x: 100, y: 600 }, { x: 300, y: 420 }, { x: 500, y: 760 }, { x: 700, y: 560 }
    ]
  },

  help: {
    shift: "Moves each thread's end on the second curve this many nails along, which changes how the threads lean.",
    reverse: "Counts the second curve's nails from the other end, so the threads join opposite ends.",
    curves: "Shows the two curves the nails are on.",
  },
  controls: {
    steps:     { widget: "macro", type: "steps", min: 2 },
    shift:     { widget: "range", label: "Shift", min: -40, max: 40, step: 1 },
    reverse:   { widget: "checkbox", label: "Reverse" },
    curves:    { widget: "checkbox", label: "Curves" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 6 }
  },

  /* init: nothing to make; the handles are the parameters. */
  init() {},

  /* update: nothing to keep in step; draw reads the parameters. */
  update() {},

  /* curve: the nails of one curve, steps + 1 points along the cubic through its four handles. */
  curve(first) {
    const [a, b, c, d] = this.params.points.slice(first, first + 4);
    const steps = Math.max(1, Math.round(this.params.steps));
    const nails = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      nails.push({
        x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
        y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y
      });
    }
    return nails;
  },

  /* draw: the two curves if ticked, then the threads. */
  draw() {
    const p = this.params;
    const first  = this.curve(0);
    const second = this.curve(4);
    if (p.reverse) second.reverse();
    if (p.curves) {
      drawPairs(polyline(first),  "#888888", 1);
      drawPairs(polyline(second), "#888888", 1);
    }
    drawPairs(pairwise(first, second, { offset: p.shift }), p.color, p.lineWidth);
  }
};

export function runPattern() {
  scriptInfo.init();
  scriptInfo.redrawHandler();
}

scriptInfo.redrawHandler = () => {
  scriptInfo.update(scriptInfo.params);
  scriptInfo.draw();
};
