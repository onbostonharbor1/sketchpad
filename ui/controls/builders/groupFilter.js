/* controls/builders/groupFilter.js
   ============================================================
   GROUP FILTER
   ============================================================ */

/**
 * filterControlsByActiveGroups(controlItems, sourceInfo)
 * -----------------------------------------------------------
 * GROUP VISIBILITY FILTER
 * 
 * ENVIRONMENT:
 * ------------
 * Used by both buildDrawParameterData and buildScriptParameterData
 * 
 * PURPOSE:
 * --------
 * Implements conditional control visibility based on group membership.
 * 
 * GROUPING MECHANISM:
 * ------------------
 * 1. Controls can declare: belongsToGroup: "groupName", or a list of
 *    names when several groups use the control: belongsToGroup: ["a", "b"]
 * 2. Select/radio controls can declare: showsGroup: true. A checkbox can too: its group is "on" while it is ticked
 *    and "off" while it is not (Build 633, Intersections: the tolerance, size and colour belong to group "on").
 * 3. When a showsGroup control has value "foo", only controls with
 *    belongsToGroup: "foo" are visible (plus ungrouped controls)
 * 4. Controls without belongsToGroup are always visible
 * 
 * PARAMETERS:
 * ----------
 * - controlItems: Array of normalized control objects with key/widget/value
 * - sourceInfo: The script or tab state containing parameters/controls
 * 
 * RETURNS:
 * -------
 * Filtered array of control items that should be visible
 */
import { expandSchema } from "./conventions.js";

/* filterControlsByActiveGroups: keeps only the control items whose group is switched on: a control with showsGroup decides, by its current value, whether its group's controls show. */
export function filterControlsByActiveGroups(controlItems, sourceInfo) {
  // Get the schema (controls definitions)
  const schema = expandSchema(sourceInfo.controls || sourceInfo.drawRegistry?.controls || {});
  
  // Find all controls that trigger group visibility
  const groupTriggers = {};
  for (const key in schema) {
    const def = schema[key];
    if (def.showsGroup === true) {
      // Get the current value of this trigger control
      const currentValue = sourceInfo.parameters?.[key] ?? def.default;
      groupTriggers[key] = def.widget === "checkbox" ? (currentValue === true ? "on" : "off") : currentValue;
    }
  }
  
  // If no group triggers exist, return all controls
  if (Object.keys(groupTriggers).length === 0) {
    return controlItems;
  }
  
  // Get the set of active group names
  const activeGroups = new Set(Object.values(groupTriggers));
  
  // Filter controls based on group membership
  return controlItems.filter(item => {
    const def = schema[item.key];
    
    // Controls without belongsToGroup are always visible (so is one the builder added, with no schema entry)
    if (!def || !def.belongsToGroup) return true;
    
    // Controls with belongsToGroup are only visible if one of their groups is active
    const groupNames = [].concat(def.belongsToGroup);
    return groupNames.some((groupName) => activeGroups.has(groupName));
  });
} // end filterControlsByActiveGroups
