# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)


1. Container line not visible outside (checklist CN4, Barry, 19 December). Right-click the container's layer number > Enter container; add a line; Leave container. The line is not drawn in the figure, though it is in the container: re-entering shows it. Likely cause: `embeddedInstances` in `figureContainers.js` caches draw objects per figure object, and `paintEmbedded` skips layers with no cached instance. Fix to try: drop the container's cache entry when a container is left, so the next draw rebuilds it. Not yet confirmed in the running app; `insertLayer`'s use of the same layers array still to be checked.
Tried 19 December: a stage that adds a line inside a container with insertLayer and leaves it draws the line (passes with no change), so the cache is not the cause on that path. Barry's mouse path is not yet reproduced. Not built.


Reproduced 19 December with a probe (not kept): a container at tx 300 holding a line (100,100)-(200,150); a box point (side 0, place 50) welded by right-click to an outer line's end. Shrinking the inner line to (100,100)-(150,100) and leaving: the box point moved to (425,75), the outer line's end stayed at (450,100), and the weld remained.



2. Stage helpers give drawLine an empty `points` array (containers, containersEdit; probably templates too). drawLine's init reads points[0] and points[1], so every such stage fails before it starts. Fix the helpers to give two endpoints (as cn10Container does). Test-only change. (Barry, 19 December)

3. A container with a line welded to it: dragging the line, or dragging the weld, moves the line off the container's box and the container stays where it is. Wanted: the weld to the box holds (welds to the container's box are allowed; welds to objects inside it are not). Whether the container should move with the weld is to confirm with Barry. Repro: insert a container, insert a line, weld the line to the container's box (right-click), drag the line or the weld. (Barry, 19 December)


## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
