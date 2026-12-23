/* controls/builders/dataBuilder.js
   ============================================================
   DATA BUILDER
   ============================================================ */

import { guideKindsFor } from "../../../draw/guideKinds.js";   // a relative path: the Node test loads this file too
import { filterControlsByActiveGroups } from "./groupFilter.js";
import { expandSchema } from "./conventions.js";

/* buildDrawParameterData: builds the list of control items for the active Draw registry object from its parameter schema; an empty list when no object is active. */
export function buildDrawParameterData(tabState) {

  // ---------------------------------------------------------
  // Defensive guard:
  // If the Draw tab is not initialized or no registry
  // is active, there are no parameters to expose.
  //
  // Resulting environment effect:
  // ---------------------------------------------------------
  if (!tabState || !tabState.drawRegistry) return [];

  // ---------------------------------------------------------
  // The drawRegistry entry defines the parameter schema.
  //
  // ---------------------------------------------------------
  const registry = tabState.drawRegistry;
  const schema = expandSchema(registry.controls || registry.params || {});   // name-only controls filled (conventions.js)

  const keys = Object.keys(schema);
  if (keys.length === 0) return [];

  // ---------------------------------------------------------
  // Normalize each parameter definition into a uniform
  // control descriptor object.
  //
  // This abstraction allows rendering logic to be
  // completely agnostic of where the data came from.
  // ---------------------------------------------------------
  const allControls = keys.map((key) => {
    const def = schema[key];

    // -----------------------------------------------------
    // Parameter value resolution priority:
    //   1. current uiState parameter value
    //   2. default defined in schema
    //   3. empty string
    // -----------------------------------------------------
    const value = tabState.parameters?.[key] ?? def.default ?? "";

    // Detect Interface Control vs Standard Control
    const isInterface = !!def.control;
    const widgetType = isInterface ? def.control : (def.widget || def.type || "text");

    return {
      key: key,                         // parameter identifier
      label: def.label || key,          // UI label text
      widget: widgetType,
      isInterface: isInterface,         // FLAG: Render in interface area
      min: def.min ?? null,             // numeric constraints
      max: def.max ?? null,
      step: def.step ?? null,
      options: def.options ?? null,     // select / enum support
      value: value,                     // current value
      default: def.default ?? null,     // fallback reset value
    };
  });
  
  // ---------------------------------------------------------
  // Background guides (20 December): an object drawn round a ring of
  // nodes is offered guide tick boxes after its own controls. The kinds
  // come from the draw side (draw/guideKinds.js guideKindsFor); the
  // control is defined here, so the renderer gets it from this item.
  // ---------------------------------------------------------
  const guideKinds = guideKindsFor(registry);
  const declared   = allControls.find(item => item.key === "guides");   // an object may declare it by name
  if (declared) {
    declared.options = guideKinds;
    declared.value   = [registry.params.guides || []].flat();
  } else if (guideKinds.length) {
    const guidesDefinition = { widget: "guides", label: "Background guides", options: guideKinds };
    allControls.push({
      key: "guides",
      label: guidesDefinition.label,
      widget: "guides",
      isInterface: false,
      min: null, max: null, step: null,
      options: guideKinds,
      value: [registry.params.guides || []].flat(),   // an older file may hold one name, not a list
      default: null,
      definition: guidesDefinition
    });
  }

  // ---------------------------------------------------------
  // Apply group filtering to show only relevant controls
  // ---------------------------------------------------------
  return filterControlsByActiveGroups(allControls, tabState);
} // end buildDrawParameterData



/* ===========================================================
   buildScriptParameterData(sourceInfo)
   -----------------------------------------------------------
   SCRIPTS TAB DATA BUILDER

   ENVIRONMENT:
   ------------
   Scripts / Tools tab only.

   This function extracts parameter definitions from a
   script descriptor object rather than uiState.

   It supports:
     - utility scripts
     - tools
     - batch operations

=========================================================== */

export function buildScriptParameterData(sourceInfo) {

  // ---------------------------------------------------------
  // Guard:
  // Scripts without declared controls expose no parameters.
  // ---------------------------------------------------------
  if (!sourceInfo || !sourceInfo.controls) return [];

  const schema = expandSchema(sourceInfo.controls);                          // name-only controls filled (conventions.js)
  const keys = Object.keys(schema);
  if (keys.length === 0) return [];

  // ---------------------------------------------------------
  // Normalize script parameter schema exactly the same way
  // as Draw parameters so rendering code can be shared.
  //
  // IMPORTANT:
  // Button controls require def.action (function or string).
  // The normalized item MUST preserve it, because it is not a
  // "value" field and it may not be JSON-safe.
  // ---------------------------------------------------------
  const allControls = keys.map((key) => {

    const def = schema[key];

    const value = sourceInfo.parameters?.[key] ?? def.default ?? "";

    const isInterface = !!def.control;
    const widgetType = isInterface ? def.control : (def.widget || def.type || "text");

    const item = {
      key: key,                         // parameter identifier
      label: def.label || key,          // UI label
      widget: widgetType,
      isInterface: isInterface,
      min: def.min ?? null,
      max: def.max ?? null,
      step: def.step ?? null,
      options: def.options ?? null,
      value: value,                     // current script value
      default: def.default ?? null
    };

    // -------------------------------------------------------
    // Button-only metadata that must be preserved in memory.
    // -------------------------------------------------------
    if (item.widget === "button") {
      item.action = def.action;               // function OR string
      item.redraw = def.redraw ?? false;      // optional
    }

    return item;

  });
  
  // ---------------------------------------------------------
  // Apply group filtering to show only relevant controls
  // ---------------------------------------------------------
  return filterControlsByActiveGroups(allControls, sourceInfo);
} // end buildScriptParameterData
