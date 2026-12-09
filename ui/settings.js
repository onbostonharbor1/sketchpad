/* ui/settings.js
   ============================================================
   Settings (S11, Barry, 8 December 2026)
   ============================================================
   Numbers and switches that used to be fixed in the code, changed on
   Utilities > Settings (ui/utilities/utilitiesSettings.js) and kept in
   one file, utilities/settings.json, in source control.

   The defaults stay here, in SETTINGS below. The file holds only what
   has been changed: a setting missing from it uses its default, so an
   old or partial file still works and a new setting needs nothing added
   to the file. Reset on the Settings page takes a setting out of the
   file. The file is written by the Node service (writeSettings,
   node/settingsRequests.mjs) whenever a setting changes; it is plain
   JSON grouped as on the page, so it can be edited in VS Code too.

   Code that uses a setting asks setting(key) each time it needs the
   value, so a change takes effect at once. A few settings live in other
   objects (the drawing time limit in drawState, the thumbnails in
   uiState, handle sizes in the interactor's presets); their apply
   function copies the value there when the settings are read and when
   one changes. Canvas size takes effect the next time Sketchpad starts.

   The values read from the file are in uiState.settings: { key: value }.

   Exports:
     SETTINGS                   the table: groups of { key, label, kind, default, min, max, step, unit, note, apply? }
     setting(key)               the value now (the file's, else the default)
     loadSettings()             read the file at start-up and apply
     changeSetting(key, value)  set one value, write the file, apply
     resetSetting(key)          back to the default, out of the file
     objectDefaultKeys          parameter names a "New objects" default can set
     applyObjectDefaults(params) lay the "New objects" settings over a new object's parameters
   ============================================================ */

import { uiState }      from "/ui/uiState.js";
import { drawState }    from "/draw/drawState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { PointPickerPresets } from "/ui/interactor.js";

/* The table. kind: "number", "boolean", "text" (a colour), or "optional"
   (a number that may be left empty: then each object keeps its own). */
export const SETTINGS = [
  { group: "Thumbnails", items: [
    { key: "thumbnailsOn",   label: "Show pictures in the lists", kind: "boolean", default: true,
      apply: (v) => { uiState.thumbnails.on = v; } },
    { key: "thumbnailSize",  label: "Picture size", kind: "number", default: 50, min: 30, max: 200, step: 2, unit: "px",
      apply: (v) => { uiState.thumbnails.size = v; } }
  ]},
  { group: "Drawing", items: [
    { key: "timeLimit",      label: "Drawing time limit", kind: "number", default: 2, min: 0.5, max: 30, step: 0.5, unit: "s",
      note: "A drawing that runs longer stops with \"Drawing stopped\".",
      apply: (v) => { drawState.timeLimit = v * 1000; } },
    { key: "canvasWidth",    label: "Canvas width",  kind: "number", default: 800, min: 400, max: 2000, step: 50, unit: "px",
      note: "Takes effect the next time Sketchpad starts." },
    { key: "canvasHeight",   label: "Canvas height", kind: "number", default: 800, min: 400, max: 2000, step: 50, unit: "px",
      note: "Takes effect the next time Sketchpad starts." }
  ]},
  { group: "New objects (empty: each object keeps its own)", items: [
    { key: "newLineWidth",   param: "lineWidth", label: "Line width", kind: "optional", default: null, min: 0.25, max: 6, step: 0.25 },
    { key: "newColor",       param: "color",     label: "Colour",     kind: "text",     default: "" },
    { key: "newRadius",      param: "radius",    label: "Radius",     kind: "optional", default: null, min: 10, max: 600, step: 1 },
    { key: "newNodes",       param: "numNodes",  label: "Nodes",      kind: "optional", default: null, min: 2, max: 400, step: 1 },
    { key: "newSteps",       param: "numSteps",  label: "Steps",      kind: "optional", default: null, min: 2, max: 400, step: 1 },
    { key: "newSkip",        param: "skip",      label: "Skip",       kind: "optional", default: null, min: 0, max: 100, step: 1 },
    { key: "newPoints",      param: "numPoints", label: "Points (objects with a Points slider)", kind: "optional", default: null, min: 2, max: 60, step: 1 }
  ]},
  { group: "Figures: seeing", items: [
    { key: "dimOtherLayers", label: "Other layers' strength", kind: "number", default: 0.2, min: 0.05, max: 1, step: 0.05,
      note: "1 is full strength." },
    { key: "dimGrid",        label: "Alignment grid's strength (not chosen)", kind: "number", default: 0.6, min: 0.05, max: 1, step: 0.05 },
    { key: "dimGreen",       label: "Green points' strength (other layers)", kind: "number", default: 0.6, min: 0.05, max: 1, step: 0.05 },
    { key: "seePointSize",   label: "See points dot", kind: "number", default: 2.5, min: 1, max: 8, step: 0.5, unit: "px" },
    { key: "crossingMarkSize", label: "Crossing mark", kind: "number", default: 5, min: 2, max: 12, step: 0.5, unit: "px" },
    { key: "weldDiscSize",   label: "Weld disc", kind: "number", default: 9, min: 4, max: 20, step: 0.5, unit: "px" },
    { key: "plusSize",       label: "The small plus", kind: "number", default: 10, min: 4, max: 20, step: 0.5, unit: "px" },
    { key: "boxPad",         label: "Centroid box margin", kind: "number", default: 6, min: 0, max: 30, step: 1, unit: "px" },
    { key: "rotationStem",   label: "Rotation handle stem", kind: "number", default: 26, min: 10, max: 80, step: 1, unit: "px" },
    { key: "centroidSize",   label: "Centroid diamond", kind: "number", default: 7, min: 3, max: 20, step: 0.5, unit: "px" },
    { key: "rotationHandle", label: "Rotation handle", kind: "number", default: 6, min: 3, max: 20, step: 0.5, unit: "px" },
    { key: "cornerSquare",   label: "Corner square (resize)", kind: "number", default: 4, min: 2, max: 12, step: 0.5, unit: "px" },
    { key: "handleSize",     label: "Handle dot", kind: "number", default: 5, min: 2, max: 12, step: 0.5, unit: "px",
      apply: (v) => { PointPickerPresets.handleRadius = v; } },
    { key: "seePointsStart", label: "See points ticked in a new figure", kind: "boolean", default: false }
  ]},
  { group: "Figures: reaching and grabbing", items: [
    { key: "weldReach",      label: "Right-click weld reach", kind: "number", default: 40, min: 5, max: 200, step: 1, unit: "px",
      note: "A line counts for a weld only if one of its points is this near." },
    { key: "clickSlop",      label: "Click slop", kind: "number", default: 4, min: 1, max: 20, step: 1, unit: "px",
      note: "How far a press may move and still be a click." },
    { key: "handleGrab",     label: "Handle grab range", kind: "number", default: 10, min: 3, max: 30, step: 1, unit: "px",
      apply: (v) => { PointPickerPresets.hitTolerance = v; } },
    { key: "centroidGrab",   label: "Centroid and rotation handle grab range", kind: "number", default: 9, min: 3, max: 30, step: 1, unit: "px" },
    { key: "cornerGrab",     label: "Corner square grab range", kind: "number", default: 6, min: 2, max: 30, step: 1, unit: "px" },
    { key: "nudge",          label: "Arrow key step", kind: "number", default: 1, min: 0.5, max: 20, step: 0.5, unit: "px" },
    { key: "nudgeShift",     label: "Arrow key step with Shift", kind: "number", default: 10, min: 1, max: 100, step: 1, unit: "px" },
    { key: "nailsPerShift",  label: "Points per Shift+arrow (sliding a weld)", kind: "number", default: 10, min: 1, max: 50, step: 1 },
    { key: "insertOffset",   label: "New layer offset (right and down)", kind: "number", default: 20, min: 0, max: 100, step: 1, unit: "px" },
    { key: "markTryTime",    label: "Crossing marks checked for", kind: "number", default: 250, min: 50, max: 2000, step: 50, unit: "ms" }
  ]},
  { group: "Undo", items: [
    { key: "undoSteps",      label: "Steps kept", kind: "number", default: 50, min: 5, max: 500, step: 5 },
    { key: "undoGap",        label: "Pause that separates two steps", kind: "number", default: 1.5, min: 0.2, max: 10, step: 0.1, unit: "s" }
  ]},
  { group: "Nail image (Save image for Snagit)", items: [
    { key: "imageSize",      label: "Picture size (longer side)", kind: "number", default: 4000, min: 500, max: 12000, step: 100, unit: "px" },
    { key: "imageMargin",    label: "Margin", kind: "number", default: 120, min: 0, max: 1000, step: 10, unit: "px" },
    { key: "crosshairArm",   label: "Crosshair half-width", kind: "number", default: 14, min: 2, max: 100, step: 1, unit: "px" },
    { key: "crosshairLine",  label: "Crosshair line width", kind: "number", default: 2, min: 0.5, max: 10, step: 0.5, unit: "px" }
  ]},
  { group: "Lists and Home", items: [
    { key: "cardRows",       label: "Rows of pictures in a card before it scrolls", kind: "number", default: 6, min: 1, max: 30, step: 1 },
    { key: "homeBarShown",   label: "Problems listed in the Home bar", kind: "number", default: 5, min: 1, max: 50, step: 1 },
    { key: "errorBarShown",  label: "Errors listed in the error bar", kind: "number", default: 5, min: 1, max: 50, step: 1 }
  ]},
  { group: "Sweep and Animate", items: [
    { key: "sweepPicture",   label: "Sweep picture size", kind: "number", default: 140, min: 60, max: 400, step: 10, unit: "px" },
    { key: "animateRate",    label: "Animate's starting rate", kind: "number", default: 1, min: 0.2, max: 3, step: 0.1, unit: "s per frame" }
  ]},
  { group: "Housekeeping", items: [
    { key: "instrument",     label: "Record timings from the start", kind: "boolean", default: false,
      apply: (v) => { if (v) uiState.instrument.on = true; } }
  ]}
];

const BY_KEY = new Map(SETTINGS.flatMap((g) => g.items).map((s) => [s.key, s]));

/* The parameter names a "New objects" setting can set, with its key. */
export const objectDefaultKeys = SETTINGS.flatMap((g) => g.items).filter((s) => s.param).map((s) => ({ key: s.key, param: s.param }));


/* applyObjectDefaults: a new object's parameters with the "New objects"
   settings that are set laid over them. Only parameters the object
   already has are touched, and only with a value of the same kind, so an
   object with no "radius" is not given one. */
export function applyObjectDefaults(params) {
  for (const { key, param } of objectDefaultKeys) {
    const value = setting(key);
    if (value === null || value === "" || value === undefined) continue;
    if (!Object.prototype.hasOwnProperty.call(params, param)) continue;
    if (typeof params[param] !== typeof value) continue;
    params[param] = value;
  }
  return params;
} // end applyObjectDefaults


/* setting: the value now: the file's if it has one, else the default. */
export function setting(key) {
  const def = BY_KEY.get(key);
  if (!def) throw new Error("setting: no setting " + key);
  const saved = uiState.settings?.[key];
  return saved === undefined ? def.default : saved;
} // end setting


/* applyOne: copies a setting into the object that uses it, if it has an apply. */
function applyOne(key) {
  const def = BY_KEY.get(key);
  if (def && typeof def.apply === "function") def.apply(setting(key));
} // end applyOne


/* loadSettings: reads utilities/settings.json (Node service) into
   uiState.settings and applies them. Without the file or the service,
   every setting keeps its default. */
export async function loadSettings() {
  let values = {};
  try {
    const result = await nodeDispatch("readSettings", {});
    values = result?.settings && typeof result.settings === "object" ? result.settings : {};
  } catch (err) {
    values = {};
  }
  uiState.settings = {};
  for (const [key, value] of Object.entries(flatten(values))) if (BY_KEY.has(key)) uiState.settings[key] = value;
  for (const key of BY_KEY.keys()) applyOne(key);
  // Canvas size: only here, at start-up (a change on the page waits for the
  // next start, so nothing on screen is resized under you). resetCanvas
  // (draw/drawState.js) takes its size from drawState at every redraw.
  drawState.canvasWidth  = uiState.canvasWidth  = setting("canvasWidth");
  drawState.canvasHeight = uiState.canvasHeight = setting("canvasHeight");
} // end loadSettings


/* changeSetting: one setting set, the file written, applied at once. */
export async function changeSetting(key, value) {
  if (!BY_KEY.has(key)) throw new Error("changeSetting: no setting " + key);
  uiState.settings[key] = value;
  applyOne(key);
  await writeFile();
} // end changeSetting


/* resetSetting: back to the default; the setting leaves the file. */
export async function resetSetting(key) {
  delete uiState.settings[key];
  applyOne(key);
  await writeFile();
} // end resetSetting


/* writeFile: the changed settings, grouped as on the page, to utilities/settings.json. */
async function writeFile() {
  const grouped = {};
  for (const group of SETTINGS) {
    const inGroup = {};
    for (const item of group.items) if (uiState.settings[item.key] !== undefined) inGroup[item.key] = uiState.settings[item.key];
    if (Object.keys(inGroup).length) grouped[group.group] = inGroup;
  }
  await nodeDispatch("writeSettings", { settings: grouped });
} // end writeFile


/* flatten: the file's groups ({ "Drawing": { timeLimit: 3 } }) as one { key: value }. */
function flatten(grouped) {
  const out = {};
  for (const value of Object.values(grouped || {})) {
    if (value && typeof value === "object" && !Array.isArray(value)) Object.assign(out, value);
  }
  return out;
} // end flatten

// end settings.js
