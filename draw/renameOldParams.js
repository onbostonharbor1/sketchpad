/* draw/renameOldParams.js
   ============================================================
   Settings saved under an old name
   ============================================================
   A Draw object's setting names are kept in saved figures, saved Draw
   settings and exported patterns. When a name changes (9 December:
   numSteps and the Line's numPoints became steps), the object's init()
   calls renameOldParams first, so a file written before the change
   still opens with its own value.

       renameOldParams(this.params, { numSteps: "steps" });

   The value under the old name, when there is one, replaces the value
   under the new name, and the old name is removed. A change of meaning
   as well as name goes in convert: the Line counted its points, ends
   included, where steps counts the spaces between them, so
       renameOldParams(p, { numPoints: "steps" }, { numPoints: (n) => n - 1 });

   Exports:
     renameOldParams(params, renames, convert)
   ============================================================ */

export function renameOldParams(params, renames, convert = {}) {
  for (const [oldName, newName] of Object.entries(renames)) {
    if (params[oldName] === undefined) continue;
    const change = convert[oldName];
    params[newName] = change ? change(params[oldName]) : params[oldName];
    delete params[oldName];
  }
  return params;
} // end renameOldParams

// end renameOldParams.js
