/* gallery/Scripts/Generative/meshSketch.js
   ============================================================
   MESH SKETCH
   ============================================================
   A place to find out what a triangle mesh is good for. The mesh is built from red handles, so dragging one handle reshapes
   every triangle around it at once (as the Voronoi sites of voronoiV2.js do). Three ways to build it (meshes.js):
     grid      Rows by Columns handles in a regular grid, each cell cut into two triangles; the pattern of triangles stays put
               when you drag
     scatter   Count handles scattered at random (Seed); the Delaunay triangulation of them, made again at every move
     loop      Sides handles round a wavy ring; the inside of the loop, by ear clipping, made again at every move
   A different Builder, Rows, Columns, Count, Seed or Sides lays the handles out afresh, which gives up any dragging.

   What is stitched over the mesh (Stitch):
     edges                 every edge of the triangles
     neighbours' neighbours  each vertex to the vertices two edges away (not itself, not a direct neighbour)
     displaced copy        each vertex to the same vertex of a copy of the mesh moved by Displace across and down (pairwise)
   Vertices as nails draws a dot on each vertex.

   Written to be steered: the design is open, and this is the exploration tool.

   ATTRIBUTION
   -----------
   Nothing here is taken from the web. meshes.js has the attribution for its Delaunay builder (the Bowyer-Watson method, with c2.js's Delaunay
   class read for the idea). The handle approach is the one voronoiV2.js uses.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { pairwise } from "/draw/connectors.js";
import { gridMesh, delaunayMesh, loopMesh, edgesOf, neighboursOf } from "./lib/meshes.js";


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { builder: params.builder, stitch: params.stitch, color: params.color, lineWidth: parseFloat(params.lineWidth), showNails: !!params.showNails };
  for (const key of ["rows", "columns", "count", "seed", "sides", "displaceX", "displaceY"]) p[key] = parseFloat(params[key]);
  return p;
} // end numbers


/* startingPlaces: the handles' places for the builder, laid out for this canvas. */
function startingPlaces(p) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const places = [];
  if (p.builder === "grid") {
    for (let r = 0; r < p.rows; r++) {
      for (let c = 0; c < p.columns; c++) {
        places.push({ x: width * (0.2 + (0.6 * c) / Math.max(1, p.columns - 1)), y: height * (0.2 + (0.6 * r) / Math.max(1, p.rows - 1)) });
      }
    }
  } else if (p.builder === "scatter") {
    let state = (Math.round(p.seed) * 2654435761) >>> 0;
    const next = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    for (let i = 0; i < p.count; i++) places.push({ x: width * (0.15 + 0.7 * next()), y: height * (0.15 + 0.7 * next()) });
  } else {
    for (let i = 0; i < p.sides; i++) {
      const angle = (2 * Math.PI * i) / p.sides;
      const radius = Math.min(width, height) * (0.3 + 0.06 * Math.sin(5 * angle));
      places.push({ x: width / 2 + radius * Math.cos(angle), y: height / 2 + radius * Math.sin(angle) });
    }
  }
  return places;
} // end startingPlaces


/* startHandles: lay the handles out again if the builder or its sizes have changed since they were made. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = [p.builder, p.rows, p.columns, p.count, p.seed, p.sides, ctx.canvas.width, ctx.canvas.height].join(",");
  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    handles.push(...startingPlaces(p));
    scriptInfo.params.madeFor = layout;
    armInteractor(scriptInfo);
  }
  return handles;
} // end startHandles


/* meshFromHandles: the mesh the handles make, for the builder. */
function meshFromHandles(p, handles) {
  if (p.builder === "grid") {
    const mesh = gridMesh(p.rows, p.columns, 1, 1);
    return { vertices: handles.map((h) => ({ x: h.x, y: h.y })), triangles: mesh.triangles };
  }
  return p.builder === "scatter" ? delaunayMesh(handles) : loopMesh(handles);
} // end meshFromHandles


/* secondNeighbours: the pairs [i, j], i < j, two edges apart: sharing a neighbour but not an edge. */
function secondNeighbours(mesh) {
  const around = neighboursOf(mesh);
  const pairs = [];
  around.forEach((list, i) => {
    const wanted = new Set();
    for (const j of list) for (const k of around[j]) if (k > i && k !== i && !list.includes(k)) wanted.add(k);
    for (const k of [...wanted].sort((a, b) => a - b)) pairs.push([i, k]);
  });
  return pairs;
} // end secondNeighbours


/* drawIt: the mesh stitched by the chosen rule. */
function drawIt(p) {
  const handles = startHandles(p);
  const mesh = meshFromHandles(p, handles);
  const V = mesh.vertices;
  if (p.stitch === "edges") {
    for (const [i, j] of edgesOf(mesh)) drawLine(V[i], V[j], p.color, p.lineWidth);
  } else if (p.stitch === "neighbours' neighbours") {
    for (const [i, j] of secondNeighbours(mesh)) drawLine(V[i], V[j], p.color, p.lineWidth);
  } else {
    const copy = V.map((v) => ({ x: v.x + p.displaceX, y: v.y + p.displaceY }));
    for (const [a, b] of pairwise(V, copy)) drawLine(a, b, p.color, p.lineWidth);
    for (const [i, j] of edgesOf(mesh)) {
      drawLine(V[i], V[j], p.color, p.lineWidth);
      drawLine(copy[i], copy[j], p.color, p.lineWidth);
    }
  }
  if (p.showNails) for (const v of V) displayPoint(v, "#444444");
  for (const h of handles) displayPoint(h, "#d00000");
} // end drawIt


export const scriptInfo = {
  title: "Mesh Sketch",
  interactive: true,                // true: show the drag handles (the mesh's vertices, params.points)
  elements: {},

  params: {
    builder: "scatter",
    rows: 6,
    columns: 6,
    count: 30,
    seed: 1,
    sides: 24,
    stitch: "edges",
    displaceX: 30,
    displaceY: 20,
    showNails: false,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    builder: "How the mesh is made from the handles: a regular grid, the Delaunay triangulation of scattered points, or the inside of a wavy loop.",
    rows: "For the grid: how many rows of handles.",
    columns: "For the grid: how many columns of handles.",
    count: "For scatter: how many handles.",
    seed: "For scatter: a different random scatter. The same number always gives the same layout.",
    sides: "For the loop: how many handles round it.",
    stitch: "What is drawn over the mesh: every edge; each vertex to the ones two edges away; or each vertex to the same vertex of a copy moved by Displace.",
    displaceX: "For the displaced copy: how far across the copy is moved, in pixels.",
    displaceY: "For the displaced copy: how far down the copy is moved, in pixels.",
    showNails: "Marks every vertex with a dot."
  }, // end help

  controls: {
    builder: { widget: "select", label: "Builder", options: ["grid", "scatter", "loop"] },
    rows: { label: "Rows", widget: "range", min: 2, max: 14, step: 1 },
    columns: { label: "Columns", widget: "range", min: 2, max: 14, step: 1 },
    count: { label: "Count", widget: "range", min: 4, max: 120, step: 1 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    sides: { label: "Sides", widget: "range", min: 6, max: 80, step: 1 },
    stitch: { widget: "select", label: "Stitch", options: ["edges", "neighbours' neighbours", "displaced copy"] },
    displaceX: { label: "Displace across", widget: "range", min: -200, max: 200, step: 1 },
    displaceY: { label: "Displace down", widget: "range", min: -200, max: 200, step: 1 },
    showNails: { label: "Vertices as nails", widget: "checkbox" },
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
