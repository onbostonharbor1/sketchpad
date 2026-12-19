# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)

1. Three-object weld moves together when one template is unsealed (Barry, 19 December, option A). Repro: insert test20, insert a line, weld its end to the ellipse's welded point (right-click), unseal only the astroid, drag the line's midpoint about 150 px left and 40 px down. Now: the astroid follows the line and the ellipse stays, so the weld splits. Cause: in `settle` the "ride" branch moves only the riding layer, and a sealed template is a frame that does not move. Wanted: the riding layer and every frame welded to it move together. Barry's rule: an unsealed template is only an organization. Add a stage test for this case.

Not built. A fix was tried in the working tree on 19 December and reverted, because Barry asked only for the worklist entry.

Separate: commit 76bb0c6 on claude/array-welds still has TEMP weld trace logging in `figureWeldMove.js`. Remove it with the fix.

2. Logging checkbox for investigations (Barry, 19 December). A "Log" checkbox in the Figures left command area, beside Show All. It shows only on figure tabs, is off by default, and its state lasts for the session only (not saved with figures or in `utilities/settings.json`). When on, the weld solver, drags, handle grabs, seal and unseal changes, and weld create and delete events are written to the console and to a file in `utilities/logfiles/` through the Node service, as errors are. When off, each log call does nothing but check a flag. Replaces the TEMP trace in item 1's commit 76bb0c6.

3. Container line not visible outside (checklist CN4, Barry, 19 December). Right-click the container's layer number > Enter container; add a line; Leave container. The line is not drawn in the figure, though it is in the container: re-entering shows it. Likely cause: `embeddedInstances` in `figureContainers.js` caches draw objects per figure object, and `paintEmbedded` skips layers with no cached instance. Fix to try: drop the container's cache entry when a container is left, so the next draw rebuilds it. Not yet confirmed in the running app; `insertLayer`'s use of the same layers array still to be checked.

4. Container box shrinks, welded line does not follow (checklist CN10, Barry, 19 December). Change something inside the container so the box grows or shrinks; the line welded to the box should stay welded. Observed: the box redraws smaller, the line stays in its original position, and the weld mark remains. Code reading (not yet run in the app): `leaveContainer` in `figureEditors.js` does not run the weld solver; box points recompute from `layer.extent` (`figurePoints.js`), which is rewritten only on an outer draw (`drawContainerLayer`, `figureContainers.js`). Fix to try: snapshot the welds before the edit, redraw the outer figure so the extent updates, then solve the welds that touch the container. Unknown: where the weld mark is drawn.

Reproduced 19 December with a probe (not kept): a container at tx 300 holding a line (100,100)-(200,150); a box point (side 0, place 50) welded by right-click to an outer line's end. Shrinking the inner line to (100,100)-(150,100) and leaving: the box point moved to (425,75), the outer line's end stayed at (450,100), and the weld remained.



## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
