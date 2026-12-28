/* gallery/Scripts/Curve Stitch/stitchedContainers.js
   ============================================================
   STITCHED CONTAINERS (a trial)
   ============================================================
   A trial, to find out whether dragging overlapping stitched containers gives designs worth keeping, the way
   manyRowsColumns.js does. If the idea is dull, this one file is deleted. It changes nothing in Figures, the
   interactor or the registry.

   Between 3 and 6 containers, all circles of the same size (130 pixels across the radius), overlap freely; nothing is
   clipped, so a container's pattern shows through the others. Each carries the same stitched pattern: Density
   points round its circle, the point i joined to the point 2 i (the times table of 2, which makes a cardioid).
   Each container has one red handle at its centre; dragging the handle moves the container with its pattern.

   A script can hold one handle for each container: the handles are the entries of params.points, and the script
   arms the interactor again whenever Containers changes how many there are (as manyRowsColumns.js does).

   The picture is static: it redraws only when a handle or a setting changes. There are no nails, welds or template
   output. Every line goes through drawLine.

   Not in this trial: other container shapes, clipping a pattern to its container, and containers that move along
   paths (a later idea: each would follow a path with a position slider, a function of the slider and not of the
   clock).

   ATTRIBUTION
   -----------
   The idea of a drawing that changes as the mouse moves came from the p5.js sketch at
   https://openprocessing.org/@garabatospr/2983693 (its orbitControl() 3D view). Idea only; no code of it is used. This
   script is written independently.

   Exports:
     scriptInfo     the script's title, settings, controls, help and redraw
     runPattern()   the entry point the gallery calls
   ============================================================ */
import { buildParameterControls } from "/ui/parameterControls.js";
import { drawLine, displayPoint } from "/draw/drawUtilities.js";
import { armInteractor } from "/ui/interactor.js";
import { timesTable } from "/draw/connectors.js";

const RADIUS = 130;            // pixels: the radius of every container


/* numbers: the settings as numbers. */
function numbers(params) {
  const p = { color: params.color, lineWidth: parseFloat(params.lineWidth) };
  for (const key of ["containers", "density"]) p[key] = parseFloat(params[key]);
  p.width = ctx.canvas.width;
  p.height = ctx.canvas.height;
  return p;
} // end numbers


/* startHandles: the handles, one for each container: laid out round the middle the first time, for this canvas
   size, and again (new handles on a ring, the old ones kept) when Containers changes how many there are. */
function startHandles(p) {
  const handles = scriptInfo.params.points;
  const layout = p.width + "," + p.height;
  const wanted = Math.max(3, Math.min(6, Math.round(p.containers)));
  let changed = false;

  if (scriptInfo.params.madeFor !== layout) {
    handles.length = 0;
    scriptInfo.params.madeFor = layout;
    changed = true;
  }
  while (handles.length < wanted) {
    const turn = 2 * Math.PI * handles.length / 6;
    handles.push({ x: p.width / 2 + 120 * Math.cos(turn), y: p.height / 2 + 120 * Math.sin(turn) });
    changed = true;
  }
  if (handles.length > wanted) {
    handles.length = wanted;
    changed = true;
  }
  if (changed) armInteractor(scriptInfo);
  return handles;
} // end startHandles


/* containerPoints: the points round one container's circle. */
function containerPoints(centre, density) {
  const count = Math.max(6, Math.round(density));
  const points = [];
  for (let i = 0; i < count; i++) {
    const turn = 2 * Math.PI * i / count;
    points.push({ x: centre.x + RADIUS * Math.cos(turn), y: centre.y + RADIUS * Math.sin(turn) });
  }
  return points;
} // end containerPoints


/* drawIt: the same stitched pattern in each container. */
function drawIt(p) {
  const handles = startHandles(p);
  for (const handle of handles) {
    const points = containerPoints(handle, p.density);
    for (const [a, b] of timesTable(points, { factor: 2 })) {
      drawLine(a, b, p.color, p.lineWidth);
    }
  }
  for (const handle of handles) displayPoint(handle, "#d00000");
} // end drawIt


export const scriptInfo = {
  title: "Stitched Containers",
  interactive: true,                // true: show the drag handles (params.points)
  elements: {},

  params: {
    containers: 4,
    density: 90,
    color: "#006699",
    lineWidth: 0.5,
    points: [],
    madeFor: null
  }, // end params

  help: {
    containers: "How many containers, from 3 to 6. Each has a handle at its centre; drag it to move the container.",
    density: "How many points are round each container's circle. More points give a finer pattern."
  }, // end help

  controls: {
    containers: { label: "Containers", widget: "range", min: 3, max: 6, step: 1 },
    density: { label: "Density", widget: "range", min: 20, max: 240, step: 2 },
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
