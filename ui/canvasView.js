// Keep the canvas backing store and every overlay in logical pixels.
// Existing interactors invert the displayed bounding rectangle.
export function installCanvasView() {
  const host = document.getElementById("sketchpad-container");
  const stack = document.getElementById("sketchpad-stack");
  const panel = document.getElementById("control");
  const tools = document.createElement("div");
  tools.className = "canvas-view-tools";
  host.append(tools);
  let zoom = 1, x = 0, y = 0, drag;
  function layout() {
    const canvas = stack.querySelector("#sharedCanvas");
    if (!canvas || !host.clientWidth) return;
    // A tall list of controls may extend the page below the viewport.
    const height = Math.max(100, Math.min(host.clientHeight, innerHeight - host.getBoundingClientRect().top - 10));
    const fit = Math.min(1, host.clientWidth / canvas.width, height / canvas.height);
    stack.style.transformOrigin = "top left";
    stack.style.transform = "translate(" + x + "px," + y + "px) scale(" + fit * zoom + ")";
  }
  function button(label, title, run) {
    const b = document.createElement("button");
    b.type = "button";
    b.title = title;
    b.textContent = label;
    b.onclick = () => { run(); layout(); };
    tools.append(b);
    return b;
  }
  button("Panel","Show or hide controls",() => panel.classList.toggle("collapsed-controls"));
  button("−","Zoom out",() => zoom = Math.max(.5,zoom/1.25));
  button("+","Zoom in",() => zoom = Math.min(8,zoom*1.25));
  button("Fit","Reset zoom and pan",() => { zoom = 1; x = y = 0; });
  const pan = button("Pan","Drag the view",() => {
    const active = host.classList.toggle("pan-mode");
    pan.setAttribute("aria-pressed",String(active));
  });
  host.addEventListener("pointerdown",e => {
    if (!host.classList.contains("pan-mode") || tools.contains(e.target)) return;
    e.preventDefault();
    drag = {x:e.clientX-x,y:e.clientY-y};
    host.setPointerCapture(e.pointerId);
  },true);
  host.addEventListener("pointermove",e => {
    if (!drag) return;
    x = e.clientX-drag.x;
    y = e.clientY-drag.y;
    layout();
  });
  host.addEventListener("lostpointercapture",() => { drag = null; });
  // Do not strand the controls on other tabs when the canvas is hidden.
  document.getElementById("tabs").addEventListener("click", () => {
    panel.classList.remove("collapsed-controls");
    host.classList.remove("pan-mode");
    pan.setAttribute("aria-pressed","false");
    drag = null;
    zoom = 1;
    x = y = 0;
    layout();
  },true);
  new ResizeObserver(layout).observe(host);
  new MutationObserver(layout).observe(stack,{childList:true,subtree:true,attributes:true,attributeFilter:["width","height"]});
  window.addEventListener("resize",layout);
  layout();
}
