# Checklist: Phase A4, undo and the new way of working in Figures (6 December 2026)

The hand checks for Phase A4 (PHASES.md, "Phase A4"). Each id matches a line in Home > To Do, section 5 (Figures). The automated
tests (`npm run test:stage -- undo` and `npm run test:stage -- interaction`) already check the arithmetic; these checks
are about how it feels and looks in real use.

Words: a **nail** (or point) is one of the evenly spaced points on a layer's lines, where the stitching ends. A **green
point** is a marker you put on one. A **weld** joins points of two or more layers and shows as a dark **disc**. The
**small plus** shows which nail the mouse is on.

## Undo

**U1.** A new figure, Line button. Press Ctrl+Z. *See:* the Line goes. Ctrl+Y. *See:* it comes back. Open caption
**v**: under Edit, Undo (Ctrl+Z) and Redo (Ctrl+Y). On a new figure both are grey.

**U2.** With a Parabola: drag a handle and let go; slide Steps; Color... and pick a colour; drag the layer's blue diamond.
After each, Ctrl+Z. *See:* each change goes back in one step, and Steps shows its old value again.

**U3.** Right-click a layer's number > Delete layer. *See:* no question; the caption says "Layer N deleted. Ctrl+Z brings
it back." Ctrl+Z. *See:* the layer is back. Break apart a polygon, then Ctrl+Z. *See:* the polygon is back whole in one
step.

**U4.** Save As with a new name, change something, Ctrl+Z. *See:* the change goes; the figure keeps its new name.

## Points

**P1.** *See:* under Show All there is no Points Mode tick box.

**P2.** Two Parabolas. Rest the mouse on an arm of the one that is not chosen. *See:* a small black plus on the nail
nearest the mouse (within the hit radius).

**P3.** Click there. *See:* a green dot the size of a handle, with a black ring (selected); the other layer is now the
chosen one (its number highlighted, its sliders shown); the caption says "Green point on layer N".

**P4.** Arrow keys. *See:* the green point steps along its line one nail at a time, in the arrow's direction; with Shift,
ten. On a ring (Mystic Rose, a circle scaffold) it goes on round past the start.

**P5.** Drag the green point. *See:* it jumps nail to nail along its line (never off it) with the plus on it. Delete. *See:*
it goes. Escape, or a click on empty canvas, deselects a green point without deleting it.

**P6.** *See:* the handles of the layers that are not chosen show as pale red rings. Press one and drag. *See:* that layer
becomes the chosen one and the handle follows the mouse, in one motion.

**X1.** Two Parabolas whose arms cross. *See:* a small purple ring with a cross where the chosen layer's arms cross the
other's. Choose the other layer: the marks are for that one's crossings now. Two curves that only look as if they cross
(their stitching crosses, their arms do not) get no mark.

## Welds

**R1.** Right-click a crossing mark. *See:* "Welded: layers 1, 2." and a dark disc. The chosen layer did not move; the
other moved a little (a few pixels at most) so that its nearest nail lies exactly on the chosen layer's nail.

**R2.** *Changed by S37 (6 December), see CHECKLIST_dec6 B1 and B3:* the second weld now bends the joining arm instead
of being refused. As built in A4: Two Parabolas placed so their arms cross twice. Weld one crossing, then right-click the
other. *See:* "Not welded: it would pull another weld apart." Nothing moves. (If the nails already meet at the second
crossing it welds.)

**R3.** Right-click empty canvas. *See:* a message saying there is nothing to weld and that the stitching can't be welded.
Two plain Lines crossing, right-click the crossing. *See:* the same kind of message: a Line's only points are its ends.

**R4.** Put a green point on a Parabola's arm where another layer's arm passes, and right-click the green point. *See:* it
becomes a weld disc. Add a third Parabola whose arm passes through the weld and right-click the disc. *See:* "Welded:
layers 1, 2, 3."

**R5.** Template... > Artifacts > Rectangle. Drag a Parabola's corner near the middle of a side and right-click there.
*See:* the rectangle does not move; the Parabola's corner goes onto the side's nearest point, even though the Parabola is
the chosen layer.

**W2.** Click a weld disc. *See:* a black ring round it; the caption names its layers. Delete. *See:* "Weld removed.";
nothing moves.

**W3.** Drag a weld disc along one layer's arm. *See:* it moves nail to nail along that arm, and the other layer slides
along with it, whole. Start a drag across the other way. *See:* now it goes along the other layer's arm and the first layer
follows.

**W4.** *Changed by S37 (6 December), see CHECKLIST_dec6 B2:* the other layer bends to follow. As built in A4: Two
layers welded at two places (R2 with nails that meet). Drag either disc, or use the arrow keys on it. *See:* "Not moved:
it would pull another weld apart." and it stays.

**W5.** Drop a Line's end on another Line's end (an end-to-end join). Drag the joint. *See:* both Lines bend; the joint goes
anywhere, not only along a line. Arrow keys after a click on it: 1 px nudges.

**W6.** Drag a Line's end near the middle of a Parabola's arm and right-click. Then drag the Line's end handle. *See:* it
slides along the Parabola's arm.

## Templates and output

**T1.** Template... > Guides > Rectangle, then Artifacts > Line. *See:* in the strip, under the numbered layers, a and b.
Delete a, insert another template. *See:* it is a again.

**T2.** Caption **v** > Save image for Snagit... and Final. *See:* the same nails as before Phase A4: green points and weld
discs are in neither.
