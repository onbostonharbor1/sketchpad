# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)


1. A container with a line welded to it: dragging the line, or dragging the weld, moves the line off the container's box and the container stays where it is. Wanted (Barry, 19 December): the welded point stays on the box, and it is placed at the same relative position on the line that it had before. The box point does not move. Whether the container should move with the weld is to confirm with Barry.
Built 19 December (Build 12) for a handle drag: the line translates so its welded point returns to the box point, which keeps its relative place on the line. An earlier version slid the box point along its side instead; Barry rejected that. Stage boxHold passes. Not yet checked: dragging the weld disc itself, which takes the weld-drag path (weldDragStep) and needs its own stage. Item stays open until that is checked.


## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
