// types.d.ts
// ============================================================
// Types for the type check (npm run check:types, Build 648). Plain JavaScript stays plain: these names are
// used only in the JSDoc comments above functions (@param {Figure} figure) and are read by the TypeScript
// checker, never by the browser. They describe the figure data as it is saved (see figureModel.js's header).
// Only the files listed in tsconfig.json "include" are checked; a file is added when its shapes are described.
// ============================================================

/** A point on the canvas. */
interface XY { x: number; y: number }

/** One of a figure's points: a nail, a handle or a green point, by number. */
interface FigurePoint {
  n: number;
  x: number;
  y: number;
  kind?: string;
  layer: number;
  [field: string]: any;
}

/** A point held in a weld: the layer it is on, and its point number. */
interface WeldMember { layer: number; n: number }

/** Points of two or more layers held together. how: how it was made (see figureWeldNames.js). */
interface Weld {
  members: WeldMember[];
  how?: string;
  pinned?: boolean;
}

/** One layer of a figure. Its object's own settings are in params. */
interface FigureLayer {
  id: string;
  lid?: string;
  role?: string;
  visible?: boolean;
  params: { [field: string]: any };
  transform?: { angle: number; tx: number; ty: number; scale?: number };
  [field: string]: any;
}

/** A figure as saved. welds is missing until the first weld is made. */
interface Figure {
  format: number;
  createdBy: string;
  name: string;
  category: string | null;
  nextPoint: number;
  points: FigurePoint[];
  layers: FigureLayer[];
  drawOrder: number[];
  activeLayer: number;
  welds?: Weld[];
  [field: string]: any;
}

/** A point the weld solver is given: its spot, and fixed when it belongs to a sealed container. */
interface SolverPoint { x: number; y: number; fixed?: boolean }

/** A point set to a spot (a grabbed handle, or every point a change moved). */
interface Pull { id: number; x: number; y: number }

/** What solveWelds is given (figureSolver.js documents each field). */
interface SolverModel {
  points: Map<number, SolverPoint>;
  welds: number[][];
  pulls?: Pull[];
  pull?: Pull;
}

/** What solveWelds answers: the new spots, and the indexes of the welds it could not meet. */
interface SolverResult { points: Map<number, XY>; broken: number[] }

/** The options findIntersections takes (draw/intersections.js documents each). */
interface IntersectionOptions {
  neighbourSkip?: number;
  endMargin?: number;
  countEnds?: boolean;
  mergeDistance?: number;
  mode?: string;
  closed?: boolean;
  maxCount?: number;
  timeLimit?: number;
  near?: number;
  nearAlong?: number;
  cellSize?: number;
}

/** The closest approach of two segments (draw/intersections.js closestApproach). */
interface Approach { d: number; x: number; y: number; ta: number; tb: number }

// Globals the browser provides to the app.
interface Window { drawRegistry: any }
