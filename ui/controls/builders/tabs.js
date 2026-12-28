/* ui/controls/builders/tabs.js
   ============================================================
   Which tab a control belongs on (Barry, 23 December)
   ============================================================
   The controls of an object, a layer or a script are shown on three
   tabs: Standard, Shape and Vary. A control named in STANDARD_CONTROLS
   goes to Standard, one in VARY_CONTROLS to Vary, and every other one
   to Shape, so a new object needs nothing said. A control may force
   itself onto a tab with tab: "standard", "shape" or "vary" in its
   definition; a name forced on a second or third object belongs in one
   of the lists instead. A control with aboveTabs: true is on no tab: it
   is put above the tab buttons (renderer.js), so it shows on every tab.

   Exports:
     CONTROL_TABS        the tabs, in order: [key, label]
     STANDARD_CONTROLS   the fixed slots of Standard, in order: [key, label]
     VARY_CONTROLS       the names that go to Vary
     tabOf(key, def)     the tab of one control
   ============================================================ */

export const CONTROL_TABS = [["standard", "Standard"], ["shape", "Shape"], ["vary", "Vary"]];

export const STANDARD_CONTROLS = [
  ["steps",      "Steps"],
  ["translateX", "Move X"],
  ["translateY", "Move Y"],
  ["scale",      "Scale (%)"],
  ["rotate",     "Rotate"],
  ["color",      "Color"],
  ["lineWidth",  "Line wid."]
];

export const VARY_CONTROLS = ["spacingBias", "jitter", "jitterMode", "jitterSeed", "jitterDetail", "jitterDistribution", "wave", "waveCount"];


/* tabOf: the tab of the control `key` with definition def (which may be missing). */
export function tabOf(key, def) {
  if (def?.tab) return def.tab;
  if (STANDARD_CONTROLS.some(([name]) => name === key)) return "standard";
  if (VARY_CONTROLS.includes(key)) return "vary";
  return "shape";
} // end tabOf
