import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { at, cross, minus, plane, pointsOf, randomPoints, sq, type Pt } from './plane'

/*
 * Geometry, part 3: convex hulls (monotone chain and gift wrapping), the
 * closest pair by divide and conquer, and the farthest pair by rotating
 * calipers.
 */

const byXY = (a: Pt, b: Pt) => a.x - b.x || a.y - b.y
const root = (d2: number) => {
  const r = Math.sqrt(d2)
  return Number.isInteger(r) ? String(r) : `√${d2} ≈ ${r.toFixed(2)}`
}

/** Andrew's monotone chain, counter-clockwise, collinear points left out. */
export function hullOf(pts: Pt[]): Pt[] {
  const p = pts.slice().sort(byXY)
  if (p.length < 3) return p
  const h: Pt[] = []
  for (const q of p) {
    while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop()
    h.push(q)
  }
  const lower = h.length + 1
  for (let i = p.length - 2; i >= 0; i--) {
    while (h.length >= lower && cross(h[h.length - 2], h[h.length - 1], p[i]) <= 0) h.pop()
    h.push(p[i])
  }
  h.pop()
  return h
}

/* ───────────────────────── Monotone chain ───────────────────────── */

export const geoMonotone: Algorithm = {
  id: 'geo-monotone',
  title: 'Convex hull: Andrew’s monotone chain',
  blurb: 'Sort by x. Walk left to right keeping a chain that only turns left; a point that makes a right turn (or goes straight) pops the chain’s last point. Then walk back for the upper half.',
  legend: { active: 'the new point', compare: 'the chain’s last two points', removed: 'popped: it makes a dent', found: 'on the hull' },
  inputs: [{ name: 'pts', label: 'Points ("x y", comma separated)', type: 'string', default: '0 1, 2 0, 3 3, 5 1, 6 4, 4 5, 1 4, 3 2' }],
  random: () => ({ pts: randomPoints(rint(6, 8), 0, 7) }),
  code: {
    pseudo: `
sort points by x, then y                                    // @sort
for each p (then again, right to left, for the upper half)  // @upper
  while chain has ≥ 2 points and cross(h[−2], h[−1], p) ≤ 0
    pop h[−1]                                               // @pop
  push p                                                    // @push
the chain without its last point is the hull                // @done`,
    cpp: `
vector<Pt> hull(vector<Pt> p) {
    sort(p.begin(), p.end());                                       // @sort
    int n = p.size(), k = 0;
    if (n < 3) return p;
    vector<Pt> h(2 * n);
    for (int i = 0; i < n; i++) {
        while (k >= 2 && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;   // @pop
        h[k++] = p[i];                                              // @push
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {                   // @upper
        while (k >= t && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    h.resize(k - 1);                                                // @done
    return h;
}`,
    java: `
static Pt[] hull(Pt[] p) {
    Arrays.sort(p, (a, b) -> a.x != b.x ? Long.compare(a.x, b.x) : Long.compare(a.y, b.y));   // @sort
    int n = p.length, k = 0;
    if (n < 3) return p;
    Pt[] h = new Pt[2 * n];
    for (int i = 0; i < n; i++) {
        while (k >= 2 && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;   // @pop
        h[k++] = p[i];                                              // @push
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {                   // @upper
        while (k >= t && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    return Arrays.copyOf(h, k - 1);                                 // @done
}`,
    python: `
def hull(p):
    p = sorted(p)                                     # @sort
    if len(p) < 3:
        return p
    h = []
    for q in p:
        while len(h) >= 2 and cross(h[-2], h[-1], q) <= 0:
            h.pop()                                   # @pop
        h.append(q)                                   # @push
    t = len(h) + 1
    for q in reversed(p[:-1]):                        # @upper
        while len(h) >= t and cross(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]                                     # @done`,
    js: `
function hull(p) {
  p = p.slice().sort((a, b) => a.x - b.x || a.y - b.y);     // @sort
  const n = p.length;
  if (n < 3) return p;
  const h = [];
  for (const q of p) {
    while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();   // @pop
    h.push(q);                                               // @push
  }
  for (let i = n - 2, t = h.length + 1; i >= 0; i--) {      // @upper
    while (h.length >= t && cross(h[h.length - 2], h[h.length - 1], p[i]) <= 0) h.pop();
    h.push(p[i]);
  }
  h.pop();                                                   // @done
  return h;
}`,
    c: `
int cmp_pt(const void *a, const void *b) {
    const Pt *p = a, *q = b;
    return p->x != q->x ? (p->x > q->x) - (p->x < q->x) : (p->y > q->y) - (p->y < q->y);
}
int hull(Pt *p, int n, Pt *h) {                     /* h needs room for 2n points */
    qsort(p, n, sizeof(Pt), cmp_pt);                            // @sort
    if (n < 3) { for (int i = 0; i < n; i++) h[i] = p[i]; return n; }
    int k = 0;
    for (int i = 0; i < n; i++) {
        while (k >= 2 && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;   // @pop
        h[k++] = p[i];                                          // @push
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {               // @upper
        while (k >= t && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    return k - 1;                                               // @done
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'Points', { min: 3, max: 9, lo: 0, hi: 9 })
      const G = plane(t, 'P', P, 'the points', [], { directed: true })
      const p = P.slice().sort(byXY)
      const S = t.stack('h', 'the chain (a stack)')
      t.step('sort', `Sorted by x, then y: ${p.map((q) => q.name).join(', ')}. The leftmost and rightmost points are surely on the hull.`)
      const h: Pt[] = []
      const draw = () => {
        G.edges = []
        G.edgeRoles = {}
        for (let i = 0; i + 1 < h.length; i++) G.addEdge(h[i].name, h[i + 1].name)
      }
      const scan = (q: Pt, floor: number, half: string) => {
        while (h.length >= floor) {
          const a = h[h.length - 2]
          const b = h[h.length - 1]
          const c = cross(a, b, q)
          if (c > 0) break
          G.clear().role(q.name, 'active').role(a.name, 'compare').role(b.name, 'removed')
          h.pop()
          S.pop()
          t.step('pop', `${a.name} → ${b.name} → ${q.name}: cross = ${minus(c)} ${c === 0 ? '= 0, a straight line' : '< 0, a right turn'}. ${b.name} would make a dent in the ${half} hull: pop it.`, { size: h.length })
          draw()
        }
        h.push(q)
        S.push(q.name)
        draw()
        G.clear().role(q.name, 'active')
        if (h.length >= 2) G.edgeRole(h[h.length - 2].name, q.name, 'active')
        t.step('push', `Push ${q.name} ${at(q)}. The chain: ${h.map((x) => x.name).join(' → ')}.`, { size: h.length })
      }
      for (const q of p) scan(q, 2, 'lower')
      const floor = h.length + 1
      G.clear()
      t.step('upper', `The lower hull ends at ${p[p.length - 1].name}. Now walk back from right to left for the upper hull, never popping the lower chain.`, { size: h.length })
      for (let i = p.length - 2; i >= 0; i--) scan(p[i], floor, 'upper')
      h.pop()
      S.pop()
      draw()
      G.addEdge(h[h.length - 1].name, h[0].name)
      G.clear()
      for (const q of h) G.role(q.name, 'found')
      t.step('done', `${h[0].name} was pushed twice (start and end), so drop the last copy. Hull, counter-clockwise: ${h.map((x) => x.name).join(' → ')}. O(n log n) for the sort, O(n) for the walks.`, { size: h.length })
    }),
}

/* ───────────────────────── Gift wrapping ───────────────────────── */

export const geoJarvis: Algorithm = {
  id: 'geo-jarvis',
  title: 'Convex hull: gift wrapping (Jarvis march)',
  blurb: 'From a hull point p, pick the next point q so that every other point is to the left of p → q. Repeat until you are back at the start. O(n·h) for h hull points.',
  legend: { active: 'the hull point we stand on', compare: 'the best candidate and the point being tried', found: 'on the hull' },
  inputs: [{ name: 'pts', label: 'Points ("x y", comma separated)', type: 'string', default: '0 1, 2 0, 3 3, 5 1, 6 4, 4 5, 1 4' }],
  random: () => ({ pts: randomPoints(rint(5, 7), 0, 7) }),
  code: {
    pseudo: `
p ← the lowest point (leftmost if tied)          // @start
repeat
  q ← any other point
  for each r: if r is right of p → q, or on it and farther: q ← r   // @try
  add q to the hull; p ← q                     // @take
until p is the start again                     // @done`,
    cpp: `
vector<Pt> wrap(const vector<Pt>& P) {
    int n = P.size(), s = 0;
    for (int i = 1; i < n; i++) if (P[i].y < P[s].y || (P[i].y == P[s].y && P[i].x < P[s].x)) s = i;   // @start
    vector<Pt> h;
    int p = s;
    do {
        h.push_back(P[p]);
        int q = (p + 1) % n;
        for (int r = 0; r < n; r++) {
            long long c = cross(P[p], P[q], P[r]);
            if (c < 0 || (c == 0 && dist2(P[p], P[r]) > dist2(P[p], P[q]))) q = r;   // @try
        }
        p = q;                                                       // @take
    } while (p != s);
    return h;                                                        // @done
}`,
    java: `
static List<Pt> wrap(Pt[] P) {
    int n = P.length, s = 0;
    for (int i = 1; i < n; i++) if (P[i].y < P[s].y || (P[i].y == P[s].y && P[i].x < P[s].x)) s = i;   // @start
    List<Pt> h = new ArrayList<>();
    int p = s;
    do {
        h.add(P[p]);
        int q = (p + 1) % n;
        for (int r = 0; r < n; r++) {
            long c = cross(P[p], P[q], P[r]);
            if (c < 0 || (c == 0 && dist2(P[p], P[r]) > dist2(P[p], P[q]))) q = r;   // @try
        }
        p = q;                                                       // @take
    } while (p != s);
    return h;                                                        // @done
}`,
    python: `
def wrap(P):
    n = len(P)
    s = min(range(n), key=lambda i: (P[i][1], P[i][0]))   # @start
    h, p = [], s
    while True:
        h.append(P[p])
        q = (p + 1) % n
        for r in range(n):
            c = cross(P[p], P[q], P[r])
            if c < 0 or (c == 0 and dist2(P[p], P[r]) > dist2(P[p], P[q])):
                q = r                                         # @try
        p = q                                                 # @take
        if p == s:
            return h                                          # @done`,
    js: `
function wrap(P) {
  const n = P.length;
  let s = 0;
  for (let i = 1; i < n; i++) if (P[i].y < P[s].y || (P[i].y === P[s].y && P[i].x < P[s].x)) s = i;   // @start
  const h = [];
  let p = s;
  do {
    h.push(P[p]);
    let q = (p + 1) % n;
    for (let r = 0; r < n; r++) {
      const c = cross(P[p], P[q], P[r]);
      if (c < 0 || (c === 0 && dist2(P[p], P[r]) > dist2(P[p], P[q]))) q = r;   // @try
    }
    p = q;                                                     // @take
  } while (p !== s);
  return h;                                                    // @done
}`,
    c: `
int wrap(const Pt *P, int n, Pt *h) {
    int s = 0, k = 0;
    for (int i = 1; i < n; i++) if (P[i].y < P[s].y || (P[i].y == P[s].y && P[i].x < P[s].x)) s = i;   // @start
    int p = s;
    do {
        h[k++] = P[p];
        int q = (p + 1) % n;
        for (int r = 0; r < n; r++) {
            long long c = cross(P[p], P[q], P[r]);
            if (c < 0 || (c == 0 && dist2(P[p], P[r]) > dist2(P[p], P[q]))) q = r;   // @try
        }
        p = q;                                                       // @take
    } while (p != s);
    return k;                                                        // @done
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'Points', { min: 3, max: 7, lo: 0, hi: 9 })
      const n = P.length
      if (P.every((p) => cross(P[0], P[1], p) === 0)) throw new Error('All the points are on one line, so there is no hull to wrap; move one point off the line.')
      const G = plane(t, 'P', P, 'the points', [], { directed: true })
      let s = 0
      for (let i = 1; i < n; i++) if (P[i].y < P[s].y || (P[i].y === P[s].y && P[i].x < P[s].x)) s = i
      const onHull = new Set<string>()
      G.role(P[s].name, 'active')
      t.step('start', `Start at the lowest point ${P[s].name} ${at(P[s])}: nothing is below it, so it is on the hull.`)
      let p = s
      const hull: string[] = []
      do {
        hull.push(P[p].name)
        onHull.add(P[p].name)
        let q = (p + 1) % n
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const c = cross(P[p], P[q], P[r])
          const farther = c === 0 && sq(P[p], P[r]) > sq(P[p], P[q])
          G.clear()
          for (const x of onHull) G.role(x, 'found')
          G.role(P[p].name, 'active').role(P[q].name, 'compare').role(P[r].name, 'compare')
          const verdict = c < 0 ? `${P[r].name} is to the right of ${P[p].name} → ${P[q].name} (cross ${minus(c)}), so ${P[r].name} becomes the candidate` : farther ? `${P[r].name} is on the line ${P[p].name} → ${P[q].name} and farther away, so it becomes the candidate` : `${P[r].name} is to the left${c === 0 ? ' (on the line, but nearer)' : ''}: ${P[q].name} stays`
          t.step('try', `From ${P[p].name}, is ${P[r].name} better than ${P[q].name}? ${verdict}.`, { p: P[p].name, q: (c < 0 || farther ? P[r] : P[q]).name })
          if (c < 0 || farther) q = r
        }
        G.clear()
        G.addEdge(P[p].name, P[q].name)
        G.edgeRole(P[p].name, P[q].name, 'active')
        for (const x of onHull) G.role(x, 'found')
        G.role(P[q].name, 'active')
        t.step('take', `Every point is to the left of ${P[p].name} → ${P[q].name}: that edge is on the hull. Step to ${P[q].name}.`, { p: P[q].name })
        G.edgeRole(P[p].name, P[q].name, null)
        p = q
      } while (p !== s && hull.length <= n)
      G.clear()
      for (const x of onHull) G.role(x, 'found')
      t.step('done', `Back at ${P[s].name}. Hull, counter-clockwise: ${hull.join(' → ')}. ${hull.length} hull points × ${n} tries each.`)
    }),
}

/* ───────────────────────── Closest pair: divide and conquer ───────────────────────── */

export const geoClosest: Algorithm = {
  id: 'geo-closest',
  title: 'Closest pair: divide and conquer',
  blurb: 'Split the points by x at the middle. Solve each half, giving distance d. A closer pair must cross the split, so only points within d of the split line can form it, and each needs checking against only a few neighbours by y.',
  legend: { compare: 'the pair being measured', found: 'the closest pair so far', dim: 'outside the part being solved' },
  inputs: [{ name: 'pts', label: 'Points ("x y", comma separated)', type: 'string', default: '0 2, 1 7, 2 4, 3 0, 4 5, 5 3, 6 7, 7 1' }],
  random: () => ({ pts: randomPoints(rint(6, 8), 0, 9) }),
  code: {
    pseudo: `
solve(points sorted by x):
  if ≤ 3 points: try every pair                         // @base
  mid ← the middle point; d ← min(solve(left), solve(right))   // @split
  strip ← points with |x − mid.x| < d, sorted by y        // @strip
  for each p in strip, each later q with q.y − p.y < d: d ← min(d, |pq|)   // @cmp
  return d                                              // @best`,
    cpp: `
long long best = LLONG_MAX;           // squared distance
void solve(vector<Pt>& p, int l, int r) {          // p[l..r), sorted by x
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) best = min(best, dist2(p[i], p[j]));   // @base
        sort(p.begin() + l, p.begin() + r, byY);
        return;
    }
    int m = (l + r) / 2; long long mx = p[m].x;
    solve(p, l, m); solve(p, m, r);                                  // @split
    inplace_merge(p.begin() + l, p.begin() + m, p.begin() + r, byY);
    vector<Pt> strip;
    for (int i = l; i < r; i++) if ((p[i].x - mx) * (p[i].x - mx) < best) strip.push_back(p[i]);   // @strip
    for (int i = 0; i < (int)strip.size(); i++)
        for (int j = i + 1; j < (int)strip.size() && (strip[j].y - strip[i].y) * (strip[j].y - strip[i].y) < best; j++)
            best = min(best, dist2(strip[i], strip[j]));             // @cmp,best
}`,
    java: `
static long best = Long.MAX_VALUE;    // squared distance
static void solve(Pt[] p, int l, int r) {          // p[l..r), sorted by x
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) best = Math.min(best, dist2(p[i], p[j]));   // @base
        Arrays.sort(p, l, r, (a, b) -> Long.compare(a.y, b.y));
        return;
    }
    int m = (l + r) / 2; long mx = p[m].x;
    solve(p, l, m); solve(p, m, r);                                  // @split
    Arrays.sort(p, l, r, (a, b) -> Long.compare(a.y, b.y));
    List<Pt> strip = new ArrayList<>();
    for (int i = l; i < r; i++) if ((p[i].x - mx) * (p[i].x - mx) < best) strip.add(p[i]);   // @strip
    for (int i = 0; i < strip.size(); i++)
        for (int j = i + 1; j < strip.size() && sqr(strip.get(j).y - strip.get(i).y) < best; j++)
            best = Math.min(best, dist2(strip.get(i), strip.get(j)));   // @cmp,best
}`,
    python: `
def solve(p):                          # p sorted by x; returns (best squared distance, p sorted by y)
    if len(p) <= 3:
        best = min((dist2(a, b) for i, a in enumerate(p) for b in p[i + 1:]), default=INF)   # @base
        return best, sorted(p, key=lambda q: q[1])
    m = len(p) // 2
    mx = p[m][0]
    d1, left = solve(p[:m])
    d2, right = solve(p[m:])                                       # @split
    best = min(d1, d2)
    by_y = sorted(left + right, key=lambda q: q[1])
    strip = [q for q in by_y if (q[0] - mx) ** 2 < best]           # @strip
    for i in range(len(strip)):
        for j in range(i + 1, len(strip)):
            if (strip[j][1] - strip[i][1]) ** 2 >= best:
                break
            best = min(best, dist2(strip[i], strip[j]))            # @cmp
    return best, by_y                                              # @best`,
    js: `
let best = Infinity;                   // squared distance
function solve(p, l, r) {              // p[l..r), sorted by x
  if (r - l <= 3) {
    for (let i = l; i < r; i++) for (let j = i + 1; j < r; j++) best = Math.min(best, dist2(p[i], p[j]));   // @base
    sortRange(p, l, r, (a, b) => a.y - b.y);
    return;
  }
  const m = (l + r) >> 1, mx = p[m].x;
  solve(p, l, m); solve(p, m, r);                                  // @split
  sortRange(p, l, r, (a, b) => a.y - b.y);
  const strip = [];
  for (let i = l; i < r; i++) if ((p[i].x - mx) ** 2 < best) strip.push(p[i]);   // @strip
  for (let i = 0; i < strip.length; i++)
    for (let j = i + 1; j < strip.length && (strip[j].y - strip[i].y) ** 2 < best; j++)
      best = Math.min(best, dist2(strip[i], strip[j]));            // @cmp,best
}`,
    c: `
long long best = LLONG_MAX;           /* squared distance */
void solve(Pt *p, int l, int r) {     /* p[l..r), sorted by x */
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) if (dist2(p[i], p[j]) < best) best = dist2(p[i], p[j]);   // @base
        qsort(p + l, r - l, sizeof(Pt), cmp_y);
        return;
    }
    int m = (l + r) / 2; long long mx = p[m].x;
    solve(p, l, m); solve(p, m, r);                                  // @split
    qsort(p + l, r - l, sizeof(Pt), cmp_y);
    int k = 0;
    for (int i = l; i < r; i++) if ((p[i].x - mx) * (p[i].x - mx) < best) strip[k++] = p[i];   // @strip
    for (int i = 0; i < k; i++)
        for (int j = i + 1; j < k && (strip[j].y - strip[i].y) * (strip[j].y - strip[i].y) < best; j++)
            if (dist2(strip[i], strip[j]) < best) best = dist2(strip[i], strip[j]);   // @cmp,best
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'Points', { min: 2, max: 9, lo: 0, hi: 9 })
      const G = plane(t, 'P', P, 'the points', [])
      let best = Infinity
      let pair = null as [Pt, Pt] | null
      const showBest = () => {
        G.edges = []
        G.edgeRoles = {}
        if (pair) {
          G.addEdge(pair[0].name, pair[1].name, root(best))
          G.edgeRole(pair[0].name, pair[1].name, 'found')
        }
      }
      const focus = (part: Pt[]) => {
        G.clear()
        const inside = new Set(part.map((q) => q.name))
        for (const q of P) if (!inside.has(q.name)) G.role(q.name, 'dim')
        if (pair) G.role(pair[0].name, inside.has(pair[0].name) ? 'found' : 'dim').role(pair[1].name, inside.has(pair[1].name) ? 'found' : 'dim')
      }
      const measure = (a: Pt, b: Pt, part: Pt[], step: 'base' | 'cmp', why: string) => {
        const d2 = sq(a, b)
        focus(part)
        showBest()
        G.role(a.name, 'compare').role(b.name, 'compare')
        const better = d2 < best
        t.step(step, `${why}|${a.name}${b.name}|² = ${(a.x - b.x) ** 2} + ${(a.y - b.y) ** 2} = ${d2}${better ? (pair ? `, closer than ${root(best)}: the new best` : ': the first pair, the best so far') : `, not closer than ${root(best)}`}.`, { d2, best: better ? d2 : best })
        if (better) {
          best = d2
          pair = [a, b]
        }
      }
      const solve = (p: Pt[], depth: number): Pt[] => {
        if (p.length <= 3) {
          for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) measure(p[i], p[j], p, 'base', `Small part {${p.map((q) => q.name).join(', ')}}: try every pair. `)
          return p.slice().sort((a, b) => a.y - b.y)
        }
        const m = p.length >> 1
        const mx = p[m].x
        focus(p)
        showBest()
        G.note(p[m].name, `split x = ${mx}`)
        t.step('split', `Split {${p.map((q) => q.name).join(', ')}} at x = ${mx}: left {${p.slice(0, m).map((q) => q.name).join(', ')}}, right {${p.slice(m).map((q) => q.name).join(', ')}}. Solve each half first.`, { depth })
        G.note(p[m].name, at(p[m]))
        const left = solve(p.slice(0, m), depth + 1)
        const right = solve(p.slice(m), depth + 1)
        const byY = [...left, ...right].sort((a, b) => a.y - b.y)
        const strip = byY.filter((q) => (q.x - mx) ** 2 < best)
        focus(p)
        for (const q of p) if (!strip.includes(q) && G.roles[q.name] !== 'found') G.role(q.name, 'dim')
        showBest()
        t.step('strip', `Back at the split x = ${mx} with best ${root(best)}. A closer pair must cross the split, so only points nearer than that to x = ${mx} matter: ${strip.length ? strip.map((q) => q.name).join(', ') : 'none'}${strip.length > 1 ? ', sorted by y' : ''}.`, { depth })
        for (let i = 0; i < strip.length; i++)
          for (let j = i + 1; j < strip.length; j++) {
            if ((strip[j].y - strip[i].y) ** 2 >= best) break
            measure(strip[i], strip[j], p, 'cmp', `Strip pair ${strip[i].name}, ${strip[j].name} (their y differ by less than the best): `)
          }
        return byY
      }
      solve(P.slice().sort(byXY), 0)
      G.clear()
      showBest()
      if (pair) G.role(pair[0].name, 'found').role(pair[1].name, 'found')
      t.step('best', pair ? `The closest pair is ${pair[0].name}${pair[1].name}, at distance ${root(best)}. O(n log n): each level does linear work, and each strip point needs only a handful of comparisons.` : 'Only one point: there is no pair.')
    }),
}

/* ───────────────────────── Farthest pair: rotating calipers ───────────────────────── */

export const geoCalipers: Algorithm = {
  id: 'geo-calipers',
  title: 'Farthest pair: rotating calipers',
  blurb: 'The farthest two points are hull corners. For each hull edge, move a second pointer forward while the next corner is farther from that edge; the pointer only ever goes round once, so the whole scan is O(h).',
  legend: { active: 'the corner opposite the edge', compare: 'the next corner, being tested', found: 'the farthest pair so far' },
  inputs: [{ name: 'pts', label: 'Points ("x y", comma separated)', type: 'string', default: '0 1, 2 0, 3 3, 5 1, 6 4, 4 5, 1 4, 3 2' }],
  random: () => ({ pts: randomPoints(rint(6, 8), 0, 7) }),
  code: {
    pseudo: `
h ← convex hull (counter-clockwise), k corners                 // @hull
j ← 1
for each edge (h[i], h[i + 1])
  while area(h[i], h[i + 1], h[j + 1]) > area(h[i], h[i + 1], h[j]): j ← j + 1   // @advance
  best ← max(best, |h[i] h[j]|², |h[i + 1] h[j]|²)          // @check
return best                                                  // @done`,
    cpp: `
long long diameter2(const vector<Pt>& h) {           // h: hull, counter-clockwise
    int k = h.size();                                            // @hull
    if (k == 1) return 0;
    if (k == 2) return dist2(h[0], h[1]);
    long long best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (cross(h[i], h[i2], h[(j + 1) % k]) > cross(h[i], h[i2], h[j])) j = (j + 1) % k;   // @advance
        best = max({best, dist2(h[i], h[j]), dist2(h[i2], h[j])});   // @check
    }
    return best;                                                 // @done
}`,
    java: `
static long diameter2(Pt[] h) {                      // h: hull, counter-clockwise
    int k = h.length;                                            // @hull
    if (k == 1) return 0;
    if (k == 2) return dist2(h[0], h[1]);
    long best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (cross(h[i], h[i2], h[(j + 1) % k]) > cross(h[i], h[i2], h[j])) j = (j + 1) % k;   // @advance
        best = Math.max(best, Math.max(dist2(h[i], h[j]), dist2(h[i2], h[j])));   // @check
    }
    return best;                                                 // @done
}`,
    python: `
def diameter2(h):                                    # h: hull, counter-clockwise
    k = len(h)                                                   # @hull
    if k == 1:
        return 0
    if k == 2:
        return dist2(h[0], h[1])
    best, j = 0, 1
    for i in range(k):
        i2 = (i + 1) % k
        while cross(h[i], h[i2], h[(j + 1) % k]) > cross(h[i], h[i2], h[j]):
            j = (j + 1) % k                                      # @advance
        best = max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]))  # @check
    return best                                                  # @done`,
    js: `
function diameter2(h) {                              // h: hull, counter-clockwise
  const k = h.length;                                            // @hull
  if (k === 1) return 0;
  if (k === 2) return dist2(h[0], h[1]);
  let best = 0;
  for (let i = 0, j = 1; i < k; i++) {
    const i2 = (i + 1) % k;
    while (cross(h[i], h[i2], h[(j + 1) % k]) > cross(h[i], h[i2], h[j])) j = (j + 1) % k;   // @advance
    best = Math.max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]));   // @check
  }
  return best;                                                   // @done
}`,
    c: `
long long diameter2(const Pt *h, int k) {            /* h: hull, counter-clockwise */
    if (k == 1) return 0;                                        // @hull
    if (k == 2) return dist2(h[0], h[1]);
    long long best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (cross(h[i], h[i2], h[(j + 1) % k]) > cross(h[i], h[i2], h[j])) j = (j + 1) % k;   // @advance
        long long a = dist2(h[i], h[j]), b = dist2(h[i2], h[j]);
        if (a > best) best = a;
        if (b > best) best = b;                                  // @check
    }
    return best;                                                 // @done
}`,
  },
  run: ({ pts }) =>
    trace((t) => {
      const P = pointsOf(pts, 'Points', { min: 3, max: 9, lo: 0, hi: 9 })
      const h = hullOf(P)
      const k = h.length
      if (k < 3) throw new Error('All the points are on one line; the answer is just its two ends. Move a point off the line to see the calipers turn.')
      const inner = P.filter((p) => !h.includes(p))
      const G = plane(t, 'P', P, 'the hull', h.map((p, i) => ({ from: p.name, to: h[(i + 1) % k].name })), { directed: true })
      for (const p of inner) G.role(p.name, 'dim')
      t.step('hull', `The farthest pair is always two hull corners, so only the ${k} corners ${h.map((p) => p.name).join(', ')} matter${inner.length ? ` (${inner.map((p) => p.name).join(', ')} ${inner.length === 1 ? 'is' : 'are'} inside)` : ''}.`, { k })
      let best = -1
      let pair: [Pt, Pt] = [h[0], h[1]]
      const shade = () => {
        G.clear()
        for (const p of inner) G.role(p.name, 'dim')
        G.edges = h.map((p, i) => ({ from: p.name, to: h[(i + 1) % k].name }))
        G.edgeRoles = {}
        if (best >= 0) {
          const e = G.edges.find((x) => (x.from === pair[0].name && x.to === pair[1].name) || (x.from === pair[1].name && x.to === pair[0].name))
          if (e) e.w = root(best)
          else G.addEdge(pair[0].name, pair[1].name, root(best))
        }
      }
      let j = 1
      let moves = 0
      for (let i = 0; i < k; i++) {
        const a = h[i]
        const b = h[(i + 1) % k]
        while (true) {
          const nx = h[(j + 1) % k]
          const cur = cross(a, b, h[j])
          const next = cross(a, b, nx)
          shade()
          G.edgeRole(a.name, b.name, 'active').role(h[j].name, 'active').role(nx.name, 'compare')
          const go = next > cur
          t.step('advance', `Edge ${a.name}${b.name}: how far is each corner from this line? Twice the triangle’s area says it: ${h[j].name} → ${cur}, ${nx.name} → ${next}. ${go ? `${nx.name} is farther, so the caliper moves on to ${nx.name}.` : `${nx.name} is not farther, so ${h[j].name} stays opposite this edge.`}`, { i, j, moves })
          if (!go) break
          j = (j + 1) % k
          moves++
        }
        const d1 = sq(a, h[j])
        const d2 = sq(b, h[j])
        const [d, u] = d1 >= d2 ? [d1, a] : [d2, b]
        const better = d > best
        if (better) {
          best = d
          pair = [u, h[j]]
        }
        shade()
        G.edgeRole(a.name, b.name, 'active').role(h[j].name, 'active')
        G.edgeRole(pair[0].name, pair[1].name, 'found')
        t.step('check', `Opposite edge ${a.name}${b.name} is ${h[j].name}: |${a.name}${h[j].name}|² = ${d1}, |${b.name}${h[j].name}|² = ${d2}. ${better ? `${d} is the farthest so far.` : `Neither beats ${best}.`}`, { i, j, best })
      }
      shade()
      G.edgeRole(pair[0].name, pair[1].name, 'found').role(pair[0].name, 'found').role(pair[1].name, 'found')
      t.step('done', `Farthest pair: ${pair[0].name}${pair[1].name}, at distance ${root(best)}. The caliper moved ${moves} times in all: at most once round the hull, so O(h) after the hull.`, { best })
    }),
}

export const algorithms3: Algorithm[] = [geoMonotone, geoJarvis, geoClosest, geoCalipers]
