// Ideabook · IMG_8731. Square pursuit and blue centre.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar, chase} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Square pursuit and blue centre", tools=>{
  chase(4,.039,.125)(tools);
  const {line,n}=tools;
  for(let i=0;i<n*3;i++)line(polar(i/(3*n),.5),polar(i/(3*n)+.39,.5),1);
}, {
  "background": "#101619",
  "color": "#f5a83f",
  "accent": "#1aa6da",
  "steps": 75
});

export function runPattern() {
  startHint(scriptInfo);
}
