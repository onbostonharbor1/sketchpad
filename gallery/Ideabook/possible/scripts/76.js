// Ideabook · 76. Curled triangular panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Curled triangular panels", ({corner})=>{
  for(let i=0;i<10;i++){
    const at=t=>polar(.4+t*.088,1-.088*t);
    corner(at(i),at(i+1),at(i+3),i/10);
    corner(at(i),at(i+3),at(i+1),1-i/10);
  }
}, {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#fff5c2",
  "steps": 40
});

export function runPattern() {
  startHint(scriptInfo);
}
