// Exercise the opt-in Recent lists and number editor in a fresh browser
// context. No application files or settings are written.
import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("dialog",async d=>{errors.push(d.message());await d.dismiss();});
  await page.goto(process.env.SKETCHPAD_URL||"http://localhost:5173/",{waitUntil:"networkidle",timeout:60000});
  const recent=await page.evaluate(async()=>{
    const {renderCategories}=await import("/ui/categories.js");
    const items=Array.from({length:8},(_,i)=>({name:"Example"+i,badgeKey:"case"+i,onClick(){}}));
    function render(key,entries=items){
      renderCategories("text",[{title:"Samples",items:entries}],key);
      return [...document.querySelectorAll('#text [data-category="Recent"] [data-key]')].map(el=>el.dataset.key);
    }
    render("draw");
    const click=i=>document.querySelector('#text [data-category="Samples"] [data-key="Example'+i+'"]').click();
    for(let i=0;i<8;i++)click(i);
    const six=render("draw");
    click(4);
    const again=render("draw");
    const filtered=render("draw",items.filter(x=>x.name!=="Example5"));
    const gallery=render("galleryScripts");
    click(1);
    return {six,again,filtered,gallery,after:render("galleryScripts"),off:render(),figures:render("figures")};
  });
  const names=(...numbers)=>numbers.map(i=>"Example"+i);
  assert.deepEqual(recent,{six:names(7,6,5,4,3,2),again:names(4,7,6,5,3,2),
    filtered:names(4,7,6,3,2),gallery:[],after:names(1),off:[],figures:[]});
  const slider=await page.evaluate(async()=>{
    const {setRangeControl}=await import("/ui/controls/widgets/rangeWidget.js");
    const field=document.createElement("div");
    document.body.append(field);
    const values=[];
    const info={parameters:{size:2},redrawHandler(){values.push(info.parameters.size);}};
    setRangeControl(field,document.createElement("label"),{min:1,max:5,step:.5},2,info,"size","probe");
    const edit=(raw,key)=>{
      field.querySelector(".ctrl-readout").click();
      const number=field.querySelector('input[type="number"]');
      number.value=raw;
      number.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true}));
      const pending=field.contains(number);
      if(pending)number.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}));
      return pending;
    };
    const offStep=edit("2.1","Enter"),outside=edit("7","Enter");
    edit("3","Escape");
    edit("3.5","Enter");
    field.querySelector('input[type="range"]').dispatchEvent(new MouseEvent("dblclick",{bubbles:true}));
    field.remove();
    return {offStep,outside,values};
  });
  assert.deepEqual(slider,{offStep:true,outside:true,values:[3.5,2]});
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
