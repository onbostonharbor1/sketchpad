// Ideabook · IMG_2449. Crossed diagonal lattice.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Crossed diagonal lattice", ({fan})=>{
  for(let i=0;i<8;i++){
    const y=-.97+i*.21;
    fan([-1,y],[0,y+.4],[0,y+.42],[1,y+.12],i/7);
    fan([-1,y+.4],[0,y],[0,y],[1,y+.45],1-i/7);
  }
}, {
  "background": "#ffffff",
  "color": "#222222",
  "steps": 15
});

export function runPattern() {
  startHint(scriptInfo);
}
