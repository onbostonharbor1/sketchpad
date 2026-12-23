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

   Control macros (Build 503): the file's Macros group holds, for each
   control macro changed in Control Macro Defaults, its changed numbers
   (min, max, step, default) as JSON text. They are laid over the
   conventions table (ui/controls/builders/conventions.js) at start-up;
   one that cannot be used is dropped and the macro stays as written.

   Exports:
     SETTINGS                   the table: groups of { key, help, label, kind, default, min, max, step, unit, apply? }
     setting(key)               the value now (the file's, else the default)
     loadSettings()             read the file at start-up and apply
     changeSetting(key, value)  set one value, write the file, apply
     resetSetting(key)          back to the default, out of the file
     objectDefaultKeys          parameter names a "New objects" default can set
     applyObjectDefaults(params) lay the "New objects" settings over a new object's parameters
     saveMacro(name, values)    change one control macro and write the file
   ============================================================ */

import { uiState }      from "/ui/uiState.js";
import { drawState }    from "/draw/drawState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { PointPickerPresets } from "/ui/interactor.js";
import { applyMacro, macros, factory, CONVENTIONS } from "./controls/builders/conventions.js";

/* The table. kind: "number", "boolean", "text" (a colour), or "optional"
   (a number that may be left empty: then each object keeps its own). */
export const SETTINGS = [
  // The look (Barry, 23 December): each is a class on the page's body, styled in css/look.css. Untick to go back.
  { group: "Look", items: [
    { key: "quietColors", help: "On: the left column, buttons and frames are white and light grey, and each tab's colour is only an accent. Off: the tinted look.",
      label: "Quiet colours", kind: "boolean", default: true,
      apply: (on) => { setLook("look-quiet", on); } },
    { key: "flatTabs", help: "On: the tabs and subtabs are plain words with a line under the chosen one. Off: the folder-shaped tabs.",
      label: "Flat tabs", kind: "boolean", default: true,
      apply: (on) => { setLook("look-flat-tabs", on); } }
  ]},
  { group: "Drawing", items: [
    { key: "timeLimit", help: "A drawing that runs longer than this stops, with \"Drawing stopped\" in the error bar. The clock is checked at each line, arc and stroke, so a long calculation with no drawing can still hold the page up.",
      label: "Drawing time limit", kind: "number", default: 2, min: 0.5, max: 30, step: 0.5, unit: "s",
      apply: (v) => { drawState.timeLimit = v * 1000; } },
    { key: "previewSize", help: "How big a picture shows when the pointer rests on a small one (ui/thumbnailPreview.js). The small pictures stay their size.",
      label: "Thumbnail preview size", kind: "number", default: 300, min: 100, max: 800, step: 10, unit: "px" },
    { key: "canvasWidth", help: "The drawing canvas's width. Takes effect the next time Sketchpad starts.",
      label: "Canvas width",  kind: "number", default: 800, min: 400, max: 2000, step: 50, unit: "px" },
    { key: "canvasHeight", help: "The drawing canvas's height. Takes effect the next time Sketchpad starts.",
      label: "Canvas height", kind: "number", default: 800, min: 400, max: 2000, step: 50, unit: "px" }
  ]},
  { group: "New objects (empty: each object keeps its own)", items: [
    { key: "newLineWidth", help: "A new object (Draw, or inserted in Figures) starts with this line width, if it has a Line width setting. Empty: each object keeps its own.",   param: "lineWidth", label: "Line width", kind: "optional", default: null, min: 0.25, max: 6, step: 0.25 },
    { key: "newColor", help: "A new object in Draw starts with this colour (a name such as blue, or #rrggbb). In Figures, layers keep their own cycle of colours. Empty: each object keeps its own.",       param: "color",     label: "Colour",     kind: "text",     default: "" },
    { key: "newRadius", help: "A new object with a Radius setting starts with this radius. Empty: each object keeps its own.",      param: "radius",    label: "Radius",     kind: "optional", default: null, min: 10, max: 600, step: 1 },
    { key: "newNodes", help: "A new object with a Nodes setting starts with this many nodes. Empty: each object keeps its own.",       param: "numNodes",  label: "Nodes",      kind: "optional", default: null, min: 2, max: 400, step: 1 },
    { key: "newSteps", help: "A new object with a Steps setting (the Line included) starts with this many steps. Empty: each object keeps its own.",       param: "steps",     label: "Steps",      kind: "optional", default: null, min: 1, max: 400, step: 1 },
    { key: "newSkip", help: "A new object with a Skip setting starts with this skip. Empty: each object keeps its own.",        param: "skip",      label: "Skip",       kind: "optional", default: null, min: 0, max: 100, step: 1 }
  ]},
  { group: "Figures: seeing", items: [
    { key: "dimOtherLayers", help: "In Figures, how strongly the layers you are not working on are drawn: 1 is full strength, small is faint.",
      label: "Other layers' strength", kind: "number", default: 0.2, min: 0.05, max: 1, step: 0.05 },
    { key: "dimGrid", help: "How strongly the alignment grid is drawn when it is not the chosen layer.",
      label: "Alignment grid's strength (not chosen)", kind: "number", default: 0.6, min: 0.05, max: 1, step: 0.05 },
    { key: "dimGreen", help: "How strongly the green points of the other layers are drawn.",
      label: "Green points' strength (other layers)", kind: "number", default: 0.6, min: 0.05, max: 1, step: 0.05 },
    { key: "seePointSize", help: "The size of the dots See points draws on every point.",
      label: "See points dot", kind: "number", default: 2.5, min: 1, max: 8, step: 0.5, unit: "px" },
    { key: "crossingMarkSize", help: "The size of the purple crossing marks.",
      label: "Crossing mark", kind: "number", default: 5, min: 2, max: 12, step: 0.5, unit: "px" },
    { key: "weldDiscSize", help: "The size of a weld disc.",
      label: "Weld disc", kind: "number", default: 9, min: 4, max: 20, step: 0.5, unit: "px" },
    { key: "plusSize", help: "The size of the small plus that shows where a point can be marked.",
      label: "The small plus", kind: "number", default: 10, min: 4, max: 20, step: 0.5, unit: "px" },
    { key: "boxPad", help: "How far the centroid's dashed box stands off the layer.",
      label: "Centroid box margin", kind: "number", default: 6, min: 0, max: 30, step: 1, unit: "px" },
    { key: "rotationStem", help: "How far above the box the rotation handle sits.",
      label: "Rotation handle stem", kind: "number", default: 26, min: 10, max: 80, step: 1, unit: "px" },
    { key: "centroidSize", help: "The size of the centroid's diamond.",
      label: "Centroid diamond", kind: "number", default: 7, min: 3, max: 20, step: 0.5, unit: "px" },
    { key: "rotationHandle", help: "The size of the rotation handle.",
      label: "Rotation handle", kind: "number", default: 6, min: 3, max: 20, step: 0.5, unit: "px" },
    { key: "cornerSquare", help: "The size of the corner squares that resize a layer.",
      label: "Corner square (resize)", kind: "number", default: 4, min: 2, max: 12, step: 0.5, unit: "px" },
    { key: "handleSize", help: "The size of the red handle dots (Draw and Figures).",
      label: "Handle dot", kind: "number", default: 5, min: 2, max: 12, step: 0.5, unit: "px",
      apply: (v) => { PointPickerPresets.handleRadius = v; } },
    { key: "seePointsStart", help: "On: a figure opens with See points ticked.",
      label: "See points ticked in a new figure", kind: "boolean", default: false }
  ]},
  { group: "Figures: reaching and grabbing", items: [
    { key: "weldReach", help: "A right-click welds only lines that have a point this near the click; farther lines are left alone.",
      label: "Right-click weld reach", kind: "number", default: 40, min: 5, max: 200, step: 1, unit: "px" },
    { key: "clickSlop", help: "A press that moves less than this still counts as a click, not a drag.",
      label: "Click slop", kind: "number", default: 4, min: 1, max: 20, step: 1, unit: "px" },
    { key: "handleGrab", help: "How near a handle a press must be to grab it.",
      label: "Handle grab range", kind: "number", default: 10, min: 3, max: 30, step: 1, unit: "px",
      apply: (v) => { PointPickerPresets.hitTolerance = v; } },
    { key: "centroidGrab", help: "How near the centroid or the rotation handle a press must be to grab it.",
      label: "Centroid and rotation handle grab range", kind: "number", default: 9, min: 3, max: 30, step: 1, unit: "px" },
    { key: "cornerGrab", help: "How near a corner square a press must be to grab it.",
      label: "Corner square grab range", kind: "number", default: 6, min: 2, max: 30, step: 1, unit: "px" },
    { key: "nudge", help: "How far an arrow key moves a selected handle or layer.",
      label: "Arrow key step", kind: "number", default: 1, min: 0.5, max: 20, step: 0.5, unit: "px" },
    { key: "nudgeShift", help: "How far an arrow key moves it with Shift held.",
      label: "Arrow key step with Shift", kind: "number", default: 10, min: 1, max: 100, step: 1, unit: "px" },
    { key: "nailsPerShift", help: "How many points a selected weld slides with Shift and an arrow key.",
      label: "Points per Shift+arrow (sliding a weld)", kind: "number", default: 10, min: 1, max: 50, step: 1 },
    { key: "insertOffset", help: "A second copy of the same object is inserted this far right and down from the first, so they do not sit on top of each other.",
      label: "New layer offset (right and down)", kind: "number", default: 20, min: 0, max: 100, step: 1, unit: "px" },
    { key: "markTryTime", help: "How long the crossing marks are checked after each change; crossings not checked in time show as grey rings.",
      label: "Crossing marks checked for", kind: "number", default: 250, min: 50, max: 2000, step: 50, unit: "ms" }
  ]},
  { group: "Figure solver", items: [
    { key: "solverTolerance", help: "How far apart two welded points may be and still count as met. A weld further apart is shown broken (15 December).",
      label: "Weld tolerance", kind: "number", default: 1, min: 0.1, max: 10, step: 0.1, unit: "px" },
  ] },
  { group: "Undo", items: [
    { key: "undoSteps", help: "How many steps Undo keeps for each tab or figure.",
      label: "Steps kept", kind: "number", default: 50, min: 5, max: 500, step: 5 },
    { key: "undoGap", help: "Changes with the same handle or slider closer together than this are one undo step.",
      label: "Pause that separates two steps", kind: "number", default: 1.5, min: 0.2, max: 10, step: 0.1, unit: "s" }
  ]},
  { group: "Print Image", items: [
    { key: "imageSize", help: "Save image for Snagit: the picture's longer side, in pixels.",
      label: "Picture size (longer side)", kind: "number", default: 4000, min: 500, max: 12000, step: 100, unit: "px" },
    { key: "imageMargin", help: "Save image for Snagit: the white margin round the nails.",
      label: "Margin", kind: "number", default: 120, min: 0, max: 1000, step: 10, unit: "px" },
    { key: "crosshairArm", help: "Save image for Snagit: half the width of each nail's crosshair.",
      label: "Crosshair half-width", kind: "number", default: 14, min: 2, max: 100, step: 1, unit: "px" },
    { key: "crosshairLine", help: "Save image for Snagit: the crosshair's line width.",
      label: "Crosshair line width", kind: "number", default: 2, min: 0.5, max: 10, step: 0.5, unit: "px" }
  ]},
  { group: "Lists and Home", items: [
    { key: "cardRows", help: "About this many rows of pictures show in a category card before it scrolls.",
      label: "Rows of pictures in a card before it scrolls", kind: "number", default: 6, min: 1, max: 30, step: 1 },
    { key: "homeBarShown", help: "How many problems the bar at the top of Home lists.",
      label: "Problems listed in the Home bar", kind: "number", default: 5, min: 1, max: 50, step: 1 },
    { key: "errorBarShown", help: "How many different errors the red error bar lists.",
      label: "Errors listed in the error bar", kind: "number", default: 5, min: 1, max: 50, step: 1 }
  ]},
  { group: "Sweep and Animate", items: [
    { key: "sweepPicture", help: "The size of each picture in Sweep a setting.",
      label: "Sweep picture size", kind: "number", default: 140, min: 60, max: 400, step: 10, unit: "px" },
    { key: "animateRate", help: "Where the Seconds per frame slider starts in Animate a setting.",
      label: "Animate's starting rate", kind: "number", default: 1, min: 0.2, max: 3, step: 0.1, unit: "s per frame" }
  ]},
  { group: "Housekeeping", items: [
    { key: "keepLogsDays", help: "Logs older than this many days are deleted by themselves: at start-up (manifest checks and other logs) and when Utilities > Tools > Stuff > Show Logs opens (error logs too). An error log with an error not yet ticked is always kept. Empty: keep every log.",
      label: "Keep logs for", kind: "optional", default: null, emptyMeans: "keep all", min: 1, max: 3650, step: 1, unit: "days" },
    { key: "instrument", help: "On: Record timings is ticked from the start (Utilities Commands).",
      label: "Record timings from the start", kind: "boolean", default: false,
      apply: (v) => { if (v) uiState.instrument.on = true; } }
  ]}
];

const BY_KEY = new Map(SETTINGS.flatMap((g) => g.items).map((s) => [s.key, s]));

/* The parameter names a "New objects" setting can set, with its key. */
export const objectDefaultKeys = SETTINGS.flatMap((g) => g.items).filter((s) => s.param).map((s) => ({ key: s.key, param: s.param }));


/* setLook: puts one of the look classes (css/look.css) on the page's body, or takes it off. */
function setLook(className, on) {
  document.body.classList.toggle(className, !!on);
} // end setLook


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
  // The changed control macros; one that cannot be read or used goes back to the table as written.
  for (const name of macros) {
    try {
      applyMacro(name, JSON.parse(values.Macros?.[name] || "{}"));
    } catch {
      applyMacro(name);
    }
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


/* saveMacro: changes one control macro (applyMacro, which throws on numbers it cannot use) and writes
   the file. If the file cannot be written, the macro goes back to what it was and the error is passed on. */
export async function saveMacro(name, values) {
  const before = CONVENTIONS[name];
  applyMacro(name, values);
  try {
    await writeFile();
  } catch (err) {
    CONVENTIONS[name] = before;
    throw err;
  }
} // end saveMacro

/* writeFile: the changed settings, grouped as on the page, to utilities/settings.json. */
async function writeFile() {
  const grouped = {};
  // Each control macro's numbers that differ from the table as written.
  for (const name of macros) {
    const changes = {};
    for (const [key, value] of Object.entries(CONVENTIONS[name])) {
      if (factory[name][key] !== value) changes[key] = value;
    }
    if (Object.keys(changes).length) {
      grouped.Macros = grouped.Macros || {};
      grouped.Macros[name] = JSON.stringify(changes);
    }
  }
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
