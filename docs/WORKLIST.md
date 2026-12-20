# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)

1. Magic points on rectangles and polygons (Barry, 19 December). Built for rectangles and polygons (Build 14). Still to build: the same slider for the rectangular container of an inserted figure, whose box sides carry the magic points. Each side gets divisions-1 magic points (the default is 2, the midpoint). The slider is in the rectangle and polygon controls, stored with the object, per object. A weld on a magic point follows it; attached points always move, and a weld that cannot be kept shows the broken-weld mark. Dragging a magic point translates its side: its two corners move, the other corners stay; a rectangle with Rectangular ticked keeps its right angles; a side drag frees a regular polygon. Not yet checked: the container part, and dragging a weld disc on a magic point (the stage uses weldDragStep directly).