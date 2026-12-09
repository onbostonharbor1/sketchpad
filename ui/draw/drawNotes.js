/* ui/draw/drawNotes.js
   ============================================================
   Notes on Draw objects, from their category manifests (8 December 2026)
   ============================================================
   Each Draw category folder has a manifest.json of notes on its objects
   (drawRegistry/<category>/manifest.json). The page keeps the ones it
   acts on in uiState.drawNotes, keyed by registry key:

       uiState.drawNotes = { parabola: { notInFigures: true }, ... }

   notInFigures ("Do not use in Figures", ticked in Draw Commands) leaves
   the object out of Figures' Insert Object and Insert... lists
   (figureLayers.js listInsertableObjects). A figure that already uses it
   still opens and draws.

   The notes are read once at start-up through the Node service
   (listLibrary of drawRegistry); without the service nothing is flagged.
   A change is written straight back (setDrawObjectNote,
   node/drawNotesRequests.mjs) and kept here at once.

   Exports:
     loadDrawNotes()                    read every category's notes
     isNotInFigures(key)                true if the object is flagged
     setNotInFigures(key, on)           tick or untick, written to the manifest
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
      if (key && entry.notInFigures) notes[key] = { notInFigures: true };
    }
  }
  uiState.drawNotes = notes;
} // end loadDrawNotes

/* isNotInFigures: true if the object is marked "Do not use in Figures". */
export function isNotInFigures(key) {
  return !!uiState.drawNotes?.[key]?.notInFigures;
} // end isNotInFigures

/* setNotInFigures: ticks or unticks "Do not use in Figures" for one object. */
export async function setNotInFigures(key, on) {
  await nodeDispatch("setDrawObjectNote", { key, field: "notInFigures", value: !!on });
  if (on) uiState.drawNotes[key] = { ...(uiState.drawNotes[key] || {}), notInFigures: true };
  else if (uiState.drawNotes[key]) delete uiState.drawNotes[key].notInFigures;
} // end setNotInFigures
