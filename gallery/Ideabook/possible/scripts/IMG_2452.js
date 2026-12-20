// Ideabook · IMG_2452. Thread fan with a scalloped rim.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Thread fan with a scalloped rim", ({line,n})=>{
  for(let i=0;i<12;i++){
    const a=polar((i-5.5)/26,.97);
    for(let j=0;j<n;j++){
      const b=polar(.31+.38*(j/n+i)/12);
      line(a,b,j/n);
      line(a,polar(.31+.38*(j/n+(i+4)%12)/12),i/12);
    }
  }
}, {
  "background": "#c8bca8",
  "color": "#222222",
  "steps": 30
});

export function runPattern() {
  startHint(scriptInfo);
}
