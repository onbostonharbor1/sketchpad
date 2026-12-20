// Ideabook · IMG_9402. Interwoven square frames.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Interwoven square frames", ({line,n})=>{
  for(let i=0;i<n;i++){
    const x=-.85+i/n*.45;
    for(const d of [-1,1]){
      line([d*x,-.95],[d*x,.95],1-i/n);
      line([-.95,d*x],[.95,d*x],i/n);
    }
  }
}, {
  "background": "#231b19",
  "color": "#e9b86b",
  "accent": "#f5f3e6",
  "turn": 45,
  "width": 0.7,
  "height": 0.7,
  "steps": 20,
  "lineWidth": 2
});

export function runPattern() {
  startHint(scriptInfo);
}
