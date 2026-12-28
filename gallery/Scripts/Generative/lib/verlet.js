/* gallery/Scripts/Generative/verlet.js
   ============================================================
   PARTICLES AND SPRINGS (VERLET INTEGRATION)
   ============================================================
   A shared helper, not a script of its own: the small core of a physics step, used by differentialMeshEngine.js
   for its pull-together force, together with repulsion.js for the push-apart force, so there is one copy of that logic.

   A particle has a place (x, y) and the place it had a step before (previousX, previousY), so its velocity is the
   difference of the two and is never stored; forces added to it (forceX, forceY); a mass; and a pinned flag that
   stops it moving. A spring joins two particles with a rest length and a strength. One step (stepParticles) does
   two things in order:
     1. every particle that is not pinned moves on by its velocity times friction (a number just under 1 that takes the speed
        off a little each step) plus its force divided by its mass; the force is then cleared;
     2. every spring moves both its ends toward its rest length, strength times the error of the length. The lighter
        end moves further: the share each end takes is the other's mass over the two masses' sum. A pinned end does not
        move and its partner takes all of it.
   A pinned particle's place is never changed.
   Pure and deterministic: the same particles, springs, forces and friction always give the same result; the springs are
   taken in the order given.

   particle(x, y, options)         a new particle; options: mass (1), pinned (false)
   spring(a, b, rest, strength)    a new spring between particles a and b; strength 0 to 1 (default 0.5)
   push(p, forceX, forceY)         adds a force to a particle for the next step
   stepParticles(particles, springs, friction)   one step, changing the particles in place (a particle is a small object that
                                   belongs to the caller; it is the caller's state)

   ATTRIBUTION
   -----------
   After the physics classes Particle and Spring in c2.js (https://github.com/ren-yuan/c2.js, the small physics module of that library):
   Verlet integration with a previous place, mass, a pinned flag and mass-weighted springs. Only a reading of that library's
   description of those classes was used as the idea; the code here is written independently and none of c2.js's code is copied.
   ============================================================ */


/* particle: a particle at (x, y), at rest. */
export function particle(x, y, options = {}) {
  const { mass = 1, pinned = false } = options;
  return { x, y, previousX: x, previousY: y, forceX: 0, forceY: 0, mass: mass > 0 ? mass : 1, pinned };
} // end particle


/* spring: a spring between two particles. */
export function spring(a, b, rest, strength = 0.5) {
  return { a, b, rest, strength };
} // end spring


/* push: add a force to a particle for the next step. */
export function push(p, forceX, forceY) {
  p.forceX += forceX;
  p.forceY += forceY;
} // end push


/* stepParticles: one step: the particles move on, then the springs pull. */
export function stepParticles(particles, springs, friction = 0.98) {
  for (const p of particles) {
    if (p.pinned) {
      p.previousX = p.x;
      p.previousY = p.y;
    } else {
      const nextX = p.x + (p.x - p.previousX) * friction + p.forceX / p.mass;
      const nextY = p.y + (p.y - p.previousY) * friction + p.forceY / p.mass;
      p.previousX = p.x;
      p.previousY = p.y;
      p.x = nextX;
      p.y = nextY;
    }
    p.forceX = 0;
    p.forceY = 0;
  }
  for (const s of springs) {
    const dx = s.b.x - s.a.x;
    const dy = s.b.y - s.a.y;
    const length = Math.hypot(dx, dy) || 1e-9;
    const correction = ((length - s.rest) / length) * s.strength;
    const aShare = s.a.pinned ? 0 : s.b.pinned ? 1 : s.b.mass / (s.a.mass + s.b.mass);
    const bShare = s.b.pinned ? 0 : s.a.pinned ? 1 : s.a.mass / (s.a.mass + s.b.mass);
    s.a.x += dx * correction * aShare;
    s.a.y += dy * correction * aShare;
    s.b.x -= dx * correction * bShare;
    s.b.y -= dy * correction * bShare;
  }
} // end stepParticles
