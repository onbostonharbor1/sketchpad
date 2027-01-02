// Ideabook · 207. Open fan with a long central eye.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Open fan with a long central eye", ({line,n})=>{
  for(let i=0;i<=n*4;i++){
    const u=i/(n*4);
    line(polar(u),polar(.5+(u-.5)*.22,.74),u);
  }
}, {
  "background": "#ffffff",
  "color": "#123678",
  "steps": 58,
  "accent": "#407aca"
});

export function runPattern() {
  startHint(scriptInfo);
}
