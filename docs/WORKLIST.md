# Worklist

Only open work is listed here. Build Changes records implementation history. Home > To Do keeps each acceptance check and the Checking guide explains the longer ones.

## Open after Build 505

1. **Ideabook review (IB1).** All 199 replacements rendered and were visually compared. Recheck at normal size, especially possible/76.js, possible/IMG_9402 and working/318, where the construction still differs. Check thread directions, openings and the number of repeated motifs. Confirm the settings are useful.
2. **Interaction review (V5).** Check Draw handles, container corners, welds and templates after zoom, pan and Fit. The automated Line endpoint check covers Figures only.
3. **Weld review (W7).** Confirm that an envelope point should keep its local position after Steps changes. Review two-anchor Line movement with a frame and compatibility with older versions that cannot read envelope points.
4. **Template editor (TP13, low priority).** Editing currently opens Figures. A separate Utilities editor needs isolated undo and save targets.
5. **Container movement (CN14).** Decide how outside box welds should drive translate and full modes. Outside objects must never target internal points.
6. **Group macros (VB3).** Decide how per-member overrides should work.
7. **Reflection (BA6, discussion only).** Decide whether wedge reflection would be useful. No implementation requested.
8. **Diagnostics (LOG1, QA2).** Review trace detail, startup and error display with the final code.

## Suggestions awaiting a decision

Slider double-click reset, Reset All for macros, layer duplication, naming and locking, container double-click entry, breadcrumbs and a dedicated before-and-after breakup comparison remain suggestions.

## Next verification pass

1. Run the complete suite on the final tree in a disposable checkout. Some browser stages write manifests. Run the components separately if test:all stops early. Repeat build and build:static and check the served copy at the site root.
2. Check remaining visual differences without replacing approved images.
3. Check O1–O6 on a known board in Snagit, then review the decisions below. Publication is limited to the feature branch. No merge or release approval.

## Audit follow-up

- Review nested template overlays separately from nail output. Check the 64 megapixel limit on the intended workstation.
- File and manifest updates still have separate failure points. Inspect recovery after a failed metadata write.
- Drawing limits remain cooperative. A worker would need a drawing protocol and cancellation rules.

## Decisions for a separate pass

- S7, S16, S32. Regular Pursuit is registered. Select additional variants, joined-shape samples and expected output for figure 83. Evaluate ellipse facet spacing before replacing the whole-loop controls.
- S2, S12, TP9. Specify parametric inputs, simplified overlay error, magic point identity, string connections and compatible linked counts before changing saved curve data.
