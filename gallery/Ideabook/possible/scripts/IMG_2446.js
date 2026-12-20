// Ideabook · IMG_2446. Alternating drops along a rail.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {tau, board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Alternating drops along a rail", ({line,n})=>{
  for(let i=0;i<5;i++)for(let j=0;j<=n;j++){
    const u=j/n,x=-.8+i*.4;
    line([x+.2*(i%2?1:-1),-1],[x+.19*Math.cos(tau*u),.53+.46*Math.sin(tau*u)],i/4);
  }
}, {
  "background": "#ffffff",
  "color": "#bf1947",
  "accent": "#079d84",
  "steps": 72
});

export function runPattern() {
  startHint(scriptInfo);
}
