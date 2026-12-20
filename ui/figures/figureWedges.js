// Each wedge is a sealed embedded Figure. The source layer number identifies
// one breakup in this parent. Neither shared settings nor coincident ends weld it.
import {createEmptyFigure,MAX_DEPTH} from "./figureModel.js";
import {applyTransform,newTransform,mapTransform,mapAbout} from "/draw/drawTransform.js";
import {containerStub} from "./figureContainers.js";

// Build all sealed sectors before appending any layers to the parent.
export function makeWedges(ts, index) {
  if ((ts.editors?.length || 0) >= MAX_DEPTH) throw new Error("A wedge would exceed eight container levels.");
  const source=ts.figure.layers[index], instance=ts.instances[index];
  const copies=source.id==="circularParabolaMulti" ? instance.elements : [instance.elements.thing];
  const pivot=applyTransform(source.transform,source.params.points[0]);
  const result=[];
  copies.forEach((copy,copyIndex)=>{
    for(let sector=0;sector<copy.numNodes;sector++){
      const inner=createEmptyFigure("Wedge "+(result.length+1));
      const part=structuredClone(source);
      Object.assign(part.params,{sector,copyIndex,steps:copy.steps,lineWidth:copy.lineWidth,color:copy.color});
      Object.assign(part,{lid:"L1",transform:newTransform(),visible:true,sealed:true});
      delete part.group;
      inner.layers=[part]; inner.drawOrder=[0]; inner.activeLayer=0;
      const layer={id:"container",kind:"container",objectVersion:1,role:"stitch",sealed:true,
        lid:"L"+(ts.figure.layers.length+result.length+1),figure:inner,weldTarget:"none",
        includeInOutput:source.includeInOutput!==false,visible:true,color:source.color,params:{},
        transform:structuredClone(source.transform), wedge:{source:index,pivot:{x:pivot.x,y:pivot.y}}};
      result.push(layer);
    }
  });
  return result;
}

// Append atomically under the caller's undo step. No per-piece redraw.
export function appendWedges(ts, layers) {
  for(const layer of layers){
    const i=ts.figure.layers.push(layer)-1;
    ts.figure.drawOrder.unshift(i);
    ts.instances.push(containerStub(layer));
  }
  ts.figure.activeLayer=ts.figure.layers.length-1;
}

// Select surviving wedges from the same breakup across all its copies.
export function siblings(figure,layer) {
  return figure.layers.flatMap((l,i)=>!l.deleted && l.wedge && l.wedge.source===layer.wedge.source ? [i]:[]);
}

// The pivot is the original assembly centre in parent coordinates, even
// after an individual piece has been translated or rotated.
export function resizeWedges(figure,layer,factor) {
  const {x,y}=layer.wedge.pivot;
  const map=mapAbout(x,y,{a:factor,b:0,c:0,d:factor});
  for (const i of siblings(figure,layer)) {
    const l=figure.layers[i];
    l.transform=mapTransform(map,l.transform);
  }
}
