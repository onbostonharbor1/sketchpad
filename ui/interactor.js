/* ===========================================================
   interactor.js – Unified Interaction Manager
   ===========================================================
   Drags the handles (params.points) of one armed object at a time:
   the Draw tab's object, a gallery script's, or the chosen layer in
   Figures. A pressed handle is selected; the arrow keys nudge it
   (1 px, 10 with Shift; in Place mode a plain press is one screen pixel, nudgeStep). Every move goes
   through moveHandle. selectedHandle() says which handle is selected (Place mode's readout).

   Figures (Phase A4) also uses:
     pressInteractor(x, y, alt)   start a drag at (x, y) as if the
                                  mouse had gone down there: a press on
                                  another layer's handle makes that
                                  layer the chosen one, arms it, and
                                  hands the same press on, so one
                                  motion switches layers and drags
     clearInteractorSelection()   a green point or weld was selected
                                  instead, so the arrow keys are theirs
   =========================================================== */
import { wedgeHandleSnap } from "/draw/drawWedges.js";
import { debugLog } from "/ui/debugLog.js";
import { refreshGreyedCheckboxes } from "/ui/controls/widgets/checkboxWidget.js";
import { canvasLayerManager } from "./canvasLayerManager.js";
import { uiState } from "/ui/uiState.js";
import { applyTransform, inverseTransform } from "/draw/drawTransform.js";

import { showElement } from "/ui/visibility.js";
import { markScale, nudgeStep } from "/ui/canvasView.js";
import { isScript, redraw } from "/ui/scriptRedraw.js";
export const PointPickerPresets = {
    handleRadius: 5,        // Normal size
    hitTolerance: 10,       // Grab tolerance
    idleColor: "#C91A09",   // LEGO Bright Red
    activeColor: "#FE8A18"  // LEGO Bright Orange
};

let deactivateCurrent = null;
let renderCurrent     = null;   // redraws the armed object's handles, or null
let pressCurrent      = null;   // presses at a canvas point, as a mouse-down would, or null
let clearSelCurrent   = null;   // clears the selected handle, or null

/* ===========================================================
   DRAW SIDE: Coordination Logic
   =========================================================== */

export function armInteractor(instance) {
    // 1. Ensure any existing interactor is fully shut down
    disarmInteractor();

    const pts = instance?.params?.points;
    if (!pts) {
        // Not all objects have points, this is fine.
        return;
    }

    // Make sure the Prev / Next overlay does not take mouse events away from dragging.
    // (css/overlay.css already sets this; the line keeps it true if that CSS changes.)
    const nav = document.getElementById("overlay-nextprev");
    if (nav) nav.style.pointerEvents = "none";

    // 2. Activate the picker and store the cleanup function
    deactivateCurrent = activatePointPicker(instance.params.points, {
        uiKey: instance.id,
        // Figures: the layer's transform. Handles are stored in object space
        // and shown, hit and dragged in canvas space. Absent (the Draw tab)
        // means the identity.
        getTransform: instance.getTransform,
        // Figures: true when a press at (x, y) belongs to the centroid, which
        // wins over a handle sitting under it.
        yieldTo: instance.yieldTo,
        // Figures, Phase 8: snapshot the layer's welded points just before a
        // handle moves, and let them follow just after. Undefined (the
        // Draw tab, or a layer with no welds) means moveHandle below does
        // nothing extra.
        // Read when the handle moves, not when it is armed (S34): the Draw tab
        // sets its undo hook on the object as it draws, which can be after
        // the handles were armed.
        beforeMove: (i) => { if (typeof instance.beforeMove === "function") instance.beforeMove(i); },
        afterMove:  instance.afterMove,
        placeHandle: instance.placeHandle,
        // Figures, Phase 8 next pass: called with the handle's index when a
        // drag ends (the mouse comes up after the handle actually moved).
        // A handle dropped on another handle welds there. Undefined (the
        // Draw tab) means nothing happens on release.
        onRelease:  instance.onRelease,
        // Figures, Phase A1: called with the handle's index and { alt } when
        // a handle is pressed.
        onGrab:     instance.onGrab,
        // Figures (2026-12-04): called with the handle's index, the mouse's
        // place in canvas space and { free } while a handle is dragged; returns
        // the place to move it to (the alignment grid's snapping, alignmentGrid.js).
        // free is true while Shift is held: the hook then snaps nothing (it still
        // notes where the handle would weld, 20 December). Undefined (the Draw tab)
        // means no snapping.
        snapPoint:  instance.snapPoint || wedgeHandleSnap(instance),
        onUpdate: () => {
            // Safety: Only proceed if this instance is still the active one
            if (!deactivateCurrent) return;

            // Sync script-internal state
            if (instance.update) {
                instance.update(instance.params);
            }
            refreshGreyedCheckboxes();      // a drag can grey a box (Regular, 19 December)

            // Trigger engine redraw via uiState bridge OR instance callback
            // Priority:
            // 1. A gallery script, or anything with a redrawHandler (Figures):
            //    redraw (scriptRedraw.js), which gives a script a clean canvas
            // 2. uiState.draw (Legacy Draw tab)
            // 3. instance.draw() (Fallback)

            if (isScript(instance) || typeof instance.redrawHandler === "function") {
                redraw(instance);
            } else {
                const activeTabId = uiState.draw.activeSubtab;
                const activeTab = uiState.draw.tabs[activeTabId];

                if (activeTab && activeTab.redrawHandler) {
                    activeTab.redrawHandler();
                } else if (instance.draw) {
                    instance.draw();
                }
            }
        }
    });
} // end armInteractor

// Redraws the handles of the armed object. For code that changes where they
// are without going through the interactor (the Figures centroid moving or
// turning a whole layer).
export function refreshInteractor() {
    if (renderCurrent) renderCurrent();
} // end refreshInteractor

// Figures (Phase A4): a press at (x, y), canvas space, handed on from
// figurePointer.js after it armed another layer. True if a handle was hit.
export function pressInteractor(x, y, alt = false) {
  debugLog(() => `press at (${Math.round(x)},${Math.round(y)})${alt ? " with Alt" : ""}`);
    return pressCurrent ? pressCurrent({ x, y }, alt) : false;
} // end pressInteractor

/* selectedHandle: the armed object's selected handle as { index, x, y } (canvas pixels), or null. */
export function selectedHandle() {
    return uiState.canvasView.selectedHandle;
} // end selectedHandle

// Figures (Phase A4): forget the selected handle.
export function clearInteractorSelection() {
    if (clearSelCurrent) clearSelCurrent();
} // end clearInteractorSelection

/* disarmInteractor: stops the armed interactor: removes its listeners and clears and hides the interaction canvas, so no ghost dots stay. */
export function disarmInteractor() {
    // 1. Shut down the listeners and clear the cleanup reference
    if (deactivateCurrent) {
        deactivateCurrent();
        deactivateCurrent = null;
    }

    // 2. Hard-reset the interaction canvas layer
    const canvas = canvasLayerManager.get("interaction");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        // Wipe all pixels
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Hide the layer so it cannot capture events or show "ghosts"
        showElement(canvas, false);
        canvas.style.pointerEvents = "none";
    }
} // end disarmInteractor

/* ===========================================================
   CORE PICKER LOGIC
   =========================================================== */

function activatePointPicker(points, config = {}) {
    const settings = { ...PointPickerPresets, ...config };
    const canvas = canvasLayerManager.get("interaction");
    const ctx = canvas.getContext("2d");

    // Sync dimensions with the main drawing canvas
    const mainCanvas = window.drawCanvas;
    if (mainCanvas) {
        canvas.width = mainCanvas.width;
        canvas.height = mainCanvas.height;
        showElement(canvas, true, "block");
        canvas.style.pointerEvents = "auto";
    }

    let draggedIndex  = null;
    let hoverIndex    = null;
    let selectedIndex = null;   // the handle the arrow keys nudge
    let dragMoved     = false;  // the pressed handle has moved since the press

    // Use AbortController for clean, one-shot listener removal
    const controller = new AbortController();
    const { signal } = controller;

    /* getCanvasCoords: where a mouse event is, in canvas pixels (allowing for the canvas being shown larger or
       smaller). */
    function getCanvasCoords(event) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (event.clientX - rect.left) * scaleX,
            y: (event.clientY - rect.top) * scaleY
        };
    }

    // Handles live in object space. These two turn them into canvas space (to
    // show and hit them) and back (to store a move). With no transform both
    // return the point unchanged.
    function toCanvas(pt) {
        const t = settings.getTransform ? settings.getTransform() : null;
        return applyTransform(t, pt);
    }
    /* toObject: canvas coordinates as the armed object's own coordinates (back through its layer transform). */
    function toObject(x, y) {
        const t = settings.getTransform ? settings.getTransform() : null;
        return inverseTransform(t, x, y);
    }

    // The one place a handle is moved, by drag or by arrow key. (x, y) is a
    // canvas position. Anything that must follow a handle (welds, Phase 8)
    // hooks in here: beforeMove sees the layer's points before the move,
    // afterMove after onUpdate has synced and redrawn it.
    // Both hooks are told which handle (i) is moving.
    function moveHandle(i, x, y) {
        if (settings.beforeMove) settings.beforeMove(i);
        if (settings.placeHandle) {
            // Figures: the layer's one writer puts the handle on the spot (figureWeldMove.js writeTargets).
            settings.placeHandle(i, x, y);
        } else {
            const o = toObject(x, y);
            points[i].x = o.x;
            points[i].y = o.y;
        }
        if (settings.onUpdate) settings.onUpdate();
        if (settings.afterMove) settings.afterMove(i);
    }

    function render() {
        // CRITICAL SAFETY: If the interactor is disarmed, the signal is aborted.
        // Returning here prevents the "ghost draw" when UI controls are touched.
        if (signal.aborted) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Where the selected handle is, for Place mode's readout (written here because every selection, move and
        // clear ends in a render).
        if (selectedIndex === null) {
            uiState.canvasView.selectedHandle = null;
        } else {
            const at = toCanvas(points[selectedIndex]);
            uiState.canvasView.selectedHandle = { index: selectedIndex, x: at.x, y: at.y };
        }

        points.forEach((objPt, i) => {
            const pt = toCanvas(objPt);
            const isActive = (i === draggedIndex || i === hoverIndex || i === selectedIndex);

            ctx.beginPath();
            ctx.arc(pt.x, pt.y, settings.handleRadius * markScale(), 0, Math.PI * 2);

            // Red dot normally, Orange when active
            ctx.fillStyle = isActive ? settings.activeColor : settings.idleColor;
            ctx.fill();

            // High-contrast stroke for visibility against dark backgrounds
            ctx.strokeStyle = "white";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // The selected handle (the one the arrow keys move) gets an outer ring.
            if (i === selectedIndex) {
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, (settings.handleRadius + 4) * markScale(), 0, Math.PI * 2);
                ctx.strokeStyle = "black";
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
        });
    }

    const handleMouseDown = (e) => {
        // Left button only. A right-click (Figures: weld) must not grab a
        // handle, or the smallest hand jitter drags it to the cursor.
        if (e.button !== 0) return;
        // A press on the zoom keys (Done, -, +, Fit) or the tools (Place and the others) of the icon bar is not a press
        // on the canvas: it must not clear the selected handle, which Place mode centres on (28 and 29 December).
        if (e.target.closest && e.target.closest("#canvasViewTools, #toolPalette")) return;
        pressAt(getCanvasCoords(e), e.altKey);
    };

    // A press at a canvas point: grab the handle there, or clear the
    // selection. Returns true if a handle was grabbed.
    function pressAt(mouse, alt) {

        // The centroid (Figures) outranks a handle under it. Let it have the press.
        if (settings.yieldTo && settings.yieldTo(mouse.x, mouse.y)) {
            draggedIndex  = null;
            if (selectedIndex !== null) {
                selectedIndex = null;
                render();
            }
            return false;
        }

        for (let i = 0; i < points.length; i++) {
            const pt = toCanvas(points[i]);
            const dist = Math.sqrt((mouse.x - pt.x) ** 2 + (mouse.y - pt.y) ** 2);
            if (dist < settings.hitTolerance) {
                draggedIndex  = i;
                selectedIndex = i;
                dragMoved     = false;
                if (settings.onGrab) settings.onGrab(i, { alt });
                render();
                return true;
            }
        }
        // A press anywhere else clears the selection.
        if (selectedIndex !== null) {
            selectedIndex = null;
            render();
        }
        return false;
    }

    const handleMouseMove = (e) => {
        const mouse = getCanvasCoords(e);
        let currentHover = null;

        for (let i = 0; i < points.length; i++) {
            const pt = toCanvas(points[i]);
            const dist = Math.sqrt((mouse.x - pt.x) ** 2 + (mouse.y - pt.y) ** 2);
            if (dist < settings.hitTolerance) {
                currentHover = i;
                break;
            }
        }

        if (currentHover !== hoverIndex || draggedIndex !== null) {
            hoverIndex = currentHover;
            if (draggedIndex !== null) {
                // Figures: the alignment grid may pull the place onto a line
                // or intersection (snapPoint, in canvas space). Shift drags freely.
                const at = settings.snapPoint ? settings.snapPoint(draggedIndex, mouse, { free: e.shiftKey }) : mouse;
                moveHandle(draggedIndex, at.x, at.y);
                dragMoved = true;
            }
            render();
        }
    };

    // On release only: a press that never moved is a click (select the
    // handle), not a drop, so onRelease is not called for it.
    const handleMouseUp = (e) => {
        const released = draggedIndex;
        const moved    = dragMoved;
        draggedIndex = null;
        dragMoved    = false;
        if (released !== null && moved && settings.onRelease) {
            settings.onRelease(released);
        }
        render();
    };

    // Arrow keys nudge the selected handle 1 px, or 10 px with Shift. Ignored
    // while the keyboard is in a slider, list or text box.
    const handleKeyDown = (e) => {
        if (selectedIndex === null) return;

        const tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

        const step = e.shiftKey ? 10 : nudgeStep();
        let dx = 0;
        let dy = 0;
        switch (e.key) {
            case "ArrowLeft":  dx = -step; break;
            case "ArrowRight": dx =  step; break;
            case "ArrowUp":    dy = -step; break;
            case "ArrowDown":  dy =  step; break;
            default: return;
        }

        e.preventDefault();
        const pt = toCanvas(points[selectedIndex]);
        moveHandle(selectedIndex, pt.x + dx, pt.y + dy);
        render();
    };

    // Attach listeners to window to ensure we don't lose the drag if mouse leaves canvas
    window.addEventListener("keydown",   handleKeyDown,   { signal });
    window.addEventListener("mousedown", handleMouseDown, { signal });
    window.addEventListener("mousemove", handleMouseMove, { signal });
    window.addEventListener("mouseup",   handleMouseUp,   { signal });

    // Initial render call to show dots immediately
    render();
    renderCurrent   = render;
    pressCurrent    = pressAt;
    clearSelCurrent = () => {
        if (selectedIndex === null) return;
        selectedIndex = null;
        render();
    };

    // The cleanup function returned to 'deactivateCurrent'
    return () => {
        renderCurrent   = null;
        uiState.canvasView.selectedHandle = null;
        pressCurrent    = null;
        clearSelCurrent = null;
        controller.abort();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        showElement(canvas, false);
    };
} // end activatePointPicker

// Gallery scripts call armInteractor / disarmInteractor as bare names, so these two
// stay on window. Code in ui/ imports them from this file instead.
window.armInteractor = armInteractor;
window.disarmInteractor = disarmInteractor;
