// Ideabook · IMG_2466. Bent ribbon of parallel threads.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Bent ribbon of parallel threads", ({path,n})=>{
  for(let i=0;i<=n;i++){
    const x=i/n;
    path([[-1+x,-1],[.4*x,-.25],[-.25+.5*x,.25],[x,1]],x,false);
  }
}, {
  "background": "#ffffff",
  "color": "#b72544",
  "accent": "#3f9eab",
  "steps": 64
});

export function runPattern() {
  startHint(scriptInfo);
}
