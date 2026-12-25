/* utilities/artifacts/artifacts.js
   ============================================================
   Templates -- the list, and adding them to the draw registry
   ============================================================
   A template is a draw registry object kept here, apart from drawRegistry/.
   Two kinds:
     - a secondary: a JSON file naming a primary Draw object (id) and the
       template's parameters (templates/*.json). The template is the primary
       with those parameters.
     - an object of its own: a file in templates/ with params, controls,
       init, update and draw (templateGrid.js, templateCurve.js,
       templateRadials.js).
   The generic properties every template has (name, description, the
   artifact and template flags) are set here, in code, not in the files.

   They are added to window.drawRegistry only when something needs them: a
   figure inserting or reopening one (ui/figures/figureLayers.js) and
   Utilities > Artifacts. Their registry names are permanent.

   Exports:
     ARTIFACTS             { registry name -> template }, in the order shown
     registerArtifacts()   adds any missing ones to window.drawRegistry
     isArtifact(entry)
   ============================================================ */

import gridObject    from "./templates/templateGrid.js";
import curveObject   from "./templates/templateCurve.js";
import radialsObject from "./templates/templateRadials.js";
import lineFile      from "./templates/templateLine.json";
import rectangleFile from "./templates/templateRectangle.json";
import polygonFile   from "./templates/templatePolygon.json";
import ellipseFile   from "./templates/templateEllipse.json";
import { supplyInfrastructure } from "/drawRegistry/drawRegistry.js";

/* The generic properties of every template. */
const GENERIC = {
  templateLine:      { name: "Line",            description: "Two ends and equal divisions. Drop a handle on a division point to hold it there, or on the line to slide along it." },
  templateRectangle: { name: "Rectangle",       description: "Four free corners. Drop a handle on a corner to hold it there, or on a side to slide along it." },
  templatePolygon:   { name: "Polygon",         description: "Free corners. Drop a handle on a corner to hold it there, or on a side to slide along it." },
  templateEllipse:   { name: "Circle / Ellipse", description: "Drop a handle anywhere on the rim to hold it there and slide round it, or on the centre." },
  templateGrid:      { name: "Grid",            description: "Rows and columns of points between four free corners. Drop a handle on a point to hold it there." },
  templateCurve:     { name: "Curve",           description: "A curve that fits between two ends. Attach the ends to a framework; Bulge and Skew shape it; Points sets the nails, evenly along it." },
  templateRadials:   { name: "Radials",         description: "Lines from one centre out to a circle or ellipse, each with points. Drop a handle on a point to hold it there." }
};

/* fromPrimary: a template made from a primary Draw object and the template's own file. The primary
   is looked up when the template is registered, because the primary may not be registered yet. */
function fromPrimary(key, file) {
  return { key, file, primaryId: file.id };
} // end fromPrimary

const SECONDARIES = {
  templateLine:      fromPrimary("templateLine", lineFile),
  templateRectangle: fromPrimary("templateRectangle", rectangleFile),
  templatePolygon:   fromPrimary("templatePolygon", polygonFile),
  templateEllipse:   fromPrimary("templateEllipse", ellipseFile)
};

/* secondaryTemplate: a saved set of values for a primary Draw object. Its parameters are the primary's own,
   with the file's values laid on top; its methods and draw code are the primary's. */
function secondaryTemplate(key, primary) {
  const { file } = SECONDARIES[key];
  const t = Object.create(primary);
  // id stays the primary's: the primary's draw code reads it (curves[id + "Points"]).
  Object.assign(t, GENERIC[key], { artifact: true, template: true, category: "artifacts", interactive: true, elements: null });
  t.params = { ...structuredClone(primary.params), ...structuredClone(file.values) };
  return t;
} // end secondaryTemplate

/* objectTemplate: a template that is an object of its own (grid, curve, radials). */
function objectTemplate(key, object) {
  return Object.assign({}, object, GENERIC[key], {
    id: key, artifact: true, template: true, category: "artifacts", interactive: true, elements: null,
    params: structuredClone(object.params)
  });
} // end objectTemplate

/* registerArtifacts: adds the templates to the draw registry once. A secondary is made from its primary
   when the primary is there; until then it is skipped and the next call adds it. */
export function registerArtifacts() {
  if (!window.drawRegistry) return;
  for (const key of Object.keys(SECONDARIES)) {
    if (window.drawRegistry[key]) continue;
    const primary = window.drawRegistry[SECONDARIES[key].primaryId];
    if (primary) window.drawRegistry[key] = secondaryTemplate(key, primary);
  }
  if (!window.drawRegistry.templateGrid)  window.drawRegistry.templateGrid  = objectTemplate("templateGrid", gridObject);
  if (!window.drawRegistry.templateCurve) window.drawRegistry.templateCurve = objectTemplate("templateCurve", curveObject);
  if (!window.drawRegistry.templateRadials) window.drawRegistry.templateRadials = objectTemplate("templateRadials", radialsObject);
  supplyInfrastructure(window.drawRegistry.templateGrid);
  supplyInfrastructure(window.drawRegistry.templateCurve);
  supplyInfrastructure(window.drawRegistry.templateRadials);
} // end registerArtifacts

/* ARTIFACTS: the list of templates by registry name, each with its generic properties (name, id, description). The
   drawable objects themselves are made by registerArtifacts. */
export const ARTIFACTS = Object.fromEntries(Object.entries(GENERIC).map(([key, g]) => [key, { ...g, id: key, artifact: true, template: true, category: "artifacts" }]));

/* isArtifact: true for a template registry object. */
export function isArtifact(entry) {
  return !!(entry && entry.artifact);
} // end isArtifact

// end artifacts.js
