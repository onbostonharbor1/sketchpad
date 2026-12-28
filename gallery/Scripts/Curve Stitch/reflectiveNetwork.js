/* gallery/Scripts/Curve Stitch/reflectiveNetwork.js
   ============================================================
   REFLECTIVE NETWORK
   ============================================================
   For exploring (Sketchpad's second purpose) more than for making a template: set the sliders, watch the pattern,
   and drag the Moment slider to scrub through arrangements. The nail count is kept modest so a picture can still be
   used as a template.

   A set of nodes lies in a band above a mirror line. The nodes are the nails. Each node is joined by a straight
   thread to nearby nodes, the whole network is reflected in the mirror line, and a vertical tie joins each node to
   its reflection (vertical meaning at right angles to the mirror line).

   Nodes are placed by a seeded random generator (makeRandom, draw/shapers.js), so the same Seed always gives the
   same picture, and the first nodes stay where they are when Nodes grows.

   Link rule says which nodes are joined:
     Closer than    every pair nearer than Distance
     Nearest        each node to its Nearest k nodes
     Next column    the band is cut into columns Distance wide, and a node is joined to the nodes in the columns
                    either side of its own
   Moment moves every node along a small wobble of its own (a loop about 20 pixels across), so that dragging it
   from 0 to 1 passes through arrangements, and 0 and 1 are the same. The wobble is a function of the slider, not of
   the clock; nothing animates. Links are found from the places the nodes have at that moment.

   Mirror half draws the network above the line and Mirror and ties draws what is below it; each can be switched off.
   Mirror height is the line's place from the top of the canvas, as a percentage of its height, and Mirror angle
   turns it. Every line goes through drawLine. There are no handles.

   ATTRIBUTION
   -----------
   The idea of a mirrored network of nodes with vertical ties between each node and its reflection came from Neha N's
   "Reflective Network", https://openprocessing.org/@nehanaik/2954807 (CC BY-NC-SA 3.0; its source is hidden by its
   author). Part of its Processing source was shown to Barry and was not used. Idea only; no code of it is used. This
   script is written independently.

   Exports:
     scriptInfo     the script's title, settings, controls, help and redraw
     runPattern()   the entry point the gallery calls
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine } from "/draw/drawUtilities.js";
import { makeRandom, mirrored } from "/draw/shapers.js";

const WOBBLE = 20;               // pixels: the size of each node's loop as Moment goes from 0 to 1


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = {
    rule: params.rule,
    showMirror: !!params.showMirror,
    showTies: !!params.showTies,
    color: params.color,
    lineWidth: parseFloat(params.lineWidth)
  };
  for (const key of ["nodes", "seed", "distance", "nearest", "moment", "mirrorHeight", "mirrorAngle"]) {
    p[key] = parseFloat(params[key]);
  }
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  return p;
} // end numbers


/* mirrorLine: two points on the mirror line, and the direction along it and the one at right angles pointing up the page. */
function mirrorLine(p) {
  const turn = p.mirrorAngle * Math.PI / 180;
  const along = { x: Math.cos(turn), y: Math.sin(turn) };
  const up = { x: Math.sin(turn), y: -Math.cos(turn) };
  const through = { x: p.width / 2, y: p.height * p.mirrorHeight / 100 };
  const a = { x: through.x - along.x * 100, y: through.y - along.y * 100 };
  const b = { x: through.x + along.x * 100, y: through.y + along.y * 100 };
  return { a, b, through, along, up };
} // end mirrorLine


/* makeNodes: the nodes' fixed data from the seed: a place in the band (along the line and up from it), and the numbers
   for each one's wobble. The same seed gives the same nodes in the same order. */
function makeNodes(p) {
  const random = makeRandom(Math.round(p.seed));
  const count = Math.max(2, Math.round(p.nodes));
  const nodes = [];
  for (let i = 0; i < count; i++) {
    nodes.push({
      along: (random() - 0.5) * p.width * 0.8,
      up: 20 + random() * p.height * 0.3,
      loops: 1 + Math.floor(random() * 2),
      phaseX: random() * 2 * Math.PI,
      phaseY: random() * 2 * Math.PI
    });
  }
  return nodes;
} // end makeNodes


/* placeNodes: where each node is at this Moment: its place in the band plus its wobble. */
function placeNodes(nodes, line, p) {
  return nodes.map((node) => {
    const turn = 2 * Math.PI * p.moment * node.loops;
    const wobbleX = WOBBLE * Math.cos(turn + node.phaseX);
    const wobbleY = WOBBLE * Math.sin(turn + node.phaseY);
    return {
      x: line.through.x + node.along * line.along.x + node.up * line.up.x + wobbleX,
      y: line.through.y + node.along * line.along.y + node.up * line.up.y + wobbleY
    };
  });
} // end placeNodes


/* distanceBetween: the distance between two points. */
function distanceBetween(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
} // end distanceBetween


/* linksFor: the pairs [i, j], i below j, that the Link rule joins. */
function linksFor(points, nodes, p) {
  const keep = new Set();
  const links = [];

  function add(i, j) {
    const low = Math.min(i, j);
    const high = Math.max(i, j);
    const key = low + "," + high;
    if (low === high || keep.has(key)) return;
    keep.add(key);
    links.push([low, high]);
  }

  if (p.rule === "Closer than") {
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (distanceBetween(points[i], points[j]) < p.distance) add(i, j);
      }
    }
  } else if (p.rule === "Nearest") {
    const k = Math.max(1, Math.round(p.nearest));
    for (let i = 0; i < points.length; i++) {
      const others = points.map((point, j) => ({ j, distance: distanceBetween(points[i], point) })).filter((entry) => entry.j !== i);
      others.sort((a, b) => a.distance - b.distance);
      for (const entry of others.slice(0, k)) add(i, entry.j);
    }
  } else {
    const columns = nodes.map((node) => Math.floor(node.along / Math.max(1, p.distance)));
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (Math.abs(columns[i] - columns[j]) === 1) add(i, j);
      }
    }
  }
  return links;
} // end linksFor


/* drawIt: the network, its reflection and the ties. */
function drawIt(p) {
  const line = mirrorLine(p);
  const nodes = makeNodes(p);
  const points = placeNodes(nodes, line, p);
  const links = linksFor(points, nodes, p);
  const reflected = mirrored(points, line.a, line.b);

  for (const [i, j] of links) {
    drawLine(points[i], points[j], p.color, p.lineWidth);
    if (p.showMirror) drawLine(reflected[i], reflected[j], p.color, p.lineWidth);
  }
  if (p.showTies) {
    for (let i = 0; i < points.length; i++) drawLine(points[i], reflected[i], p.color, p.lineWidth);
  }
} // end drawIt


export const scriptInfo = {
  title: "Reflective Network",
  elements: {},

  params: {
    nodes: 24,
    seed: 1,
    rule: "Closer than",
    distance: 110,
    nearest: 3,
    moment: 0,
    showMirror: true,
    showTies: true,
    mirrorHeight: 60,
    mirrorAngle: 0,
    color: "#006699",
    lineWidth: 0.5
  }, // end params

  help: {
    nodes: "How many nodes. They are the nails.",
    seed: "Picks where the nodes are. The same number always gives the same picture.",
    rule: "Which nodes are joined: all pairs closer than Distance; each node to its Nearest k; or nodes in the columns either side (columns Distance wide).",
    distance: "For Closer than: how close two nodes must be, in pixels. For Next column: how wide a column is.",
    nearest: "For Nearest: how many nearest nodes each node is joined to.",
    moment: "Moves every node along a small loop of its own. Drag it to pass through arrangements; 0 and 1 are the same.",
    showMirror: "Draws the reflected network below the mirror line.",
    showTies: "Draws a thread from each node to its reflection.",
    mirrorHeight: "The mirror line's height, as a percentage of the canvas from the top.",
    mirrorAngle: "Turns the mirror line, in degrees."
  }, // end help

  controls: {
    nodes: { label: "Nodes", widget: "range", min: 10, max: 45, step: 1 },
    seed: { label: "Seed", widget: "range", min: 1, max: 999, step: 1 },
    rule: { widget: "select", label: "Link rule", options: ["Closer than", "Nearest", "Next column"] },
    distance: { label: "Distance", widget: "range", min: 30, max: 250, step: 5 },
    nearest: { label: "Nearest k", widget: "range", min: 1, max: 6, step: 1 },
    moment: { label: "Moment", widget: "range", min: 0, max: 1, step: 0.01 },
    showMirror: { label: "Mirror half", widget: "checkbox" },
    showTies: { label: "Vertical ties", widget: "checkbox" },
    mirrorHeight: { label: "Mirror height (%)", widget: "range", min: 40, max: 80, step: 1 },
    mirrorAngle: { label: "Mirror angle (degrees)", widget: "range", min: -20, max: 20, step: 1 },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 3, step: 0.25 }
  }, // end controls

  redrawHandler() {
    this.parameters = this.params;
    drawIt(numbers(this.params));
  } // end redrawHandler
}; // end scriptInfo

scriptInfo.parameters = scriptInfo.params;


/* runPattern: the entry point the gallery calls. */
export function runPattern() {
  scriptInfo.parameters = scriptInfo.params;
  scriptInfo.elements = {};
  buildParameterControls(scriptInfo, "tab-scripts", true);
  scriptInfo.redrawHandler();
} // end runPattern
