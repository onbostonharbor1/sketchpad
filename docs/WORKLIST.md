# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)

24. Sealed template Rotate and Scale sliders turn and size the layer about its centroid, so the layer stays in place (option 1, 19 December). Reproduced: the Rotate slider turns about the drawing origin, moving the centre. Not built.

26. Figures tab: delete the existing "Insert Object" menu. Change the text of "Insert..." to "Insert Object". The Insert panel changes to a display of category frames, like those on a Categories subtab (Barry, 19 December). Not built.
27. Figures tab: move the Templates menu button to beneath the Insert Object button. When pressed, it displays an off-page panel with category frames: one for Guides, one for Artifacts, and the rest, one for each item in Utilities for saved templates (Barry, 19 December). Not built.
28. Figures: replace the three template controls (Show All hiding guides, Final hiding templates, and Template lines) with one checkbox, Show Templates. When ticked, guides and templates appear in every display, including printing and the Snagit image; when unticked, none do. Command name changes: "Template lines" becomes "Show Templates"; "Insert..." becomes "Insert Object" (item 26) (Barry, 19 December). Open before building: whether the alignment grid is printed when Show Templates is ticked (proposed: no, unless chosen separately); hiding a frame must leave welds and positions unchanged. Replaces check TP8a. Not built.

## Open software tasks

25. Circular Parabola break apart: keep the outer arc's curve in each piece (remainder of item 9). Each piece's rim is a straight line between its ends, so the pieces do not match the original stitch. Remaining work: (a) in draw/drawRegular.js (circularParabolaPieces, which draw/breakApart.js calls), build each piece's rim as the arc between its two ends; (b) make Figures' break apart and Draw's display (draw/drawVirtual.js) draw the same curved rim; (c) check Circular Parabola (Multi), which uses the same pieces; (d) a one-off app check: ten pieces for five radials, the rims follow the arc, no page errors; (e) a hand check on the checklist when built. Waits for Barry's go, and his decision on whether straight rims are acceptable.

## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
