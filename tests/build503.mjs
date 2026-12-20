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
  await page.click("#figures-tab");
  await page.getByRole("button",{name:"Catalog",exact:true}).click();
  await page.getByRole("button",{name:"Categories",exact:true}).click();
  await page.click("#createFigureButton");
  await page.click("#commandsButton");
  await page.check("#figCatalog",{timeout:4000});
  assert.equal(await page.evaluate(()=>uiState.figures.tabs[uiState.figures.activeSubtab].figure.catalog),true);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#figCatalog",{state:"hidden",timeout:3000});
  const anchor=await page.evaluate(async()=>{
    const {insertLayer}=await import("/ui/figures/figureLayers.js");
    const {weldAtClick}=await import("/ui/figures/figureWelds.js");
    const {redrawFigure}=await import("/ui/figures/figureDraw.js");
    const {envelopeMarks}=await import("/ui/figures/figureMagic.js");
    const {checkDepth}=await import("/ui/figures/figureModel.js");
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
    t.figure.layers[0].params.steps=13;
    redrawFigure(id);
    const kept=t.figure.points.find(q=>q.n===p.n);
    checkDepth(t.figure,8);
    let refused=false;
    try { checkDepth(t.figure,9); } catch {refused=true;}
    return !!kept && Math.hypot(kept.x-c.x,kept.y-c.y)<1e-6 && refused;
  });
  assert.ok(anchor);
  console.log("Catalog switch, retained envelope point and depth boundary passed");
  for (const key of ["circularParabola","circularParabolaMulti"]) {
    const result=await page.evaluate(async key=>{
      const {insertLayer,rebuildInstances}=await import("/ui/figures/figureLayers.js");
      const {breakApartLayer}=await import("/ui/figures/figureBreakApart.js");
      const {redrawFigure}=await import("/ui/figures/figureDraw.js");
      const {nailsOf}=await import("/ui/figures/figureImage.js");
      const {sealedControlsInfo}=await import("/ui/figures/figureSealedControls.js");
      const {checkFigureFormat,createEmptyFigure}=await import("/ui/figures/figureModel.js");
      const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
      t.figure=createEmptyFigure("test");t.instances=[];
      insertLayer(id,key);
      const coords=()=>nailsOf(t).nails.map(p=>[p.x.toFixed(5),p.y.toFixed(5)].join(",")).sort();
      const before=coords();
      const count=t.figure.layers[0].params.numNodes;
      breakApartLayer(id);
      const after=coords();
      const list=t.figure.layers.slice(1);
      if (!list.length) throw Error("No wedges");
      list[0].transform.tx+=30;
      const controls=sealedControlsInfo(id,1);
      Object.assign(controls.parameters,{color:"#123456",steps:14,lineWidth:1.25,scale:150});
      controls.redrawHandler();
      const pivot=list[0].wedge.pivot;
      const linked=list.every((l,i)=>{
        const p=l.figure.layers[0].params;
        return p.color==="#123456" && p.steps===14 && p.lineWidth===1.25 &&
          Math.abs(l.transform.tx-((i?0:45)-pivot.x/2))<1e-6 && Math.abs(l.transform.ty+pivot.y/2)<1e-6;
      });
      const changed=coords();
      t.figure=JSON.parse(JSON.stringify(t.figure));rebuildInstances(id);redrawFigure(id);
      return {expected:key==="circularParabola"?count:count*count,actual:list.length,
        same:before.length>0&&JSON.stringify(before)===JSON.stringify(after),before:before.length,after:after.length,
        linked,valid:checkFigureFormat(t.figure),welds:t.figure.welds?.length||0,reopened:JSON.stringify(changed)===JSON.stringify(coords())};
    },key);
    console.log(key,result);
    assert.equal(result.actual,result.expected);
    assert.ok(result.same&&result.linked&&result.reopened&&!result.valid.length&&!result.welds);
  }
  await page.evaluate(async()=>{
    const {compareFigures}=await import("/ui/figures/figureCompare.js");
    const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
    t.savedSnapshot=(await import("/ui/figures/figureModel.js")).snapshotOfFigure(t.figure);
    compareFigures(id);
  });
  await page.getByText("Swap top and bottom",{exact:true}).click({timeout:3000});
  await page.keyboard.press("Escape");
  await page.locator("#figureComparison").waitFor({state:"detached",timeout:2000});
  const families=await page.evaluate(async()=>{
    const {insertLayer}=await import("/ui/figures/figureLayers.js");
    const {breakApartLayer}=await import("/ui/figures/figureBreakApart.js");
    const {nextBreakupNumber,siblings}=await import("/ui/figures/figureWedges.js");
    const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
    const first=t.figure.layers.find(l=>l.wedge);
    document.querySelector('[aria-label="Layer details"]').click();
    document.querySelector('[aria-label="Layer details"]').click();
    insertLayer(id,"circularParabola");
    breakApartLayer(id);
    const second=t.figure.layers.at(-1);
    const restored=JSON.parse(JSON.stringify(t.figure));
    restored.layers=[];
    return [first.wedge.source,second.wedge.source,nextBreakupNumber(restored),
      siblings(t.figure,first).includes(t.figure.layers.length-1)];
  });
  assert.ok(families[0]<families[1] && families[1]<families[2] && !families[3]);
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
