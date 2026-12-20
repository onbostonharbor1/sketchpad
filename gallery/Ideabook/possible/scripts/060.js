// Ideabook · 060. Three expanding arrowhead panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three expanding arrowhead panels", ({corner})=>{
  for(let i=1;i<=3;i++)for(let j=0;j<i;j++){
    const x=-1+i*.55,y=(j-(i-1)/2)*.6;
    corner([x,y-.31],[x-.48,y],[x,y+.31],j%2);
    corner([x-.24,y-.3],[x+.12,y],[x-.24,y+.3],i%2);
  }
}, {
  "background": "#ffffff",
  "color": "#453781",
  "accent": "#962872"
});

export function runPattern() {
  startHint(scriptInfo);
}
