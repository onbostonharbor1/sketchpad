/* gallery/Scripts/Generative/differentialMesh.js
   ============================================================
   DIFFERENTIAL MESH
   ============================================================
   A triangle mesh that grows: its vertices pull together along the edges and push apart when they come close, and an edge that
   gets too long is cut in two (differentialMeshEngine.js). It starts as a small grid or as the inside of a loop (meshes.js), and
   swells and ruffles as it grows without folding over itself. The final mesh's edges are drawn; optionally the vertices as
   nails, and every kth generation drawn faintly under it.

   ATTRIBUTION
   -----------
   Differential mesh is Anders Hoff's (inconvergent.net); only his description of the idea was read, none of his code is used. The
   engine, the mesh helpers (meshes.js, whose header has the attribution for its Delaunay builder), verlet.js and repulsion.js are written
   independently.

   Every line goes through drawLine, so Final mode and stepping see it. A gallery script is Barry's playpen and is not promoted as-is.
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { gridMesh, loopMesh, edgesOf } from "./lib/meshes.js";
import { growthCached } from "./lib/differentialMeshEngine.js";


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { start: params.start, color: params.color, lineWidth: parseFloat(params.lineWidth), showNails: !!params.showNails };
  for (const key of ["iterations", "repulsionRadius", "springLength", "splitDistance", "smoothing", "seed", "size", "every"]) p[key] = parseFloat(params[key]);
  p.strength = 1;
  return p;
} // end numbers


/* startingMesh: a small grid (size by size vertices, springLength apart) or the inside of a loop of about that size, in the middle of the canvas. */
function startingMesh(p) {
  const middleX = ctx.canvas.width / 2;
  const middleY = ctx.canvas.height / 2;
  const count = Math.max(2, Math.round(p.size));
  if (p.start === "grid") {
    const side = (count - 1) * p.springLength;
    return gridMesh(count, count, side, side, middleX - side / 2, middleY - side / 2);
  }
  const radius = ((count - 1) * p.springLength) / 2;
  const sides = Math.max(6, count * 3);
  return loopMesh(Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides;
    return { x: middleX + radius * Math.cos(angle), y: middleY + radius * Math.sin(angle) };
  }));
} // end startingMesh


/* drawMesh: every edge of a mesh. */
function drawMesh(mesh, colour, width) {
  for (const [i, j] of edgesOf(mesh)) drawLine(mesh.vertices[i], mesh.vertices[j], colour, width);
} // end drawMesh


/* drawIt: the final mesh, with every kth generation faintly under it. */
function drawIt(p) {
  const generations = growthCached(scriptInfo.elements, startingMesh(p), p, p.iterations);
  if (p.every > 0) {
    for (let g = 0; g < generations.length - 1; g += p.every) drawMesh(generations[g], "#bbbbbb", p.lineWidth);
  }
  const last = generations[generations.length - 1];
  drawMesh(last, p.color, p.lineWidth);
  if (p.showNails) for (const v of last.vertices) displayPoint(v, "#444444");
} // end drawIt


export const scriptInfo = {
  title: "Differential Mesh",
  elements: {},

  params: {
    start: "grid",
    size: 5,
    iterations: 100,
    repulsionRadius: 50,
    springLength: 30,
    splitDistance: 34,
    smoothing: 0.05,
    seed: 1,
    every: 0,
    showNails: false,
    color: "#006699",
    lineWidth: 0.5
  }, // end params

  help: {
    start: "The mesh the growth begins from: a small grid, or the inside of a loop of about the same size.",
    size: "How many vertices along each side of the starting grid (the loop is about as wide).",
    iterations: "How many growth steps are run. More gives a bigger, more crowded mesh.",
    repulsionRadius: "How close two vertices must be, in pixels, before they push each other apart.",
    springLength: "Edges are pulled toward this length, in pixels. It also sets the size of the starting mesh.",
    splitDistance: "An edge longer than this is cut in two. Smaller gives a finer mesh and a longer run.",
    smoothing: "How much each vertex is pulled toward the middle of its neighbours. 0 leaves it free.",
    seed: "Shakes the starting vertices a little, differently for each number; the same number always gives the same picture.",
    every: "Draws every this-many generations faintly under the final mesh. 0 draws only the final mesh.",
    showNails: "Marks every vertex of the final mesh with a dot."
  }, // end help

  controls: {
    start: { widget: "select", label: "Start", options: ["grid", "loop"] },
    size: { label: "Size", widget: "range", min: 2, max: 12, step: 1 },
    iterations: { label: "Iterations", widget: "range", min: 0, max: 250, step: 1 },
    repulsionRadius: { label: "Repulsion radius", widget: "range", min: 10, max: 120, step: 1 },
    springLength: { label: "Spring length", widget: "range", min: 8, max: 60, step: 1 },
    splitDistance: { label: "Split distance", widget: "range", min: 10, max: 100, step: 1 },
    smoothing: { label: "Smoothing", widget: "range", min: 0, max: 0.5, step: 0.01 },
    seed: { label: "Seed", widget: "range", min: 1, max: 9999, step: 1 },
    every: { label: "Generation rings, every kth", widget: "range", min: 0, max: 100, step: 1 },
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
