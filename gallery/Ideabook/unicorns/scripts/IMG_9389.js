// Ideabook · IMG_9389. Opposing curved fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Opposing curved fans", ({fan,corner})=>{
  for(const d of [-1,1]){
    const left=[-1,d*.67],top=[0,d],right=[1,d],mid=[0,0];
    corner(left,top,mid,d>0?0:1);
    corner(right,top,mid,d>0?1:0);
    fan(left,top,mid,right,d>0?0:1);
  }
}, {
  "background": "#0c0c11",
  "color": "#cc2a28",
  "accent": "#ffcf53",
  "steps": 66,
  "lineWidth": 2
});

export function runPattern() {
  startHint(scriptInfo);
}
