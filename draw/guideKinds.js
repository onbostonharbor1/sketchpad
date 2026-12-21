/* draw/guideKinds.js
   ============================================================
   Which background guides an object can have
   ============================================================
   The kinds of background guide (draw/drawGuides.js draws them) and
   which of them an object is offered. Kept apart from the drawing, with
   no imports, so the control builder (ui/controls/builders/dataBuilder.js)
   can ask without loading the drawing code (and so can its Node test).

   An object is offered guides only when its drawing has nodes on an
   ellipse (elements.thing.numNodes and elements.thing.ellipse). A kind
   the object declares as its own macro control (Inverse Star's bisector:
   guide: { widget: "macro", type: "guide", kind: "bisector" }) is not
   offered a second time.

   Exports:
     ALL_KINDS              spokes, outline, circle, axes, bisector
     ownGuideKinds(entry)   the object's own guide controls, as [{ key, kind }]
     drawsOnARing(entry)    true when its drawing has nodes on an ellipse
     guideKindsFor(entry)   the kinds this object can be offered ([] when none)
   ============================================================ */

export const ALL_KINDS = ["spokes", "outline", "circle", "axes", "bisector"];


/* ownGuideKinds: the guides the object declares as its own macro controls, as [{ key, kind }]. */
export function ownGuideKinds(entry) {
  const own = [];
  for (const [key, definition] of Object.entries(entry.controls || {})) {
    if (definition && definition.widget === "macro" && definition.type === "guide") {
      own.push({ key, kind: definition.kind });
    }
  }
  return own;
} // end ownGuideKinds


/* drawsOnARing: true when the object's drawing has nodes on an ellipse, the shape guides are made from. */
export function drawsOnARing(entry) {
  const thing = entry && entry.elements ? entry.elements.thing : null;
  return !!(thing && thing.numNodes && thing.ellipse);
} // end drawsOnARing


/* guideKindsFor: the guide kinds this object can be offered: none unless it draws on a ring;
   a kind the object already declares as its own control is not offered again. */
export function guideKindsFor(entry) {
  if (!drawsOnARing(entry)) return [];
  const ownKinds = ownGuideKinds(entry).map(own => own.kind);
  return ALL_KINDS.filter(kind => !ownKinds.includes(kind));
} // end guideKindsFor

// end guideKinds.js
