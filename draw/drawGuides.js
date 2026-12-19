/* draw/drawGuides.js
   ============================================================
   Guides for Draw objects (13 December, item 1).
   ------------------------------------------------------------
   An object declares a guide as a macro control in its controls:
       guide: { widget: "macro", type: "guide", kind: "bisector", label: "Bisector guide" }
   and its params hold the choice (true or false). The shared draw
   path (ui/draw/drawRunner.js) calls drawGuides(entry) after the
   object is drawn. The object's own draw code does not draw guides.

   A kind names the guide's shape. "bisector": from the centre
   (centreOf(entry), draw/centre.js) to the middle of the angle between each node and
   the next, drawn grey. The nodes are those of createNodes(thing).

   Exports:
     drawGuides(entry)
   ============================================================ */

import { createNodes }  from "./createNodes.js";
import { drawLine }     from "./drawUtilities.js";

const GUIDE_GREY = "#999999";

import { hasCentre, centreOf } from "./centre.js";

/* guideKinds(entry): the guide macro controls the object declares, as [{ key, kind }]. */
function guideKinds(entry) {
  const out = [];
  for (const [key, def] of Object.entries(entry.controls || {})) {
    if (def && def.widget === "macro" && def.type === "guide") out.push({ key, kind: def.kind });
  }
  return out;
} // end guideKinds

/* drawGuides(entry): draws every guide the object has switched on. */
export function drawGuides(entry) {
  for (const { key, kind } of guideKinds(entry)) {
    if (!entry.params[key]) continue;
    if (kind === "bisector") drawBisectors(entry);
  }
} // end drawGuides

/* drawBisectors(entry): one line from the centre through the middle of each wedge. */
function drawBisectors(entry) {
  if (!hasCentre(entry)) return;    // no centre, no bisector
  const thing = entry.elements?.thing;
  if (!thing) return;
  const c     = centreOf(entry);
  const nodes = createNodes(thing);
  if (!nodes.length) return;
  let total = 0;
  for (const n of nodes) total += Math.hypot(n.x - c.x, n.y - c.y);
  const radius = total / nodes.length;
  for (let k = 0; k < nodes.length; k++) {
    const a = Math.atan2(nodes[k].y - c.y, nodes[k].x - c.x);
    const next = nodes[(k + 1) % nodes.length];
    let b = Math.atan2(next.y - c.y, next.x - c.x);
    if (b <= a) b += 2 * Math.PI;                    // the wedge runs anticlockwise from a to b
    const mid = (a + b) / 2;
    drawLine({ x: c.x, y: c.y }, { x: c.x + radius * Math.cos(mid), y: c.y + radius * Math.sin(mid) }, GUIDE_GREY);
  }
} // end drawBisectors

// end drawGuides.js
