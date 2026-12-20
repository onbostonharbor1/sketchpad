/* global __SKETCHPAD_BUILD__ */
// Vite reads the newest Build Changes heading once per startup. A reload
// must never create a build or substitute today's date for its release date.
export const BUILD = typeof __SKETCHPAD_BUILD__ === "object"
  ? __SKETCHPAD_BUILD__
  : { number: 503, date: "20 December 2026", branch: "unversioned" };
