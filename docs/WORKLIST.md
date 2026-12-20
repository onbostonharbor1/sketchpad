# Worklist

## Build 503 — implementation and review

The following are acceptance criteria. Manual review remains open. TP13 stays deferred because a second editor would need separate save targets and undo ownership. Use Edit in Figures. These requests supersede conflicting earlier proposals. Home > To Do section 5 holds the Version 1.1 review items. See the Checking guide for expected results and test setups.

### Interface and Figures Catalog

- UI1. Remove Panel and its collapse and restore behaviour. Keep the controls visible and preserve zoom, Pan, Fit and accurate hit testing. Revise the workspace test and V5 accordingly.
- UI2. Replace Draw X and Draw Y everywhere with Width and Height. Preserve the values, units and saved field names.
- UI3. Rename Insert Object to “Insert ...”. Match the Template and Insert ... panels in layout, image sizing, grouped choices, hover previews and name fallback.
- UI4. Match the Figures control menu bar to the other tabs. Group standard controls at the far right, centre the message in the bar and move the two insert buttons left. Draw a line and a parabola on their respective buttons. Keep tooltips and accessible names.
- UI5. Apply lightly theme-tinted raised keys to every button, including subtabs and numbered layer buttons. Preserve layer colours, focus, disabled, pressed and selected states.
- UI6. Group Show All, See points and Show Templates in one horizontal Show group. Keep the per-layer Show control separate.
- UI7. Review all slide-out panels. Group related commands, align labels and controls, and use consistent spacing and button placement.
- CAT1. Add a Catalog subtab within Figures. Show category frames with catalogued Figures in their original categories. Opening an item displays it in Figures.
- CAT2. Add “Add to Catalog” to Figures Commands. While checked, exclude the Figure from opening Categories and the Insert ... panel. Verify membership survives reopening and can be reversed.

### Macros, settings and build information

- MC1. In ui/controls/builders/conventions.js expand `{ widget: "macro", type: "lineWidth" }` to `{ widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line wid." }`. Retain per-control overrides.
- MC2. Add Utilities > Tools > Stuff > Control Macro Defaults. Edit parameters only. Keep widget type and label fixed in this editor. Give each macro its own Reset button.
- MC3. Add macros for Steps, Color, Opacity, Rotation, Size, Shorten and Truncate. Check each alongside lineWidth.
- MC4. Apply changed macro defaults to every use, including previously saved Figures. Any field explicitly named in the control definition overrides the corresponding default, including widget and label.
- VB2. Keep background guides optional. Prefer a single guide by default but allow deliberate combinations. Omit the off state when saving and keep guides free of arms and nails.
- UT1. Move Inches to Pixels and Set Canvas Size from Tools > Stuff to Settings. Use fixed 300 DPI and the existing canvas width and height settings.
- UT2. Unify build numbering starting at Build 503. Automatically record build date and branch. Check Settings and Build Changes agree and restarting does not advance the number.
- UT3. Load the previous session’s settings automatically at startup, including macro defaults. No manual import step should be needed.
- QA1. Extend the Checking guide when a checklist item needs more than one line. Review the existing Maurer difference separately from feature changes. Keep the approved reference until reviewed.

### Welds and containers

- WL1. Review click, drop, slide, lock, undo, redo and reopen across Lines, frames, grouped pieces and containers. Compare the solver, visible marks and actual positions using the same weld tolerance. Keep fabrication nail grouping separate.
- WL2. If a weld would force a forbidden change, let the dragged object move, leave the protected object unchanged and mark the weld broken. Use a recognizable broken-lock symbol where possible.
- W3. Allow welds only at outer stitch intersections that form the visible curve. Ignore interior crossings. A weld creates no nail. Only line endpoints contribute nails.
- W7. Change Steps until an eligible crossing disappears. Retain the weld at its original position without snapping to a replacement or marking it broken.
- CN11. Closed by design. An outside object can attach to the container box only. Never expose its internal objects as external weld targets.
- CN12. Reduce maximum nesting from 64 to eight enclosing containers. Count the document as depth zero. Check insertion, browser and service validation, open and save. Protect existing deeper files from truncation or replacement.
- CN13. Allow container translation, rotation and uniform scaling. Prevent distortion. Exercise box attachments without exposing internal points.

### Break apart

- BA1. Preserve one spoke and its adjacent circular arc per radial in every copy. Compare draw/drawRegular.js and draw/drawVirtual.js. Retain only connections within the same wedge.
- BA2. Keep the angle between the two radials fixed. Move and rotate one wedge independently. Block skew, unequal scaling and independent changes to radial directions.
- BA3. Break apart a Circular Parabola and Multi. Never weld different wedges together, even at coincident centres or rim endpoints. Move one and verify its neighbours stay put.
- BA4. Make each wedge a container automatically on Break apart. Check its spoke and curved rim stay together through undo, save and reopen.
- BA5. Change points, colour, width and uniform scale across every surviving wedge in every copy of this breakup. Scale about the original centre. Translation and rotation stay local.
- BA6. Discuss whether wedge reflection is useful. No reflection command is planned pending that decision.

### Browsing and template editing

- BR1. Keep 12 recent references per tab. Preserve Home as references only. Externally added items default to New. Other Home placements follow the status set by the user.
- BR2. Compare saved and unsaved variations as transparent overlays, including the current Figures drawing over a previous saved version. Swap top and bottom without altering either drawing.
- TP13. Low priority. Build a dedicated Utilities template editor only if reuse of Figures editing, save targets and undo is low risk. Otherwise retain Edit in Figures and record the risk.

## Scope and remaining choices

- Catalog membership travels with the Figure on save. Home status remains independent.
- Containers use direct move, rotation and uniform scale. Automatic motion from legacy weldTarget modes remains a separate decision.
- Shared adjustments cover every copy around the original centre. Reflection is discussion only.
- Supported radial objects offer spokes, outline, circle, axes and a bisector where applicable. Group macros remain undecided.
- Suggestions awaiting confirmation include double-click slider reset, Reset All for macros, layer duplication, naming and locking, container double-click entry and breadcrumbs, detailed weld diagnostics and a dedicated before-and-after breakup comparison.
- Exclude new nail statistics and automatic Figure recovery copies. Retain the existing Nails preview. A comparison can use an existing saved version.

## New button style

Applied across the six tabs. Use the raised keys from example D with a pale tint of the active tab’s theme color.

- Start with 8–12% theme color mixed with white, a slightly lighter top edge, a darker desaturated border, a subtle raised shadow, nearly black text and 5–6 px corner rounding.
- On hover, strengthen the tint slightly. While pressed, use an inset shadow. Give selected modes a stronger theme color that remains visible after release.
- Use neutral pale grey and muted lettering for disabled buttons.

## 20 December 2026 checkpoint before Build 503

Branch chatgpt/sketchpad-improvements starts at origin/main 0d60c173cde5b8e66e8d5ae54f3a162ff5685fa2. Earlier instructions to merge, declare version 1.0 or push a different branch are superseded. Builds 25–27 are recorded in BUILD_CHANGES.md. Home > To Do contains the hand checks. Leave them unchecked until exercised.

## Build 503 verification

The focused checks passed for IDs, imports, macros, registry, Figures, containers, welds, Node service, workspace, frame movement and circular breakup. The Catalog service probe saved and reopened an entry in a disposable library. Both builds passed. Global lint reported seven warnings and no errors. This pass leaves the full tab sequence, regression images and manual acceptance checks open.

The dated specifications, architecture proposals and docs/old preserve historical decisions. Remaining Phases is an archived plan. Use this list, the user manual and the checking guide for current work.

## Next verification pass

1. Run the complete suite on the final tree in a disposable checkout. Some browser stages write manifests. Run the components separately if test:all stops early. Repeat build and build:static and check the served copy at the site root.
2. Review the Experimental/maurer.js difference against the approved reference. Do not accept new snapshots without reviewing the visual change.
3. Check O1–O6 on a known board in Snagit, then review the decisions below. Publication is limited to the feature branch. No merge or release approval.

## Verification before Build 503

These are results during development, before the final comprehensive rerun. The base had two Node failures on missing logs and 21 tab-suite findings including three stage exceptions. The baseline and branch both differed from the Maurer reference by 78 of 57,600 pixels.

| Command | Observed result |
| --- | --- |
| check:imports, check:ids, test:registry, test:labels | Each passed |
| lint:globals | Zero errors and seven existing warnings |
| test:node | 165 passed including refusal to replace against malformed metadata |
| test:controls, test:shapers, test:intersections | 7, 31 and 11 passed respectively |
| test:welds, test:containers, test:figures-fast | 15, 7 and 15 passed respectively |
| test:weld-moves, test:figures | 4 and 16 passed respectively |
| test:workspace | Passed. Settings and writes intercepted. Separate real-service Ctrl+S check confirmed the nested file and clean state |
| test:errors, test:history, test:ideabook | Each passed |
| test:scripts | Passed order check. Combinations/lib/combine.js has no runPattern entry point |
| test:combinable | 6 of 86 eligible, one combination exercised successfully |
| test:tabs | Last full run failed in batchDec6 on an absent welds array. Corrected that fixture and reran batchDec6 successfully in isolation. Full confirmation pending |
| test:regression | Failed on Maurer. 219 items drawn. Barnsley Fern, Voronoi and ribbonAnimated unstable. combine.js and inverseStar1130_152809 lack approved references |
| build, build:static | Both passed during development. Static Chromium smoke opened Draw and Figures without page errors. Large bundle warnings remain |

## Audit follow-up

- F1, F4, F9, F10. Reproduced missing container ends. figureDraw, figureContainers and figureImage now compose nested transforms, filter stitch layers, reject incomplete output and check image geometry. Check template overlays separately from nails. The 64 megapixel cap is a precaution and devices can have lower limits.
- F2, F3, F6, F11. Invalid input and unequal validation were confirmed. The service shares structural checks and checks metadata before replacement. The unsafe copy fallback is gone. File and manifest still have separate failure points. Nested saving exposed a dirty-state bug when leaving. The real-service check passed after refreshing enclosing boxes first.
- F5, F12. Inconsistent tolerance and frame movement were confirmed. Validate solver inputs and compare actual member positions pairwise. Review the movement adapter for box attachments only.
- F7, F13. Reproduced the missing log directory. First listing creates it. The two drawLine forms now use consistent width defaults.
- F14, F15. Drawing limits remain cooperative. An isolated worker would need a drawing protocol and cancellation rules. Retain the current module structure while monitoring circular initialization in production builds.
- F16, F17. Static packaging includes templates and excludes logs. Static mode still lacks service writes. Reserved Figure filenames are checked. Use the service locally with trusted scripts. No claim of network hardening.

## Decisions for a separate pass

- VB1–VB3. Review optional guides and multiple selections. Decide whether to support group macros and how explicit member overrides work.
- S7, S16, S32. Regular Pursuit is registered. Select additional variants, joined-shape samples and expected output for figure 83. Evaluate ellipse facet spacing before replacing the whole-loop controls.
- S2, S12, TP9. Specify parametric inputs, simplified overlay error, magic point identity, string connections and compatible linked counts before changing saved curve data.
- Recent references persist in local browser storage. Comparison must not create recovery files.
