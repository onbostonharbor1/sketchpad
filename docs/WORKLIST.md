# Worklist

The worklist is kept in the repository (docs/WORKLIST.md) and checked in. It is the permanent record of what is
done for each set of changes (Barry, 12 December).

How it works from now on:
1. When there is a worklist, the first step is to check it in, as it stands, before any code changes.
2. Build the items. If an item develops an issue, stop that item and carry on with the others; issues are reported
   at any time.
3. After the items are built, remove the built items from this file and check it in again. The commit that builds
   them records what was done; this file only lists what is still to do.
4. Every feature added or changed gets its hand-check lines in home/checklist.md, without asking.

## Still to do (as of the check-in of 12 December 2026)

- Templates are display objects, not part of the actual object. The actual objects are the draw registry objects and
  the figure objects used for nail templates. Virtual objects are bounding boxes, grids, guides and the like. Barry
  (12 December).
- Templates must be adjustable: a template can be moved, turned and resized, and objects welded to it move with it.
  Barry (12 December). Not built. A bounding box welding to a parabola depends on the decision about virtual objects.
- Weld lock default: welds made by code (the break apart centre) are locked by default. Waits on the break apart
  centre template below.
- Break apart centre template (Break apart, centre-based objects only): a generated centre template, welded at the
  centre, not drawn, and the pieces move as one. Waits on the decision about virtual objects.
- Break apart for objects other than Inverse Star (Regular Polygon, Pursuit, Rectangle, Parabola, Circular Parabola,
  Circular Parabola Multi, Mystic Rose): a v1 change (checklist section 12, VB1). The unit is not decided for them.
- Parabola definitions: Circular Parabola and Circular Parabola (Multi) are not built from two arms meeting at a centre.
  Barry to decide whether they change.
- Rule-based welds (points computed from non-arm inputs such as a division or a circle's centre): open, Barry to decide
  on the layout of rule functions.
- Arc rule: crestArc (draw/crestArc.js) is built; no object uses it. Radial objects must have equal radials before it is
  wired in.
- Break apart for basic shapes beyond Rectangle (Polygon with corners, Circle, Line): not declared.
