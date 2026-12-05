# Registry names

Registry names are permanent: saved figures refer to them.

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
| `flatArtifact` | (its own name) | artifact | One object behind every template flattened from a figure; the shape is data in the layer, copied from utilities/artifacts/flat/<name>.json. |

## Older names worth knowing

| Registry name | Menu name | Note |
|---|---|---|
| `drawLine` | Line | The registry name says "draw"; the menu says Line. Kept: saved figures use it. |
| `mysticRose`, `mysticRoseEllipse` | Mystic Rose (circle), (ellipse) | All pairs on a circle or an ellipse. |
