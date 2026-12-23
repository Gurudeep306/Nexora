import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { at, cross, crossText, minus, paren, plane, pointOf, pointsOf, randomPoints, type Pt } from './plane'

/*
 * Geometry, part 1: vectors, the dot product, sorting by angle, orientation
 * and the convexity check.
 */

/* ───────────────────────── Dot product: ahead, beside or behind ───────────────────────── */

export const geoDot: Algorithm = {
  id: 'geo-dot',
  title: 'Dot product: ahead, beside or behind?',
  blurb: 'Stand at O facing D. For each point P, the sign of (D − O)·(P − O) says whether P is ahead of you, exactly beside you, or behind.',
  legend: { active: 'the point being tested', found: 'ahead (dot > 0)', dim: 'behind (dot < 0)' },
  inputs: [
    { name: 'o', label: 'You stand at O ("x y")', type: 'string', default: '3 3' },
    { name: 'd', label: 'Facing towards D ("x y")', type: 'string', default: '6 4' },
    { name: 'pts', label: 'Points to test ("x y", comma separated)', type: 'string', default: '5 0, 1 6, 0 1, 4 6, 6 1, 2 0' },
  ],
  random: () => {
    const o = `${rint(2, 4)} ${rint(2, 4)}`
    let d = o
    while (d === o) d = `${rint(0, 6)} ${rint(0, 6)}`
    const taken = new Set([o, d])
    const pts = randomPoints(8, 0, 6).split(', ').filter((p) => !taken.has(p)).slice(0, 5)
    return { o, d, pts: pts.join(', ') }
  },
  code: {
    pseudo: `
u ← D − O; ahead ← 0                       // @dir
for each point P
  v ← P − O
  s ← u.x·v.x + u.y·v.y                    // @dot
  if s > 0: P is ahead (ahead++); if s < 0: behind; else beside
return ahead                               // @done`,
    cpp: `
long long dot(Pt a, Pt b) { return a.x * b.x + a.y * b.y; }
Pt u = D - O;                                          // @dir
int ahead = 0;
for (Pt P : pts) {
    long long s = dot(u, P - O);                       // @dot
    if (s > 0) ahead++;            // s < 0: behind, s == 0: beside
}
return ahead;                                          // @done`,
    java: `
static long dot(long ax, long ay, long bx, long by) { return ax * bx + ay * by; }
long ux = D.x - O.x, uy = D.y - O.y;                   // @dir
int ahead = 0;
for (Pt P : pts) {
    long s = dot(ux, uy, P.x - O.x, P.y - O.y);        // @dot
    if (s > 0) ahead++;            // s < 0: behind, s == 0: beside
}
return ahead;                                          // @done`,
    python: `
ux, uy = D[0] - O[0], D[1] - O[1]               # @dir
ahead = 0
for P in pts:
    s = ux * (P[0] - O[0]) + uy * (P[1] - O[1]) # @dot
    if s > 0:                       # s < 0: behind, s == 0: beside
        ahead += 1
print(ahead)                                    # @done`,
    js: `
const ux = D.x - O.x, uy = D.y - O.y;                  // @dir
let ahead = 0;
for (const P of pts) {
  const s = ux * (P.x - O.x) + uy * (P.y - O.y);       // @dot
  if (s > 0) ahead++;              // s < 0: behind, s === 0: beside
}
console.log(ahead);                                    // @done`,
    c: `
long long ux = D.x - O.x, uy = D.y - O.y;              // @dir
int ahead = 0;
for (int i = 0; i < n; i++) {
    long long s = ux * (P[i].x - O.x) + uy * (P[i].y - O.y);  // @dot
    if (s > 0) ahead++;            /* s < 0: behind, s == 0: beside */
}
printf("%d\n", ahead);                                 // @done`,
  },
  run: ({ o, d, pts }) =>
    trace((t) => {
      const O = pointOf(o, 'O', 0, 8)
      const D = pointOf(d, 'D', 0, 8)
      if (O.x === D.x && O.y === D.y) throw new Error('D must differ from O, or there is no direction to face.')
      const P = pointsOf(pts, 'Points', { max: 6, lo: 0, hi: 8, names: 'ABCEFG' })
      for (const p of P) if ((p.x === O.x && p.y === O.y) || (p.x === D.x && p.y === D.y)) throw new Error(`(${p.x}, ${p.y}) is already O or D; pick another point.`)
      const all: Pt[] = [{ name: 'O', ...O }, { name: 'D', ...D }, ...P]
      const G = plane(t, 'P', all, 'the plane', [{ from: 'O', to: 'D' }], { directed: true })
      const ux = D.x - O.x
      const uy = D.y - O.y
      G.edgeRole('O', 'D', 'active')
      t.step('dir', `Face from O ${at(O)} towards D ${at(D)}: the direction is u = D − O = (${minus(ux)}, ${minus(uy)}).`, { ux, uy })
      let ahead = 0
      for (const p of P) {
        const vx = p.x - O.x
        const vy = p.y - O.y
        const s = ux * vx + uy * vy
        G.addEdge('O', p.name).edgeRole('O', p.name, 'active').role(p.name, 'active')
        const where = s > 0 ? 'ahead of you' : s < 0 ? 'behind you' : 'exactly beside you (at a right angle)'
        t.step('dot', `${p.name}: v = (${minus(vx)}, ${minus(vy)}). u·v = ${paren(ux)}·${paren(vx)} + ${paren(uy)}·${paren(vy)} = ${minus(s)}, so ${p.name} is ${where}.`, { vx, vy, s })
        G.removeEdge('O', p.name).role(p.name, s > 0 ? 'found' : s < 0 ? 'dim' : null).note(p.name, `${at(p)} · ${minus(s)}`)
        if (s > 0) ahead++
      }
      t.step('done', `${ahead} of ${P.length} points are ahead. The dot product never needed an angle or a square root: only its sign.`, { ahead })
    }),
}

/* ───────────────────────── Sorting points by angle ───────────────────────── */

/** 0 for the upper half (angle in [0°, 180°)), 1 for the lower half. */
const half = (p: { x: number; y: number }) => (p.y < 0 || (p.y === 0 && p.x < 0) ? 1 : 0)

export const geoPolarSort: Algorithm = {
  id: 'geo-polar-sort',
  title: 'Sorting points by angle, with no angles',
  blurb: 'Insertion sort around the origin. a goes before b if a lies in an earlier half-plane, or in the same half with cross(a, b) > 0 (b is counter-clockwise from a).',
  legend: { compare: 'being compared', found: 'in its place so far' },
  inputs: [{ name: 'pts', label: 'Points around the origin ("x y", comma separated)', type: 'string', default: '-2 -1, 3 1, -1 3, 2 -3, 1 2, -3 0' }],
  random: () => {
    const out = new Set<string>()
    while (out.size < 6) {
      const x = rint(-3, 3)
      const y = rint(-3, 3)
      if (x || y) out.add(`${x} ${y}`)
    }
    return { pts: [...out].join(', ') }
  },
  code: {
    pseudo: `
half(p) = 1 if p.y < 0 or (p.y = 0 and p.x < 0), else 0   // @half
before(a, b) = half(a) < half(b), or (same half and cross(a, b) > 0)
for i ← 1 .. n − 1
  j ← i
  while j > 0 and before(p[j], p[j − 1])       // @cmp
    swap p[j], p[j − 1]; j ← j − 1             // @swap
  // p[0..i] is in angle order                 @place
angle order done                               // @done`,
    cpp: `
int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0); }   // @half
bool before(Pt a, Pt b) {
    if (half(a) != half(b)) return half(a) < half(b);
    return a.x * b.y - a.y * b.x > 0;                 // @cmp
}
sort(p.begin(), p.end(), before);                    // @swap,place,done`,
    java: `
static int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0) ? 1 : 0; }   // @half
static int compare(Pt a, Pt b) {
    if (half(a) != half(b)) return half(a) - half(b);
    long c = a.x * b.y - a.y * b.x;                    // @cmp
    return c > 0 ? -1 : c < 0 ? 1 : 0;
}
Arrays.sort(p, Main::compare);                        // @swap,place,done`,
    python: `
from functools import cmp_to_key

def half(p):                                      # @half
    return 1 if p[1] < 0 or (p[1] == 0 and p[0] < 0) else 0

def compare(a, b):
    if half(a) != half(b):
        return half(a) - half(b)
    c = a[0] * b[1] - a[1] * b[0]                 # @cmp
    return -1 if c > 0 else (1 if c < 0 else 0)

p.sort(key=cmp_to_key(compare))                   # @swap,place,done`,
    js: `
const half = (p) => (p.y < 0 || (p.y === 0 && p.x < 0) ? 1 : 0);   // @half
function compare(a, b) {
  if (half(a) !== half(b)) return half(a) - half(b);
  const c = a.x * b.y - a.y * b.x;                     // @cmp
  return c > 0 ? -1 : c < 0 ? 1 : 0;
}
p.sort(compare);                                       // @swap,place,done`,
    c: `
int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0); }   // @half
int compare(const void *pa, const void *pb) {
    Pt a = *(const Pt *)pa, b = *(const Pt *)pb;
    if (half(a) != half(b)) return half(a) - half(b);
    long long c = a.x * b.y - a.y * b.x;               // @cmp
    return c > 0 ? -1 : c < 0 ? 1 : 0;
}
qsort(p, n, sizeof(Pt), compare);                      // @swap,place,done`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'Points', { min: 2, max: 7, lo: -4, hi: 4 })
      for (const p of P) if (p.x === 0 && p.y === 0) throw new Error('The origin itself has no angle; leave (0, 0) out.')
      const all: Pt[] = [{ name: 'O', x: 0, y: 0 }, ...P]
      const G = plane(t, 'P', all, 'points around O = (0, 0)', P.map((p) => ({ from: 'O', to: p.name })), { directed: true })
      const order = P.slice()
      const A = t.array('order', order.map((p) => p.name), { label: 'order so far' })
      t.step('half', `Sort ${P.length} points by the angle of O→P, counter-clockwise from the positive x-axis. Upper half first, then lower half.`)
      G.role(order[0].name, 'found')
      for (let i = 1; i < order.length; i++) {
        let j = i
        while (j > 0) {
          const a = order[j]
          const b = order[j - 1]
          G.role(a.name, 'compare').role(b.name, 'compare')
          A.ptr('j', j)
          let first: boolean
          let why: string
          if (half(a) !== half(b)) {
            first = half(a) < half(b)
            why = `${a.name} is in the ${half(a) ? 'lower' : 'upper'} half and ${b.name} in the ${half(b) ? 'lower' : 'upper'} half`
          } else {
            const c = a.x * b.y - a.y * b.x
            first = c > 0
            why = `same half; cross(${a.name}, ${b.name}) = ${crossText({ x: 0, y: 0 }, a, b)}${c > 0 ? ' > 0' : c < 0 ? ' < 0' : ''}`
          }
          t.step('cmp', `Does ${a.name} ${at(a)} come before ${b.name} ${at(b)}? ${why}, so ${first ? 'yes' : 'no'}.`, { i, j })
          if (!first) {
            G.role(a.name, 'found').role(b.name, 'found')
            break
          }
          order[j] = b
          order[j - 1] = a
          A.set(j, b.name)
          A.set(j - 1, a.name)
          G.role(a.name, 'found').role(b.name, 'found')
          t.step('swap', `${a.name} moves in front of ${b.name}.`, { i, j })
          j--
        }
        A.ptr('j', null)
        G.role(order[j].name, 'found')
        t.step('place', `The first ${i + 1} points are in angle order: ${order.slice(0, i + 1).map((p) => p.name).join(', ')}.`, { i })
      }
      A.ptr('j', null)
      t.step('done', `Sorted by angle: ${order.map((p) => p.name).join(' → ')}. Only signs of cross products were used: exact with whole numbers.`)
    }),
}

/* ───────────────────────── Orientation: left, right or straight ───────────────────────── */

export const geoOrient: Algorithm = {
  id: 'geo-orient',
  title: 'Orientation: does the path turn left or right?',
  blurb: 'Walk a path A → B → C → …. At each corner, cross(B − A, C − B) > 0 is a left (counter-clockwise) turn, < 0 a right turn, 0 straight on.',
  legend: { active: 'the corner', compare: 'the point before and the point after' },
  inputs: [{ name: 'pts', label: 'The path ("x y", comma separated)', type: 'string', default: '0 0, 3 1, 4 4, 6 5, 8 3, 6 2' }],
  random: () => ({ pts: randomPoints(rint(5, 6), 0, 7) }),
  code: {
    pseudo: `
for i ← 1 .. n − 2                             // @walk,done
  c ← cross(p[i] − p[i − 1], p[i + 1] − p[i])  // @turn
  c > 0: left turn; c < 0: right turn; c = 0: straight`,
    cpp: `
long long cross(Pt o, Pt a, Pt b) {               // (a − o) × (b − o)
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
for (int i = 1; i + 1 < n; i++) {   // @walk,done
    long long c = cross(p[i - 1], p[i], p[i + 1]);   // @turn
    // c > 0: left, c < 0: right, c == 0: straight
}`,
    java: `
static long cross(Pt o, Pt a, Pt b) {             // (a − o) × (b − o)
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
for (int i = 1; i + 1 < n; i++) {   // @walk,done
    long c = cross(p[i - 1], p[i], p[i + 1]);        // @turn
    // c > 0: left, c < 0: right, c == 0: straight
}`,
    python: `
def cross(o, a, b):                               # (a − o) × (b − o)
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

for i in range(1, n - 1):                         # @walk,done
    c = cross(p[i - 1], p[i], p[i + 1])           # @turn
    # c > 0: left, c < 0: right, c == 0: straight`,
    js: `
const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
for (let i = 1; i + 1 < n; i++) {   // @walk,done
  const c = cross(p[i - 1], p[i], p[i + 1]);         // @turn
  // c > 0: left, c < 0: right, c === 0: straight
}`,
    c: `
long long cross(Pt o, Pt a, Pt b) {               /* (a − o) × (b − o) */
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
for (int i = 1; i + 1 < n; i++) {   // @walk,done
    long long c = cross(p[i - 1], p[i], p[i + 1]);   // @turn
    /* c > 0: left, c < 0: right, c == 0: straight */
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'The path', { min: 3, max: 8, lo: 0, hi: 9 })
      const G = plane(t, 'P', P, 'the path', [], { directed: true })
      t.step('walk', `Walk ${P.map((p) => p.name).join(' → ')}. At each corner, ask which way the path bends.`)
      const turns: string[] = []
      for (let i = 1; i + 1 < P.length; i++) {
        const [a, b, c] = [P[i - 1], P[i], P[i + 1]]
        if (i === 1) G.addEdge(a.name, b.name)
        G.addEdge(b.name, c.name)
        G.clear().role(b.name, 'active').role(a.name, 'compare').role(c.name, 'compare').edgeRole(a.name, b.name, 'active').edgeRole(b.name, c.name, 'active')
        const ux = b.x - a.x
        const uy = b.y - a.y
        const vx = c.x - b.x
        const vy = c.y - b.y
        const v = ux * vy - uy * vx
        const word = v > 0 ? 'left' : v < 0 ? 'right' : 'straight'
        turns.push(word)
        t.step('turn', `At ${b.name}: (${b.name} − ${a.name}) × (${c.name} − ${b.name}) = ${paren(ux)}·${paren(vy)} − ${paren(uy)}·${paren(vx)} = ${minus(v)}, so the path turns ${v === 0 ? 'neither way: it goes straight on' : word}.`, { i, c: v })
        G.note(b.name, word)
      }
      G.clear()
      t.step('done', `Turns: ${turns.join(', ')}. One multiplication pair per corner decides it, with no angles.`)
    }),
}

/* ───────────────────────── Is a polygon convex? ───────────────────────── */

export const geoConvexCheck: Algorithm = {
  id: 'geo-convex-check',
  title: 'Is this polygon convex?',
  blurb: 'Go round the polygon. It is convex exactly when every corner turns the same way (straight corners do not count). The first corner that turns the other way is a dent.',
  legend: { active: 'the corner', compare: 'its neighbours', pivot: 'a dent', found: 'turns the same way' },
  inputs: [{ name: 'pts', label: 'Corners in order ("x y", comma separated)', type: 'string', default: '1 0, 5 0, 7 3, 4 2, 3 5, 0 3' }],
  random: () => {
    const shapes = ['1 0, 5 0, 7 3, 4 6, 0 4', '1 0, 5 0, 7 3, 4 2, 3 5, 0 3', '0 0, 6 0, 6 5, 3 2, 0 5', '2 0, 6 1, 7 5, 3 6, 0 3', '0 0, 3 0, 6 0, 6 4, 0 4']
    return { pts: shapes[rint(0, shapes.length - 1)] }
  },
  code: {
    pseudo: `
sign ← 0
for i ← 0 .. n − 1                                             // @start
  c ← cross(p[i] − p[i − 1], p[i + 1] − p[i])  (indices wrap)  // @turn
  if c ≠ 0
    if sign ≠ 0 and sign ≠ sign(c): not convex                // @dent
    sign ← sign(c)
convex                                                         // @convex`,
    cpp: `
bool convex(const vector<Pt>& p) {
    int n = p.size(), sign = 0;
    for (int i = 0; i < n; i++) {   // @start
        long long c = cross(p[(i + n - 1) % n], p[i], p[(i + 1) % n]);  // @turn
        if (c == 0) continue;
        int s = c > 0 ? 1 : -1;
        if (sign && s != sign) return false;                // @dent
        sign = s;
    }
    return true;                                            // @convex
}`,
    java: `
static boolean convex(Pt[] p) {
    int n = p.length, sign = 0;
    for (int i = 0; i < n; i++) {   // @start
        long c = cross(p[(i + n - 1) % n], p[i], p[(i + 1) % n]);      // @turn
        if (c == 0) continue;
        int s = c > 0 ? 1 : -1;
        if (sign != 0 && s != sign) return false;           // @dent
        sign = s;
    }
    return true;                                            // @convex
}`,
    python: `
def convex(p):
    n, sign = len(p), 0
    for i in range(n):                             # @start
        c = cross(p[i - 1], p[i], p[(i + 1) % n])  # @turn
        if c == 0:
            continue
        s = 1 if c > 0 else -1
        if sign and s != sign:
            return False                           # @dent
        sign = s
    return True                                    # @convex`,
    js: `
function convex(p) {
  const n = p.length;
  let sign = 0;
  for (let i = 0; i < n; i++) {   // @start
    const c = cross(p[(i + n - 1) % n], p[i], p[(i + 1) % n]);         // @turn
    if (c === 0) continue;
    const s = c > 0 ? 1 : -1;
    if (sign && s !== sign) return false;                   // @dent
    sign = s;
  }
  return true;                                              // @convex
}`,
    c: `
int convex(const Pt *p, int n) {
    int sign = 0;
    for (int i = 0; i < n; i++) {   // @start
        long long c = cross(p[(i + n - 1) % n], p[i], p[(i + 1) % n]);  // @turn
        if (c == 0) continue;
        int s = c > 0 ? 1 : -1;
        if (sign && s != sign) return 0;                    // @dent
        sign = s;
    }
    return 1;                                               // @convex
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'The polygon', { min: 3, max: 8, lo: 0, hi: 9 })
      const n = P.length
      const G = plane(t, 'P', P, 'the polygon', P.map((p, i) => ({ from: p.name, to: P[(i + 1) % n].name })), { directed: true })
      t.step('start', `Go round ${P.map((p) => p.name).join(' → ')} → ${P[0].name} and check the turn at every corner.`)
      let sign = 0
      const st: Record<string, 'found' | null> = {}
      for (let i = 0; i < n; i++) {
        const a = P[(i + n - 1) % n]
        const b = P[i]
        const c = P[(i + 1) % n]
        const v = cross(a, b, c)
        G.role(b.name, 'active').role(a.name, 'compare').role(c.name, 'compare')
        const word = v > 0 ? 'left' : v < 0 ? 'right' : 'straight'
        const turnText = `(${b.name} − ${a.name}) × (${c.name} − ${b.name}) = ${paren(b.x - a.x)}·${paren(c.y - b.y)} − ${paren(b.y - a.y)}·${paren(c.x - b.x)} = ${minus(v)}`
        t.step('turn', `At ${b.name}: ${turnText}, a ${word} turn${v === 0 ? ', which does not count' : sign ? ` (so far every turn is ${sign > 0 ? 'left' : 'right'})` : ''}.`, { i, c: v })
        G.role(a.name, st[a.name] ?? null).role(c.name, st[c.name] ?? null)
        if (v === 0) {
          G.role(b.name, null).note(b.name, 'straight')
          continue
        }
        const s = v > 0 ? 1 : -1
        if (sign && s !== sign) {
          G.role(b.name, 'pivot').note(b.name, 'dent')
          t.step('dent', `${b.name} turns ${word} but the earlier corners turn ${sign > 0 ? 'left' : 'right'}: a dent. The polygon is not convex.`, { i })
          return
        }
        sign = s
        st[b.name] = 'found'
        G.role(b.name, 'found').note(b.name, word)
      }
      t.step('convex', `Every corner turns ${sign > 0 ? 'left (counter-clockwise)' : 'right (clockwise)'}, so the polygon is convex.`)
    }),
}

export const algorithms1: Algorithm[] = [geoDot, geoPolarSort, geoOrient, geoConvexCheck]
