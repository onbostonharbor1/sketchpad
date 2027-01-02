// Ideabook · IMG_8678. Diagonal halves with opposing eyes.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Diagonal halves with opposing eyes", ({line,n,path,ring,p})=>{
  for(let i=0;i<=6*n;i++){
    const u=2*i/(6*n)-1;
    line([-1,u],[u,u],p.color);
  }
  for(const sign of [-1,1])for(let i=1;i<=n;i++)
    path(ring(50,i*.11/n,0,[.47*sign,0]),sign<0?1:0);
}, {
  "background": "#fcfbf7",
  "color": "#211f22",
  "accent": "#ffffff",
  "steps": 85,
  "lineWidth": 2
});

export function runPattern() {
  startHint(scriptInfo);
}
