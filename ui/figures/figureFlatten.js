/* figureFlatten.js
   ============================================================
   Figures Tab -- Flatten into artifact
   ============================================================
   Role:
     Makes a template of your own from a figure (Barry, 2026-12-04).
     Build the shape in a figure (a rectangle, two lines across it, the
     alignment grid to place them), then caption > Flatten into
     artifact... flattens what is drawn into one new artifact and saves
     it in utilities/artifacts/flat/ (node/artifactRequests.mjs). It is
     then offered in Template... > Artifacts and shown in Utilities >
     Artifacts. The figure itself is not changed: keep it, to change the
     template later and flatten it again (like a layered Photoshop file
     beside its flattened copy).

   What is flattened: every visible layer that is not a guide (so the
   alignment grid and the guide shapes are left out). Each is drawn once
   with drawState.record set, which collects every line it draws in
   canvas space (draw/drawUtilities.js); attach-point markers are not
   drawn meanwhile.

   What is stored (utilities/artifacts/flatArtifact.js has the object):
     segments  each line by its ends as fractions of the bounding box
     attach    the attach points, each as [segment, t]: the ends of
               lines that end or turn a corner (not the joints along a
               curve), the places where lines cross, and the attach
               points of any scaffold that was flattened
     width, height   the bounding box's size, so it comes back that size

   The list of flattened artifacts is read from the Node service into
   uiState.figures.flatArtifacts (loadFlatArtifacts), when the Figures
   caption is built and after each flatten.

   Exports:
     flattenFigure(tabId)
     loadFlatArtifacts()          reads the list; returns it
     flatChoices()                [{ value: "flat:<file>", label }] for Template...
     flatParams(file)             a copy of one artifact's params, or null
     fillFlatOptions()            puts the choices into Template...'s Artifacts group
   ============================================================ */

import { uiState }      from "/ui/uiState.js";
import { drawState }    from "/draw/drawState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { reportError }  from "/ui/errorReport.js";
import { applyTransform } from "/draw/drawTransform.js";
import { redrawFigure } from "./figureDraw.js";

const JOIN    = 0.5;     // ends closer than this (pixels) are the same point
const TURN    = 20;      // a joint turning more than this (degrees) is a corner, so an attach point
const MAX_ATTACH = 400;  // more attach points than this would bury the shape in markers


/* ------------------------------------------------------------
   recordFigure(tabState): every line the figure's visible non-guide
   layers draw, in canvas space, and the canvas places of the attach
   points of any scaffolds among them.
------------------------------------------------------------ */
function recordFigure(tabState) {
  const figure = tabState.figure;
  const lines  = [];
  const sourceAttach = [];
  const keepFinal = drawState.final;
  try {
    drawState.final = false;
    figure.layers.forEach((layer, i) => {
      if (!layer || layer.deleted || !layer.visible || layer.role === "guide") return;
      const inst = tabState.instances?.[i];
      if (!inst || typeof inst.draw !== "function") return;
      drawState.record    = [];
      drawState.transform = layer.transform || null;
      inst.draw();
      lines.push(...drawState.record);

      // A scaffold's own attach points stay attach points.
      if (typeof inst.attachPoints === "function" && typeof inst.infrastructure === "function") {
        const arms = inst.infrastructure();
        for (const { arm, t } of inst.attachPoints()) {
          const a = arms.find((x) => x.id === arm);
          if (!a) continue;
          let p;
          if (a.points) {
            const f = t * (a.points.length - 1), k = Math.min(Math.floor(f), a.points.length - 2);
            const s = a.points[k], e = a.points[k + 1];
            p = { x: s.x + (e.x - s.x) * (f - k), y: s.y + (e.y - s.y) * (f - k) };
          } else {
            p = { x: a.a.x + (a.b.x - a.a.x) * t, y: a.a.y + (a.b.y - a.a.y) * t };
          }
          sourceAttach.push(applyTransform(layer.transform || null, p));
        }
      }
    });
  } finally {
    drawState.record    = null;
    drawState.transform = null;
    drawState.final     = keepFinal;
  }
  return { lines, sourceAttach };
} // end recordFigure


/* ------------------------------------------------------------
   findAttachPoints(lines, extra): line ends that end or turn a corner,
   crossings, and the extra points given, closer together than 1 px
   counted once.
------------------------------------------------------------ */
function findAttachPoints(lines, extra) {
  const key = (p) => Math.round(p.x / JOIN) + "," + Math.round(p.y / JOIN);

  // Ends: how many lines meet at each, and in which directions they leave.
  const ends = new Map();
  for (const { a, b } of lines) {
    for (const [p, q] of [[a, b], [b, a]]) {
      const k = key(p);
      if (!ends.has(k)) ends.set(k, { p, dirs: [] });
      ends.get(k).dirs.push(Math.atan2(q.y - p.y, q.x - p.x));
    }
  }
  const found = [];
  for (const { p, dirs } of ends.values()) {
    if (dirs.length !== 2) { found.push(p); continue; }          // an end, or where three or more meet
    // Two lines: a straight-through joint leaves in opposite directions.
    let turn = Math.abs(dirs[0] - dirs[1]) * 180 / Math.PI;
    if (turn > 180) turn = 360 - turn;
    if (180 - turn > TURN) found.push(p);                       // a corner
  }

  // Crossings: two lines that cross away from their ends.
  if (lines.length <= 3000) {
    for (let i = 0; i < lines.length; i++) {
      const s = lines[i];
      for (let j = i + 1; j < lines.length; j++) {
        const r = lines[j];
        const d = (s.b.x - s.a.x) * (r.b.y - r.a.y) - (s.b.y - s.a.y) * (r.b.x - r.a.x);
        if (Math.abs(d) < 1e-9) continue;                          // parallel
        const t = ((r.a.x - s.a.x) * (r.b.y - r.a.y) - (r.a.y - s.a.y) * (r.b.x - r.a.x)) / d;
        const u = ((r.a.x - s.a.x) * (s.b.y - s.a.y) - (r.a.y - s.a.y) * (s.b.x - s.a.x)) / d;
        if (t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999) {
          found.push({ x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t });
        }
      }
    }
  }

  found.push(...extra);

  // Once each.
  const once = [];
  for (const p of found) if (!once.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1)) once.push(p);
  return once;
} // end findAttachPoints


/* onWhichLine: [segment index, t] for the line a point lies on, or null. */
function onWhichLine(lines, p) {
  let best = null, bestD = 0.75;
  lines.forEach(({ a, b }, i) => {
    const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
    if (!len2) return;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
    const d = Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y);
    if (d < bestD) { bestD = d; best = [i, Math.round(t * 10000) / 10000]; }
  });
  return best;
} // end onWhichLine


/* ============================================================
   flattenFigure(tabId)
   ------------------------------------------------------------
   Asks for a name, flattens the figure's visible non-guide layers and
   saves the result. Returns the file name written, or null.
   ============================================================ */
export async function flattenFigure(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return null;

  const { lines: raw, sourceAttach } = recordFigure(tabState);
  redrawFigure(tabId);           // recording drew on the canvas; put the figure back

  // No zero-length lines, and each line once.
  const seen  = new Set();
  const lines = raw.filter(({ a, b }) => {
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.01) return false;
    const r = (p) => Math.round(p.x * 10) + "," + Math.round(p.y * 10);
    const k = [r(a), r(b)].sort().join("|");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  if (!lines.length) {
    window.alert("Nothing to flatten: no visible layer (other than guides) draws anything.");
    return null;
  }

  const suggested = tabState.figure.name && !/^Untitled/.test(tabState.figure.name) ? tabState.figure.name : "";
  const title = (window.prompt("Name for the new artifact:", suggested) || "").trim();
  if (!title) return null;
  if (!/[A-Za-z0-9]/.test(title)) { window.alert("The name needs at least one letter or digit."); return null; }
  const already = (uiState.figures.flatArtifacts || []).find((x) => (x.data.title || "").toLowerCase() === title.toLowerCase());
  if (already && !window.confirm("There is already an artifact called " + title + ". Replace it?")) return null;

  // The bounding box, and every point as fractions of it.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const { a, b } of lines) for (const p of [a, b]) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  const width = Math.max(maxX - minX, 1), height = Math.max(maxY - minY, 1);
  const r5 = (n) => Math.round(n * 100000) / 100000;
  const segments = lines.map(({ a, b }) =>
    [r5((a.x - minX) / width), r5((a.y - minY) / height), r5((b.x - minX) / width), r5((b.y - minY) / height)]);

  const attach = [];
  for (const p of findAttachPoints(lines, sourceAttach)) {
    const at = onWhichLine(lines, p);
    if (at) attach.push(at);
    if (attach.length >= MAX_ATTACH) break;
  }

  const data = { format: 1, width: Math.round(width), height: Math.round(height), segments, attach,
                 from: tabState.figure.name || "", made: new Date().toISOString().slice(0, 10) };
  try {
    const answer = await nodeDispatch("writeFlatArtifact", { title, data });
    await loadFlatArtifacts();
    fillFlatOptions();
    window.alert("Saved as the artifact " + title + " (" + segments.length + " lines, " + attach.length +
                 " attach points). Template... > Artifacts inserts it.");
    return answer.file;
  } catch (err) {
    reportError("Figures: Flatten into artifact", err);
    return null;
  }
} // end flattenFigure


/* loadFlatArtifacts: reads every flattened artifact into
   uiState.figures.flatArtifacts ([{ file, data }]); a damaged file is
   reported and left out. */
export async function loadFlatArtifacts() {
  try {
    const answer = await nodeDispatch("listFlatArtifacts", {});
    const good = [];
    for (const item of answer.items || []) {
      if (item.error || !item.data || !Array.isArray(item.data.segments)) {
        reportError("Flattened artifact " + item.file, new Error(item.error || "not a flattened artifact"));
        continue;
      }
      good.push(item);
    }
    uiState.figures.flatArtifacts = good;
  } catch (err) {
    reportError("Figures: reading the flattened artifacts", err);
  }
  return uiState.figures.flatArtifacts;
} // end loadFlatArtifacts


/* flatChoices: Template...'s entries for the flattened artifacts. */
export function flatChoices() {
  return (uiState.figures.flatArtifacts || []).map((x) => ({ value: "flat:" + x.file, label: x.data.title || x.file }));
} // end flatChoices


/* flatParams: the params a layer of one flattened artifact starts with. */
export function flatParams(file) {
  const item = (uiState.figures.flatArtifacts || []).find((x) => x.file === file);
  if (!item) return null;
  const d = item.data;
  return structuredClone({ title: d.title || file, segments: d.segments, attach: d.attach || [],
                           width: d.width || 300, height: d.height || 200 });
} // end flatParams


/* fillFlatOptions: the flattened artifacts at the end of Template...'s
   Artifacts group (each marked with the class flat, so a refill replaces
   them). */
export function fillFlatOptions() {
  const group = document.querySelector("#figureTemplateSelect optgroup[label='Artifacts']");
  if (!group) return;
  for (const old of group.querySelectorAll("option.flat")) old.remove();
  for (const c of flatChoices()) {
    const option = document.createElement("option");
    option.className   = "flat";
    option.value       = c.value;
    option.textContent = c.label;
    group.appendChild(option);
  }
} // end fillFlatOptions

// end figureFlatten.js
