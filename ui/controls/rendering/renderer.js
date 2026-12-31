/* controls/rendering/renderer.js
   ============================================================
   RENDERER
   ============================================================ */

import { setGuidesControl } from "../widgets/guidesWidget.js";
import { expandSchema } from "../builders/conventions.js";
import { CONTROL_TABS, STANDARD_CONTROLS, tabOf } from "../builders/tabs.js";
import { uiState } from "/ui/uiState.js";
import { labelText } from "../shared/helpers.js";
import { setHiddenControl } from "../widgets/hiddenWidget.js";
import { setRangeControlUnified } from "../widgets/rangeWidget.js";
import { setRangeHeaderControl } from "../widgets/rangeWidget.js";
import { setCheckboxControl } from "../widgets/checkboxWidget.js";
import { setSelectControl } from "../widgets/selectWidget.js";
import { setRadioControl } from "../widgets/radioWidget.js";
import { setColorControl } from "../widgets/colorWidget.js";
import { setButtonControl } from "../widgets/buttonWidget.js";
import { setStaticTextControl, setDefaultControl } from "../widgets/textWidget.js";
import { setAccordionControl } from "../widgets/accordionWidget.js";
import { setThumbnailGridControl } from "../widgets/thumbnailWidget.js";
import { setNumberControl }        from "../widgets/numberWidget.js";

import { showElement } from "/ui/visibility.js";
import { declaredElement, parkWeldInfo, weldInfoElement } from "/ui/uiUtilities.js";
/* renderParameterControls: builds the controls listed in controlData into the tab's controls area (and its
   interface area for interface controls). */
export function renderParameterControls(
  sourceInfo,
  controlData,
  targetTabId = "tab-generic"
) {

  // ---------------------------------------------------------
  // DOM TARGET RESOLUTION: ACTION AREA
  //
  // This is the ONLY required DOM anchor for this renderer.
  // If it does not exist, the active tab's layout is broken.
  //
  // ENVIRONMENT:
  //   Writes into the active tab's #action area.
  // ---------------------------------------------------------
  // A script run with its own place for controls (sourceInfo.targetId:
  // the Gallery's hint-script overlay, S25, 2026-12-04) gets them there;
  // everything else, as always, in #action.
  const hostId    = (sourceInfo && sourceInfo.targetId) || "action";
  const actionDiv = document.getElementById(hostId);
  if (!actionDiv) throw new Error("renderParameterControls: #" + hostId + " not found");

  // ---------------------------------------------------------
  // CONTROLS CONTAINER
  //
  // We locate #drawControls within #action (elsewhere, a
  // container of the same class without the id, which #action's keeps).
  // We clear ONLY this container, preserving other tools (like checkboxes).
  // ---------------------------------------------------------
  // In #action it is the #drawControls declared in index.html (S14), put
  // back at the end of #action if a tab switch took it out.
  let controlsDiv = hostId === "action" ? declaredElement("drawControls", actionDiv)
                                        : actionDiv.querySelector(".draw-controls");
  if (!controlsDiv) {
    controlsDiv = document.createElement("div");
    controlsDiv.className = "draw-controls";
    actionDiv.appendChild(controlsDiv);
  }

  // Also locate Interface Controls container (added to index.html in layout refactor)
  // If not present, we can't render interface controls (or could create it).
  const interfaceDiv = hostId === "action" ? document.getElementById("interface-controls") : null;   // elsewhere they join the rest

  parkWeldInfo();                 // the Weld tab's contents must not be wiped with the tabs
  controlsDiv.innerHTML = "";
  if (interfaceDiv) interfaceDiv.innerHTML = "";

  const fields = [];       // what is built, by tab: { key, tab, field } (placed by placeInTabs)

  // ---------------------------------------------------------
  // RENDER EACH CONTROL
  //
  // controlData is the normalized list produced by:
  //   - buildDrawParameterData()   or
  //   - buildScriptParameterData()
  //
  // For each item:
  //   1. Locate the original schema definition ("def")
  //   2. Ask buildSingleControl() to create a DOM field
  //   3. Append the field into #drawControls (unless hidden)
  //
  // ENVIRONMENT:
  //   Each field becomes a child element of:
  // ---------------------------------------------------------
  (controlData || []).forEach((item) => {

    // -------------------------------------------------------
    // SCHEMA SOURCE RESOLUTION
    //
    // We need the original per-key schema definition so we can
    // provide buildSingleControl() with full control metadata
    // (widget type, ranges, options, etc.).
    //
    // Priority order:
    //   1) sourceInfo.controls
    //      - typical for Scripts/Tools
    //
    //   2) sourceInfo.drawRegistry?.controls
    //      - typical for Draw tab, when sourceInfo is tabState
    //
    //   3) {}
    //
    // NOTE:
    // This is schema lookup only. The actual current value is
    // item.value, already normalized earlier.
    // -------------------------------------------------------
    const schemaSource =
      expandSchema(sourceInfo.controls || sourceInfo.drawRegistry?.controls || {});   // name-only controls filled (conventions.js)

    // -------------------------------------------------------
    // Lookup the schema definition for this specific parameter.
    // -------------------------------------------------------
    // A control the builder added itself (the background guides) carries its own definition.
    const def = schemaSource[item.key] || item.definition;

    // 18 December: a control with onlyWhen: "name" is shown only while the object has that parameter
    // (the Rectangular and Square boxes of a polygon made from a rectangle).
    if (def && def.onlyWhen && !(def.onlyWhen in (sourceInfo.parameters || {}))) return;

    // -------------------------------------------------------
    // BUILD ONE CONTROL FIELD
    //
    // CHANGE (BUTTON ONLY):
    //   For button controls, pass the FULL normalized item
    //   so action/redraw metadata survives normalization.
    // -------------------------------------------------------
    const field = buildSingleControl(
      sourceInfo,
      item.key,
      def,
      (item.widget === "button") ? item : item.value,
      targetTabId
    );

    // -------------------------------------------------------
    // HIDDEN CONTROL RULE & TARGETING
    // -------------------------------------------------------
    if (field) {
        if (item.isInterface && interfaceDiv) {
            interfaceDiv.appendChild(field);
            showElement(interfaceDiv, true, "block"); // Ensure visible if it has content
        } else {
            // aboveTabs (27 December, Barry): the control sits above the tab buttons, on no tab.
            const above = def?.aboveTabs === true;
            fields.push({ key: item.key, tab: tabOf(item.key, def), field, above });
        }
    }
  });

  // A Utilities tool's few settings stay a plain list; objects, layers and scripts get the tabs.
  if (uiState.activeTab === "utilities" && !sourceInfo.drawRegistry) {
    for (const entry of fields) controlsDiv.appendChild(entry.field);
  } else {
    placeInTabs(controlsDiv, fields);
  }

  // Hide interface div if empty (handled by CSS :empty but explicit doesn't hurt)
  // if (interfaceDiv && interfaceDiv.children.length === 0) {
  //     interfaceDiv.style.display = "none";
  // }

} // end renderParameterControls




/* placeInTabs: the tab buttons and a panel for each tab (Barry, 23 December). All three tabs are always there; one
   with nothing is greyed. Standard keeps its fixed order, with a greyed slot for each control the object lacks, so a
   control is always in the same place; controls forced onto it follow. The tab chosen is kept (uiState.controlsTab)
   while the object on screen changes; when it is empty for this object, the first tab with a control shows.
   A control with aboveTabs: true (the Curve control of the Curve Chooser, Barry, 27 December) is put above the tab
   buttons, on no tab, so it shows whichever tab is open. */
function placeInTabs(controlsDiv, allFields) {
  const tabList = CONTROL_TABS.slice();
  if (uiState.activeTab === "figures") tabList.push(["weld", "Weld"]);    // item 242: the welds of the figure, on a figure only
  const aboveFields = allFields.filter((entry) => entry.above);
  const fields      = allFields.filter((entry) => !entry.above);
  for (const entry of aboveFields) controlsDiv.appendChild(entry.field);

  const strip = document.createElement("div");
  strip.className = "ctrl-tabs";
  controlsDiv.appendChild(strip);

  const panels = {};
  const buttons = {};
  for (const [tab, label] of tabList) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ctrl-tab";
    button.dataset.tab = tab;
    button.textContent = label;
    button.disabled = tab !== "standard" && tab !== "weld" && !fields.some((entry) => entry.tab === tab);
    button.onclick = () => {
      uiState.controlsTab = tab;
      showTab(panels, buttons, tab, tabList);
    };
    buttons[tab] = button;
    strip.appendChild(button);

    const panel = document.createElement("div");
    panel.className = "ctrl-panel";
    panel.dataset.tab = tab;
    panels[tab] = panel;
    controlsDiv.appendChild(panel);
  }

  for (const [key, label] of STANDARD_CONTROLS) {
    const found = fields.find((entry) => entry.tab === "standard" && entry.key === key);
    panels.standard.appendChild(found ? found.field : emptySlot(key, label));
  }
  const slotKeys = STANDARD_CONTROLS.map(([key]) => key);
  for (const entry of fields) {
    if (entry.tab === "standard" && slotKeys.includes(entry.key)) continue;   // already in its slot
    panels[entry.tab].appendChild(entry.field);
  }

  if (panels.weld) panels.weld.appendChild(weldInfoElement());

  const holds  = (tab) => tab === "weld" ? !!panels.weld : fields.some((entry) => entry.tab === tab);
  const wanted = holds(uiState.controlsTab) ? uiState.controlsTab : CONTROL_TABS.map(([tab]) => tab).find(holds) || "standard";
  showTab(panels, buttons, wanted, tabList);
} // end placeInTabs


/* showTab: the panel of one tab is shown and its button marked; the others are hidden. */
function showTab(panels, buttons, wanted, tabList) {
  for (const [tab] of tabList) {
    showElement(panels[tab], tab === wanted, "block");
    buttons[tab].classList.toggle("is-chosen", tab === wanted);
  }
} // end showTab


/* emptySlot: the greyed row that keeps a Standard control's place when the object does not have it. It has no id:
   it is not a control. */
function emptySlot(key, label) {
  const field = document.createElement("div");
  field.className = "ctrl-field ctrl-greyed ctrl-empty";
  field.dataset.slot = key;
  field.title = "This has no " + label + " setting.";

  const name = document.createElement("label");
  name.className = "ctrl-label";
  name.textContent = labelText(label);

  const input = document.createElement("input");
  input.type = key === "color" ? "color" : "range";
  if (key === "color") input.value = "#bbbbbb";
  input.disabled = true;

  field.appendChild(name);
  field.appendChild(input);
  return field;
} // end emptySlot


/* ------------------------------------------------------------
   buildSingleControl() - UPDATE
   - Add a new case: "radio"
------------------------------------------------------------ */

export function buildSingleControl(info, key, def, value, tabId) {

  // Determine the actual widget type
  // For interface controls, def.control contains the widget type
  // For standard controls, def.widget contains the widget type
  const widgetType = def.control || def.widget || def.type || "text";

  // Hidden controls do not render a field at all.
  if (widgetType === "hidden") {
    return setHiddenControl(info, key, def, value, tabId);
  }

  // ----------------------------------------------------------
  // staticText controls can be conditionally suppressed without
  // creating an empty row.
  //
  // If def.showKey exists and the corresponding parameter is false,
  // we return null so renderParameterControls() skips it.
  // ----------------------------------------------------------
  if (widgetType === "staticText") {
    if (def.showKey) {
      if (info.parameters[def.showKey] !== true) return null;
    }
  }

  const field = document.createElement("div");
  field.className = "ctrl-field";

  const label = document.createElement("label");
  label.className = "ctrl-label";
  // Every label ends in a colon (labelText), except a button's text and
  // the headings of static text and accordions, which are not labels.
  const notALabel = ["button", "staticText", "accordion", "thumbnailGrid"].includes(widgetType);
  label.textContent = notALabel ? (def.label || key) : labelText(def.label || key);
  label.htmlFor = tabId + "-" + key;
  const help = helpText(info, key, def);
  if (help) { label.title = help; field.title = help; }   // the whole row shows the help, so the slider itself does too

  switch (widgetType) {
    case "range":
      setRangeControlUnified(field, label, def, value, info, key, tabId);
      break;

    // inside buildSingleControl() switch
    case "rangeHeader":
      setRangeHeaderControl(field, label, def, value, info, key, tabId);
      break;

    case "accordion":
      setAccordionControl(field, label, def, value, info, key, tabId);
      break;


    case "checkbox":
      setCheckboxControl(field, label, def, value, info, key, tabId);
      break;

    // Macro (13 December, item 1): a guide chosen by one parameter. Shown as a checkbox; the kind (for
    // example "bisector") is read by the object's draw, so the parameter holds only on or off.
    case "macro":
      setCheckboxControl(field, label, def, value, info, key, tabId);
      break;

    case "select":
      setSelectControl(field, label, def, value, info, key, tabId);
      break;

    // Background guides (20 December): a list of tick boxes saved as params.guides.
    case "guides":
      setGuidesControl(field, label, def, value, info, key, tabId);
      break;

    case "button": {
      // Button controls: value is expected to be the FULL normalized item.
      const item = value;

      const def2 = Object.assign({}, def);
      def2.action = item.action;
      def2.redraw = item.redraw;

      setButtonControl(field, label, def2, null, info, key, tabId);
      break;
    }

    case "staticText":
      setStaticTextControl(field, label, def, value, info, key, tabId);
      break;

    case "radio":
      setRadioControl(field, label, def, value, info, key, tabId);
      break;

    case "thumbnailGrid":
      setThumbnailGridControl(field, label, def, value, info, key, tabId);
      break;

    // case "pointPicker":
    //   setPointPickerControl(field, label, def, value, info, key, tabId);
    //   break;

    // case "pointPickerArray":
    //   setPointPickerArrayControl(field, label, def, value, info, key, tabId);
    //   break;

    case "number":
      setNumberControl(field, label, def, value, info, key, tabId);
      break;

    case "color":
    case "colorPicker":
      setColorControl(field, label, def, value, info, key, tabId);
      break;

    case "text":
    default:
      setDefaultControl(field, label, def, value, info, key, tabId);
      break;
  }

  return field;

} // end buildSingleControl


/* helpText: the help for one control (item 94): the script's or object's own help area first, then the line its
   macro carries, else nothing. */
export function helpText(info, key, def) {
  return info.help?.[key] || info.drawRegistry?.help?.[key] || def.help || "";
} // end helpText


/* ------------------------------------------------------------
   setHiddenControl()
   - Ensures a key exists in the params model but renders nothing.
   - Returns null so caller can skip appending it.
------------------------------------------------------------ */

