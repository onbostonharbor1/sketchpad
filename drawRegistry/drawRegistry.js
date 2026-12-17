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
import { StringThing } from "../classes/classes.js";
import { collectArms } from "../draw/infrastructure.js";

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
    quadrilateral:      window.drawRegistry_quadrilateral,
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


// Defaults (9 December, Barry: a definition gives only its differences). A
// setting an object has a control for, but does not list in its params, starts
// at StringThing's default (classes/classes.js), so no object has to repeat a
// default to make its slider work.
const stringThingDefaults = new StringThing({});
// infrastructure(): the lines Figures finds nails on. An object does not write it; the lines its draw
// records (createArms with a name, draw/infrastructure.js) are the answer. An entry that defines its own
// infrastructure() keeps it (until its lines are named).
function drawnInfrastructure() {
  return collectArms(() => this.draw());
}
// supplyInfrastructure(entry): gives an entry the drawn lines. Used for every entry at start-up, and by
// utilities/artifacts/artifacts.js for the templates it registers later.
export function supplyInfrastructure(entry) {
  if (entry && typeof entry.draw === "function" && !entry.infrastructure) entry.infrastructure = drawnInfrastructure;
}
for (const entry of Object.values(window.drawRegistry)) supplyInfrastructure(entry);

for (const entry of Object.values(window.drawRegistry)) {
  if (!entry || !entry.params) continue;
  for (const key of Object.keys(entry.controls || {})) {
    if (key in entry.params || !(key in stringThingDefaults)) continue;
    entry.params[key] = structuredClone(stringThingDefaults[key]);
  }
}
