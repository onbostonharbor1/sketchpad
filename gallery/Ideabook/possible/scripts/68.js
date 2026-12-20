// Ideabook · 68. Triangular canopy with two curved crossbars.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, mix} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Triangular canopy with two curved crossbars", ({ring,corners,corner})=>{
  const [a,b,c]=ring(3);
  corners([a,b,c],0,.82);
  for(const h of [.25,.53])corner(mix(a,b,h),[0,.89],mix(a,c,h),1);
}, {
  "background": "#141354",
  "color": "#e8e9fe"
});

export function runPattern() {
  startHint(scriptInfo);
}
