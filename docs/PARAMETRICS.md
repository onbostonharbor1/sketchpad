# Parametrics: the discussion so far

Status on 20 December 2026: a discussion, not a plan. Nothing here is built. The checklist keeps the work open in section 3
(S2, S12, TP9 and the magic-point and stringify tasks) and the questions in section 11.

Sources: the parametrics part of Claude's review of the ChatGPT branch (20 December, 17:18, a Claude Doc), Barry's answers
to it (20 December, 18:46, in the project transcript claude/transcripts/2026-12-20.md), and the earlier design notes
(claude/DESIGN_composed-figures.md in the project). Barry's words are quoted only where the transcript records them.

## What exists now

- **Curve library** (`draw/curves.js`): rose, Lissajous, epicycloid, hypocycloid, astroid, cardioid, limaçon, superellipse
  and Archimedean spiral. Each is a pure function from centre, size, count and settings to an array of points.
- **Ring objects** (`draw/ringShared.js`, one registry file each under `drawRegistry/curves` and `drawRegistry/shapes`):
  each curve as a Draw object with centre and size handles, Steps, Spacing, an outline and a choice of stitch.
- **Shapers and connectors** (`draw/shapers.js`, `draw/connectors.js`): pure operations on point arrays, and pure ways of
  stitching them (arrays in, arrays or pairs out; tested by `npm run test:shapers`).
- **The old Parametrics object**: its own formula class, fitted to the canvas, with two variants (Four Circles, Four Ended).
  It has no node array; Figures see a ring of up to 720 samples.
- **Curve points** (20 December): places on a fan's visible curve, where neighbouring strings cross. Shown as hollow
  diamonds with Show > Curve points, off to start. A weld there is kept in the layer's own coordinates, so it survives a
  change of Steps. Barry: keep them, behind a Show box, off by default, as hollow diamonds ("REALLY IMPORTANT ADD").

## Barry's aims

From his design notes this autumn:

- A drawing as one formula, or a set of formulas on layers: curves, nesting, repetition.
- Two representations of a parametric: the actual curve, and a simplified one (S12).
- Parametric objects bind only at magic points.
- A magic point named by symmetry, as member k of an orbit. Continuous settings stay free; counts are held while
  something is attached.
- Chained point counts (TP9), and relations such as "inner radius = 0.5 × outer radius".
- Snap (go to a place once) versus attach (a live link).

## One possible model

A parametric layer in four parts, each replaceable on its own:

1. **Curve**: a library curve, or a formula x(t), y(t) or r(θ) over a range of t, with named settings.
2. **Sampling**: Steps and Spacing turn the curve into a point array. This is the actual representation.
3. **Stitch rule**: a connector over those points (chords, times table, all pairs), or pairwise to another layer's points.
4. **Simplified representation**: the magic points (lobe tips, cusps, self-crossings, extremes), each with a lasting name,
   plus the stitched curve for fans.

The first three are what you see; the fourth is what other layers hold on to. Stringify is the same stitch rule with its
second array taken from another layer.

## The open questions, with Claude's proposals and Barry's answers

| Question | Proposed (review, 20 December) | Barry's answer (18:46) |
|---|---|---|
| How is a curve given? | Pick a library curve or type a formula with named settings; a small parser, so a typo gives a message, not a crash. | Not answered separately. |
| Fitted to the canvas, or placed? | Placed: a centre and a size handle, as the ring objects have, because fitting moves things and welds and nails must stay put. | Fitting is fine, with his scaling of the output. |
| How is a magic point named? | By kind and its number in the orbit ("tip of lobe 3"), so the name survives any change that keeps the count. | Magic points mostly at the tops of cusps, and at 3 or 4 equal fractions from the centre to the top. |
| What happens to counts while attached? | Counts (lobes, cusps, nodes) are held while anything is welded to that orbit; sizes and angles stay free. | Counts are held while attached. |
| Where do welds and points live? | (not raised) | "MY ORIGINAL DEFINITION HAD WELDS AND POINTS ON THEIR OWN LAYERS". |
| How does a curve stitch to other layers (stringify)? | A two-layer connector: points of layer A to points of layer B, drawn as its own layer. | Not answered separately. |
| How accurate is the simplified overlay? | A line through the magic points, with the largest distance to the real samples shown beside it. | A tolerance. |
| Chained counts with different ranges? | One named count in the figure that several layers read, held to the narrowest range, with a notice. | Held to the narrowest range. |
| Snap or attach? | Snap first. Attach only by a weld at a magic point. | Snap first; attach only at magic points. |

Two answers differ from the proposals and need settling before a build:

- **Fitting.** The proposal said placed, not fitted; Barry says fitting is fine with his scaling of the output. Settle what
  "his scaling" means: a scale applied when the template is printed (the Nails preview's width), or a scale inside the
  figure.
- **Welds and points on their own layers.** Today welds and points live in the figure (`figure.points`, `figure.welds`), not
  on layers. Barry's original definition put them on their own layers. What that would change (a layer of points other
  layers weld to, like a scaffold) needs working out before magic points are built on it.

## What would make exploring cheap

Sketchpad's second purpose is exploration, so the UI matters as much as the model:

- Every named setting in a formula gets a slider by itself, with click-to-type and double-click reset (both exist since
  Build 506).
- Animate or sweep a setting (both exist in Draw), and lay the results side by side as copies, the way
  `gallery/Scripts/Curve Stitch/manyRowsColumns.js` lays out its copies.
- Curve on curve: repeat one parametric along another's points, scaled or turned by position: nesting and repetition in
  one step.
- Save a formula with its settings as a preset; Four Circles and Four Ended become two presets.

## A possible order to build in

1. A Formula curve object, built the way the curve library is: a pure points function plus the ring object behaviour.
2. Names for magic points on library and formula curves.
3. The two-layer connector (stringify).
4. Shared counts and links between settings in a figure (TP9).
5. The simplified overlay (S12), using the magic points and the curve points.
6. Retire the old Parametrics object, or keep it as a test, once its variants are presets.

Item 22 of the 20 December worklist (each object declares how it may move) was put with parametrics and then stopped,
because it adds a member to every registry object, which Barry ruled out on 10 December.
