# Figures code review

## Decision

Prioritize protecting edits across container boundaries and editor sessions. Preserve the existing model, weld solver and saved format. The most consequential failures appeared when two otherwise successful operations interacted.

The review covered the static import structure of 44 JavaScript modules in `ui/figures`, with focused inspection of editing, history, tab hosting, persistence, import, rendering and nail output. The probes below ran in disposable Chromium sessions. No application changes are included. Line references refer to the reviewed version.

## Reproduced in Chromium

### 1. High — parent Redo silently replaces new container work

**Evidence.** Insert an empty container, add a line outside it and undo the line. Enter the container, add a line inside and leave. Redo succeeds. The inner layer count goes from one to zero. The previously undone outer line returns.

**Cause.** [figureEditors.js](ui/figures/figureEditors.js#L53) stores both parent stacks on entry. On [exit](ui/figures/figureEditors.js#L81) it restores them unconditionally. [figureUndo.js](ui/figures/figureUndo.js#L81) uses full figure copies. The parent redo snapshot predates the nested edit. The stored parent figure itself shares the edited child, so simply remembering it on exit is too late.

**Repair.** Capture the original child or parent before the first change. When leaving a changed container, record one parent undo step covering the child and any resulting movement of welded layers. Invalidate the old redo branch. Preserve history on a visit with no changes. Test two nested levels, edits undone before leaving, and saving while inside.

### 2. High — two simultaneous opens can edit the same file independently

**Evidence.** Calling `openSavedFigure("aConstainer", "aContainer.json")` twice in the same Promise.all returned two distinct tab IDs for the same file and host. This exercised the open function directly. A double-click through every launcher was not tested.

**Cause.** [figuresSave.js](ui/figures/figuresSave.js#L291) checks existing tabs before awaiting the file. [Tab creation](ui/figures/figuresSave.js#L327) allocates a fresh ID without checking the file again. Ordinary [Save](ui/figures/figuresSave.js#L78) permits replacement, so either editor can overwrite the other's work.

**Repair.** Share one pending open per host, library, category and filename. Clear the pending entry on success and failure. Test concurrent opens, retry after failure, and the intentional distinction between Utilities and Figures. Also guard Save As against creating a second editor for an already open destination.

### 3. High — closing a background figure disables parts of the active editor

**Evidence.** Open A, create B, then click A's close mark while B is active. B remains selected. In Chromium the combined window listener count for mousedown, mousemove, mouseup and contextmenu fell from 15 to 5. The count is diagnostic. A regression test should drag a real handle and open its context menu after closing A.

**Cause.** The [close mark](ui/figures/figuresNav.js#L162) deliberately avoids selecting A. [closeTab](ui/figures/figuresNav.js#L518) unconditionally disarms the shared interactor and deactivates input and centroid handling. [deactivateFigureInput](ui/figures/figurePointer.js#L909) aborts the active listeners. The background branch only renders the tab strip.

**Repair.** Separate removal of tab data from teardown of the active editor. Only tear down input if the closing session owns it. Verify inactive, active, last-tab, cancelled close and Utilities cases.

### 4. High — an invalid container can make the destination unsavable

**Evidence.** Calling `insertContainer` with `{layers: []}` appended a layer without throwing. The destination then failed the same format check used by Save, reporting invalid nextPoint and missing lists. The failure persisted until the bad insertion was removed or undone. No damaged file was written.

**Cause.** [Insert saved figure](ui/figures/figureInsertFigure.js#L89) and [insertContainer](ui/figures/figureLayers.js#L271) inspect layers and depth. [Open](ui/figures/figuresSave.js#L301) and [Save](ui/figures/figuresSave.js#L181) enforce a stronger contract. [Template insertion](ui/figures/figureTemplateCatalog.js#L116) also uses partial checks before mutating the destination and copying weld members.

**Repair.** Share a preparation function that clones, upgrades, registers dependencies and validates the complete source at its intended depth before touching undo or live state. Stage multi-layer changes or roll back on a later failure. Assert unchanged figure, selection, undo and redo after a rejected import.

### 5. Medium — template insertion loses saved stacking order

**Evidence.** An in-memory two-line template with a valid drawOrder of [0, 1] inserted into an empty figure as [1, 0]. Both figures passed validation. This can change which line covers another at intersections.

**Cause.** [figureTemplateCatalog.js](ui/figures/figureTemplateCatalog.js#L148) iterates storage order. Each [ordinary layer](ui/figures/figureLayers.js#L252) or [container](ui/figures/figureLayers.js#L293) goes to the front. The mapping used for points and welds is never applied to source.drawOrder.

**Repair.** After insertion, map the source drawOrder through the existing index map, omit skipped layers and prepend the result to the original destination order. Test deleted layers, skipped grids, overlapping colors, existing destination layers and undo.

## Additional risks from code inspection

These paths were traced in source. The failure scenarios below were not reproduced end to end.

| Priority | Finding and evidence | Recommended test and repair |
|---|---|---|
| High | [Archive](ui/figures/figuresSave.js#L484) awaits the service and later force-closes by ID. [IDs are reused](ui/figures/figureModel.js#L193). A replacement tab could be closed without an unsaved warning. Edits made during the wait also bypass the original confirmation. | Delay the response, close A and create B using its ID. Verify B survives. Compare the captured session object and revision before applying completion, including inside the async [close listener](ui/figures/figureHost.js#L122). |
| Medium | [Save](ui/figures/figuresSave.js#L167) correctly snapshots the sent data, but [thumbnail generation](ui/figures/figuresSave.js#L244) later reads the live tab and redraws the shared canvas. A later edit or tab switch can produce the wrong picture or repaint another view. | Delay the write, edit or switch, and compare the thumbnail with the saved version. Render a detached copy of the submitted revision offscreen. Refresh the caption without forcing navigation. |
| Medium | [Reset](ui/figures/figuresSave.js#L448) replaces the figure before rebuilding instances, leaves groupLayers intact and snapshots before the first draw. Open snapshots after drawing. [Undo](ui/figures/figureUndo.js#L143) clears more selection state. | Reset with a multi-selection containing newly added layers. Verify valid selection, clean status and recovery after a failed rebuild. Share a transactional replacement routine. |
| Medium | [Nail preview](ui/figures/figureNailPreview.js#L195) displays success before [PNG encoding](ui/figures/figureImage.js#L319) completes. A null blob or rejected arrayBuffer escapes the synchronous catch. | Simulate both failures. Await encoding, handle null, and report download initiation only after successful encoding. Test PNG resolution metadata and nail span separately from margins. |

## Architecture and performance

The local static import graph contains a mutually dependent group of 27 modules. This count uses direct local JavaScript imports and excludes dynamic imports and paths through other folders. A cycle alone does not establish a runtime defect. The practical consequence is that editing, drawing, navigation and history often have to be initialized together to test one operation.

1. Keep [the model](ui/figures/figureModel.js), [weld data](ui/figures/figureWeldModel.js) and [solver](ui/figures/figureSolver.js) independently testable. Extend that pattern to template remapping and history decisions. Keep browser updates in the caller.
2. Centralize ownership of input, open requests and pending writes for each editor. Shared controls should know which editor they belong to. Reusable UI IDs alone cannot identify a long-lived operation.
3. Extract small operations from [weld movement](ui/figures/figureWeldMove.js) and [pointer handling](ui/figures/figurePointer.js) as regression tests are added. Avoid a broad rewrite during correctness fixes.
4. Profile dense designs before optimizing. [Nail grouping](ui/figures/figureImage.js#L80) scans all existing groups for each endpoint, giving quadratic worst-case work. The adjacent crowdedNails function demonstrates spatial bucketing. Preserve the first matching group's identity when optimizing. [Hover picking](ui/figures/figureNails.js#L102) also scans nails. Measure hover latency, export time and history memory on representative large, nested designs. These are complexity observations, not measured slowdowns.

## Verification

**Weld indicator discrepancy.** The randomized Chromium test completed 240 gestures across seeds 20261223–20261228 with zero counted failures. After 8 gestures the recorded broken weld keys disagreed with the set of separated welds. [The test treats this as informational](tests/figureFuzz.mjs#L240). Log the differing keys and last gesture, then compare the visible padlocks and geometry after the next redraw. This result alone does not establish a solver failure.

ESLint passed for ui/figures. The Node suites passed 16 fast Figures cases, 7 container cases, 16 weld cases and 5,000 solver fuzz cases. Chromium passed 9 weld movement cases, 16 Figures cases and the figureOpening, layerActions506 and viewAndWeld506 suites. The five probes above are additional review checks and have not been added to the automated suite.

The review did not verify physical print dimensions on a printer, every registry object, touch input or browser compatibility beyond Chromium. No real figure was deliberately overwritten or archived for the review.
