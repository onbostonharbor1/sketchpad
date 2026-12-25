/* ui/draw/drawNotes.js
   ============================================================
   Notes on Draw objects, from their category manifests (8 December 2026)
   ============================================================
   Each Draw category folder has a manifest.json of notes on its objects
   (drawRegistry/<category>/manifest.json). The page keeps the ones it
   acts on in uiState.drawNotes, keyed by registry key:

       uiState.drawNotes = { cycloid: { experiment: true }, ... }

   experiment: the draw registry is a development area (Barry, 25
   December). An object marked experiment is shown on Draw's Experiment
   subtab instead of Categories, and is left out of Figures' Insert ...
   panel (figureLayers.js listInsertableObjects). A figure that already
   uses it still opens and draws.

   The notes are read once at start-up through the Node service
   (listLibrary of drawRegistry); without the service nothing is flagged.
   A change is written straight back (setDrawObjectNote,
   node/drawNotesRequests.mjs) and kept here at once.

   Exports:
     loadDrawNotes()                    read every category's notes
     isExperiment(key)                  true if the object is in Experiment
     setExperiment(key, on)             move it there or back, written to the manifest
   ============================================================ */

import { uiState }      from "/ui/uiState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";

/* loadDrawNotes: reads every Draw category's manifest into uiState.drawNotes. */
export async function loadDrawNotes() {
  const result = await nodeDispatch("listLibrary", { basedir: "drawRegistry" });
  const notes  = {};
  for (const list of result?.items || []) {
    for (const entry of list || []) {
      const key = String(entry.path || "").replace(/\.js$/, "");
      if (key && entry.experiment) notes[key] = { experiment: true };
    }
  }
  uiState.drawNotes = notes;
} // end loadDrawNotes

/* isExperiment: true if the object is in Draw's Experiment subtab. */
export function isExperiment(key) {
  return !!uiState.drawNotes?.[key]?.experiment;
} // end isExperiment

/* setExperiment: moves one object to Experiment, or back to Categories. */
export async function setExperiment(key, on) {
  await nodeDispatch("setDrawObjectNote", { key, field: "experiment", value: !!on });
  if (on) uiState.drawNotes[key] = { ...(uiState.drawNotes[key] || {}), experiment: true };
  else if (uiState.drawNotes[key]) delete uiState.drawNotes[key].experiment;
} // end setExperiment
