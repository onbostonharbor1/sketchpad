/* controls/builders/conventions.js
   ============================================================
   Controls by name alone (Tier A, Barry's idea: "just entering
   'line width' would be sufficient for specifying the type of control")
   ============================================================
   A script or Draw object may declare a well-known setting by name only,
   and get the whole control from the table below:

       controls: { lineWidth: true, color: true, steps: true }

   or with one change ({ lineWidth: { max: 3 } } keeps the rest).

   A control is filled from the table only when it says nothing about
   its widget (no widget, type or control field): every control written
   in full, which is every one today, is left exactly as it is.

   Help (Build 547): a macro may carry a general line, help. It is the hover text of the control's name.
   A script or Draw object says something of its own in a `help` area beside `controls`, the setting's
   name then the text, and that wins over the macro's line.

   The table grows as names come up. A name that is not in it, declared
   with nothing, becomes a plain text box (as before).

   Macros (Build 503): a control may say { widget: "macro", type: "steps" }
   to take the table's Steps control, with any field it gives itself
   (label, min, max ...) laid over it. Nineteen of the table's controls are
   macros whose min, max, step and default Barry can change in
   Utilities > Tools > Control Macro Defaults; the changed values are kept
   in Settings (macro.<name>, ui/settings.js) and laid over the table at
   start-up by applyMacro. Only those four numbers can be changed; the
   widget and label stay as written here (factory keeps the table as
   written, so a change can always be measured from it).

   Exports:
     CONVENTIONS, factory, macros
     applyMacro(name, values)  lays changed numbers over one macro
     expandSchema(schema)    every name-only control filled from the table
   ============================================================ */

export const CONVENTIONS = {
  guide:      { widget: "checkbox", label: "Bisector guide", default: false, help: "Shows the guide lines." },
  rigid:      { widget: "checkbox", label: "Rigid slide",    default: true, help: "Keeps the shape unchanged while it slides." },
  guides:     { widget: "guides",   label: "Background guides" },     // tick boxes saved as a list (draw/drawGuides.js)
  lineWidth:  { widget: "range",  label: "Line wid.",  min: 0.25, max: 3,  step: 0.25, default: 1, help: "How thick the lines are drawn." },
  opacity:    { widget: "range",  label: "Opacity",    min: 0,   max: 1,   step: 0.05, default: 1, help: "How solid it is: low is faint." },
  size:       { widget: "range",  label: "Size",       min: 0.1, max: 4,   step: 0.1, default: 1, help: "How big it is drawn, 1 being its normal size." },
  shorten:    { widget: "range",  label: "Shorten",    min: 0,   max: 15,  step: 1,   default: 0, help: "How many stitches are left off." },
  rangeFrom:  { widget: "range",  label: "Range from (%)", min: 0, max: 100, step: 1, default: 0,   help: "Where along the nails the stitching starts, as a share of the way. On a loop, a start past the end runs on round the start of the loop." },
  rangeTo:    { widget: "range",  label: "Range to (%)",   min: 0, max: 100, step: 1, default: 100, help: "Where along the nails the stitching ends. The range keeps its place along the line when the number of nails changes." },
  truncate:   { widget: "range",  label: "Truncate",   min: 0,   max: 100, step: 1,   default: 0, help: "How many stitches are left off the end of each set." },
  color:      { widget: "color",  label: "Color",                                    default: "#0000ff", help: "The colour of the lines." },
  color2:     { widget: "color",  label: "Color 2",                                  default: "#ff0000", help: "The second colour." },   // a second colour
  alpha:      { widget: "range",  label: "Transparency", min: 0.05, max: 1,   step: 0.05, default: 1, help: "How solid the lines are: low is faint." },
  steps:      { widget: "range",  label: "Steps",      min: 3,   max: 400, step: 1,   default: 20, help: "How many points or pieces the shape is divided into." },
  angle:      { widget: "range",  label: "Angle",      min: 0,   max: 360, step: 1,   default: 0, help: "An angle, in degrees." },
  rotation:   { widget: "range",  label: "Rotation",   min: 0,   max: 360, step: 1,   default: 0, help: "Turns it, in degrees." },
  radius:     { widget: "range",  label: "Radius",     min: 10,  max: 400, step: 5,   default: 150, help: "The size of the shape." },
  skip:       { widget: "range",  label: "Skip",       min: 1,   max: 100, step: 1,   default: 1, help: "How many points along each line jumps." },
  offset:     { widget: "range",  label: "Offset",     min: -50, max: 50,  step: 1,   default: 0, help: "Shifts it from its normal place." },
  grow:       { widget: "range",  label: "Grow",       min: -2,  max: 2,   step: 0.05, default: 0.4, help: "How much longer each line reaches than the one before it." },
  evenSpacing: { widget: "range", label: "Even spacing", min: 0,   max: 1,   step: 0.05, default: 0, help: "0 spaces the points evenly in the curve's own parameter, which bunches them where it slows down. 1 spaces them evenly by distance along the curve." },
  wave:       { widget: "range",  label: "Wave",       min: 0,   max: 60,  step: 1,   default: 0, help: "Pushes the points in and out in waves, this many pixels at most." },
  waveCount:  { widget: "range",  label: "Waves",      min: 1,   max: 40,  step: 1,   default: 8, help: "How many waves fit round the shape." },
  spacingBias: { widget: "range", label: "Spacing bias", min: -0.1, max: 0.2, step: 0.01, default: 0, help: "Crowds the points toward the start of the shape (above 0) or toward the end (below 0). It works best with Even spacing at 1." },
  jitter:     { widget: "range",  label: "Jitter",     min: 0,   max: 4,   step: 0.1, default: 0, help: "Moves every point a random amount, this many pixels at most, the same each time it is drawn." },
  jitterMode: { widget: "select", label: "Jitter mode", options: ["xy", "tangent", "radial", "smooth"], default: "xy", help: "Which way Jitter moves a point: any way (xy), along the shape (tangent), in and out across it (radial), or in smooth wobbles, so neighbouring points move together (smooth)." },
  jitterDetail: { widget: "range", label: "Jitter detail", min: 1, max: 24, step: 1, default: 4, help: "With Jitter mode smooth: how many wobbles fit round the shape. Few give a slow drift, many a ripple." },
  jitterDistribution: { widget: "select", label: "Jitter spread", options: ["uniform", "bell"], default: "uniform", help: "How Jitter picks its amounts: uniform (any amount up to the limit equally likely) or bell (most points stay close to where they were, an occasional one strays as far as the limit)." },
  jitterSeed: { widget: "range",  label: "Jitter seed", min: 1,   max: 99,  step: 1,   default: 1, help: "Which random pattern Jitter uses. The same seed gives the same points." },
  gapLeast:   { widget: "range",  label: "Least gap (places)", min: 1, max: 200, step: 1, default: 1, help: "With All pairs: the fewest places apart along the points that two points may be and still be joined. 1 joins neighbours too; raise it to leave out the short lines and open up the middle." },
  gapMost:    { widget: "range",  label: "Greatest gap (places)", min: 0, max: 200, step: 1, default: 0, help: "With All pairs: the most places apart that two points may be and still be joined. 0 means no limit; a small number keeps only the short lines, a ring of overlapping loops." },
  factor:     { widget: "range",  label: "Factor",     min: -10, max: 10,  step: 0.1, default: 2, help: "The number each point's place is multiplied by to find where its line goes." },
  sides:      { widget: "range",  label: "Sides",      min: 3,   max: 24,  step: 1,   default: 5, help: "How many sides the shape has." },
  count:      { widget: "range",  label: "Count",      min: 1,   max: 24,  step: 1,   default: 4, help: "How many there are." },
  nodes:      { widget: "range",  label: "Nodes",      min: 3,   max: 16,  step: 1,   default: 5, help: "How many corners or points round the shape." },
  xScale:     { widget: "range",  label: "Width",      min: 0.5, max: 2,   step: 0.1, default: 1, help: "Stretches it across." },
  yScale:     { widget: "range",  label: "Height",     min: 0.5, max: 2,   step: 0.1, default: 1, help: "Stretches it up and down." },
  outline:           { widget: "checkbox", label: "Outline",            default: false, help: "Draws the shape itself as well as the stitching." },
  showIntersections: { widget: "checkbox", label: "Show intersections", default: false, help: "Marks where lines cross." },
  intersectionTolerance: { widget: "range", label: "Near miss (px)", min: 0, max: 6, step: 0.25, default: 0, help: "Also marks places where two lines pass within this many pixels without crossing. 0 marks crossings only." },
  intersectionSize:      { widget: "range", label: "Mark size",      min: 1, max: 10, step: 1,    default: 4, help: "The radius of each mark, in pixels." },
  intersectionColor:     { widget: "color", label: "Mark colour",                                  default: "#ff0000", help: "The colour of the marks." },
  copies:     { widget: "range",  label: "Copies",     min: 1,   max: 24,  step: 1,   default: 4, help: "How many copies are drawn." },
  // The Standard tab's move, size and turn (Barry, 23 December); an object with another range gives its own.
  translateX: { widget: "range",  label: "Move X",    min: -600, max: 600, step: 1,   default: 0,   roundShown: true, help: "Moves it across." },
  translateY: { widget: "range",  label: "Move Y",    min: -600, max: 600, step: 1,   default: 0,   roundShown: true, help: "Moves it up or down." },
  scale:      { widget: "range",  label: "Scale (%)", min: 10,   max: 400, step: 1,   default: 100, roundShown: true, help: "Sizes it, as a percentage." },
  rotate:     { widget: "range",  label: "Rotate",    min: -180, max: 180, step: 1,   default: 0, help: "Turns it, in degrees." },
};

// The table as written, before any change from Settings.
export const factory = structuredClone(CONVENTIONS);
// The controls whose numbers Barry may change (Control Macro Defaults).
export const macros = ["lineWidth", "steps", "color", "opacity", "rotation", "size", "shorten", "truncate",
                       "translateX", "translateY", "scale", "rotate",
                       "radius", "nodes", "count", "xScale", "yScale", "skip", "factor"];


/* macroProblem: why the changed macro cannot be used, or "" when it can. A slider needs numbers, min
   below max, a step above 0 and the default between min and max; Steps must be whole and at least 1;
   Size, Scale and Line width must stay above 0. A colour must be #rrggbb. */
function macroProblem(name, macro) {
  if (macro.widget !== "range") {
    return /^#[0-9a-f]{6}$/i.test(macro.default) ? "" : "The colour for " + name + " is not #rrggbb.";
  }
  const { min, max, step } = macro;
  const numbers = [min, max, step, macro.default];
  const sound = numbers.every(Number.isFinite) && min < max && step > 0 && macro.default >= min && macro.default <= max;
  const wholeSteps = name !== "steps" || (min >= 1 && numbers.every(Number.isInteger));
  const aboveZero  = !["size", "lineWidth", "scale"].includes(name) || min > 0;
  return sound && wholeSteps && aboveZero ? "" : "Check the range, step and default for " + name + ".";
} // end macroProblem


/* applyMacro: lays the changed numbers (min, max, step, default) over the macro as written, and puts
   the result in the table. Throws, changing nothing, when the name is not a macro or the result cannot
   be used. */
export function applyMacro(name, values = {}) {
  if (!macros.includes(name)) throw new Error("There is no control macro called " + name + ".");
  const changed = { ...factory[name] };
  for (const key of ["min", "max", "step", "default"]) {
    if (key in changed && values[key] !== undefined) changed[key] = values[key];
  }
  const problem = macroProblem(name, changed);
  if (problem) throw new Error(problem);
  CONVENTIONS[name] = changed;
} // end applyMacro


/* saysNothing: true when a control gives no widget of its own, so the
   table may fill it. true, "", null and {} all say nothing; an object
   with only label, min, max, step or default says nothing about its widget. */
function saysNothing(def) {
  if (def === true || def === null || def === undefined || def === "") return true;
  if (typeof def !== "object") return false;
  return def.widget === undefined && def.type === undefined && def.control === undefined;
} // end saysNothing


/* expandSchema: a new schema object (the one given is not changed). */
export function expandSchema(schema) {
  const out = {};
  for (const [key, def] of Object.entries(schema || {})) {
    // A macro: the table's control named by type, with the fields the control gives itself laid over it
    // (fields given inside overrides: { } too).
    if (def?.widget === "macro") {
      const { widget, type, overrides: overridesField, ...ownFields } = def;
      if (!Object.hasOwn(CONVENTIONS, type)) throw new Error("There is no control macro called " + type + ".");
      out[key] = { ...CONVENTIONS[type], ...ownFields, ...overridesField };
      continue;
    }
    if (CONVENTIONS[key] && saysNothing(def)) {
      out[key] = { ...CONVENTIONS[key], ...(typeof def === "object" && def ? def : {}) };
      continue;
    }
    out[key] = def;
  }
  return out;
} // end expandSchema
