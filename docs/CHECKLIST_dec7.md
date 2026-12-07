# The 7 December batch: what was built, and how to check it

Barry, 7 December 2026: "update the code with the to do items", the items he raised on 6 and 7 December. Built on
`claude/figures-redo`. The short lines are in Home > To Do (sections 2 and 5).

| Item | What | Files |
|---|---|---|
| S40 | The alignment grid dimmed less when another layer is chosen | `ui/figures/figureDraw.js` |
| S38 | The Line's own points; Size and Turn | `drawRegistry/drawLine.js` |
| S42 | Points on Circular Parabola, its Multi, Chords in Ellipse, Pursuit | `draw/drawRegular.js`, those four registry files |
| S41 | Resize a layer by a corner of its box | `draw/drawTransform.js`, `ui/figures/figureCentroid.js` |
| S39 | Join two points of the same object | `ui/figures/figureWelds.js`, `ui/figures/figureWeldMove.js` |
| S13 | Show and hide held in state, one function | `ui/visibility.js` (new), 31 files |
| S14 | #categories and #drawControls declared in index.html | `index.html`, `ui/uiUtilities.js`, `ui/categories.js`, the renderer |
| S10 | One way for every tab to come back | `ui/setUI.js` and the six tab files |

Help and tutorials are not revised (they wait for Barry's word).

## S40
**G1.** A figure with the alignment grid; choose another layer. *See:* the grid at 60% strength, the other layers at 20%.

## S38 The Line
**L1.** Insert a Line. Points (2 to 60): that many evenly spaced points, ends included; the plus, green points and
right-click welds use them; Final and the nail image show every one. Size and Turn move the two ends about the middle by
however far the slider moves; nothing else is kept, so a saved figure opens with Size at 1 and Turn at 0 and the line
where it was left. A Line saved before has 2 points and looks as before.
**L2.** Weld something to an inner point, then change Points: the weld keeps its fraction along the line.

## S42 Points on the objects that had none
**SP2.** Circular Parabola (spokes and rim), Circular Parabola (Multi) (each copy), Chords in Ellipse (its ring), Pursuit
(its sides). The lines come from the same functions the drawing uses. A spoke's outer end is not a handle, so it cannot
bend: a second weld that would pull the first apart is refused.

## S41 Resize
**RS1.** Click the centroid; each corner of the box has a small square. Drag one: the layer grows or shrinks about its
centroid by the ratio of the mouse's distance from it now to at the press, proportions kept, never below 5%. It is a
`scale` in the layer's transform (none means 1), so the object is untouched. Welded layers follow; Ctrl+Z undoes; line
widths do not change. Shrinking packs the nails closer.

## S39 Two points of one object
**J1.** A Parabola from Insert Object has a loose corner. Right-click it: "Corner joined: layer N".
**J2.** Two arms of one Parabola crossing: right-click there. The nearer arm's point stays; the other's comes by its handle,
else its arm bends. "Joined: two points of layer N". Later drags keep the join: the other point follows by its handle or
by bending, never by shifting the layer. Refused, with a message, on a curve or shape (its points are fixed by its formula)
or when it would pull another weld apart. Not built: dropping a handle on a point partway along a line of its own object
(right-click does it; a handle dropped on another handle already welds).

## S13 Show and hide
**VS1.** `ui/visibility.js` is the only place `style.display` is set. A fixed element (with an id) is recorded in
`uiState.visibility` and applied; one built by code is set directly. setUI applies the record again after every tab
switch. Nothing should look different.

## S14 Declared containers
**VS2.** `#categories` (inside `#text`) and `#drawControls` (inside `#action`) are written in index.html. A tab switch
takes them out of the page; `declaredElement` puts them back, emptied, where a new one used to be added. Nothing should
look different.

## S10 Coming back to a tab
**RT1.** The convention is in setUI.js's header: state written as it changes, `uiState[tab].saved` for where a tab was
left, restore() when it is set, init otherwise. The save() hooks, never called, are gone. Each tab should come back as
before.
