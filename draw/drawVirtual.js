/* draw/drawVirtual.js
   ============================================================
   Draw break apart as a display (13 December, item 3).
   ------------------------------------------------------------
   Draw has no layers, so Break apart here does not make objects.
   It draws the object's pieces (breakApartPieces, the same pieces Figures
   makes layers from) behind the object, as display only: the pieces
   are not saved and are not part of the object.

   A Circular Parabola (and each copy of a Multi) is drawn as its wedges,
   one sector at a time, as Figures makes them (figureWedges.js), so the
   display matches what Break apart makes there.

   Exports:
     drawVirtualPieces(entry)   draws each piece of breakApartPieces(entry)
                                with its registry object's draw
   ============================================================ */

import { drawCircularParabola } from "./drawRegular.js";
import { hasBreakApart, breakApartPieces } from "./breakApart.js";

/* drawVirtualPieces(entry): draws each break-apart piece of a Draw object. A piece is drawn by the registry
   object it names (key), with its own params and init(); a key that is not in the registry is skipped. */
export function drawVirtualPieces(entry) {
  if (!hasBreakApart(entry)) return;
  if (entry.id === "circularParabola" || entry.id === "circularParabolaMulti") {
    const copies = entry.id === "circularParabola" ? [entry.elements.thing] : entry.elements;
    copies.forEach((copy, i) => {
      for (let sector = 0; sector < copy.numNodes; sector++) drawCircularParabola(copy, "copy" + i, sector);
    });
    return;
  }
  for (const piece of breakApartPieces(entry)) {
    const base = window.drawRegistry?.[piece.key];
    if (!base || typeof base.draw !== "function") continue;
    const instance    = Object.create(base);
    // A piece gives only the params that differ; the rest (points, for one) come from the registry object's defaults,
    // as they do for a Figures layer. Without them Parabola's init() fails on params.points (13 December, item 3 fix).
    instance.params   = { ...structuredClone(base.params), ...structuredClone(piece.params) };
    instance.elements = null;
    instance.init();
    instance.draw();
  }
} // end drawVirtualPieces

// end drawVirtual.js
