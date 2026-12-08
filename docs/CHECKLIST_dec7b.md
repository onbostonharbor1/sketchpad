# The second 7 December batch: what was built, and how to check it

Barry, 7 December 2026: "do items on your worklist", the six items he raised that evening while welding in Figures and
checking N6. Built on `claude/figures-redo`. Home > To Do (`home/checklist.md`) is not touched; the checks are here.

| Item | What | Files |
|---|---|---|
| W1 | An old weld already apart (red) no longer blocks a new weld | `ui/figures/figureWeldModel.js` (`apartPoints`, `newlyApart`), `figureWelds.js`, `figurePointer.js` |
| W2 | How the blue-green weld in `weldProblem.json` came apart | (finding, no change: see below) |
| W3 | Pivot-stretch: a line welded once turns and stretches about that weld | `ui/figures/figureWeldMove.js` (`heldOnArm`, `planBend`, `whyNoBend`), `figureWelds.js` |
| W4 | Crossing marks: a cross only where a right-click welds; hollow where it would not | `ui/figures/figureMagic.js`, `figureWelds.js` (`weldAtClick` with `trial`), `figureDraw.js`, `figurePointer.js` |
| W5 | Figures notes stay until Tick | `ui/figures/figurePointer.js` (`showWeldNotice`), `css/wrapper.css` |
| W7 | See points: every layer's points drawn on its lines; Ctrl+right-click flips it | `ui/figures/figures.js`, `figuresNav.js` (`setSeePoints`), `figureDraw.js` (`drawSeePoints`), `figurePointer.js` |
| W6 | A list of choices marks the chosen one (Parametrics' pattern variant) | `ui/controls/widgets/accordionWidget.js`, `drawRegistry/parametrics.js`, `css/parameterControls.css`, `selectWidget.js` |

Help and tutorials are not revised (they wait for Barry's word). Tutorial 7 still describes the old refusal message.

## W1 An old red weld
**R1.** Open `figures/test/weldProblem.json`. Right-click where pink, green and blue cross (upper left). *See:* "Welded:
layers 2, 3, 1." The red weld on the right stays red.

## W2 How the weld came apart (finding)
Resizing, turning and moving a layer by its centroid carry welded partners along: tried on `weldProblem.json`, the welds
that were whole stayed whole. What pulls a weld apart is a handle drag that asks too much: a layer welded to another in
two places cannot follow both by shifting or bending, and the drag goes ahead anyway, leaving the weld it could not keep
red. In the figure, dragging blue's far end did this to the three-way weld. A join, slide or right-click is refused in
that case; a drag is not. Whether a drag should stop instead is a question for Barry.

## W3 Pivot-stretch
**P1.** Insert a Circular Parabola, then a Line across it (Points 7) crossing a spoke and the rim. Right-click the spoke
crossing: welded. Right-click the rim crossing. *See:* welded; both ends of the Line moved, the Line turned a little and
stretched about the first weld, and both weld discs are dark.
**P2.** With the Line welded in those two places, right-click a third crossing. *See:* refused, and the message names
each layer and why it cannot move (a ring cannot bend; the Line is already welded at two places, or its nearest point is
already in a weld).
**P3.** A Parabola arm welded partway along whose corner is held is still refused (an end must be free on both sides).

## W4 Crossing marks
**M1.** Two Lines crossing, Points 2. *See:* a hollow purple ring (no cross) at the crossing. Right-click it: "Not
welded: layer N has no point near here ... Raise its Points, or drag an end onto the other line."
**M2.** Raise Points on both to 3. *See:* the ring gets its cross, at the nail where the weld will go. Right-click: welded.
**M3.** While dragging a handle or a slider, no marks. Let go: they come back, worked out for the new shape.
**M4.** A dense figure (two Circular Parabola (Multi) layers crossing): after a quarter of a second the tries stop and the
rest of the crossings show as grey hollow rings (not tried). A right-click on one still tries.
**M5.** A crossing that already has a weld disc has no mark.

## W5 Notes stay
**N1.** Make any right-click weld or refusal. *See:* the note in the caption stays, with a Tick button. Tick clears it; the
next note replaces it.
**N2.** A long note that wraps onto a second line in the caption moves the canvas down. A drag started just as that
happens still goes the way the mouse goes (the press point is worked out again on the first move).

## W6 Chosen choice
**C1.** Draw > Parametrics > Parametrics. *See:* in Select Pattern Variant, the chosen variant is bold with a tick. Choose
the other: the tick moves.
**C2.** Drop-down lists (selects) already showed their choice; a choice stored as a number now matches its option too.

## W7 See points
**S1.** In a figure, tick See points (left panel, under Show All). *See:* a small dot in the layer's colour on every point
of every visible layer's lines; green points, weld discs and handles stay on top. Untick: the dots go.
**S2.** Ctrl+right-click on the canvas: See points ticks; again: unticks. It never welds. The tick box follows.
**S3.** With the dots showing, right-click a crossing: the weld lands on the point the cross marks.
