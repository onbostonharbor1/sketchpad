# Worklist

## 20 December 2026 build checkpoint

Branch chatgpt/sketchpad-improvements starts at origin/main 0d60c173cde5b8e66e8d5ae54f3a162ff5685fa2. Earlier instructions to merge, declare version 1.0 or push a different branch are superseded. Builds 25–27 are recorded in BUILD_CHANGES.md. Home > To Do contains the hand checks. Leave them unchecked until exercised.

## Next verification pass

1. Run the complete suite on the final tree in a disposable checkout. Some browser stages write manifests. Run the components separately if test:all stops early. Repeat build and build:static and check the served copy at the site root.
2. Review the Experimental/maurer.js difference against the approved reference. Do not accept new snapshots without reviewing the visual change.
3. Check O1–O6 on a known board in Snagit, then review the decisions below. Publication is limited to the feature branch. No merge or release approval.

## Verification already performed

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
- F5, F12. Inconsistent tolerance and frame movement were confirmed. Validate solver inputs and compare actual member positions pairwise. Keep the movement adapter under review before extending it to inner points.
- F7, F13. Reproduced the missing log directory. First listing creates it. The two drawLine forms now use consistent width defaults.
- F14, F15. Drawing limits remain cooperative. An isolated worker would need a drawing protocol and cancellation rules. Retain the current module structure while monitoring circular initialization in production builds.
- F16, F17. Static packaging includes templates and excludes logs. Static mode still lacks service writes. Reserved Figure filenames are checked. Use the service locally with trusted scripts. No claim of network hardening.

## Decisions for a separate pass

- CN11 and F8. figureWeldMove and solveNested need rules for exposed inner points, direction of movement and conflicting constraints. Box attachments work. Translation would preserve orientation. Full transformation could change size and rotation. Neither saved mode drives an inner weld yet.
- TP10. Utilities > Templates > Edit already opens Figures. A dedicated editor needs separate undo and save ownership or an explicit shared-tab model. Verify TP1–TP12 in the checklist first.
- W3. figureMagic and figureWelds handle unambiguous construction crossings. Visible string intersections require stable identity when counts change. Choose whether to reattach or flag a broken weld.
- H16-5. draw/breakApart already handles Circular Parabola, Multi and Regular Pursuit. Straight segments may lose curvature. Curved pieces require centre and endpoint constraints. Decide whether wedge containers should isolate their welds.
- VB1/VB2. ui/controls/builders/conventions.js supports explicit overrides. Select guide kinds, saved defaults, drawing without arms and whether group controls expand as one macro or individual fields.
- S7, S16, S32. Regular Pursuit is registered. Select additional variants, joined-shape samples and expected output for figure 83. Evaluate ellipse facet spacing before replacing the whole-loop controls.
- S2, S12, TP9. Specify parametric inputs, simplified overlay error, magic point identity, string connections and compatible linked counts before changing saved curve data.
- Browsing. Choose session-only or persisted recents, side-by-side or overlay comparison and whether a resizable panel is needed beyond collapse. Touch preview and physical iPad testing remain open. Enlarged previews reuse the available thumbnail, usually 200 px.
