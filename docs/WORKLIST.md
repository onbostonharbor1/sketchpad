# Worklist

One worklist. Items are built only when Barry gives an explicit update command. Each item comes off when it is built, and its hand check goes into home/checklist.md (Home > To Do) with its id at the end of the line in parentheses.

Standing rules (Barry):
- 10 and 12 December: build what is here, commit, push to origin/punch-list, then run the tests in the background. Do not change claude/figures-redo.
- 12 December: do nothing until there is an explicit command. A question is answered, not acted on.
- 13 December: if an item is blocked, go on to the next item and report the problems when all items have been attempted.
- 13 December: every request is written here in the same turn. A comment that something exists is checked in the code before it is accepted.
- 13 December, 22:27: "FINISH BUILDING EVERYTHING WITHOUT STOPPING. IF THERE ARE ISSUES, PRESENT THEM AFTER. NO TESTING."

## Items (status at the time of this copy, with later changes added to each on 14 December; Yes = Barry decided)

1. Yes. Draw break apart with a guide macro control: type "guide" (singular), kind "bisector". The guide is declared as a control on the Draw object, so the choice is a parameter. A bisector begins at the centre point of the object and bisects the wedge. Guides are grey and never record arms. Built (932cee7, 7b4ec55): the shared draw path (draw/drawGuides.js) draws the guide before the object.
2. Yes. Figures break apart creates a centre template, a guide layer invisibly welded to the centre point, drawing the bisector of each wedge. Built (1f78d91).
3. Yes. Draw break apart as a command on the Draw off page. Built (84503fe) as a display only: the pieces are drawn behind the object (draw/drawVirtual.js), not saved. Changed after this copy: 691997b (13 December, 23:41) made Draw Break apart open the object in Figures as a new figure; fb976a0 (23:57) rebuilt it as one Wedge object per node, each in its own Draw tab; 0e5f473 (14 December, 00:01) replaced that with the current form: the object is drawn as its wedges over the bisector guide, each sliding along its bisector, with Rigid slide and Put together (caption menu). Not run.
4. Yes. Rigid-move checkbox in the layer menu for break-apart pieces, ticked by default. Built (f98a0d7).
5. Yes. Templates as ordinary objects; frames follow too. Built in part (0b490e4). The frame stage test (tests/stages) still expects the old frame rules and is not yet rewritten. Update: the TP2 frame stage test was rewritten to the item 5 rule (474016a, not run), the stale comment in figureWeldMove.js was replaced and hand check TM3 added (5b720f1).
6. Yes. Adjustable templates: a chosen template takes the objects welded to it when moved, turned or resized. Built (d9ab53f).
7. Yes. Locked welds made by code: the centre weld of a break apart is locked. Built (9c8b92d).
8. Yes. Regular Polygon: each radial wedge is one piece, welded at the radials. Built (677d82f). Pursuit is unchanged (Version 1).
9. Yes. Circular Parabola has two arms; break apart along the radials, one piece per radial. Built (cf8400c). Changed after this copy: 4aabb08 (14 December, 01:20) makes it two Parabolas per radial, the clockwise and counter-clockwise sets the drawing makes (10 for 5 radials); the outer arc's curvature is not yet kept (each piece's rim is a straight line between its ends). Partly run.
10. Yes. Remove the dead Alt branch in weldHandleDrop. Built (43cadac).
11. Yes. Draw renames. Built (43cadac).
12. Yes. Remove the Wedge object and its registrations. Built (9a67bd2). Reversed after this copy: fb976a0 (13 December, 23:57) restored the Wedge object (from 9a67bd2^) and registered it again; it is in `drawRegistry/curve_stitch/wedge.js`. Checklist line WG1 still says it is gone.
13. Yes. Edit Manifest on every figure, greyed when unsaved. Built (def6cf0).
14. Yes. Checklist: ids at line end in parentheses; plain wording instead of the arrow notation. Built (dbc9c02, c2e6fe8, b11d50f).
15. Yes. Delete the nine docs/CHECKLIST_*.md files after moving every live check into home/checklist.md; build-changes HTML in help/; check this worklist into docs/WORKLIST.md. Partly done: this copy is checked in. Blocked: the nine files hold about 600 lines of procedure with ids, and Barry must validate which are live before they move (13 December, 22:26: nothing dropped without his validation). Not deleted. Update: the nine files were moved into home/checklist.md section 9 and deleted from docs/ (f281783, 13 December, 23:15; kept as written), and the build-changes page is `help/build-changes-13-December.html`, registered in help/manifest.json (4a6e250). Whether Barry has validated them is not recorded here.
16. Yes. Locked weld tick box in the layer menu. Built (dbc9c02).
17. Withdrawn.
18. Yes. Circular Parabola has arms. Same as item 9. Built (cf8400c).
19. Removed: not a request.
20. Yes. Rectangle break apart into four sides, one side per piece, welded at the corners. Built (1227e04).
21. Yes. Break-apart pieces move as one while the rigid-move checkbox is ticked. Built (f98a0d7).
22. Yes. Delete the Test Error Badge. Already satisfied on punch-list.
23. Yes. Alt-drag as described. No change needed.
24. Sealed template Rotate and Scale sliders turn and size the layer about its centroid, so the layer stays in place (option 1, 19 December). Reproduced: the Rotate slider turns about the drawing origin, moving the centre. Not built.

## Not in the current build

- Version 1 items (Parabola and Mystic Rose break apart, Regular Pursuit, shapes beyond Rectangle). Built only when Barry moves one into this list.

## Changes after this copy (14 December, from the commit messages; none of these was run unless it says so)

- Figures break apart deletes the original object (its points leave their welds, as Delete layer does) instead of hiding it (d145b53). The Commands panel's tooltip for Break apart still says "The original is hidden."
- Layer menu: the weld tick box reads Lock Weld (8e884bb).
- Weld drags: a plain drag on a weld moves its points only, never the whole layer (f698b1e); it is refused when it would pull another weld apart, the only constraint (cad2b9a); a weld point is alone when any member of its weld is constrained (a9917a9). Stages `parabolaCornerWeld` and `weldPointAlone` were added; the interaction stage fails the same way before and after (its slide-by-drag checks).
- Checklist: ids moved to the end of each line, in parentheses, and the dates and item notes in parentheses removed (c198bac, 3cb4e02).

