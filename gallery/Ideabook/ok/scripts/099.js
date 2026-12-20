// Ideabook · 099. Crossed fans between sloping edges.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Crossed fans between sloping edges", ({fan})=>{
  const a=[-1,-1],b=[1,-.4],c=[-1,1],d=[.65,.68];
  fan(a,b,d,c);fan(a,d,b,c,1);
}, {
  "background": "#ffffff",
  "color": "#174dcd",
  "accent": "#321698",
  "steps": 44
});

export function runPattern() {
  startHint(scriptInfo);
}
