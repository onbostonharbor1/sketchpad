/* tests/stages/build660.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build660).
   Worklist items 260, 261, 262 and 267 (Build 660, newGUI, 31 December 2026). Each check is of the property the item names:
     - 260: a click on a zoom key does not change the Patterns item; a click in the canvas's right quarter goes to
       the next item and a click in its left quarter (measured from the canvas's own left edge) goes back
     - 261: the icon bar, the caption row and the Inspector share one tint, which is not white; the canvas is white
     - 262: no divider above the zoom keys on Patterns; one on a figure, where tools sit above them
     - 267: on a figure the selection readout is in the caption row, right of the Line and Parabola keys, and the
       Inspector has no readout
   ------------------------------------------------------------ */

export const title = "Build 660: Prev zone, tint, divider, selection readout";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build660] " + msg);

  // ---- Patterns ----
  await page.click("#patterns-tab");
  await page.waitForTimeout(800);
  const card = await page.$("#categories .item");
  if (!card) { say("Patterns shows no item card to open"); return; }
  await card.click();
  await page.waitForTimeout(1200);

  const captionTitle = () => page.evaluate(() => document.querySelector("#caption .caption-title")?.textContent || "");
  const first = await captionTitle();
  const geometry = await page.evaluate(() => {
    const box = (element) => { const r = element.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
    const overlay = document.getElementById("overlay-nextprev");
    const zoneLeft = overlay.querySelector(".nextprev-zone-left");
    return {
      parent: overlay.parentElement.id,
      bar: box(document.getElementById("iconBar")),
      container: box(document.getElementById("sketchpad-container")),
      zone: box(zoneLeft),
      divider: getComputedStyle(document.getElementById("canvasViewTools")).borderTopWidth,
      zoomIn: box(document.getElementById("canvasZoomIn"))
    };
  });
  if (geometry.parent !== "sketchpad-container") say("the Prev and Next overlay is in #" + geometry.parent + ", not in the canvas container");
  if (geometry.zone.left < geometry.bar.right - 0.5) say("the Prev zone starts at " + geometry.zone.left + ", inside the icon bar (right edge " + geometry.bar.right + ")");
  if (geometry.divider !== "0px") say("Patterns has a divider above the zoom keys: border-top " + geometry.divider);

  const zoomBefore = await page.evaluate(() => uiState.canvasView ? JSON.stringify(uiState.canvasView.zoom ?? uiState.canvasView.scale ?? null) : "none");
  await page.mouse.click(geometry.zoomIn.left + geometry.zoomIn.width / 2, geometry.zoomIn.top + geometry.zoomIn.height / 2);
  await page.waitForTimeout(600);
  const afterZoom = await captionTitle();
  if (afterZoom !== first) say("a click on the zoom-in key changed the item: " + first + " to " + afterZoom);
  const zoomAfter = await page.evaluate(() => uiState.canvasView ? JSON.stringify(uiState.canvasView.zoom ?? uiState.canvasView.scale ?? null) : "none");
  if (zoomBefore === zoomAfter && zoomBefore !== "none" && zoomBefore !== "null") say("the zoom-in key did not zoom: " + zoomBefore);

  const middle = geometry.container.top + geometry.container.height / 2;
  await page.mouse.click(geometry.container.right - 30, middle);
  await page.waitForTimeout(1000);
  const next = await captionTitle();
  if (next === first) say("a click in the right quarter did not go to the next item");
  await page.mouse.click(geometry.container.left + 30, middle);
  await page.waitForTimeout(1000);
  const back = await captionTitle();
  if (back !== first) say("a click in the left quarter did not go back: " + next + " to " + back + ", expected " + first);

  // ---- Figures ----
  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  await newFigure();
  await page.waitForTimeout(800);

  const figure = await page.evaluate(() => {
    const bg = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor;
    const tools = document.getElementById("figureCaptionTools");
    const readout = document.getElementById("selectionReadout");
    const line = document.getElementById("figureInsert_drawLine");
    const parabola = document.getElementById("figureInsert_parabola");
    const box = (element) => { const r = element.getBoundingClientRect(); return { left: r.left, right: r.right }; };
    return {
      bar: bg("#iconBar"), caption: bg("#caption"), inspector: bg("#inspector"), canvas: bg("#sketchpad-container"), control: bg("#control"),
      divider: getComputedStyle(document.getElementById("canvasViewTools")).borderTopWidth,
      readout: readout ? readout.textContent : null,
      inCaption: !!(readout && readout.closest("#caption")),
      right: readout && parabola ? box(readout).left >= box(parabola).right - 0.5 : false,
      oldStrip: !!document.getElementById("placeStrip"),
      toolsInCaption: !!(tools && tools.closest("#caption"))
    };
  });
  if (figure.bar === "rgb(255, 255, 255)") say("the icon bar is still white: " + figure.bar);
  if (figure.bar !== figure.caption || figure.bar !== figure.inspector) say("the tint differs: bar " + figure.bar + ", caption " + figure.caption + ", Inspector " + figure.inspector);
  if (figure.canvas !== "rgb(255, 255, 255)") say("the canvas is not white: " + figure.canvas);
  if (figure.bar === figure.control) say("the left column has the light tint: " + figure.control);
  if (figure.divider !== "1px") say("the figure has no divider above the zoom keys: border-top " + figure.divider);
  if (!figure.inCaption || !figure.right) say("the selection readout is not in the caption row to the right of the Line and Parabola keys: " + JSON.stringify(figure));
  if (!/nothing selected/.test(figure.readout || "")) say("the readout does not say nothing is selected: " + figure.readout);
  if (figure.oldStrip) say("the Inspector still has the old readout");
}

// end build660.mjs
