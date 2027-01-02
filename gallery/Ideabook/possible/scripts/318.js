// Ideabook · Shell with radiating ribs. Thread paths and nail spacing estimated from the board.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar, add} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Shell with radiating ribs", ({line,n})=>{
  const hub=[.18,-.03];
  const at=t=>add(hub,polar(.565+.935*t,1.08-.8*t));
  // Curve each rib from the shared hub out to a sampled arc of the shell.
  for(let i=0;i<11;i++){
    const a=at(i/11);
    for(let j=0;j<=n;j++){
      const t=j/n, b=at((i+t)/11);
      const spoke=[hub[0]+t*(a[0]-hub[0]),hub[1]+t*(a[1]-hub[1])];
      line(spoke,b,t);
      line(hub,b,.8);
      if(j) line(at((i+(j-1)/n)/11),b,0);
    }
    line(hub,a,0);
  }
  line(hub,at(1));
}, {
  "background": "#fffefa",
  "color": "#47444a",
  "accent": "#aaa9a8",
  "steps": 20,
  "lineWidth": 1,
  "size": 308
});

export function runPattern() {
  startHint(scriptInfo);
}
