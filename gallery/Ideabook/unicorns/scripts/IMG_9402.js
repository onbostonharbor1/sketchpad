// Ideabook · Interwoven square frames. Thread paths and nail spacing estimated from the board.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Interwoven square frames", ({line,n})=>{
  // Four offset right-angle hooks. Reverse the crossing order on each pass.
  const project=(x,y)=>[(x-y)*.34,(x+y)*.315];
  for(let arm=0;arm<4;arm++){
    const at=(x,y)=>{
      for(let i=0;i<arm;i++) [x,y]=[-y,x];
      return project(x,y);
    };
    for(let j=0;j<=n;j++){
      const t=j/n, inset=.31*t, ink=j%3===0 ? 1 : .15;
      const lo=-1.57+inset, hi=-.24-inset, far=1.57-inset;
      line(at(lo,lo),at(hi,lo),ink);
      line(at(lo,lo),at(lo,hi),ink);
      line(at(lo,hi),at(hi,hi),ink);
      line(at(-.24,hi),at(.85,hi),ink);
      // Leave a gap under the next band to alternate over and under.
      line(at(hi,lo),at(hi,.24),ink);
      line(at(hi,.55),at(hi,far),ink);
      line(at(hi,far),at(.24,far),ink);
    }
  }
}, {
  "background": "#17151b",
  "color": "#c89741",
  "accent": "#f8f4eb",
  "steps": 12,
  "lineWidth": 1.45
});

export function runPattern() {
  startHint(scriptInfo);
}
