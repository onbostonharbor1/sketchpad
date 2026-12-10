// drawRegistry/drawRegistry.js
// The registry: every Draw object under its permanent key (saved figures and
// patterns refer to these keys, so they never change).
//
// Category (8 December): each object's file sits in a folder named for its
// Draw category, drawRegistry/<category>/<key>.js, so the category is the
// folder, as everywhere else in Sketchpad; no file states its own. Below,
// import.meta.glob (a Vite feature) lists the files in those folders without
// loading them, and each entry is given:
//   entry.category  the folder its file is in
//   entry.file      its path, e.g. "/drawRegistry/fundamental/parabola.js"
//                   (Show Script, Notes, Reset and Save as Pattern use it)
// A file in a category folder that is not imported in main.js is listed by
// the glob but has no entry, so nothing happens.
//
// Declarations (9 December, Barry: a registry file is as close to a pure
// declaration as possible). An entry may name its draw function in drawWith
// (drawWith: drawInverseStar) instead of writing init, update, draw and
// infrastructure. Below, such an entry is given:
//   draw()            drawWith(thingOf(params)): a fresh StringThing made from
//                     its params at every draw, so nothing has to be copied
//                     into a thing when a slider or handle moves
//   init(), update()  nothing to do, for the same reason
//   infrastructure()  the lines its recipe's builders name as it draws
//                     (createArms(thing, lines, "radial"), createNodes(thing,
//                     "ring"); draw/infrastructure.js), worked out by drawing
//                     with nothing shown
//   interactive       true when it has handles (params.points)
//   decompose()       when it names breakApartWith (breakApartWith:
//                     inverseStarPieces): Break apart's pieces, from that
//                     function given the same thing
// An entry's own init, update or infrastructure wins over these. Every entry
// gets version 1 when it states none, and its controls written out in full: a
// control declared by name alone (color: true) or with a change or two
// (numNodes: { max: 16 }) is filled from the table in
// ui/controls/builders/conventions.js, so everything that reads controls sees
// whole ones.
import { Point, StringThing } from "../classes/classes.js";
import { collectArms } from "../draw/infrastructure.js";
import { expandSchema } from "../ui/controls/builders/conventions.js";

window.drawRegistry = Object.assign(
  {},
  {
    circularParabola:   window.drawRegistry_circularParabola,
    circularParabolaMulti: window.drawRegistry_circularParabolaMulti,
    cycloid:            window.drawRegistry_cycloid,
    inEllipse:          window.drawRegistry_inEllipse,
    inverseStar:        window.drawRegistry_inverseStar,
    drawLine:           window.drawRegistry_line,
    linkedCircles:      window.drawRegistry_linkedCircles,
    mysticRose:         window.drawRegistry_mysticRose,
    mysticRoseEllipse:  window.drawRegistry_mysticRoseEllipse,
    parabola:           window.drawRegistry_parabola,
    parametrics:        window.drawRegistry_parametrics,
    radiate:            window.drawRegistry_radiate,
    regularPolygon:     window.drawRegistry_regularPolygon,
    regularPursuit:     window.drawRegistry_regularPursuit,
    // curve library and shape palette
    rose:               window.drawRegistry_rose,
    lissajous:          window.drawRegistry_lissajous,
    epicycloid:         window.drawRegistry_epicycloid,
    hypocycloid:        window.drawRegistry_hypocycloid,
    astroid:            window.drawRegistry_astroid,
    cardioid:           window.drawRegistry_cardioid,
    limacon:            window.drawRegistry_limacon,
    superellipse:       window.drawRegistry_superellipse,
    archimedeanSpiral:  window.drawRegistry_archimedeanSpiral,
    rectangle:          window.drawRegistry_rectangle,
    polygon:            window.drawRegistry_polygon,
    ellipse:            window.drawRegistry_ellipse,
  }
);


const registryFiles = import.meta.glob("./*/*.js");   // { "./fundamental/parabola.js": loader, ... }
for (const relative of Object.keys(registryFiles)) {
  const [, category, fileName] = relative.split("/");
  const key = fileName.replace(/\.js$/, "");
  const entry = window.drawRegistry[key];
  if (!entry) continue;
  entry.category = category;
  entry.file     = "/drawRegistry/" + category + "/" + fileName;
}


// Controls written out in full (see the header), before the defaults below
// read their names.
for (const entry of Object.values(window.drawRegistry)) {
  if (entry && entry.controls) entry.controls = expandSchema(entry.controls);
}


// Defaults (9 December, Barry: a definition gives only its differences). A
// setting an object has a control for, but does not list in its params, starts
// at StringThing's default (classes/classes.js), so no object has to repeat a
// default to make its slider work.
const stringThingDefaults = new StringThing({});
for (const entry of Object.values(window.drawRegistry)) {
  if (!entry || !entry.params) continue;
  for (const key of Object.keys(entry.controls || {})) {
    if (key in entry.params || !(key in stringThingDefaults)) continue;
    entry.params[key] = structuredClone(stringThingDefaults[key]);
  }
}


/* thingOf: the StringThing a declared entry draws with: its params over StringThing's defaults. An object
   with one handle has it as its centre (thing.midpoint), which the ring builders (createNodes) start from. */
function thingOf(params) {
  const thing = new StringThing(params);
  if (params.points && params.points.length === 1) {
    thing.midpoint = new Point(params.points[0].x, params.points[0].y);
  }
  return thing;
} // end thingOf


/* declaredInfrastructure: the arms a declared entry's recipe names, found by drawing it with nothing shown.
   Kept with the params they came from, so asking again with nothing changed costs nothing; each caller gets
   its own copy. */
function declaredInfrastructure() {
  const key = JSON.stringify(this.params);
  if (!this.armsKept || this.armsKept.key !== key) {
    this.armsKept = { key, arms: collectArms(() => this.drawWith(thingOf(this.params))) };
  }
  return structuredClone(this.armsKept.arms);
} // end declaredInfrastructure


for (const entry of Object.values(window.drawRegistry)) {
  if (!entry) continue;
  if (!("version" in entry)) entry.version = 1;
  if (typeof entry.drawWith !== "function") continue;
  entry.draw = function () { this.drawWith(thingOf(this.params)); };
  if (!entry.init)           entry.init   = function () {};
  if (!entry.update)         entry.update = function () {};
  if (!entry.infrastructure) entry.infrastructure = declaredInfrastructure;
  if (!("interactive" in entry)) entry.interactive = Array.isArray(entry.params.points);
  if (typeof entry.breakApartWith === "function" && !entry.decompose) {
    entry.decompose = function () { return this.breakApartWith(thingOf(this.params)); };
  }
}
