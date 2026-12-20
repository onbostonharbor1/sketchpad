// Ideabook · 021. Nine joined four-point fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Nine joined four-point fans", ({corner,ring})=>{
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
    const v=ring(4,.5,0,[x,y]);
    for(let i=0;i<4;i++){
      const a=v[i],b=v[(i+1)%4];
      if([...a,...b].every(q=>Math.abs(q)<1.01))corner(a,[x,y],b);
    }
  }
}, {
  "background": "#797777",
  "color": "#eeeae0"
});

export function runPattern() {
  startHint(scriptInfo);
}
