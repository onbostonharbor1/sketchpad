/* draw/drawGuides.js
   ============================================================
   Background guides for objects drawn round a ring of nodes
   ============================================================
   A guide is a grey construction line drawn behind an object, to draw
   against. It is never part of the design: it gives no nail, no arm, no
   bounds, no template line and no step, and Final mode leaves it out
   (Barry's VB2: "keep guides free of arms and nails"). Guides still go
   through drawLine, like every other line, with drawState.guide set, so
   the layer transform maps them the same way (drawLine skips the rest).

   An object can show guides when its drawing has nodes on an ellipse
   (elements.thing.numNodes and elements.thing.ellipse). The kinds:
     spokes    the centre to each node
     outline   each node to the next
     circle    a circle through the farthest node, about the centre
     axes      a horizontal and a vertical line through the centre
     bisector  the centre out through the middle of each pair of
               neighbouring nodes
   The choice is saved as params.guides, an array of kind names, left out
   when empty (VB2). An object can also declare its own bisector guide as a
   macro control (Inverse Star: guide: { widget: "macro", type: "guide",
   kind: "bisector" }), whose parameter is true or false; such an object is
   not offered "bisector" a second time.

   The tick boxes are built on the UI side (ui/controls/widgets/guidesWidget.js,
   offered by ui/controls/builders/dataBuilder.js); draw/guideKinds.js says
   which kinds an object can have, and this file draws them.

   Exports:
     guideKindsFor(entry)   passed on from guideKinds.js
     drawGuides(entry)      draws every guide the object has switched on
   ============================================================ */

import { createNodes } from "./createNodes.js";
import { drawLine }    from "./drawUtilities.js";
import { drawState }   from "./drawState.js";
import { ownGuideKinds, guideKindsFor, drawsOnARing } from "./guideKinds.js";
export { guideKindsFor };

const GUIDE_GREY    = "#999999";
const GUIDE_WIDTH   = 1;
const CIRCLE_PIECES = 96;      // the circle guide is drawn as this many short lines





/* chosenKinds: every guide kind switched on: the saved list (an older file may hold one name, not a
   list) and any of the object's own guide controls that are ticked. */
function chosenKinds(entry) {
  const chosen = new Set([entry.params.guides || []].flat());
  for (const own of ownGuideKinds(entry)) {
    if (entry.params[own.key]) chosen.add(own.kind);
  }
  return chosen;
} // end chosenKinds


/* guideLine: one grey guide line from a to b. */
function guideLine(a, b) {
  drawLine(a, b, GUIDE_GREY, GUIDE_WIDTH);
} // end guideLine


/* drawGuides: draws every guide the object has switched on, behind the object. */
export function drawGuides(entry) {
  const chosen = chosenKinds(entry);
  if (!chosen.size || !drawsOnARing(entry)) return;

  const centre = entry.params.points?.[0] || entry.params.midpoint;
  const nodes  = createNodes(entry.elements.thing);
  if (!centre || !nodes.length) return;

  // The farthest node sets the length of the spokes, bisectors and axes.
  let radius = 0;
  for (const node of nodes) radius = Math.max(radius, Math.hypot(node.x - centre.x, node.y - centre.y));

  const wasGuide = drawState.guide;
  drawState.guide = true;               // drawLine: drawn only, never noted (see the header)
  try {
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const next = nodes[(i + 1) % nodes.length];
      if (chosen.has("outline")) guideLine(node, next);
      if (chosen.has("spokes"))  guideLine(centre, node);
      if (chosen.has("bisector")) {
        // From the centre through the middle of this node and the next, out to the radius.
        const towardX = (node.x + next.x) / 2 - centre.x;
        const towardY = (node.y + next.y) / 2 - centre.y;
        const stretch = radius / (Math.hypot(towardX, towardY) || 1);
        guideLine(centre, { x: centre.x + towardX * stretch, y: centre.y + towardY * stretch });
      }
    }

    if (chosen.has("circle")) {
      for (let i = 0; i < CIRCLE_PIECES; i++) {
        const from = (i / CIRCLE_PIECES) * 2 * Math.PI;
        const to   = ((i + 1) / CIRCLE_PIECES) * 2 * Math.PI;
        guideLine({ x: centre.x + radius * Math.cos(from), y: centre.y + radius * Math.sin(from) },
                  { x: centre.x + radius * Math.cos(to),   y: centre.y + radius * Math.sin(to) });
      }
    }

    if (chosen.has("axes")) {
      guideLine({ x: centre.x - radius, y: centre.y }, { x: centre.x + radius, y: centre.y });
      guideLine({ x: centre.x, y: centre.y - radius }, { x: centre.x, y: centre.y + radius });
    }
  } finally {
    drawState.guide = wasGuide;
  }
} // end drawGuides
