# Registry names

**Build 503**

Keep registry identifiers stable when changing labels. The lineWidth macro supplies Line wid. from 0.25 to 3 in increments of 0.25. A wedge retains its original circularParabola or circularParabolaMulti entry inside its container.

Registry names are permanent: saved figures refer to them.

Updated 14 December 2026 against `punch-list`. Each object's file is `drawRegistry/<category>/<name>.js`: the category is the
folder (since 8 December), so a name here never depends on where the file sits.

The rule (Barry, 4 November 2026): derive a new name from the
shape it draws, descriptively. Where a name could be confused with another, it is recorded here. This file appears in
Home > Help > Build Documents.

## Curve library and shape palette (5 November 2026)

| Registry name | Menu name | Category | Note |
|---|---|---|---|
| `rose` | Rose | curves | |
| `lissajous` | Lissajous | curves | |
| `epicycloid` | Epicycloid | curves | |
| `hypocycloid` | Hypocycloid | curves | |
| `astroid` | Astroid | curves | The hypocycloid with 4 cusps, kept as its own object because it has a name of its own. |
| `cardioid` | Cardioid | curves | Also the limacon with loop 1. |
| `limacon` | Limacon | curves | |
| `superellipse` | Superellipse | curves | |
| `archimedeanSpiral` | Archimedean Spiral | curves | **Ambiguous:** "spiral" alone could mean Fermat's or the spiral scripts in `draw/drawSpirals.js`, so the kind is in the name. |
| `rectangle` | Rectangle | shapes | |
| `polygon` | Polygon | shapes | **Ambiguous:** not `regularPolygon`, which draws a stitched polygon (a curve-stitch in each corner). `polygon` is the outline with points along its sides, to be stitched by its Stitch setting or used for nails. |
| `ellipse` | Ellipse | shapes | **Ambiguous:** not `inEllipse`, which stitches across an ellipse of nodes. `ellipse` is the outline. |

## Curve Stitch objects (13 December 2026)

| Registry name | Menu name | Category | Note |
|---|---|---|---|
| `wedge` | Wedge | curve_stitch | One radial wedge: the centre, a node and the next node (three handles), filled with the two Parabolas that sit in it. Made for Break apart: Inverse Star's Draw Break apart draws its pieces with `wedgeParts` from this file, and the object is registered (`main.js`, `drawRegistry.js`) so saved figures can name it. Removed on 13 December (9a67bd2) and restored an hour later (fb976a0); the checklist line WG1 still says it is gone. |

## Templates and artifacts (Figures only; 3 and 4 December 2026)

Kept out of Draw, the Insert menu and Patterns. Saved figures name them, so they are permanent.

| Registry name | Menu name | Kind | Note |
|---|---|---|---|
| `guideRectangle`, `guideCircle`, `guideRuler` | Rectangle, Circle, Ruler | guide | Template... > Guides. **Ambiguous:** not the shapes `rectangle` or `ellipse`, nor the artifacts below. |
| `alignmentGrid` | Alignment grid | guide | Snaps dragged handles; one per figure. |
| `scaffoldRectangle` | Rectangle | artifact | Template... > Artifacts. **Ambiguous:** not `rectangle` (a shape) or `guideRectangle` (a guide). Also what Bounding box (Artifacts) inserts. |
| `scaffoldPolygon` | Polygon | artifact | **Ambiguous:** not `polygon` or `regularPolygon`. |
| `scaffoldEllipse` | Circle / Ellipse | artifact | **Ambiguous:** not `ellipse` or `inEllipse`. |
| `scaffoldLine` | Line | artifact | **Ambiguous:** not `drawLine`, whose menu name is also Line. |
| `scaffoldGrid` | Grid | artifact | **Ambiguous:** not `alignmentGrid`, which only snaps and holds nothing. |
| `scaffoldCurve` | Curve | artifact | A curve fitted between two ends (a Bezier worked out from Bulge and Skew). |
| `flatArtifact` | (its own name) | artifact | One object behind every template flattened from a figure; the shape is data in the layer, copied from utilities/artifacts/flat/<name>.json. Utilities > Templates lists these under Flattened, and Edit opens one in Figures (12 December). |

A template saved with Save as template... (the catalog in `templates/<category>/`) is not a registry object: it is a saved figure, and inserting it adds its layers, which carry the registry names above.

## Older names worth knowing

| Registry name | Menu name | Note |
|---|---|---|
| `drawLine` | Line | The registry name says "draw"; the menu says Line. Kept: saved figures use it. |
| `mysticRose`, `mysticRoseEllipse` | Mystic Rose (circle), (ellipse) | All pairs on a circle or an ellipse. |
| `boxes` | Boxes | Removed on 9 December (6990e7e); it was a temporary object. No saved figure named it. |
