// Compare detached copies. No saved data, active tab, selection or undo
// history is replaced, even when loading or drawing a candidate fails.
import { reportError } from "/ui/errorReport.js";
import {overlayManager} from "/ui/overlay.js";
import {showElement} from "/ui/visibility.js";
import {renderLayerPanel} from "./figureLayerPanel.js";
import {uiState} from "/ui/uiState.js";
import {rebuildInstances} from "./figureLayers.js";
import {upgradeFigureV1,checkFigureFormat,rootFigureOf} from "./figureModel.js";
import {redrawFigure} from "./figureDraw.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

// Render a detached Figure in a temporary tab and release the tab even on failure.
function capture(figure) {
  const tabs=uiState.figures.tabs;
  const id="comparison-preview";
  const copy=upgradeFigureV1(structuredClone(figure));
  // Dirty-state snapshots intentionally omit selections at every level.
  function restoreSelection(doc) {
    doc.activeLayer ??= doc.drawOrder[0] ?? -1;
    for (const layer of doc.layers) if(layer.figure) restoreSelection(layer.figure);
  }
  restoreSelection(copy);
  const errors=checkFigureFormat(copy);
  if(errors.length) throw new Error(errors[0]);
  tabs[id]={figure:copy,instances:[],preview:true,groupLayers:[]};
  try {
    rebuildInstances(id);
    redrawFigure(id,{marks:false,dim:false,exporting:true});
    const canvas=document.createElement("canvas");
    canvas.width=window.drawCanvas.width;
    canvas.height=window.drawCanvas.height;
    canvas.getContext("2d").drawImage(window.drawCanvas,0,0);
    return canvas;
  } finally {delete tabs[id];}
}

// Overlay two rendered snapshots while preserving the live drawing and history.
export function compareFigures(tabId) {
  const ts=uiState.figures.tabs[tabId];
  const select=document.createElement("select");
  const options=[];
  const add=(title,source)=>{select.add(new Option(title,String(options.length)));options.push(source);};
  if(ts.savedSnapshot) add("Last saved version",()=>JSON.parse(ts.savedSnapshot));
  for(const [id,tab] of Object.entries(uiState.figures.tabs)) {
    if(id!==tabId && tab.figure) add(rootFigureOf(tab).name,()=>rootFigureOf(tab));
  }
  if(!options.length) {showNotice("Open another Figure or save a version to compare first.");return;}
  const canvas=document.createElement("canvas");
  canvas.style.cssText="display:block;max-width:80vw;max-height:72vh;background:white";
  const alpha=document.createElement("input");
  alpha.type="range";alpha.value="50";alpha.setAttribute("aria-label","Top opacity");
  const swap=document.createElement("button"),order=document.createElement("span");
  swap.textContent="Swap top and bottom";
  let images,swapped=false;
  // Composite the two snapshots in the selected order and opacity.
  function paint(){
    const ctx=canvas.getContext("2d");
    ctx.globalAlpha=1;
    ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(images[swapped?0:1],0,0);
    ctx.globalAlpha=Number(alpha.value)/100;
    ctx.drawImage(images[swapped?1:0],0,0);
    order.textContent=swapped?" Selected on top ":" Current on top ";
  }
  // Render the chosen comparison drawing and refresh the overlay.
  function load(){
    try {
      images=[capture(rootFigureOf(ts)),capture(options[select.selectedIndex]())];
      canvas.width=images[0].width;canvas.height=images[0].height;paint();
      return true;
    } catch(err){reportError("Comparing Figures in " + tabId,err);return false;}
    finally {redrawFigure(tabId);}
  }
  if(!load())return;
  overlayManager.show("forms", '<div id="figureComparison"></div>');
  document.getElementById("overlayTitle").textContent="Compare Figures";
  const panel=document.getElementById("overlayPanel");
  panel.style.width=panel.style.maxWidth="92vw";
  panel.style.height=panel.style.maxHeight="86vh";
  const view=document.getElementById("figureComparison");
  const close=document.getElementById("overlayClose");
  select.onchange=()=>{if(!load())close.click();};
  alpha.oninput=paint;
  swap.onclick=()=>{swapped=!swapped;paint();};
  view.append(select,order,alpha,swap,canvas);
  const container=document.getElementById("overlayContainer");
  const onKey=e=>{
    if(e.key==="Escape"){e.stopPropagation();close.click();}
  };
  container.addEventListener("keydown",onKey);
  close.addEventListener("click",()=>{
    container.removeEventListener("keydown",onKey);
    if(uiState.figures.activeSubtab===tabId && uiState.activeTab==="figures")renderLayerPanel(tabId);
  },{once:true});
  showElement(container,true,"block");
  select.focus();
}
