/* utilities/artifacts/artifacts.js
   ============================================================
   Artifacts -- the list, and adding them to the draw registry
   ============================================================
   Artifacts are reusable pieces kept apart from the Draw objects
   (Barry, 2026-12-03). The first ones are the scaffolds: templates that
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

import { scaffoldRectangle } from "./scaffoldRectangle.js";
import { scaffoldPolygon }   from "./scaffoldPolygon.js";
import { scaffoldEllipse }   from "./scaffoldEllipse.js";
import { scaffoldLine }      from "./scaffoldLine.js";
import { scaffoldGrid }      from "./scaffoldGrid.js";
import { scaffoldCurve }     from "./scaffoldCurve.js";

export const ARTIFACTS = { scaffoldRectangle, scaffoldPolygon, scaffoldEllipse, scaffoldLine, scaffoldGrid, scaffoldCurve };


/* registerArtifacts: adds the artifacts to the draw registry once. */
export function registerArtifacts() {
  if (!window.drawRegistry) return;
  for (const [key, entry] of Object.entries(ARTIFACTS)) {
    if (!window.drawRegistry[key]) window.drawRegistry[key] = entry;
  }
} // end registerArtifacts


/* isArtifact: true for an artifact (scaffold) registry object. */
export function isArtifact(entry) {
  return !!(entry && entry.artifact);
} // end isArtifact

// end artifacts.js
