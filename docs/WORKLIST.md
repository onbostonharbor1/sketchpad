# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)

1. Sealed template Rotate and Scale sliders turn and size the layer about its centroid, so the layer stays in place (option 1, 19 December). Reproduced: the Rotate slider turns about the drawing origin, moving the centre. Not built.

2. Figures tab: delete the existing "Insert Object" menu. Change the text of "Insert..." to "Insert Object". The Insert panel changes to a display of category frames, like those on a Categories subtab (Barry, 19 December). Not built.

3. Figures tab: move the Templates menu button to beneath the Insert Object button. When pressed, it displays an off-page panel with category frames: one for Guides, one for Artifacts, and the rest, one for each item in Utilities for saved templates (Barry, 19 December). Not built.

4. Figures: replace the three template controls (Show All hiding guides, Final hiding templates, and Template lines) with one checkbox, Show Templates. When ticked, guides and templates appear in every display, including printing and the Snagit image; when unticked, none do. Command name changes: "Template lines" becomes "Show Templates"; "Insert..." becomes "Insert Object" (item 2) (Barry, 19 December). Open before building: whether the alignment grid is printed when Show Templates is ticked (proposed: no, unless chosen separately); hiding a frame must leave welds and positions unchanged. Replaces check TP8a. Not built.

5. Figures: an Alt-drag on a weld to a rectangle template moves the weld along the rectangle and moves the line's welded end with it, as two operations. Today the whole line translates. A layer whose only welded point moves should move only that point; a layer should ride its frame only when the frame itself moves as a whole, not when a weld slides along it. Add a stage test: Alt-drag a weld along a rectangle and check that only the welded end moves (Barry, 19 December). Not built.

6. Figures: a parabola inserted from the Insert panel is two separate lines, but dragging the midpoint of one line moves the other line's corner too, and selecting a point or dropping a corner handle back on its own corner adds a weld. Cause found: a corner handle can be dropped on its own coinciding partner (findDropTarget in figureWelds.js does not skip it), so a small drag that ends at the corner welds the two corners; once welded, the other arm moves with it. Proposed: a corner handle ignores its own partner as a drop target. Also check that Delete removes the weld made by the Parabola command-bar button (its corner weld, figuresNav.js). Barry's exact steps still to confirm. Not built.

## Open software tasks

7. Circular Parabola break apart: keep the outer arc's curve in each piece (what is left of the Circular Parabola break apart, built 13 December). Each piece's rim is a straight line between its ends, so the pieces do not match the original stitch. Remaining work: (a) in draw/drawRegular.js (circularParabolaPieces, which draw/breakApart.js calls), build each piece's rim as the arc between its two ends; (b) make Figures' break apart and Draw's display (draw/drawVirtual.js) draw the same curved rim; (c) check Circular Parabola (Multi), which uses the same pieces; (d) a one-off app check: ten pieces for five radials, the rims follow the arc, no page errors; (e) a hand check on the checklist when built. Waits for Barry's go, and his decision on whether straight rims are acceptable.

## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
