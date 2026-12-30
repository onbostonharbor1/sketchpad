/* figureLayerPanel.js
   ============================================================
   Figures Tab -- Layer Panel: Number Strip, Controls, Mouse
   ============================================================
   Role:
     renderLayerPanel() and its two helpers. Moved here from
     figureLayers.js (2026-11-01), unchanged.

   Controls: the active layer's controls are built with the same
   buildParameterControls() the Draw tab uses.

   Ctrl+click a layer's number: it joins the chosen layer as a set (or
   leaves it), moved, turned, sized and stretched together by the box
   (figureCentroid.js, TP1).
   Right-click a layer's number: that layer is chosen and the layer menu
   opens beside it (figureLayerMenu.js: Color...,
   Break apart, Delete layer). Before 2026-12-02 the right-click
   opened only the color chooser, which is now the menu's first item.

   Exports:
     renderLayerPanel(tabId)  (layer numbers in the sidebar, heading and
                               controls in the action panel)
     updateLayerInfo(tabId)
   ============================================================ */

import { withRepeatControls } from "./figureRepeat.js";
import { updateSaveKey } from "./figuresNav.js";
import { enterContainer, leaveContainer } from "./figureEditors.js";
import { uiState } from "/ui/uiState.js";
import { declaredElement, parkWeldInfo } from "/ui/uiUtilities.js";
import { buildParameterControls } from "/ui/parameterControls.js";
import { syncLayerToCanvas as syncOverlayToCanvas } from "/ui/canvasLayerManager.js";
import { armInteractor, disarmInteractor, refreshInteractor } from "/ui/interactor.js";
import { activateFigureInput, deactivateFigureInput, showWeldNotice } from "./figurePointer.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { shapeOf, carryRigidPartners } from "./figureRigidCarry.js";
import { chainStepsChange } from "./figureChain.js";
import { showNotice } from "/ui/notice.js";
import { activateCentroid, toggleGroupLayer } from "./figureCentroid.js";
import { redrawFigure }           from "./figureDraw.js";
import { selectLayer, setLayerVisible, chooseWedgeGroup, LAYER_COLORS, convertRectangleToPolygon,
         toggleLayerLocked, toggleLayerSealed, toggleLayerInOutput } from "./figureLayers.js";
import { rulerText }              from "./figureTemplates.js";
import { openLayerMenu }          from "./figureLayerMenu.js";
import { isTemplateLayer, layerLabel, layerName } from "./figureModel.js";
import { rememberForUndo, armUndo, commitArmedUndo, activateUndoKeys } from "./figureUndo.js";
import { isSealedTemplate, sealedControlsInfo, withPlaceControls } from "./figureSealedControls.js";


/* ============================================================
   renderLayerPanel(tabId)
   ------------------------------------------------------------
   Layer numbers go in the gray strip
   left of the canvas (#figure-sidebar); a hidden layer's number is
   grayed and struck through. The action panel gets the active
   layer's controls. The subtab bar item for the active layer
   (name and Show checkbox) is refreshed. Arms the point
   interactor (the object's handles) on the active layer when it is
   visible, and the figure's own mouse and key input
   (figurePointer.js), the centroid and the undo keys.

   Called whenever which layer is active changes. It tears down every
   mouse listener and sets up the ones that fit the new situation, so
   nothing from the previous layer is ever left listening.
   ============================================================ */
export function renderLayerPanel(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  const action   = document.getElementById("action");
  const strip    = document.getElementById("figure-sidebar");
  if (!tabState || !tabState.figure || !action) return;

  const figure    = tabState.figure;
  const instances = tabState.instances || [];

  // ---- layer numbers in the strip ----------------------------------
  // Object layers by number, then template layers (guides and templates)
  // by letter, a, b ... (Phase A4, 2026-12-06).
  let path = null;
  if (strip) {
    strip.innerHTML = "";
    document.getElementById("container-trail")?.remove();

    // Inside a container: the path back out, above the controls ("Figure › Inner"). Pressing a
    // name leaves the containers down to that one (Build 506).
    if (tabState.editors?.length) path = containerPath(tabId);

    // Names beside the numbers (20 December: on unless switched off). The key at the top of the
    // strip switches them; with names on, each row also has its state marks.
    const showNames = !tabState.hideLayerNames;
    strip.classList.toggle("with-names", showNames);
    strip.append(namesKey(tabId, showNames));

    const live      = figure.layers.map((layer, i) => i).filter((i) => !figure.layers[i].deleted);
    const objects   = live.filter((i) => !isTemplateLayer(figure.layers[i]));
    // A catalog template's layers show as one letter, its first layer (TP6).
    const firstOfGroup = (i) => !figure.layers[i].group ||
      live.find((k) => figure.layers[k].group === figure.layers[i].group) === i;
    const templates = live.filter((i) => isTemplateLayer(figure.layers[i]) && firstOfGroup(i))
                          .sort((a, b) => layerLabel(figure, a).localeCompare(layerLabel(figure, b), "en", { numeric: true }));

    // Break-apart pieces (Inverse Star wedges, a Circular Parabola's wedges...) belong to a group, one group per wedge.
    // The strip shows each group as one row with an arrow; the arrow opens it to show its layers. Closed, the rest of
    // the group's layers are left out of the strip (they are still on the canvas and in the figure).
    // tabState.openGroups: the group numbers the user has opened (a view setting, kept for the session).
    tabState.openGroups = tabState.openGroups || [];
    const isBreakGroup = (i) => (!!figure.layers[i].breakApart || !!figure.layers[i].wedge) && !!figure.layers[i].group;
    const isGroupOpen  = (i) => tabState.openGroups.includes(figure.layers[i].group);
    // A break apart's pieces also share a breakup number (item 38): closed, the strip shows the breakup as one row.
    tabState.openBreakups = tabState.openBreakups || [];
    const isBreakup     = (i) => !!figure.layers[i].breakup && !figure.layers[i].wedge;
    const isBreakupOpen = (i) => tabState.openBreakups.includes(figure.layers[i].breakup);
    const firstOfBreakup = (i) => live.find((k) => figure.layers[k].breakup === figure.layers[i].breakup) === i;
    const hiddenInBreakup = (i) => isBreakup(i) && !isBreakupOpen(i) && !firstOfBreakup(i);
    // A wedge family (item 42): its own row above the wedges stands for the whole family; closed, only that row shows.
    const isWedgeGroup = (i) => !!figure.layers[i].wedge && !!figure.layers[i].group;
    const hiddenInGroup = (i) => hiddenInBreakup(i) || (isWedgeGroup(i) && !isGroupOpen(i)) ||
      (isBreakGroup(i) && !isWedgeGroup(i) && !isGroupOpen(i) && !firstOfGroup(i));

    [...objects, ...templates].forEach((i) => {

      if (isWedgeGroup(i) && firstOfGroup(i)) strip.appendChild(wedgeGroupRow(tabId, i, showNames, isGroupOpen(i)));
      if (hiddenInGroup(i)) return;

      const layer = figure.layers[i];

      const row = document.createElement("div");
      row.className = "figure-layer-row";
      row.dataset.layer = String(i);          // the layer menu finds the row by this
      if (isWedgeGroup(i)) row.style.paddingLeft = "16px";    // a wedge's row sits under its group row
      row.title = layerName(figure, i);      // the tooltip names the object
      // Item 50: with the whole wedge family chosen, the group row is the chosen row; its wedges show as members of the set.
      const inFamilyChosen = isWedgeGroup(i) && wedgeFamilyChosen(tabState, layer.group);
      row.style.cssText =
        "display:flex; align-items:center; justify-content:" + (showNames ? "flex-start" : "center") +
        "; width:100%; padding:1px 4px; cursor:pointer;" +
        (inFamilyChosen ? " background:rgba(0,0,0,0.09); font-weight:bold;" :
         i === figure.activeLayer || (layer.group && !layer.wedge && layer.group === figure.layers[figure.activeLayer]?.group && !isBreakup(i)) ? " background:rgba(0,0,0,0.18); font-weight:bold;" :
         (tabState.groupLayers || []).includes(i) ? " background:rgba(0,0,0,0.09); font-weight:bold;" : "");

      // The number sits on a chip in the layer's color, the same color as the
      // layer's points. Right-click it, or anywhere on its row, for the layer menu.
      if (!layer.color) layer.color = LAYER_COLORS[i % LAYER_COLORS.length];

      const num = document.createElement("span");
      num.className = "figure-layer-number";
      // Without names, a locked layer shows a padlock and a sealed one a square before its label
      // (15 December); with names, the marks at the row's end say so.
      num.textContent = (showNames ? "" : (layer.locked ? "🔒 " : "") + (layer.sealed ? "■ " : "")) + layerLabel(figure, i);
      num.style.cssText =
        "display:inline-block; min-width:22px; padding:1px 0; border-radius:11px; text-align:center;" +
        " background:" + layer.color + "; color:" + textColorOn(layer.color) + ";";
      num.title = "Right-click for this layer's menu (color, break apart, delete)";

      // Hidden native color picker, opened by the layer menu's Color... item.
      const picker = document.createElement("input");
      picker.type  = "color";
      picker.value = layer.color;
      picker.style.cssText = "position:absolute; width:0; height:0; opacity:0; pointer-events:none;";
      // The strip can be rebuilt while the chooser is open, so the chip to
      // repaint is found afresh by its row's data-layer, not held from here.
      // Both events: some choosers send only change, when they close.
      const applyColor = () => {
        rememberForUndo(tabId, "color:" + i);    // one step however long the chooser is dragged
        layer.color = picker.value;
        const chip = document.querySelector('#figure-sidebar .figure-layer-row[data-layer="' + i + '"] .figure-layer-number') || num;
        chip.style.background = layer.color;
        chip.style.color      = textColorOn(layer.color);
        redrawFigure(tabId);
      };
      picker.oninput  = applyColor;
      picker.onchange = applyColor;
      // Right-click anywhere on the layer's row opens the menu (21 December), the eye and the padlock included:
      // they act on a left click only, so a right-click on them toggles nothing.
      row.oncontextmenu = (e) => {
        e.preventDefault();       // no browser menu
        // Choosing the layer rebuilds the strip, so the menu is anchored to
        // the new number chip, found by its row's data-layer.
        if (figure.activeLayer !== i) selectLayer(tabId, i);
        const chip = document.querySelector('#figure-sidebar .figure-layer-row[data-layer="' + i + '"] .figure-layer-number');
        openLayerMenu(tabId, chip || num, true);
      };

      if (!layer.visible) {
        row.style.opacity = "0.4";
        num.style.textDecoration = "line-through";
        row.title += " (hidden)";
      }
      if (layer.includeInOutput === false) {
        num.style.outline = "1px dashed #000";        // a dashed box: not in the image
        row.title += " (not in the image)";
      }
      if (layer.role === "guide" || layer.role === "template") {
        num.style.fontStyle = "italic";               // italic: never in the image
        row.title += layer.role === "guide" ? " (guide)" : " (template)";
      }

      // Ctrl+click adds the layer to the chosen one, or takes it out (TP1):
      // the box then moves, turns, sizes and stretches them together.
      row.onclick = (e) => {
        if (e.ctrlKey || e.metaKey) { toggleGroupLayer(tabId, i); renderLayerPanel(tabId); return; }
        // A container is entered by a double click on its row (Build 506). The first click chooses
        // the layer, which builds the strip again, so the second click lands on a new row: the two
        // are matched by the layer and the time between them, not by the element.
        if (layer.kind === "container" && !layer.wedge) {
          const last = tabState.containerClick;
          tabState.containerClick = { layer, time: e.timeStamp };
          if (last?.layer === layer && e.timeStamp - last.time < DOUBLE_CLICK_MS) {
            tabState.containerClick = null;
            enterContainer(tabId, i);
            return;
          }
        } else {
          tabState.containerClick = null;
        }
        selectLayer(tabId, i);
      };
      // The arrow on a breakup's first row opens or closes the whole breakup, and chooses its wedges one by one when open.
      if (isBreakup(i) && firstOfBreakup(i)) {
        const breakupNo = layer.breakup;
        const pieces = live.filter((k) => figure.layers[k].breakup === breakupNo).length;
        const arrow = document.createElement("span");
        arrow.className = "figure-breakup-toggle";
        arrow.textContent = (isBreakupOpen(i) ? "▾ " : "▸ ") + pieces;
        arrow.title = isBreakupOpen(i) ? "Close this break apart" : "Open this break apart to choose its wedges one by one";
        arrow.style.cssText = "margin-right:4px; font-size:11px; cursor:pointer; font-weight:bold;";
        arrow.onclick = (e) => {
          e.stopPropagation();
          const at = tabState.openBreakups.indexOf(breakupNo);
          if (at >= 0) tabState.openBreakups.splice(at, 1);
          else tabState.openBreakups.push(breakupNo);
          selectLayer(tabId, i);
        };
        row.appendChild(arrow);
      }
      // The arrow on a break-apart group's first row opens or closes the group (it does not select the layer).
      if (isBreakGroup(i) && !layer.wedge && firstOfGroup(i)) {
        const groupNo = layer.group;
        const members = live.filter((k) => figure.layers[k].group === groupNo).length;
        const arrow = document.createElement("span");
        arrow.className = "figure-group-toggle";
        arrow.textContent = (isGroupOpen(i) ? "▾ " : "▸ ") + members;
        arrow.title = isGroupOpen(i) ? "Close this group" : "Open this group to see and change its layers one by one";
        arrow.style.cssText = "margin-right:4px; font-size:11px; cursor:pointer;";
        arrow.onclick = (e) => {
          e.stopPropagation();
          const at = tabState.openGroups.indexOf(groupNo);
          if (at >= 0) tabState.openGroups.splice(at, 1);
          else tabState.openGroups.push(groupNo);
          renderLayerPanel(tabId);
        };
        row.appendChild(arrow);
      }
      row.appendChild(num);
      // Reachable by the keyboard (Build 506): Tab to a row, Enter or the space bar chooses it.
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("aria-pressed", String(i === figure.activeLayer && !inFamilyChosen));
      row.setAttribute("aria-label", layerLabel(figure, i) + " " + row.title);
      row.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); row.click(); }
      };
      if (showNames) {
        const name = document.createElement("span");
        name.className = "figure-layer-name";
        name.textContent = layerName(figure, i);
        name.title = name.textContent;       // the whole name, when the column cuts it short (item 258)
        if (layer.group)  row.title += " · group " + layer.group;
        if (layer.figure) row.title += " · " + layer.figure.layers.filter(inner => !inner.deleted).length + " inside";
        row.append(name, stateMarks(tabId, i));
      }
      row.appendChild(picker);
      // A guide has an X that hides it (shown again from its number, or by
      // inserting the same template). Decision G-4.
      if (layer.role === "guide" && layer.visible) {
        const x = document.createElement("span");
        x.className = "figure-guide-x";
        x.textContent = "\u00d7";                  // the multiplication sign, a neat X
        x.title = "Hide this guide";
        x.style.cssText = "margin-left:3px; cursor:pointer; font-weight:bold;";
        x.onclick = (e) => { e.stopPropagation(); setLayerVisible(tabId, i, false); };
        row.appendChild(x);
      }
      strip.appendChild(row);
    });
  }

  // ---- heading and controls for the active layer ---------------------
  parkWeldInfo();                      // the Weld tab's contents are inside the controls
  action.innerHTML = "";
  declaredElement("recent", null);     // the Recent items belong to the Categories list, not to a figure (worklist 19)
  const active = instances[figure.activeLayer];

  if (figure.layers[figure.activeLayer]?.locked) {
    action.textContent = "Layer locked. Use the layer menu to unlock it.";
  } else if (!active) {
    action.textContent = "Use Insert ..., Line or Parabola to begin.";
  } else {
    // A slider or tick box change: the layer's welded points are noted just
    // before the redraw moves them, and anything welded to them follows
    // (Phase A1: resizing a template carries what is attached to it).
    const activeIndex = figure.activeLayer;
    let stepsBefore = active.params.steps;     // for Chain Steps: what Steps was before the change
    let shapeBefore = null;                    // the layer's shape before a control changes it (figureRigidCarry.js)
    const info = {
      drawRegistry:  active,           // controls come from the registry entry
      parameters:    active.params,
      redrawHandler: () => {
        commitArmedUndo(tabId, "controls:" + activeIndex);   // Phase A4: the copy armed below becomes a step
        // A chosen set of break-apart pieces shares Steps, Color and Line width (item 38).
        for (const i of tabState.groupLayers || []) {
          const other = figure.layers[i];
          if (!other || other.deleted || !other.breakup || other.id !== figure.layers[activeIndex].id) continue;
          for (const key of ["steps", "color", "lineWidth"]) if (key in active.params) other.params[key] = active.params[key];
        }
        // Chain Steps (item 148): a Steps change reaches the stitch layers connected by welds.
        let snapshotLayers = activeIndex;
        if (figure.chainSteps && typeof active.params.steps === "number" && active.params.steps !== stepsBefore) {
          const asked = active.params.steps;
          const chain = chainStepsChange(tabId, activeIndex, asked);
          if (chain.notes.length) showNotice(chain.notes.join(" "));
          if (chain.refused) active.params.steps = stepsBefore;
          snapshotLayers = chain.layers;
          if (chain.refused || chain.value !== asked) setTimeout(() => renderLayerPanel(tabId), 0);   // the slider shows the value kept
        }
        stepsBefore = active.params.steps;
        const snapshot = snapshotWeldMembers(figure, snapshotLayers);
        redrawFigure(tabId);
        carryRigidPartners(tabState, activeIndex, snapshot, shapeBefore);   // Scale, Rotate: a partner held at two spots comes too
        shapeBefore = shapeOf(tabState, activeIndex);
        refreshInteractor();   // the red handles move with the shape while a slider runs
        propagateAfterChange(tabId, activeIndex, snapshot);
        if (active.justBecameFree) {   // 18 December: an unticked rectangle becomes a polygon (one-way)
          active.justBecameFree = false;
          if (convertRectangleToPolygon(tabId, activeIndex)) {
            renderLayerPanel(tabId);
            redrawFigure(tabId);
            refreshInteractor();
            showWeldNotice("This rectangle is now a polygon: its corners move alone.");
          }
        }
        if (active.justReformed) {     // a template polygon's number of sides changed
          active.justReformed = false;
          renderLayerPanel(tabId);     // TP3: one "Side k points" slider per side, made again
          showWeldNotice("The polygon was re-formed: dragged corners are lost, and welds on corners that are gone were dropped.");
        }
      },
      onParamChange: () => {}          // dirty tracking arrives with Save As
    };
    // 17 December: a sealed template's own controls are swapped out for its
    // operation sliders (scale, translate across and down, rotate). Unsealed,
    // the object's own controls are shown as before.
    if (isSealedTemplate(figure.layers[activeIndex])) {
      buildParameterControls(sealedControlsInfo(tabId, activeIndex), "tab-draw", true);
    } else {
      // A stitch layer can also be repeated (figureRepeat.js).
      const placed = withPlaceControls(tabId, activeIndex, info);
      const repeatable = figure.layers[activeIndex].role === "stitch";
      buildParameterControls(repeatable ? withRepeatControls(tabId, activeIndex, placed) : placed, "tab-draw", true);
    }
    // Phase A4: a slider reports after it has changed the figure, so the copy
    // for undo is taken as the mouse or a key goes down on the controls, and
    // kept only if a change follows (figureUndo.js).
    // The shape is noted then too: by the time a slider reports, its value has already changed.
    const armChange = () => {
      armUndo(tabId);
      shapeBefore = shapeOf(tabState, activeIndex);
    };
    action.onpointerdown = armChange;
    action.onkeydown     = armChange;
  }

  if (path) action.prepend(path);
  updateLayerInfo(tabId);

  // ---- interactor (drag handles) ------------------------------------
  // The overlay canvases must be the same size as the main canvas, or a
  // handle drawn on them would not sit over the point it belongs to.
  const canvas = window.drawCanvas;
  if (canvas) {
    syncOverlayToCanvas("interaction", canvas);
    syncOverlayToCanvas("guides", canvas);
    syncOverlayToCanvas("bbox", canvas);
    syncOverlayToCanvas("nodes", canvas);      // the small plus (figureWeldMarks.js)
  }

  // The chosen object's handles are dragged by the interactor; a hidden
  // layer has none. Everything else the mouse does -- green points, welds,
  // grabbing another layer's handle, right-click -- is figurePointer.js
  // (Phase A4).
  disarmInteractor();
  deactivateFigureInput();
  // A sealed template has no handles, so nothing is armed for it (16 December).
  if (active && !figure.layers[figure.activeLayer].locked && figure.layers[figure.activeLayer].visible && !isSealedTemplate(figure.layers[figure.activeLayer])) {
    armInteractor(active);
  }
  activateFigureInput(tabId, () => redrawFigure(tabId));
  activateCentroid(tabId, () => redrawFigure(tabId));
  activateUndoKeys(tabId);              // Ctrl+Z, Ctrl+Y (figureUndo.js)

} // end renderLayerPanel


const DOUBLE_CLICK_MS = 430;     // two clicks on a container's row within this time enter it


/* containerPath: the path from the figure down to the container being edited, as a row of names
   above the controls ("Figure › Inner"). Pressing a name leaves the containers down to that one. */
function containerPath(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const path = document.createElement("nav");
  path.id = "container-trail";
  path.setAttribute("aria-label", "Container path");
  tabState.editors.forEach((editor, depth) => {
    const upTo = document.createElement("button");
    upTo.type = "button";
    upTo.textContent = editor.figure.name || "Figure";
    upTo.title = "Back out to " + upTo.textContent;
    upTo.onclick = () => {
      // Leave one container at a time until this level is showing (each leave restores its parent).
      while (tabState.editors.length > depth && leaveContainer(tabId)) { /* one level each time */ }
    };
    path.append(upTo, " \u203a ");
  });
  path.append(tabState.figure.name || "Container");
  return path;
} // end containerPath


/* namesKey: the key at the top of the layer strip that shows or hides the layers' names
   (and, with them, each row's state marks). */
function namesKey(tabId, showNames) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = "figure-names-key";
  key.title = showNames ? "Hide the layers' names (numbers only)" : "Show the layers' names and their marks";
  key.setAttribute("aria-label", "Names");
  key.setAttribute("aria-pressed", String(showNames));
  // The picture: a number chip with lines of text beside it.
  key.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 14"><circle cx="3.5" cy="7" r="3" fill="currentColor"/>' +
                  '<path d="M9 3h10M9 7h10M9 11h7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  key.onclick = () => {
    const tabState = uiState.figures.tabs[tabId];
    tabState.hideLayerNames = !tabState.hideLayerNames;
    renderLayerPanel(tabId);
  };
  return key;
} // end namesKey


// The four row marks, drawn (23 December; they were text signs): each a whole fixed picture, 16 by 16.
const MARK_PICTURES = {
  shown: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'
    + '<path d="M1.5 8s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4z"/><circle cx="8" cy="8" r="2"/></svg>',
  sealed: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'
    + '<rect x="3" y="3" width="10" height="10" rx="1.5"/><path d="M3 3l10 10M13 3L3 13"/></svg>',
  locked: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'
    + '<rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7"/></svg>',
  image: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'
    + '<circle cx="8" cy="4" r="1.6"/><circle cx="4" cy="11.5" r="1.6"/><circle cx="12" cy="11.5" r="1.6"/></svg>'
};


/* stateMark: one small mark at the end of a layer's row. on: the state holds; onClick: switches it,
   or null when this layer's state cannot be switched (the mark then only shows it). */
function stateMark(picture, on, onTitle, offTitle, onClick) {
  const mark = document.createElement("span");
  mark.className = "figure-layer-mark" + (on ? " on" : "") + (onClick ? "" : " fixed");
  mark.innerHTML = MARK_PICTURES[picture];
  mark.title = on ? onTitle : offTitle;
  mark.setAttribute("aria-label", mark.title);
  if (onClick) {
    mark.setAttribute("role", "switch");
    mark.setAttribute("aria-checked", String(on));
    mark.tabIndex = 0;
    const run = (event) => { event.stopPropagation(); onClick(); };   // not a click on the row
    mark.addEventListener("click", run);
    mark.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); run(event); }
    });
  }
  return mark;
} // end stateMark


/* wedgeFamilyChosen: every wedge of the family `group` is chosen together (the group row was pressed): one is the
   chosen layer and the rest are in the chosen set. Then the group row, not a wedge, shows as the chosen row (item 50). */
function wedgeFamilyChosen(tabState, group) {
  const figure  = tabState.figure;
  const members = figure.layers.map((l, i) => i).filter((i) => figure.layers[i].wedge && figure.layers[i].group === group && !figure.layers[i].deleted);
  return members.length > 1 && members.includes(figure.activeLayer) &&
    members.every((i) => i === figure.activeLayer || (tabState.groupLayers || []).includes(i));
} // end wedgeFamilyChosen


/* wedgeGroupRow: the row for a whole family of wedges (item 42, 22 December). Its arrow opens the family to show the
   wedges one by one; a click on the row chooses every wedge, so the box, the sliders and the keys reach them all; its
   eye and padlock act on all of them. A wedge leaves its family with Leave group in its right-click menu (26 December). */
function wedgeGroupRow(tabId, firstIndex, showNames, open) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const group    = figure.layers[firstIndex].group;
  const members  = figure.layers.map((l, i) => i).filter((i) => figure.layers[i].wedge && figure.layers[i].group === group && !figure.layers[i].deleted);
  const chosenAll = wedgeFamilyChosen(tabState, group);
  const innerLayer = figure.layers[firstIndex].figure?.layers[0];
  const familyName = (innerLayer && layerName(figure.layers[firstIndex].figure, 0)) || "Wedges";

  const row = document.createElement("div");
  row.className = "figure-layer-row figure-group-row";
  row.dataset.group = String(group);
  row.title = "All " + members.length + " wedges: click to choose them together";
  row.style.cssText = "display:flex; align-items:center; width:100%; padding:1px 4px; cursor:pointer;" +
    (chosenAll ? " background:rgba(0,0,0,0.18); font-weight:bold;" : "");
  row.setAttribute("aria-pressed", String(chosenAll));       // the stylesheet shows a pressed row as the chosen one (item 50)

  const arrow = document.createElement("span");
  arrow.className = "figure-group-toggle";
  arrow.textContent = (open ? "\u25BE " : "\u25B8 ") + members.length;
  arrow.title = open ? "Close this group" : "Open this group to choose its wedges one by one";
  arrow.style.cssText = "margin-right:4px; font-size:11px; cursor:pointer;";
  arrow.onclick = (e) => {
    e.stopPropagation();
    const at = tabState.openGroups.indexOf(group);
    if (at >= 0) tabState.openGroups.splice(at, 1);
    else tabState.openGroups.push(group);
    renderLayerPanel(tabId);
  };
  row.appendChild(arrow);

  if (showNames) {
    const name = document.createElement("span");
    name.className = "figure-layer-name";
    name.textContent = familyName;
    name.title = familyName;                 // the whole name, when the column cuts it short (item 258)
    row.appendChild(name);
    const marks = document.createElement("span");
    marks.className = "figure-layer-marks";
    const anyShown  = members.some((i) => figure.layers[i].visible);
    const allLocked = members.every((i) => figure.layers[i].locked);
    marks.append(
      stateMark("shown", anyShown, "Shown: click to hide every wedge", "Hidden: click to show every wedge",
                () => { for (const i of members) setLayerVisible(tabId, i, !anyShown); }),
      stateMark("locked", allLocked, "Locked: click to unlock every wedge", "Not locked: click to lock every wedge",
                () => { for (const i of members) if (!!figure.layers[i].locked === allLocked) toggleLayerLocked(tabId, i); })
    );
    row.appendChild(marks);
  }

  row.onclick = () => chooseWedgeGroup(tabId, group);
  row.tabIndex = 0;
  row.setAttribute("role", "button");
  row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); row.click(); } };
  return row;
} // end wedgeGroupRow


/* stateMarks: the four marks at the end of a layer's row (20 December): shown or hidden, sealed,
   locked, and in the nail image or not. Each is bright when it holds and faint when not; a click
   switches it. Sealing is only for templates (16 December), and templates are never in the image,
   so those marks are not switchable on such layers. */
function stateMarks(tabId, index) {
  const layer = uiState.figures.tabs[tabId].figure.layers[index];
  const template = isTemplateLayer(layer);
  const marks = document.createElement("span");
  marks.className = "figure-layer-marks";
  marks.append(
    stateMark("shown", layer.visible, "Shown: click to hide", "Hidden: click to show",
              () => setLayerVisible(tabId, index, !layer.visible)),
    stateMark("sealed", !!layer.sealed, "Sealed: its shape is fixed", "Not sealed",
              template ? () => toggleLayerSealed(tabId, index) : null),
    stateMark("locked", !!layer.locked, "Locked: click to unlock", "Not locked: click to lock",
              () => toggleLayerLocked(tabId, index)),
    stateMark("image", !template && layer.includeInOutput !== false,
              "In the nail image: click to leave it out",
              template ? "Never in the nail image (a template)" : "Not in the nail image: click to put it in",
              template ? null : () => toggleLayerInOutput(tabId, index))
  );
  return marks;
} // end stateMarks


/* ------------------------------------------------------------
   textColorOn(hex)
   Black or white, whichever reads better on the given background.

   "#c0392b" -> parseInt("c0392b", 16) is one number holding all three
   color bytes; ">> 16" and "& 255" pick out red, ">> 8" green, the
   last byte blue. The weights 0.299, 0.587, 0.114 are the standard
   perceived-brightness formula (green looks brightest to the eye).
   ------------------------------------------------------------ */
function textColorOn(hex) {

  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8)  & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#000000" : "#ffffff";

} // end textColorOn


/* ============================================================
   updateLayerInfo(tabId)
   ------------------------------------------------------------
   Fills the "Layer N . Name" item in the subtab bar
   (built by figuresNav.js) for the active layer.
   ============================================================ */
export function updateLayerInfo(tabId) {

  const ts = uiState.figures.tabs[tabId];
  updateSaveKey(tabId);                 // the red dot on the Save key (figuresNav.js)
  const chosen = ts?.figure.welds?.find(w => w.members.some(m => m.n === ts.selectedPoint));
  for (const row of document.querySelectorAll("#figure-sidebar .figure-layer-row")) {
    row.classList.toggle("weld-member", !!chosen?.members.some(m => m.layer === Number(row.dataset.layer)));
  }
  const label = document.getElementById("figureLayerLabel");
  if (!label) return;

  const figure = uiState.figures.tabs[tabId].figure;
  const layer  = figure.layers[figure.activeLayer];

  if (!layer) {
    label.textContent = "";
    return;
  }

  const reg = window.drawRegistry?.[layer.id];
  // · is the middle dot character.
  const ruler = rulerText(layer);       // a ruler shows its length here
  label.textContent = "Layer " + layerLabel(figure, figure.activeLayer) + " · " + (layer.name || layer.figure?.name || layer.params?.title || reg?.name || layer.id) + (ruler ? " · " + ruler : "");
} // end updateLayerInfo

// end figureLayerPanel.js
