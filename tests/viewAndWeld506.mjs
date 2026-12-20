// Integration probes for the new editor geometry. Everything lives in an unsaved tab.
import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
try {
  const page=await browser.newPage({viewport:{width:1400,height:1050}});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("dialog",async d=>{errors.push(d.message());await d.dismiss();});
  await page.goto(process.env.SKETCHPAD_URL||"http://localhost:5173/",{waitUntil:"networkidle",timeout:60000});

  const tool = label=>page.locator(".canvas-view-tools").getByText(label,{exact:true}).click();
  async function drag(p,dx,dy) {
    const {x,y,s}=await page.evaluate(()=>{
      const c=window.drawCanvas,r=c.getBoundingClientRect();
      return {x:r.left,y:r.top,s:r.width/c.width};
    });
    await page.mouse.move(x+s*p.x,y+s*p.y);
    await page.mouse.down();
    await page.mouse.move(x+s*(p.x+dx),y+s*(p.y+dy),{steps:6});
    await page.mouse.up();
  }
  async function view(fit){
    await tool("Fit");
    if(!fit){
      await tool("+");
      await tool("Pan");
      await drag({x:220,y:240},22,14);
      await tool("Pan");
    }
  }
  await page.click("#draw-tab");
  await page.locator('#text .item[data-key="Line"]').first().click({timeout:7000});
  const endpoint=()=>page.evaluate(()=>uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.points[0]);
  for(const fit of [false,true]){
    await view(fit);
    const p=await endpoint();
    await drag(p,32,18);
    const q=await endpoint();
    assert.ok(Math.hypot(q.x-p.x-32,q.y-p.y-18)<3,JSON.stringify({p,q}));
  }
  console.log("Draw handles after zoom/pan and Fit");
  await page.click("#figures-tab");
  await page.click("#createFigureButton");
  const anchor=await page.evaluate(async()=>{
    const {insertLayer}=await import("/ui/figures/figureLayers.js");
    const {weldAtClick}=await import("/ui/figures/figureWelds.js");
    const {redrawFigure}=await import("/ui/figures/figureDraw.js");
    const {envelopeMarks}=await import("/ui/figures/figureMagic.js");

    const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
    insertLayer(id,"parabola");
    const marks=envelopeMarks(t);
    const c=marks[Math.floor(marks.length/2)];
    if(!c)throw Error("No envelope marks");
    const original=uiState.debugLog;
    const trace={on:true,timer:null,pending:[]};
    uiState.debugLog=trace;
    try{
      weldAtClick(id,c.x,c.y,5,{trial:true});
      if(trace.pending.some(line=>line.startsWith("weld click")))throw Error("Trial logged a click");
      weldAtClick(id,c.x,c.y,5);
      if(!trace.pending.some(line=>line.includes("Retained curve point")))throw Error("Missing anchor trace");
    }finally{clearTimeout(trace.timer);uiState.debugLog=original;}
    const p=t.figure.points.find(p=>p.kind==="envelope");
    if(!p)throw Error("Curve anchor missing");
    const {addHandlePoint}=await import("/ui/figures/figurePoints.js");
    const {createOrJoinWeld,unmetWelds}=await import("/ui/figures/figureWeldModel.js");
    const {checkFigureFormat,upgradeFigureV1}=await import("/ui/figures/figureModel.js");
    insertLayer(id,"drawLine",{params:{points:[{x:p.x,y:p.y},{x:650,y:550}],steps:1}});
    createOrJoinWeld(t.figure,p.n,addHandlePoint(t.figure,1,0,p.x,p.y).n);
    t.figure.layers[0].params.steps=13;
    redrawFigure(id);
    const kept=t.figure.points.find(q=>q.n===p.n);

    const saved=upgradeFigureV1(JSON.parse(JSON.stringify(t.figure)));
    const problems=checkFigureFormat(saved);
    if(problems.length)throw Error(problems.join(", "));
    return !unmetWelds(saved).size && !!kept && Math.hypot(kept.x-c.x,kept.y-c.y)<1e-6;
  });
  assert.ok(anchor);
  console.log("Steps retained envelope point");
  for(const fit of [false,true]){
    await view(fit);
    const start=await page.evaluate(async()=>{
      const {insertLayer,insertContainer}=await import("/ui/figures/figureLayers.js");
      const {createEmptyFigure}=await import("/ui/figures/figureModel.js");
      const {addBoxPoint,addHandlePoint}=await import("/ui/figures/figurePoints.js");
      const {createOrJoinWeld}=await import("/ui/figures/figureWeldModel.js");
      const {redrawFigure}=await import("/ui/figures/figureDraw.js");
      const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
      t.figure=createEmptyFigure("Outer");t.instances=[];
      insertLayer(id,"drawLine",{params:{points:[{x:200,y:200},{x:400,y:380}],steps:1}});
      const inner=t.figure;
      t.figure=createEmptyFigure("Board");t.instances=[];
      insertContainer(id,inner,"Box");
      const p=addBoxPoint(t.figure,0,0,0);
      insertLayer(id,"drawLine",{params:{points:[{x:p.x,y:p.y},{x:550,y:320}],steps:1}});
      const q=addHandlePoint(t.figure,1,0,p.x,p.y);
      createOrJoinWeld(t.figure,p.n,q.n);
      redrawFigure(id);
      return {x:p.x,y:p.y};
    });
    await drag(start,35,20);
    const moved=await page.evaluate(()=>{
      const t=uiState.figures.tabs[uiState.figures.activeSubtab];
      return [t.figure.layers[0].transform,t.brokenKeys?.size||0];
    });
    console.log("Box corner and weld",fit,moved);
    assert.ok(Math.hypot(moved[0].tx-35,moved[0].ty-20)<3 && !moved[1]);
    const mode=await page.evaluate(async full=>{
      const {addBoxPoint,addHandlePoint}=await import("/ui/figures/figurePoints.js");
      const {createOrJoinWeld,unmetWelds}=await import("/ui/figures/figureWeldModel.js");
      const {snapshotWeldMembers,propagateAfterChange}=await import("/ui/figures/figureWeldMove.js");
      const {insertLayer}=await import("/ui/figures/figureLayers.js");
      const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id],f=t.figure;
      f.layers[0].weldTarget=full?"full":"translate";
      const p=addBoxPoint(f,0,1,0);
      insertLayer(id,"drawLine",{params:{points:[{x:p.x,y:p.y},{x:610,y:220}],steps:1}});
      f.layers[2].locked=true;
      createOrJoinWeld(f,p.n,addHandlePoint(f,2,0,p.x,p.y).n);
      const before=snapshotWeldMembers(f,1);
      f.layers[1].transform.ty+=40;
      propagateAfterChange(id,1,before);
      return [unmetWelds(f).size,t.brokenKeys.size,f.layers[0].transform];
    },fit);
    console.log("Edge mode",fit,mode);
    assert.deepEqual(mode.slice(0,2),fit?[0,0]:[1,1]);
    const pt=await page.evaluate(async()=>{
      const {insertLayer,selectLayer}=await import("/ui/figures/figureLayers.js");
      const {createEmptyFigure}=await import("/ui/figures/figureModel.js");
      const {addHandlePoint}=await import("/ui/figures/figurePoints.js");
      const {createOrJoinWeld}=await import("/ui/figures/figureWeldModel.js");
      const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
      t.figure=createEmptyFigure("Frame");t.instances=[];
      insertLayer(id,"templateRectangle");
      t.figure.layers[0].sealed=false;
      const points=t.instances[0].params.points.slice(0,2).map(({x,y})=>({x,y}));
      insertLayer(id,"drawLine",{params:{points:structuredClone(points),steps:1}});
      points.forEach(({x,y},i)=>{
        const a=addHandlePoint(t.figure,0,i,x,y),b=addHandlePoint(t.figure,1,i,x,y);
        createOrJoinWeld(t.figure,a.n,b.n);
      });
      selectLayer(id,0);
      return points[0];
    });
    await drag(pt,25,20);
    const frame=await page.evaluate(async()=>{
      const {unmetWelds}=await import("/ui/figures/figureWeldModel.js");
      const t=uiState.figures.tabs[uiState.figures.activeSubtab];
      return [t.figure.points.filter(p=>p.kind==="handle").map(p=>[p.x,p.y]),unmetWelds(t.figure).size];
    });
    console.log("Template and two Line anchors",fit,frame);
    assert.ok(!frame[1] && Math.hypot(frame[0][0][0]-pt.x-25,frame[0][0][1]-pt.y-20)<3);
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
