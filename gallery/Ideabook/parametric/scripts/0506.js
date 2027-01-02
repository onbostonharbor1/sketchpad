// Ideabook · 0506. Three inclined ellipses.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {tau, board, add, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three inclined ellipses", ({line,n})=>{
  for(let i=0;i<3;i++){
    const at=t=>add(polar(i/3,.015),[.34*Math.cos(tau*t)+.31*(i-1)*Math.sin(tau*t),.78*Math.sin(tau*t)]);
    for(let j=0;j<n*3;j++)line(at(j/(n*3)),at((j+1)/(n*3)),["#bb1c37","#15399b","#14823d"][i]);
  }
}, {
  "background": "#ffffff",
  "color": "#222222",
  "lineWidth": 2
});

export function runPattern() {
  startHint(scriptInfo);
}
