/* utilities/artifacts/artifacts.js
   ============================================================
   Artifacts -- the list, and adding them to the draw registry
   ============================================================
   Artifacts are reusable pieces kept apart from the Draw objects
   (Barry, 2026-12-03). The first ones are the templates: templates that
   other layers weld to by being dropped on them. They are built in
   (each is a draw registry object, so a saved figure can name its
   layer's object), but stored here in utilities/artifacts/ rather than
   drawRegistry/, and marked artifact: true, which keeps them out of
   Draw's lists, the Insert panel and the Patterns categories.

   They are added to window.drawRegistry only when something needs
   them: a figure inserting or reopening one (ui/figures/figureLayers.js)
   and Utilities > Artifacts. Their registry names are permanent.

   Exports:
     ARTIFACTS             { registry name -> artifact }, in the order shown
     registerArtifacts()   adds any missing ones to window.drawRegistry
     isArtifact(entry)
   ============================================================ */

import { templateRectangle } from "./templateRectangle.js";
import { templatePolygon }   from "./templatePolygon.js";
import { templateEllipse }   from "./templateEllipse.js";
import { templateLine }      from "./templateLine.js";
import { templateGrid }      from "./templateGrid.js";
import { templateCurve }     from "./templateCurve.js";

export const ARTIFACTS = { templateRectangle, templatePolygon, templateEllipse, templateLine, templateGrid, templateCurve };


/* registerArtifacts: adds the artifacts to the draw registry once. */
export function registerArtifacts() {
  if (!window.drawRegistry) return;
  for (const [key, entry] of Object.entries(ARTIFACTS)) {
    if (!window.drawRegistry[key]) window.drawRegistry[key] = entry;
  }
} // end registerArtifacts


/* isArtifact: true for an artifact (template) registry object. */
export function isArtifact(entry) {
  return !!(entry && entry.artifact);
} // end isArtifact

// end artifacts.js
