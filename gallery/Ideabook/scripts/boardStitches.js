// Sketches for Ideabook boards. Coordinates are relative to the board centre.
// Interpolate the two arms independently so curved edges keep their samples.
// All strokes go through Sketchpad's line path, including Final mode.
import {middle, P, polyline, blend} from "./ideabookRoutines.js";

export const tau = Math.PI * 2;
const polar = (a,r=1) => [r*Math.sin(tau*a),-r*Math.cos(tau*a)];
const add = ([x,y],[u,v]) => [x+u,y+v];
const mix = ([x,y],[u,v],t) => [x+t*(u-x),y+t*(v-y)];
const origin = [0,0];

export function board(title, draw, options={}) {
  const {background="#fffdf8",color="#241d27",accent=color,steps=32,turn=0,
    width=1,height=1,lineWidth=1.25,size=340} = options;
  return {
    title,
    params:{size,steps,turn,lineWidth,color,accent,background,...draw.defaults},
    controls:{
      size:{ widget: "macro", type: "radius", label: "Size" },
      steps:{ widget: "macro", type: "steps" },
      ...draw.controls,
      turn:{widget:"range",label:"Rotate",min:-180,max:180,step:1},
      lineWidth:{ widget: "macro", type: "lineWidth", step: 0.05 },
      color:{ widget: "macro", type: "color", label: "Thread" },
      accent:{ widget: "macro", type: "color", label: "Second thread" },
      background:{ widget: "macro", type: "color", label: "Board" }
    },
    draw(p) {
      const c=middle(), angle=p.turn*tau/360;
      const dx=Math.cos(angle)*p.size, dy=Math.sin(angle)*p.size;
      const point=([x,y])=>P(c.x+width*x*dx-height*y*dy,c.y+width*x*dy+height*y*dx);
      const ink=t=>blend(p.color,p.accent,Math.max(0,Math.min(1,t)));
      const line=(a,b,t=0)=>polyline([point(a),point(b)],{color:typeof t==="string"?t:ink(t),lineWidth:p.lineWidth});
      const path=(pts,t=0,close=true)=>polyline(pts.map(point),{color:ink(t),lineWidth:p.lineWidth,close});
      const fan=(a,b,d,e,t=0,n=p.steps)=>{
        for(let i=0;i<=n;i++) line(mix(a,b,i/n),mix(d,e,i/n),t);
      };
      const corner=(a,b,d,t=0)=>fan(a,b,b,d,t);
      const ring=(n,r=1,start=0,centre=origin)=>Array.from({length:n},(_,i)=>add(centre,polar(start+i/n,r)));
      const corners=(pts,t=0,fraction=1)=>{
        const n=pts.length;
        pts.forEach((v,i)=>corner(mix(v,pts[(i+n-1)%n],fraction),v,mix(v,pts[(i+1)%n],fraction),t));
      };
      draw({line,path,fan,corner,corners,ring,ink,n:p.steps,p});
    }
  };
}

// Keep the geometric choices editable. The same factory can also be
// nested inside a tiled design, where the enclosing board owns its controls.
function adjustable(build, values, fields) {
  const controls = {};
  for (const [key,label,min,max,step] of fields)
    controls[key]={widget:"range",label,min,max,step};
  const draw=tools=>build(...fields.map(([key])=>tools.p[key] ?? values[key]))(tools);
  return Object.assign(draw,{defaults:values,controls});
}

const copies=["count","Repeats",1,32,1];

export function strip(count,style,rows=1) {
  return adjustable((n,r)=>drawStrip(n,style,r), {count,rows},
    [copies,["rows","Rows",1,8,1]]);
}

export function rosette(count,inner,twist=0,levels=1,frame=false) {
  return adjustable((n,r,t,l)=>drawRosette(n,r,t,l,frame),{count,inner,twist,levels},
    [copies,["inner","Inner radius",0,1,.01],["twist","Twist",-1,1,.01],["levels","Rings",1,6,1]]);
}

export function petals(count,hub,spread,lean=0,outline=true) {
  return adjustable((n,r,s,l)=>drawPetals(n,r,s,l,outline),{count,hub,spread,lean},
    [copies,["hub","Hub radius",0,1,.01],["spread","Petal width",0,2,.01],["lean","Sweep",-3,3,.01]]);
}

export function swirl(arms,gap,growth,start=0,sweep=1) {
  return adjustable((a,g,d,s)=>drawSwirl(a,g,d,start,s),{arms,gap,growth,sweep},
    [["arms","Arms",1,12,1],["gap","First skip (turns)",0,1,.01],
     ["growth","Skip growth",-1,1,.01],["sweep","Sweep",.01,1,.01]]);
}

// A diamond cell has a vertical spine. Its two triangular halves can be
// repeated along a strip, or reversed to make the openings meet at a point.
function drawStrip(count,style,rows) {
  return ({corner,fan,line})=>{
    for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
      const w=1/count,h=1/rows,x=-1+w*(1+2*i),y=-1+h*(1+2*j);
      const top=[x,y-h],bot=[x,y+h],left=[x-w,y],right=[x+w,y];
      const t=i/Math.max(1,count-1);
      if(style==="hourglass"){
        for(const sign of [-1,1]){
          const a=[x-w,y+sign*h],b=[x+w,y+sign*h];
          corner([x,y],a,b,t); corner([x,y],b,a,t);
        }
      }else if(style==="rails"){
        for(const sign of [-1,1]){
          const a=[x+sign*w,y-h],b=[x+sign*w,y+h];
          corner(top,a,bot,t);corner(bot,b,top,t);
        }
      }else if(style==="weave"){
        const inset=.36*w;
        const a=[x-w,y-.62*h], b=[x+w,y+.62*h];
        const u=[x+inset,y-h],v=[x-inset,y+h];
        corner(a,u,v,t);corner(b,v,u,1-t);
        corner(u,a,b,t);corner(v,b,a,1-t);
      }else if(style==="wave"){
        const a=[x-w,y+h],b=[x+w,y+h];
        corner(a,top,b,t);
        if(i+1<count)corner(top,b,[x+2*w,y-h],1-t);
      }else{
        corner(left,top,right,t);corner(left,bot,right,t);
        if(style==="open" || style==="mesh"){
          corner(top,left,bot,t);corner(top,right,bot,t);
        }
        if(style==="spine" || style==="mesh"){
          for(const v of [left,right]){corner(top,v,bot,t);corner(v,top,bot,1-t);corner(v,bot,top,1-t);}
          line(top,bot,t);
        }
        if(style==="bridge" && i+1<count){
          corner(top,right,[x+2*w,y-h],t);
          corner(bot,right,[x+2*w,y+h],t);
        }
      }
    }
  };
}

// Stitch from each outer nail to a point on a smaller circle and back out.
// The inner radius and phase determine whether the lobes meet or overlap.
function drawRosette(count,inner,twist,levels,frame) {
  return ({ring,corner,path,line})=>{
    for(let k=0;k<levels;k++){
      const r=1-k/levels, shift=k%2*.5/count;
      const tips=ring(count,r,shift), joints=ring(count,r*inner,shift+(.5+twist)/count);
      for(let i=0;i<count;i++){
        const a=tips[i],b=tips[(i+1)%count],v=joints[i];
        const t=levels===1?i%2:k/Math.max(1,levels-1);
        corner(a,v,b,t);
        if(frame) {corner(v,b,joints[(i+1)%count],1-t);line(a,b,t);}
      }
    }
  };
}

// Each petal has two curved edges between a hub and a rim. Crossed
// threads follow the neighbouring radii and leave a lens between them.
function drawPetals(count,hub,spread,lean,outline) {
  return ({line,ring,path,n,corner})=>{
    if(outline)path(ring(4*n));
    for(let i=0;i<count;i++){
      const a=i/count,base=polar(a,hub),tip=polar(a+lean/count);
      for(const side of [-1,1]){
        const joint=polar(a+(lean/2+side*spread)/count,.64);
        corner(base,joint,tip,side>0?1:0);
        if(outline){
          for(let j=0;j<=n;j++){
            const u=j/n;
            line(mix(base,joint,u),polar(a+(lean+side*(1-u)*.5)/count),u);
          }
        }
      }
    }
  };
}

// Chords between two points travelling around a circle. A variable
// endpoint speed opens a spiral. Multiple starts give interlocking lobes.
function drawSwirl(arms,gap,growth,start,sweep) {
  return ({n,line,ring,path})=>{
    path(ring(6*n));
    for(let a=0;a<arms;a++){
      const steps=Math.ceil(n*6/arms);
      for(let i=0;i<=steps;i++){
        const u=i/steps, phase=start+(a+u*sweep)/arms;
        line(polar(phase),polar(phase+gap+growth*u),arms===1?u:(a+u)/arms);
      }
    }
  };
}

export function nests(sides,depth,rotation,shrink,skip=1) {
  return ({ring,line,n})=>{
    for(let j=0;j<depth;j++){
      const t=j/Math.max(1,depth-1),r=Math.pow(shrink,j);
      for(let k=0;k<n;k++){
        const u=k/n,pts=ring(sides,r*(1-(1-shrink)*u),(j+u)*rotation);
        pts.forEach((v,i)=>line(v,pts[(i+skip)%sides],t));
      }
    }
  };
}

// Sweep across the board in horizontal rows. The alternating half-circle
// boundary keeps the two lobes tangent at the centre. Leave both eyes clear.
export function yinYang({line,ring,path,n,p}){
  path(ring(8*n));
  for(let i=0;i<=n*8;i++){
    const y=i/(4*n)-1;
    const rim=Math.sqrt(Math.max(0,1-y*y));
    const split=Math.sign(y)*Math.sqrt(Math.max(0,.25-(Math.abs(y)-.5)**2));
    const eye=Math.sqrt(Math.max(0,.12**2-(Math.abs(y)-.5)**2));
    const t=.19*(1-y*y);
    if(eye && y>0){
      line([-rim,y],[-eye,y],1-t);
      line([eye,y],[split,y],1-t);
    }else line([-rim,y],[split,y],1-t);
    line([split,y],[rim,y],t);
    if(eye && y<0)line([-eye,y],[eye,y],p.color);
  }
}

export {add,mix,polar,origin};

// Tangent chords around an inner opening. An elliptical rim and a moving
// centre allow an oblique opening without distorting the outer board.
export function orbit(count,hole,offset=0,tilt=0) {
  return ({line,n,ring,path})=>{
    path(ring(6*n));
    for(let i=0;i<6*n;i++){
      const a=i/(6*n);
      const v=polar(a,hole+offset*Math.cos(tau*count*a));
      line(polar(a+tilt),v,i/(6*n));
      line(v,polar(a+tilt+.25),i/(6*n));
    }
  };
}

export function tile(rows,cols,design,alternate=false) {
  return tools=>{
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const sign=(alternate && (i+j)%2)?-1:1;
      const map=([x,y])=>[(2*j+1+sign*x)/cols-1,(2*i+1+y)/rows-1];
      const local={...tools};
      for(const [key,arity] of [["corner",3],["fan",4],["line",2]]){
        local[key]=(...args)=>tools[key](...args.slice(0,arity).map(map),...args.slice(arity));
      }
      for(const key of ["path","corners"])local[key]=(pts,...args)=>tools[key](pts.map(map),...args);
      design(local);
    }
  };
}

// Pursuit follows every vertex simultaneously. Curves emerge from the
// shrinking edges instead of tracing the reference bitmap.
export function chase(sides,rate,phase=0,skip=1) {
  return ({ring,path,n})=>{
    let pts=ring(sides,1,phase);
    for(let i=0;i<n;i++){
      path(pts,i/n);
      pts=pts.map((a,j)=>mix(a,pts[(j+skip)%sides],rate));
    }
  };
}

export function shell(turns,offset) {
  return ({line,n})=>{
    const at=t=>add([0,.19],polar(t*turns,1.18*Math.exp(2.3*(t-1))));
    for(let i=0;i<=n*5;i++){
      const t=i/(5*n);
      line(at(t),at(t-offset),t);
      line(at(t),at(t-.2/n),t);
    }
  };
}

// Shorten the arms to leave an opening inside each triangular sector.
export function fans(count,reach=.7) {
  return adjustable((k,f)=>({ring,path,corners,corner})=>{
    const v=ring(k);
    path(ring(180));
    for(let i=0;i<k;i++){
      const a=v[i],b=v[(i+1)%k];
      corners([a,b,origin],i%2,f);
      // A curved outer edge keeps the fan inside the rim.
      const middle=polar((i+.5)/k);
      corner(a,middle,b,i%2);
    }
  },{count,reach},[["count","Sectors",3,24,1],["reach","Edge fraction",.3,1,.01]]);
}

// Offset neighbouring rows by half a cell so the points of one row
// meet the openings of the next.
export function lace(count,levels,stagger=true){
  return adjustable((k,rows)=>({ring,corner})=>{
    for(let j=0;j<rows;j++){
      const phase=stagger?j*.5/k:0, r=1-j/rows;
      const top=ring(k,r,phase), mid=ring(k,r-.5/rows,phase+.5/k);
      const inner=ring(k,r-1/rows,phase);
      for(let i=0;i<k;i++){
        const a=mid[(i+k-1)%k],b=mid[i],v=top[i],u=inner[i],t=j/rows;
        corner(a,v,b,t);corner(a,u,b,t);
        if(j+1<rows){corner(v,a,u,t);corner(v,b,u,t);}
      }
    }
  },{count,levels},[["count","Cells",3,28,1],["levels","Rings",1,7,1]]);
}

// Chords tangent to a moving opening. The nails stay on the outer circle.
export function vortex(lobes,radius,variation,phase=0){
  return adjustable((k,r,v)=>({n,line,ring,path})=>{
    const count=n*6;
    path(ring(count));
    for(let i=0;i<count;i++){
      const t=i/count;
      const a=r+v*Math.sin(tau*k*(t-phase));
      const d=Math.acos(Math.max(-1,Math.min(1,a)))/tau;
      line(polar(t-d),polar(t+d),.5+.5*Math.cos(tau*t));
    }
  },{lobes,radius,variation},[["lobes","Lobes",1,16,1],["radius","Opening",0,.9,.01],["variation","Variation",0,.55,.01]]);
}

// Fold a pair of triangular panels along a common rail.
export function sails(count,offset=.46){
  return adjustable((k,g)=>({fan,corner})=>{
    for(let i=0;i<k;i++){
      const w=1/k,x=(i+.5)*2*w-1,t=i/(k-1||1);
      for(const d of [-1,1]){
        const a=[x-w,d],b=[x+w,d],v=[x,-d*g];
        corner(a,v,b,t);
        fan(a,v,[x-w,-d],b,t);
      }
    }
  },{count,offset},[copies,["offset","Overlap",0,1,.01]]);
}
