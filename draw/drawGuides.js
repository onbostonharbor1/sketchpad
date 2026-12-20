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
import {linearOf} from "./drawTransform.js";

const GUIDE_GREY = "#999999";

import { hasCentre, centreOf } from "./centre.js";

/* guideKinds(entry): the guide macro controls the object declares, as [{ key, kind }]. */
// List the construction lines supported by this object.
function guideKinds(entry) {
  const out = [];
  for (const [key, def] of Object.entries(entry.controls || {})) {
    if (def && def.widget === "macro" && def.type === "guide") out.push({ key, kind: def.kind });
  }
  return out;
} // end guideKinds

/* drawGuides(entry): draws every guide the object has switched on. */
// Stroke optional construction guides outside the stitch collection path.
export function drawGuides(entry, transform = null) {
  const selected = new Set([entry.params.guides || []].flat());
  for(const {key,kind} of guideKinds(entry)) if(entry.params[key]) selected.add(kind);
  if (!selected.size) return;
  const thing=entry.elements?.thing;
  const c=entry.params.points?.[0] || entry.params.midpoint;
  if (!c || !thing?.numNodes || !thing.ellipse) return;
  const nodes=createNodes(thing);
  if (!nodes.length) return;
  // Draw construction backgrounds directly. The stitch recorder and solver
  // must never see their edges, bounds or virtual attachment points.
  const g=window.drawCanvas.getContext("2d");
  const m=linearOf(transform);
  g.save();
  try {
    g.transform(m.a,m.b,m.c,m.d,transform?.tx || 0,transform?.ty || 0);
    g.beginPath();
    const edge=(a,b)=>{g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);};
    const r=Math.max(...nodes.map(p=>Math.hypot(p.x-c.x,p.y-c.y)));
    for (const [i,a] of nodes.entries()) {
      const b=nodes[(i+1)%nodes.length];
      if(selected.has("outline")) edge(a,b);
      if(selected.has("spokes")) edge(c,a);
      if(selected.has("bisector")) {
        const x=(a.x+b.x)/2-c.x,y=(a.y+b.y)/2-c.y,k=r/(Math.hypot(x,y)||1);
        edge(c,{x:c.x+x*k,y:c.y+y*k});
      }
    }
    if(selected.has("circle")) {g.moveTo(c.x+r,c.y);g.arc(c.x,c.y,r,0,2*Math.PI);}
    if(selected.has("axes")) {
      edge({x:c.x-r,y:c.y},{x:c.x+r,y:c.y});
      edge({x:c.x,y:c.y-r},{x:c.x,y:c.y+r});
    }
    g.strokeStyle=GUIDE_GREY; g.lineWidth=1; g.stroke();
  } finally { g.restore(); }
}

// A single selection saves a string. Additional deliberate choices save an array.
export function guideControls(info,host) {
  const entry=info.drawRegistry;
  if (!entry?.elements?.thing?.numNodes || !entry.elements.thing.ellipse || !host) return;
  const group=document.createElement("details");
  group.innerHTML="<summary>Background guides</summary>";
  const selected=new Set([entry.params.guides || []].flat());
  for(const kind of ["spokes","outline","circle","axes","bisector"]) {
    if(kind==="bisector" && entry.controls?.guide) continue;
    const label=document.createElement("label"),box=document.createElement("input");
    label.style.display="block";box.type="checkbox";box.checked=selected.has(kind);
    box.onchange=()=>{
      if(box.checked)selected.add(kind);else selected.delete(kind);
      if(!selected.size)delete entry.params.guides;
      else entry.params.guides=selected.size===1?[...selected][0]:[...selected];
      info.onParamChange?.("guides",entry.params.guides);
      info.redrawHandler();
    };
    label.append(box," "+kind);
    group.append(label);
  }
  host.append(group);
}
