// Ideabook · 318. Shell with radiating ribs.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, add, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Shell with radiating ribs", ({line,n,path})=>{
  const at=t=>add([.22,.17],polar(.66+1.11*t,.077*Math.exp(2.75*t)));
  path(Array.from({length:n*6+1},(_,i)=>at(i/(n*6))),0,false);
  for(let i=0;i<=n;i++){
    const a=at(i/n);
    line(a,at(i/n-.31));line(a,at(i/n-.48));
  }
}, {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 22,
  "turn": 0,
  "lineWidth": 1.15,
  "size": 305
});

export function runPattern() {
  startHint(scriptInfo);
}
