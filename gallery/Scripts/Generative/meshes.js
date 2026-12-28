/* gallery/Scripts/Generative/meshes.js
   ============================================================
   MESHES: a triangle mesh as plain data
   ============================================================
   A shared helper, not a script of its own, used by meshSketch.js, differentialMeshEngine.js and differentialMesh.js.
   (draw/connectors.js has mesh(rows), a grid of rows joined along and down; it has no triangles, no neighbours and
   no way to split an edge.) Nothing here draws: lines go through drawLine in the scripts that use it.

   A mesh is { vertices, triangles }: vertices are { x, y }, and each triangle is three vertex numbers [a, b, c]. Every
   function returns a new mesh; none changes the one it is given. The triangles of a mesh are all turned the same way, so that
   triangleArea is positive for each of them (a triangle turned inside out has a negative area, which is how a flipped
   triangle is noticed).

   FUNCTIONS
     triangleArea(mesh, t)          the signed area of triangle number t (positive for every triangle of a sound mesh)
     edgesOf(mesh)                  every edge once, as [i, j] with i < j, in a fixed order
     neighboursOf(mesh)             for each vertex, the vertices it shares an edge with, in ascending order
     boundaryLoop(mesh)             the vertex numbers round the outside, in order (an edge with only one triangle is on the boundary);
                                    the longest loop if there are several; [] for none
     gridMesh(rows, columns, width, height, left, top)   a regular grid, each cell cut into two triangles
     delaunayMesh(points)           the Delaunay triangulation of a set of points (Bowyer-Watson, written here)
     loopMesh(loop)                 the inside of a closed loop of points, by ear clipping
     splitEdge(mesh, i, j)          a vertex in the middle of the edge i-j, and the one or two triangles beside it split in two
     flipEdge(mesh, i, j)           the edge i-j between two triangles replaced by the other diagonal of their quadrilateral (the mesh
                                    is returned unchanged if the edge is on the boundary or the quadrilateral is not convex)
     movedVertex(mesh, i, x, y)     vertex i put at (x, y)

   ATTRIBUTION
   -----------
   The Delaunay builder is the Bowyer-Watson method, which is a known algorithm: add each point, remove the triangles whose circumcircle holds it,
   and join the hole's edge to the point. c2.js (https://github.com/ren-yuan/c2.js) has a Delaunay class of the same method, with a
   fixed very large super-triangle, which was read for the idea. Nothing is copied: the super-triangle here is sized from the points,
   triangles that touch it are dropped and the code and its tests are written independently. The Delaunay triangles are the dual of the Voronoi
   cells of draw/voronoiCells.js. The ear clipping and the grid are written independently.
   ============================================================ */


/* area2: twice the signed area of the triangle p, q, r. */
function area2(p, q, r) {
  return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
} // end area2


/* turnedRight: the triangle [a, b, c] turned so that its area is positive. */
function turnedRight(vertices, triangle) {
  const [a, b, c] = triangle;
  return area2(vertices[a], vertices[b], vertices[c]) < 0 ? [a, c, b] : [a, b, c];
} // end turnedRight


/* triangleArea: the signed area of triangle t. */
export function triangleArea(mesh, t) {
  const [a, b, c] = mesh.triangles[t];
  return area2(mesh.vertices[a], mesh.vertices[b], mesh.vertices[c]) / 2;
} // end triangleArea


/* edgeKey: a name for the edge between i and j that does not depend on which is first. */
function edgeKey(i, j) {
  return i < j ? i + "," + j : j + "," + i;
} // end edgeKey


/* edgesOf: every edge once, as [i, j] with i < j. */
export function edgesOf(mesh) {
  const seen = new Map();
  for (const [a, b, c] of mesh.triangles) {
    for (const [i, j] of [[a, b], [b, c], [c, a]]) {
      const key = edgeKey(i, j);
      if (!seen.has(key)) seen.set(key, i < j ? [i, j] : [j, i]);
    }
  }
  return [...seen.values()].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
} // end edgesOf


/* neighboursOf: for each vertex, the vertices it shares an edge with. */
export function neighboursOf(mesh) {
  const list = mesh.vertices.map(() => []);
  for (const [i, j] of edgesOf(mesh)) {
    list[i].push(j);
    list[j].push(i);
  }
  return list.map((neighbours) => neighbours.sort((p, q) => p - q));
} // end neighboursOf


/* boundaryLoop: the vertices round the outside, in order. */
export function boundaryLoop(mesh) {
  const counts = new Map();
  for (const [a, b, c] of mesh.triangles) {
    for (const [i, j] of [[a, b], [b, c], [c, a]]) counts.set(edgeKey(i, j), (counts.get(edgeKey(i, j)) || 0) + 1);
  }
  const next = new Map();
  for (const [a, b, c] of mesh.triangles) {
    for (const [i, j] of [[a, b], [b, c], [c, a]]) {
      if (counts.get(edgeKey(i, j)) === 1) next.set(i, j);
    }
  }
  const loops = [];
  const used = new Set();
  for (const start of [...next.keys()].sort((p, q) => p - q)) {
    if (used.has(start)) continue;
    const loop = [];
    let at = start;
    while (next.has(at) && !used.has(at)) {
      used.add(at);
      loop.push(at);
      at = next.get(at);
    }
    loops.push(loop);
  }
  loops.sort((p, q) => q.length - p.length);
  return loops.length ? loops[0] : [];
} // end boundaryLoop


/* gridMesh: rows by columns vertices, each cell two triangles. */
export function gridMesh(rows, columns, width, height, left = 0, top = 0) {
  const vertices = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      vertices.push({ x: left + (columns > 1 ? (width * c) / (columns - 1) : 0), y: top + (rows > 1 ? (height * r) / (rows - 1) : 0) });
    }
  }
  const triangles = [];
  for (let r = 0; r + 1 < rows; r++) {
    for (let c = 0; c + 1 < columns; c++) {
      const a = r * columns + c;
      const b = a + 1;
      const d = a + columns;
      const e = d + 1;
      triangles.push(turnedRight(vertices, [a, b, e]), turnedRight(vertices, [a, e, d]));
    }
  }
  return { vertices, triangles };
} // end gridMesh


/* inCircumcircle: whether point p is inside the circle through the triangle a, b, c. */
function inCircumcircle(a, b, c, p) {
  const orientation = area2(a, b, c) > 0 ? 1 : -1;
  const ax = a.x - p.x, ay = a.y - p.y;
  const bx = b.x - p.x, by = b.y - p.y;
  const cx = c.x - p.x, cy = c.y - p.y;
  const aa = ax * ax + ay * ay;
  const bb = bx * bx + by * by;
  const cc = cx * cx + cy * cy;
  const determinant = aa * (bx * cy - cx * by) - bb * (ax * cy - cx * ay) + cc * (ax * by - bx * ay);
  const biggest = aa * (Math.abs(bx * cy) + Math.abs(cx * by)) + bb * (Math.abs(ax * cy) + Math.abs(cx * ay)) + cc * (Math.abs(ax * by) + Math.abs(bx * ay));
  const noise = 1e-12 * biggest;       // a point on the circle gives roundoff, not zero: it counts as outside
  return determinant * orientation > noise;
} // end inCircumcircle


/* delaunayMesh: the Delaunay triangulation of the points (duplicate points are used once). */
export function delaunayMesh(points) {
  const vertices = [];
  const seen = new Set();
  for (const p of points) {
    const key = p.x + "," + p.y;
    if (seen.has(key)) continue;
    seen.add(key);
    vertices.push({ x: p.x, y: p.y });
  }
  const count = vertices.length;
  if (count < 3) return { vertices, triangles: [] };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const v of vertices) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
  }
  const span = Math.max(maxX - minX, maxY - minY, 1) * 1000;
  const middleX = (minX + maxX) / 2;
  const middleY = (minY + maxY) / 2;
  const all = [...vertices, { x: middleX - span, y: middleY - span }, { x: middleX + span, y: middleY - span }, { x: middleX, y: middleY + span }];
  let triangles = [turnedRight(all, [count, count + 1, count + 2])];

  for (let i = 0; i < count; i++) {
    const bad = [];
    const good = [];
    for (const t of triangles) (inCircumcircle(all[t[0]], all[t[1]], all[t[2]], all[i]) ? bad : good).push(t);
    const edgeCounts = new Map();
    for (const [a, b, c] of bad) {
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const key = edgeKey(p, q);
        edgeCounts.set(key, { edge: [p, q], n: (edgeCounts.get(key)?.n || 0) + 1 });
      }
    }
    triangles = good;
    for (const { edge, n } of edgeCounts.values()) {
      if (n === 1) triangles.push(turnedRight(all, [edge[0], edge[1], i]));
    }
  }
  triangles = triangles.filter((t) => t.every((v) => v < count));
  triangles = triangles.filter((t) => Math.abs(area2(all[t[0]], all[t[1]], all[t[2]])) > 1e-9);
  triangles.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
  return { vertices, triangles };
} // end delaunayMesh


/* insideTriangle: whether p is inside or on the triangle a, b, c (counter-clockwise: positive area). */
function insideTriangle(a, b, c, p) {
  return area2(a, b, p) >= 0 && area2(b, c, p) >= 0 && area2(c, a, p) >= 0;
} // end insideTriangle


/* loopMesh: the inside of a closed loop of points, by ear clipping. */
export function loopMesh(loop) {
  const vertices = loop.map((p) => ({ x: p.x, y: p.y }));
  let total = 0;
  for (let i = 0; i < vertices.length; i++) {
    const next = vertices[(i + 1) % vertices.length];
    total += vertices[i].x * next.y - next.x * vertices[i].y;
  }
  const remaining = vertices.map((_, i) => i);
  if (total < 0) remaining.reverse();
  const triangles = [];
  let guard = remaining.length * remaining.length;
  while (remaining.length > 3 && guard-- > 0) {
    let clipped = false;
    for (let k = 0; k < remaining.length; k++) {
      const a = remaining[(k + remaining.length - 1) % remaining.length];
      const b = remaining[k];
      const c = remaining[(k + 1) % remaining.length];
      if (area2(vertices[a], vertices[b], vertices[c]) <= 1e-12) continue;
      const blocked = remaining.some((v) => v !== a && v !== b && v !== c && insideTriangle(vertices[a], vertices[b], vertices[c], vertices[v]));
      if (blocked) continue;
      triangles.push([a, b, c]);
      remaining.splice(k, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (remaining.length === 3) triangles.push([remaining[0], remaining[1], remaining[2]]);
  return { vertices, triangles: triangles.map((t) => turnedRight(vertices, t)) };
} // end loopMesh


/* splitEdge: a vertex in the middle of the edge i-j, and the triangles beside it split in two. */
export function splitEdge(mesh, i, j) {
  const middle = mesh.vertices.length;
  const vertices = [...mesh.vertices, { x: (mesh.vertices[i].x + mesh.vertices[j].x) / 2, y: (mesh.vertices[i].y + mesh.vertices[j].y) / 2 }];
  const triangles = [];
  for (const t of mesh.triangles) {
    const at = (v) => t.indexOf(v);
    if (at(i) < 0 || at(j) < 0) {
      triangles.push(t);
      continue;
    }
    const other = t.find((v) => v !== i && v !== j);
    triangles.push(turnedRight(vertices, [i, middle, other]), turnedRight(vertices, [middle, j, other]));
  }
  return { vertices, triangles };
} // end splitEdge


/* flipEdge: the edge i-j replaced by the other diagonal of the quadrilateral of its two triangles. */
export function flipEdge(mesh, i, j) {
  const beside = mesh.triangles.map((t, n) => (t.includes(i) && t.includes(j) ? n : -1)).filter((n) => n >= 0);
  if (beside.length !== 2) return mesh;
  const p = mesh.triangles[beside[0]].find((v) => v !== i && v !== j);
  const q = mesh.triangles[beside[1]].find((v) => v !== i && v !== j);
  const V = mesh.vertices;
  // the new diagonal p-q must cross the old one: i and j on opposite sides of p-q, and p and q on opposite sides of i-j
  if (area2(V[p], V[q], V[i]) * area2(V[p], V[q], V[j]) >= 0) return mesh;
  if (area2(V[i], V[j], V[p]) * area2(V[i], V[j], V[q]) >= 0) return mesh;
  const triangles = mesh.triangles.filter((_, n) => !beside.includes(n));
  triangles.push(turnedRight(V, [p, q, i]), turnedRight(V, [p, q, j]));
  return { vertices: V, triangles };
} // end flipEdge


/* movedVertex: vertex i put at (x, y). */
export function movedVertex(mesh, i, x, y) {
  return { vertices: mesh.vertices.map((v, n) => (n === i ? { x, y } : v)), triangles: mesh.triangles };
} // end movedVertex
