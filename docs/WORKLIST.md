# Worklist

One worklist. Items are built only when Barry gives an explicit update command. An item comes off this list when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses. The record of built work is docs/BUILD_CHANGES.md and the git history.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (open)

1. Figures: a parabola's two arms are joined by the handles, not by a weld. writeTargets (ui/figures/figureWeldMove.js) treats every pair of handles at one spot as one corner and copies a moved corner onto the other, so: an object-inserted parabola's arms move together when one midpoint is dragged, and a command-bar parabola's arms stay together after its weld is deleted (Delete removes the weld, then the next drag still moves both arms). Fix: tie handles only where a weld joins them on the same layer. Checks: an object-inserted parabola's midpoint drag moves only its own arm; a command-bar parabola keeps its corner joined while welded, and its arms separate after Delete. Replaces the fixes backed out on 19 December (Build 2, items 5 and 6). Not built.

2. Figures: Insert Object panel. Remove the top area that shows the object you pointed at (the large preview). Show the pictures at the size they have on the Categories tab. Not built.

3. Figures: a figure can have only one alignment grid. Inserting a second one (Template... > Guides > Alignment grid) must not add a second grid, or must replace the first. Not built.

4. Figures: a saved template that contains a container fails to insert. insertCatalogTemplate (ui/figures/figureTemplateCatalog.js) inserts each saved layer by its registry key, and a container has none, so insertLayer throws ("registry object not found: container") part way and leaves the template half-inserted (seen with templates/test/test.json, 19 December). Fix: insert a saved container layer as rebuildInstances does (containerStub, with its embedded figure and transform); check every layer before inserting any, so a bad template is refused whole. Stage check: insert the template and see the container and its welds arrive. Not built.

## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.
