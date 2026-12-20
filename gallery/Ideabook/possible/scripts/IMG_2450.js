// Ideabook · IMG_2450. Double wave with narrow turns.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {tau, board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Double wave with narrow turns", ({path,n})=>{
  for(let j=0;j<12;j++)path(Array.from({length:4*n+1},(_,i)=>{
    const u=i/(4*n);
    return [2*u-1,.61*Math.sin(tau*(2.5*u+.19))+.24*Math.cos(tau*5*u)+j*.009];
  }),j/12,false);
}, {
  "background": "#fcfbf7",
  "color": "#211f22"
});

export function runPattern() {
  startHint(scriptInfo);
}
