/* ui/build.js
   ============================================================
   The build number, date and branch, shown in the header of Utilities >
   Settings (12 December 2026, Barry).
   ============================================================
   Since Build 503 the stamp is not written here by hand: when Vite
   starts, it reads the newest heading of docs/BUILD_CHANGES.html and the
   branch checked out (vite.config.js, buildStamp) and gives them to the
   page as __SKETCHPAD_BUILD__. Reloading the page does not change it.
   The stamp below is used only when the page is served some other way.
   ============================================================ */

/* global __SKETCHPAD_BUILD__ */
export const BUILD = typeof __SKETCHPAD_BUILD__ === "object"
  ? __SKETCHPAD_BUILD__
  : { number: 507, date: "20 December 2026", branch: "unversioned" };

// end build.js
