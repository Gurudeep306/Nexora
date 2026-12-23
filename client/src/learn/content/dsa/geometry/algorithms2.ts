import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { at, cross, minus, paren, plane, pointsOf, randomPoints, type Pt } from './plane'

/*
 * Geometry, part 2: segments that cross, where two lines meet, the
 * shoelace area and the point-in-polygon test.
 */

const side = (v: number) => (v > 0 ? 'left of' : v < 0 ? 'right of' : 'exactly on')
const sgn = (v: number) => (v > 0 ? 1 : v < 0 ? -1 : 0)
/** r lies inside the box spanned by p and q (used once r is known to be on the line pq). */
const inBox = (p: Pt, q: Pt, r: Pt) => Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y)

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
/** p / q as a reduced fraction "−3/4", or a whole number. */
const frac = (p: number, q: number) => {
  if (q < 0) {
    p = -p
    q = -q
  }
  const g = gcd(p, q) || 1
  return q / g === 1 ? minus(p / g) : `${minus(p / g)}/${q / g}`
}
const dec = (v: number) => (Number.isInteger(v) ? minus(v) : minus(Math.round(v * 100) / 100))

/* ───────────────────────── Do two segments cross? ───────────────────────── */

export const geoSeg: Algorithm = {
  id: 'geo-seg',
  title: 'Do two segments cross?',
  blurb: 'AB and CD cross when C and D lie on different sides of line AB and A and B lie on different sides of line CD. A zero means a point lies on the other line: then a box check decides.',
  legend: { active: 'the point being placed', compare: 'the line it is measured against', found: 'where they meet' },
  inputs: [{ name: 'pts', label: 'A, B, C, D ("x y", comma separated): segments AB and CD', type: 'string', default: '0 1, 6 4, 1 5, 5 0' }],
  random: () => {
    const kinds = ['0 1, 6 4, 1 5, 5 0', '0 0, 6 3, 2 3, 5 5', '0 0, 4 4, 4 4, 7 1', '0 0, 6 0, 2 0, 8 0', '0 2, 6 2, 3 0, 3 2', '1 1, 3 3, 4 4, 6 6']
    if (rint(0, 1)) return { pts: kinds[rint(0, kinds.length - 1)] }
    return { pts: randomPoints(4, 0, 6) }
  },
  code: {
    pseudo: `
d1 ← cross(A, B, C); d2 ← cross(A, B, D)       // @side
d3 ← cross(C, D, A); d4 ← cross(C, D, B)
if sign(d1) · sign(d2) < 0 and sign(d3) · sign(d4) < 0: they cross   // @proper
if d1 = 0 and C in box(A, B) (same for d2, d3, d4): they touch        // @onseg
otherwise they are apart                                              // @apart`,
    cpp: `
int sgn(long long v) { return (v > 0) - (v < 0); }
bool inBox(Pt p, Pt q, Pt r) {
    return min(p.x, q.x) <= r.x && r.x <= max(p.x, q.x) && min(p.y, q.y) <= r.y && r.y <= max(p.y, q.y);
}
bool intersect(Pt A, Pt B, Pt C, Pt D) {
    int d1 = sgn(cross(A, B, C)), d2 = sgn(cross(A, B, D));   // @side
    int d3 = sgn(cross(C, D, A)), d4 = sgn(cross(C, D, B));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;              // @proper
    if ((d1 == 0 && inBox(A, B, C)) || (d2 == 0 && inBox(A, B, D)) ||
        (d3 == 0 && inBox(C, D, A)) || (d4 == 0 && inBox(C, D, B))) return true;   // @onseg
    return false;                                            // @apart
}`,
    java: `
static int sgn(long v) { return Long.signum(v); }
static boolean inBox(Pt p, Pt q, Pt r) {
    return Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y);
}
static boolean intersect(Pt A, Pt B, Pt C, Pt D) {
    int d1 = sgn(cross(A, B, C)), d2 = sgn(cross(A, B, D));   // @side
    int d3 = sgn(cross(C, D, A)), d4 = sgn(cross(C, D, B));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;              // @proper
    if ((d1 == 0 && inBox(A, B, C)) || (d2 == 0 && inBox(A, B, D)) ||
        (d3 == 0 && inBox(C, D, A)) || (d4 == 0 && inBox(C, D, B))) return true;   // @onseg
    return false;                                            // @apart
}`,
    python: `
def sgn(v):
    return (v > 0) - (v < 0)

def in_box(p, q, r):
    return min(p[0], q[0]) <= r[0] <= max(p[0], q[0]) and min(p[1], q[1]) <= r[1] <= max(p[1], q[1])

def intersect(A, B, C, D):
    d1, d2 = sgn(cross(A, B, C)), sgn(cross(A, B, D))   # @side
    d3, d4 = sgn(cross(C, D, A)), sgn(cross(C, D, B))
    if d1 * d2 < 0 and d3 * d4 < 0:
        return True                                     # @proper
    return ((d1 == 0 and in_box(A, B, C)) or (d2 == 0 and in_box(A, B, D)) or
            (d3 == 0 and in_box(C, D, A)) or (d4 == 0 and in_box(C, D, B)))   # @onseg,apart`,
    js: `
const sgn = (v) => (v > 0) - (v < 0);
const inBox = (p, q, r) =>
  Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y);
function intersect(A, B, C, D) {
  const d1 = sgn(cross(A, B, C)), d2 = sgn(cross(A, B, D));   // @side
  const d3 = sgn(cross(C, D, A)), d4 = sgn(cross(C, D, B));
  if (d1 * d2 < 0 && d3 * d4 < 0) return true;                // @proper
  if ((d1 === 0 && inBox(A, B, C)) || (d2 === 0 && inBox(A, B, D)) ||
      (d3 === 0 && inBox(C, D, A)) || (d4 === 0 && inBox(C, D, B))) return true;   // @onseg
  return false;                                              // @apart
}`,
    c: `
int sgn(long long v) { return (v > 0) - (v < 0); }
int in_box(Pt p, Pt q, Pt r) {
    return (p.x < q.x ? p.x : q.x) <= r.x && r.x <= (p.x > q.x ? p.x : q.x) &&
           (p.y < q.y ? p.y : q.y) <= r.y && r.y <= (p.y > q.y ? p.y : q.y);
}
int intersect(Pt A, Pt B, Pt C, Pt D) {
    int d1 = sgn(cross(A, B, C)), d2 = sgn(cross(A, B, D));   // @side
    int d3 = sgn(cross(C, D, A)), d4 = sgn(cross(C, D, B));
    if (d1 * d2 < 0 && d3 * d4 < 0) return 1;                 // @proper
    if ((d1 == 0 && in_box(A, B, C)) || (d2 == 0 && in_box(A, B, D)) ||
        (d3 == 0 && in_box(C, D, A)) || (d4 == 0 && in_box(C, D, B))) return 1;    // @onseg
    return 0;                                                // @apart
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'A, B, C, D', { min: 4, max: 4, lo: 0, hi: 8, repeats: true })
      const [A, B, C, D] = P
      if (A.x === B.x && A.y === B.y) throw new Error('A and B are the same point, so AB is not a segment.')
      if (C.x === D.x && C.y === D.y) throw new Error('C and D are the same point, so CD is not a segment.')
      // Points that share a spot are drawn once, named "B=C".
      const groups = new Map<string, Pt[]>()
      for (const p of P) groups.set(`${p.x},${p.y}`, [...(groups.get(`${p.x},${p.y}`) ?? []), p])
      const drawn: Pt[] = []
      const nameOf: Record<string, string> = {}
      for (const g of groups.values()) {
        const name = g.map((p) => p.name).join('=')
        drawn.push({ name, x: g[0].x, y: g[0].y })
        for (const p of g) nameOf[p.name] = name
      }
      const N = (p: Pt) => nameOf[p.name]
      const G = plane(t, 'P', drawn, 'segments AB and CD', [{ from: N(A), to: N(B) }, { from: N(C), to: N(D) }])
      const ds: number[] = []
      const checks: [Pt, Pt, Pt][] = [[A, B, C], [A, B, D], [C, D, A], [C, D, B]]
      for (const [p, q, r] of checks) {
        const v = cross(p, q, r)
        ds.push(v)
        G.clear().role(N(p), 'compare').role(N(q), 'compare').role(N(r), 'active').edgeRole(N(p), N(q), 'active')
        t.step('side', `Where is ${r.name} ${at(r)} from line ${p.name}${q.name}? cross(${p.name}, ${q.name}, ${r.name}) = ${paren(q.x - p.x)}·${paren(r.y - p.y)} − ${paren(q.y - p.y)}·${paren(r.x - p.x)} = ${minus(v)}: ${r.name} is ${side(v)} the line.`, { d: v })
      }
      G.clear()
      const [d1, d2, d3, d4] = ds.map(sgn)
      if (d1 * d2 < 0 && d3 * d4 < 0) {
        G.edgeRole(N(A), N(B), 'found').edgeRole(N(C), N(D), 'found')
        t.step('proper', 'C and D are on opposite sides of AB, and A and B on opposite sides of CD: the segments cross at one inner point.')
        return
      }
      for (let k = 0; k < 4; k++) {
        const [p, q, r] = checks[k]
        if (ds[k] === 0 && inBox(p, q, r)) {
          G.role(N(r), 'found').edgeRole(N(p), N(q), 'found')
          t.step('onseg', `${r.name} is on line ${p.name}${q.name} and inside the box from ${p.name} to ${q.name}, so ${r.name} lies on segment ${p.name}${q.name}: the segments touch.`)
          return
        }
      }
      const why =
        d1 * d2 > 0
          ? `C and D are both ${d1 > 0 ? 'left' : 'right'} of AB`
          : d3 * d4 > 0
            ? `A and B are both ${d3 > 0 ? 'left' : 'right'} of CD`
            : ds.every((v) => v === 0)
              ? 'All four points lie on one line, but no end of one segment lies inside the other'
              : 'The end that lies on the other line falls outside that segment'
      t.step('apart', `${why}, so the segments do not meet.`)
    }),
}

/* ───────────────────────── Where do two lines meet? ───────────────────────── */

export const geoLineMeet: Algorithm = {
  id: 'geo-line-meet',
  title: 'Where do two lines meet?',
  blurb: 'Walk from A towards B: X = A + t·(B − A). X is on line CD when cross(X − C, D − C) = 0, which gives t = cross(C − A, D − C) / cross(B − A, D − C).',
  legend: { found: 'the meeting point', active: 'the direction being used' },
  inputs: [{ name: 'pts', label: 'A, B on the first line and C, D on the second ("x y", comma separated)', type: 'string', default: '0 1, 6 4, 1 5, 5 0' }],
  random: () => {
    if (!rint(0, 4)) return { pts: '0 0, 4 2, 0 3, 2 4' }
    return { pts: randomPoints(4, 0, 6) }
  },
  code: {
    pseudo: `
den ← cross(B − A, D − C)                       // @den
if den = 0: the lines are parallel (or the same line)   // @parallel
num ← cross(C − A, D − C)                       // @num
t ← num / den;  X ← A + t·(B − A)              // @meet
u ← cross(C − A, B − A) / den;  X is on both segments when 0 ≤ t ≤ 1 and 0 ≤ u ≤ 1   // @both`,
    cpp: `
long long cr(long long ax, long long ay, long long bx, long long by) { return ax * by - ay * bx; }
// false when the lines are parallel
bool meet(Pt A, Pt B, Pt C, Pt D, double& x, double& y) {
    long long den = cr(B.x - A.x, B.y - A.y, D.x - C.x, D.y - C.y);   // @den
    if (den == 0) return false;                                        // @parallel
    long long num = cr(C.x - A.x, C.y - A.y, D.x - C.x, D.y - C.y);   // @num
    double t = (double)num / den;
    x = A.x + t * (B.x - A.x); y = A.y + t * (B.y - A.y);             // @meet
    // on both segments when 0 <= t <= 1 and 0 <= u <= 1, u = cross(C - A, B - A) / den   @both
    return true;
}`,
    java: `
static long cr(long ax, long ay, long bx, long by) { return ax * by - ay * bx; }
// null when the lines are parallel
static double[] meet(Pt A, Pt B, Pt C, Pt D) {
    long den = cr(B.x - A.x, B.y - A.y, D.x - C.x, D.y - C.y);        // @den
    if (den == 0) return null;                                         // @parallel
    long num = cr(C.x - A.x, C.y - A.y, D.x - C.x, D.y - C.y);        // @num
    double t = (double) num / den;
    // on both segments when 0 <= t <= 1 and 0 <= u <= 1, u = cross(C - A, B - A) / den   @both
    return new double[] { A.x + t * (B.x - A.x), A.y + t * (B.y - A.y) };   // @meet
}`,
    python: `
def cr(ax, ay, bx, by):
    return ax * by - ay * bx

def meet(A, B, C, D):                       # None when the lines are parallel
    den = cr(B[0] - A[0], B[1] - A[1], D[0] - C[0], D[1] - C[1])   # @den
    if den == 0:
        return None                                                # @parallel
    num = cr(C[0] - A[0], C[1] - A[1], D[0] - C[0], D[1] - C[1])   # @num
    t = num / den
    # on both segments when 0 <= t <= 1 and 0 <= u <= 1, u = cross(C - A, B - A) / den   @both
    return (A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]))    # @meet`,
    js: `
const cr = (ax, ay, bx, by) => ax * by - ay * bx;
function meet(A, B, C, D) {                     // null when the lines are parallel
  const den = cr(B.x - A.x, B.y - A.y, D.x - C.x, D.y - C.y);     // @den
  if (den === 0) return null;                                       // @parallel
  const num = cr(C.x - A.x, C.y - A.y, D.x - C.x, D.y - C.y);     // @num
  const t = num / den;
  // on both segments when 0 <= t <= 1 and 0 <= u <= 1, u = cross(C - A, B - A) / den   @both
  return { x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y) };   // @meet
}`,
    c: `
long long cr(long long ax, long long ay, long long bx, long long by) { return ax * by - ay * bx; }
/* 0 when the lines are parallel */
int meet(Pt A, Pt B, Pt C, Pt D, double *x, double *y) {
    long long den = cr(B.x - A.x, B.y - A.y, D.x - C.x, D.y - C.y);   // @den
    if (den == 0) return 0;                                            // @parallel
    long long num = cr(C.x - A.x, C.y - A.y, D.x - C.x, D.y - C.y);   // @num
    double t = (double)num / den;
    *x = A.x + t * (B.x - A.x); *y = A.y + t * (B.y - A.y);           // @meet
    // on both segments when 0 <= t <= 1 and 0 <= u <= 1, u = cross(C - A, B - A) / den   @both
    return 1;
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'A, B, C, D', { min: 4, max: 4, lo: 0, hi: 8 })
      const [A, B, C, D] = P
      const G = plane(t, 'P', P, 'line AB and line CD', [{ from: 'A', to: 'B' }, { from: 'C', to: 'D' }], { directed: true })
      const bx = B.x - A.x
      const by = B.y - A.y
      const ex = D.x - C.x
      const ey = D.y - C.y
      const den = bx * ey - by * ex
      G.edgeRole('A', 'B', 'active').edgeRole('C', 'D', 'active')
      t.step('den', `den = cross(B − A, D − C) = ${paren(bx)}·${paren(ey)} − ${paren(by)}·${paren(ex)} = ${minus(den)}.${den === 0 ? '' : ' Not zero, so the directions differ and the lines meet once.'}`, { den })
      if (den === 0) {
        const same = cross(A, B, C) === 0
        t.step('parallel', same ? 'den = 0 and C is on line AB: it is the same line, so they share every point.' : 'den = 0: the two directions are parallel and C is off line AB, so the lines never meet.')
        return
      }
      const cx = C.x - A.x
      const cy = C.y - A.y
      const num = cx * ey - cy * ex
      G.edgeRole('A', 'B', null)
      t.step('num', `num = cross(C − A, D − C) = ${paren(cx)}·${paren(ey)} − ${paren(cy)}·${paren(ex)} = ${minus(num)}, so t = num / den = ${frac(num, den)}.`, { num, den })
      const tv = num / den
      const x = A.x + tv * bx
      const y = A.y + tv * by
      G.edgeRole('C', 'D', null)
      const twin = P.find((p) => Math.abs(p.x - x) < 1e-9 && Math.abs(p.y - y) < 1e-9)
      if (twin) G.role(twin.name, 'found')
      else if (Math.abs(x) <= 16 && Math.abs(y) <= 16) G.addNode({ id: 'X', x: x * 22, y: -y * 22, note: `(${dec(x)}, ${dec(y)})` }).role('X', 'found')
      const where = tv >= 0 && tv <= 1 ? 'between A and B' : tv < 0 ? 'behind A' : 'beyond B'
      t.step('meet', `X = A + t·(B − A) = (${A.x} + ${frac(num, den)}·${paren(bx)}, ${A.y} + ${frac(num, den)}·${paren(by)}) = (${dec(x)}, ${dec(y)}). t = ${frac(num, den)} puts X ${where}${twin ? `: X is ${twin.name} itself` : Math.abs(x) > 16 || Math.abs(y) > 16 ? ', far off the picture' : ''}.`, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) })
      const un = cx * by - cy * bx
      const uv = un / den
      const onAB = tv >= 0 && tv <= 1
      const onCD = uv >= 0 && uv <= 1
      if (twin || Math.abs(x) <= 16 && Math.abs(y) <= 16) G.role(twin ? twin.name : 'X', onAB && onCD ? 'found' : 'removed')
      t.step('both', `u = cross(C − A, B − A) / den = ${frac(un, den)}, so X is ${onCD ? 'between C and D' : uv < 0 ? 'behind C' : 'beyond D'}. ${onAB && onCD ? 'With 0 ≤ t ≤ 1 and 0 ≤ u ≤ 1, the segments AB and CD meet at X too.' : 'The lines meet at X, but the segments AB and CD do not: X is off ' + (onAB ? 'CD' : onCD ? 'AB' : 'both') + '.'}`, { t: Number(tv.toFixed(2)), u: Number(uv.toFixed(2)) })
    }),
}

/* ───────────────────────── Shoelace area ───────────────────────── */

export const geoShoelace: Algorithm = {
  id: 'geo-shoelace',
  title: 'Shoelace formula: the area of any polygon',
  blurb: 'Add x_i·y_(i+1) − x_(i+1)·y_i over every edge. Half the total is the area; its sign says whether the corners go counter-clockwise (+) or clockwise (−).',
  legend: { active: 'the edge’s first corner', compare: 'its second corner', found: 'term added' },
  inputs: [{ name: 'pts', label: 'Corners in order ("x y", comma separated)', type: 'string', default: '1 0, 6 1, 5 5, 2 4, 0 2' }],
  random: () => {
    const shapes = ['1 0, 6 1, 5 5, 2 4, 0 2', '0 0, 4 0, 4 3', '0 0, 0 4, 5 4, 5 0', '1 1, 6 0, 7 4, 3 2, 1 5', '0 0, 6 0, 6 2, 2 2, 2 5, 0 5']
    return { pts: shapes[rint(0, shapes.length - 1)] }
  },
  code: {
    pseudo: `
s ← 0
for i ← 0 .. n − 1
  j ← (i + 1) mod n
  s ← s + x[i]·y[j] − x[j]·y[i]             // @term
area ← |s| / 2   (s > 0: counter-clockwise) // @area`,
    cpp: `
long long twiceArea(const vector<Pt>& p) {
    long long s = 0;
    int n = p.size();
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        s += p[i].x * p[j].y - p[j].x * p[i].y;        // @term
    }
    return s;              // area = |s| / 2; s > 0: counter-clockwise   @area
}`,
    java: `
static long twiceArea(Pt[] p) {
    long s = 0;
    int n = p.length;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        s += p[i].x * p[j].y - p[j].x * p[i].y;        // @term
    }
    return s;              // area = |s| / 2; s > 0: counter-clockwise   @area
}`,
    python: `
def twice_area(p):
    s, n = 0, len(p)
    for i in range(n):
        j = (i + 1) % n
        s += p[i][0] * p[j][1] - p[j][0] * p[i][1]   # @term
    return s               # area = |s| / 2; s > 0: counter-clockwise   @area`,
    js: `
function twiceArea(p) {
  let s = 0;
  const n = p.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += p[i].x * p[j].y - p[j].x * p[i].y;            // @term
  }
  return s;                // area = |s| / 2; s > 0: counter-clockwise   @area
}`,
    c: `
long long twice_area(const Pt *p, int n) {
    long long s = 0;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        s += p[i].x * p[j].y - p[j].x * p[i].y;        // @term
    }
    return s;              // area = |s| / 2; s > 0: counter-clockwise   @area
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'The polygon', { min: 3, max: 8, lo: 0, hi: 9 })
      const n = P.length
      const G = plane(t, 'P', P, 'the polygon', P.map((p, i) => ({ from: p.name, to: P[(i + 1) % n].name })), { directed: true })
      const terms: (number | string)[] = P.map(() => '·')
      const T = t.array('terms', terms.slice(), { label: 'term of each edge' })
      let s = 0
      for (let i = 0; i < n; i++) {
        const a = P[i]
        const b = P[(i + 1) % n]
        const v = a.x * b.y - b.x * a.y
        s += v
        T.set(i, v)
        T.clear().role(i, 'found')
        G.clear().role(a.name, 'active').role(b.name, 'compare').edgeRole(a.name, b.name, 'active')
        t.step('term', `Edge ${a.name}${b.name}: ${a.x}·${b.y} − ${b.x}·${a.y} = ${minus(v)}. Running sum ${minus(s)}.`, { i, s })
      }
      G.clear()
      T.clear()
      const area = Math.abs(s) / 2
      t.step('area', `Sum = ${minus(s)}, so the area is |${minus(s)}| / 2 = ${area}. The sum is ${s > 0 ? 'positive: the corners go counter-clockwise' : s < 0 ? 'negative: the corners go clockwise' : 'zero: the points are all on one line'}.`, { s, area })
    }),
}

/* ───────────────────────── Point in polygon ───────────────────────── */

export const geoPip: Algorithm = {
  id: 'geo-pip',
  title: 'Point in polygon: cast a ray',
  blurb: 'Shoot a ray from Q to the right and count the edges it crosses. Odd means inside, even means outside. An edge counts only if it spans Q’s height (one end above, the other not).',
  legend: { active: 'the edge’s first end', compare: 'the edge’s second end', found: 'crossed by the ray' },
  inputs: [
    { name: 'pts', label: 'Polygon corners in order ("x y", comma separated)', type: 'string', default: '0 0, 7 1, 5 4, 7 7, 2 5, 1 3' },
    { name: 'q', label: 'The point Q ("x y")', type: 'string', default: '3 3' },
  ],
  random: () => {
    const shapes = ['0 0, 7 1, 5 4, 7 7, 2 5, 1 3', '0 0, 6 0, 6 6, 0 6', '1 0, 7 2, 4 7, 0 4', '0 0, 8 0, 8 6, 4 2, 0 6']
    const pts = shapes[rint(0, shapes.length - 1)]
    let q = ''
    do q = `${rint(1, 6)} ${rint(1, 5)}`
    while (pts.split(', ').includes(q))
    return { pts, q }
  },
  code: {
    pseudo: `
inside ← false
for each edge (a, b)
  if Q is on segment ab: on the boundary                   // @boundary
  if (a.y > Q.y) ≠ (b.y > Q.y)                              // spans Q's height   @miss
    if the edge meets the ray right of Q: inside ← not inside   // @hit
answer: inside or outside                                   // @answer`,
    cpp: `
// 2: on the boundary, 1: inside, 0: outside
int locate(const vector<Pt>& p, Pt q) {
    int n = p.size();
    bool in = false;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long long c = cross(a, b, q);
        if (c == 0 && inBox(a, b, q)) return 2;                  // @boundary
        if ((a.y > q.y) != (b.y > q.y) && (c > 0) == (b.y > a.y))   // @miss
            in = !in;                                            // @hit
    }
    return in;                                                   // @answer
}`,
    java: `
// 2: on the boundary, 1: inside, 0: outside
static int locate(Pt[] p, Pt q) {
    int n = p.length;
    boolean in = false;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long c = cross(a, b, q);
        if (c == 0 && inBox(a, b, q)) return 2;                  // @boundary
        if ((a.y > q.y) != (b.y > q.y) && (c > 0) == (b.y > a.y))   // @miss
            in = !in;                                            // @hit
    }
    return in ? 1 : 0;                                           // @answer
}`,
    python: `
def locate(p, q):                       # 2: boundary, 1: inside, 0: outside
    n, inside = len(p), False
    for i in range(n):
        a, b = p[i], p[(i + 1) % n]
        c = cross(a, b, q)
        if c == 0 and in_box(a, b, q):
            return 2                                             # @boundary
        if (a[1] > q[1]) != (b[1] > q[1]) and (c > 0) == (b[1] > a[1]):   # @miss
            inside = not inside                                  # @hit
    return int(inside)                                           # @answer`,
    js: `
function locate(p, q) {                 // 2: boundary, 1: inside, 0: outside
  const n = p.length;
  let inside = false;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    const c = cross(a, b, q);
    if (c === 0 && inBox(a, b, q)) return 2;                     // @boundary
    if ((a.y > q.y) !== (b.y > q.y) && (c > 0) === (b.y > a.y))   // @miss
      inside = !inside;                                          // @hit
  }
  return inside ? 1 : 0;                                         // @answer
}`,
    c: `
/* 2: on the boundary, 1: inside, 0: outside */
int locate(const Pt *p, int n, Pt q) {
    int in = 0;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long long c = cross(a, b, q);
        if (c == 0 && in_box(a, b, q)) return 2;                 // @boundary
        if ((a.y > q.y) != (b.y > q.y) && (c > 0) == (b.y > a.y))   // @miss
            in = !in;                                            // @hit
    }
    return in;                                                   // @answer
}`,
  },
  run: ({ pts, q }) =>
    trace((t) => {
      const P = pointsOf(pts, 'The polygon', { min: 3, max: 8, lo: 0, hi: 9 })
      const Q = pointsOf(q, 'Q', { max: 1, lo: 0, hi: 9 })[0]
      if (P.some((p) => p.x === Q.x && p.y === Q.y)) throw new Error('Q is a corner of the polygon; pick a point that is not a corner.')
      const n = P.length
      const maxX = Math.max(...P.map((p) => p.x)) + 1
      const all: Pt[] = [...P, { name: 'Q', x: Q.x, y: Q.y }, { name: 'R', x: maxX, y: Q.y }]
      const G = plane(t, 'P', all, 'the polygon and the ray from Q', [...P.map((p, i) => ({ from: p.name, to: P[(i + 1) % n].name })), { from: 'Q', to: 'R' }], { directed: true })
      G.note('R', 'ray →')
      let inside = false
      let hits = 0
      const crossed: [string, string][] = []
      for (let i = 0; i < n; i++) {
        const a = P[i]
        const b = P[(i + 1) % n]
        const c = cross(a, b, Q)
        G.clear().role(a.name, 'active').role(b.name, 'compare').edgeRole(a.name, b.name, 'active')
        for (const [u, v] of crossed) G.edgeRole(u, v, 'found')
        if (c === 0 && inBox(a, b, Q)) {
          t.step('boundary', `Q ${at(Q)} lies on edge ${a.name}${b.name} itself: it is on the boundary.`, { i })
          return
        }
        const spans = a.y > Q.y !== b.y > Q.y
        if (!spans) {
          const level = a.y === Q.y || b.y === Q.y ? ' (an end at exactly that height counts as not above)' : ''
          t.step('miss', `Edge ${a.name}${b.name} has its ends at heights ${a.y} and ${b.y}: ${a.y > Q.y ? 'both are' : 'neither is'} above Q’s height ${Q.y}${level}. It does not span the ray’s height, so the ray misses it.`, { i, hits })
          continue
        }
        const right = c > 0 === b.y > a.y
        if (!right) {
          t.step('miss', `Edge ${a.name}${b.name} spans height ${Q.y}, but it passes to the left of Q (cross(${a.name}, ${b.name}, Q) = ${minus(c)}), so the ray going right misses it.`, { i, hits })
          continue
        }
        hits++
        inside = !inside
        crossed.push([a.name, b.name])
        G.edgeRole(a.name, b.name, 'found')
        t.step('hit', `Edge ${a.name}${b.name} spans height ${Q.y} and passes to the right of Q (cross = ${minus(c)}): the ray crosses it. Crossings: ${hits}.`, { i, hits })
      }
      G.clear()
      for (const [u, v] of crossed) G.edgeRole(u, v, 'found')
      t.step('answer', `${hits} crossing${hits === 1 ? '' : 's'}: ${hits % 2 ? 'odd, so Q is inside' : 'even, so Q is outside'}.`, { hits })
    }),
}

export const algorithms2: Algorithm[] = [geoSeg, geoLineMeet, geoShoelace, geoPip]
