import type { Page } from '../../../types'

export const vectors: Page = {
  id: 'points-vectors',
  title: 'Points and vectors: the dot product and sorting by angle',
  summary: 'A point is two numbers, a vector is a difference of points. The dot product says ahead or behind; the cross product sorts by angle, all in whole numbers.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'A delivery robot at O faces towards D. Which parcels are in front of it, and in what order will its scanner sweep past them? Angles and square roots bring rounding errors. Whole-number products answer both questions exactly.',
    },
    {
      t: 'viz',
      algo: 'geo-dot',
      caption: 'u = D − O is the facing direction. The sign of u·(P − O) puts P ahead, beside or behind.',
      ask: [{ at: 'dot', nth: 3, q: 'geo-q-dot-next' }],
    },
    {
      t: 'md',
      md: `
A **vector** from O to P is (P.x − O.x, P.y − O.y). For vectors a and b:

- **dot** a·b = a.x·b.x + a.y·b.y = |a||b|·cos θ. Positive when the angle is under 90°.
- **cross** a×b = a.x·b.y − a.y·b.x = |a||b|·sin θ. Positive when b is counter-clockwise from a.

Squared length a·a avoids the square root. To sort by angle, split the plane into an upper and a lower half, then let the cross product order points inside one half.
`,
    },
    {
      t: 'viz',
      algo: 'geo-polar-sort',
      caption: 'Insertion sort with one comparison: half first, then the sign of the cross product.',
      ask: [{ at: 'swap', nth: 5, q: 'geo-q-polar-next' }],
    },
    {
      t: 'idea',
      md: '**Signs, not angles**: the dot product’s sign tells ahead from behind, the cross product’s sign tells counter-clockwise from clockwise, and both are exact with whole numbers.',
      points: ['dot > 0: angle under 90°; = 0: at a right angle', 'cross > 0: b is counter-clockwise from a', 'Compare squared lengths, never square roots'],
    },
    {
      t: 'code',
      title: 'Vectors and sorting by angle',
      code: {
        cpp: `struct Pt { long long x, y; };
Pt operator-(Pt a, Pt b) { return {a.x - b.x, a.y - b.y}; }
long long dot(Pt a, Pt b) { return a.x * b.x + a.y * b.y; }
long long cross(Pt a, Pt b) { return a.x * b.y - a.y * b.x; }
long long dist2(Pt a, Pt b) { return dot(a - b, a - b); }

int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0); }   // 0: angle in [0°, 180°)

// Sorts vectors (none of them (0, 0)) by angle, counter-clockwise from the x-axis.
void angleSort(vector<Pt>& v) {
    sort(v.begin(), v.end(), [](Pt a, Pt b) {
        if (half(a) != half(b)) return half(a) < half(b);
        return cross(a, b) > 0;
    });
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
static Pt sub(Pt a, Pt b) { return new Pt(a.x - b.x, a.y - b.y); }
static long dot(Pt a, Pt b) { return a.x * b.x + a.y * b.y; }
static long cross(Pt a, Pt b) { return a.x * b.y - a.y * b.x; }
static long dist2(Pt a, Pt b) { Pt d = sub(a, b); return dot(d, d); }

static int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0) ? 1 : 0; }   // 0: angle in [0°, 180°)

// Sorts vectors (none of them (0, 0)) by angle, counter-clockwise from the x-axis.
static void angleSort(Pt[] v) {
    Arrays.sort(v, (a, b) -> {
        if (half(a) != half(b)) return half(a) - half(b);
        long c = cross(a, b);
        return c > 0 ? -1 : c < 0 ? 1 : 0;
    });
}`,
        python: `from functools import cmp_to_key

def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])

def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]

def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]

def dist2(a, b):
    d = sub(a, b)
    return dot(d, d)

def half(p):                      # 0: angle in [0°, 180°)
    return 1 if p[1] < 0 or (p[1] == 0 and p[0] < 0) else 0

def angle_sort(v):
    """Sorts vectors (none of them (0, 0)) by angle, counter-clockwise from the x-axis."""
    def cmp(a, b):
        if half(a) != half(b):
            return half(a) - half(b)
        c = cross(a, b)
        return -1 if c > 0 else (1 if c < 0 else 0)
    v.sort(key=cmp_to_key(cmp))`,
        js: `const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y;
const cross = (a, b) => a.x * b.y - a.y * b.x;
const dist2 = (a, b) => { const d = sub(a, b); return dot(d, d); };

const half = (p) => (p.y < 0 || (p.y === 0 && p.x < 0) ? 1 : 0);   // 0: angle in [0°, 180°)

// Sorts vectors (none of them (0, 0)) by angle, counter-clockwise from the x-axis.
function angleSort(v) {
  v.sort((a, b) => {
    if (half(a) !== half(b)) return half(a) - half(b);
    const c = cross(a, b);
    return c > 0 ? -1 : c < 0 ? 1 : 0;
  });
}`,
        c: `typedef struct { long long x, y; } Pt;
Pt sub(Pt a, Pt b) { Pt r = {a.x - b.x, a.y - b.y}; return r; }
long long dot(Pt a, Pt b) { return a.x * b.x + a.y * b.y; }
long long cross(Pt a, Pt b) { return a.x * b.y - a.y * b.x; }
long long dist2(Pt a, Pt b) { Pt d = sub(a, b); return dot(d, d); }

int half(Pt p) { return p.y < 0 || (p.y == 0 && p.x < 0); }   /* 0: angle in [0°, 180°) */

int by_angle(const void *pa, const void *pb) {
    Pt a = *(const Pt *)pa, b = *(const Pt *)pb;
    if (half(a) != half(b)) return half(a) - half(b);
    long long c = cross(a, b);
    return c > 0 ? -1 : c < 0 ? 1 : 0;
}
/* Sorts vectors (none of them (0, 0)) by angle, counter-clockwise from the x-axis. */
void angle_sort(Pt *v, int n) { qsort(v, n, sizeof(Pt), by_angle); }`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Cross products need 64 bits',
      md: 'With coordinates up to 10⁹, a cross product reaches 2·10¹⁸. Use long long (or long). A 32-bit int overflows silently and flips the sign.',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-dot-sign', 'geo-q-cross-value', 'geo-q-half', 'geo-q-sqrt'] },
    {
      t: 'deeper',
      title: 'Where the formulas come from, and why the halves',
      blocks: [
        {
          t: 'md',
          md: `
**Dot product.** By the cosine rule, |a − b|² = |a|² + |b|² − 2|a||b|cos θ. Expanding the left side gives |a|² + |b|² − 2(a.x·b.x + a.y·b.y). So a·b = |a||b|cos θ.

**Cross product.** Rotate a by 90° counter-clockwise to get a′ = (−a.y, a.x). Then a′·b = a.x·b.y − a.y·b.x = a×b, and a′·b = |a||b|cos(θ − 90°) = |a||b|sin θ. Its absolute value is the area of the parallelogram on a and b.
`,
        },
        {
          t: 'md',
          md: `
**Why split into halves.** "cross(a, b) > 0" is not a valid sort order on its own: going round, every vector is counter-clockwise from the one before, so a < b < c < a is possible. Inside one half (an angle range under 180°), the cross product never wraps, so it is a true order.

**Same direction.** Two vectors with cross 0 in the same half point the same way. To break ties, compare squared lengths, nearer first.

**When you do need angles**, atan2(y, x) gives them, but two nearly equal angles may compare wrongly after rounding.
`,
        },
      ],
    },
  ],
}

export const orientation: Page = {
  id: 'cross-product',
  title: 'Cross product and orientation: left turn or right turn?',
  summary: 'cross(B − A, C − A) says whether A → B → C turns left, turns right or goes straight. Almost every geometry algorithm is built on this one test.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: 'A car follows GPS points. At each point, did the road bend left or right? A fence is built through corner posts: is the field convex, or is there a dent? One sign answers both.',
    },
    {
      t: 'viz',
      algo: 'geo-orient',
      caption: 'At each corner: positive cross is a left turn, negative a right turn, zero straight on.',
      ask: [{ at: 'turn', nth: 2, q: 'geo-q-orient-next' }],
    },
    {
      t: 'md',
      md: `
**orient(A, B, C) = cross(B − A, C − A)**

- \\> 0: C is to the left of the line A → B (counter-clockwise turn).
- < 0: C is to the right (clockwise turn).
- = 0: A, B and C are on one line.

cross(B − A, C − B) gives the same number, since the extra term cross(B − A, B − A) is 0. A polygon is **convex** exactly when, going round it, every turn has the same sign. Straight corners do not break convexity.
`,
    },
    {
      t: 'viz',
      algo: 'geo-convex-check',
      caption: 'Walk round the polygon. The first corner that turns the other way is a dent.',
      ask: [{ at: 'turn', nth: 3, q: 'geo-q-convex-next' }],
    },
    {
      t: 'idea',
      md: '**orient(A, B, C) = (B − A) × (C − A)**: its sign tells left, right or straight, with exact whole-number arithmetic.',
      points: ['Left of the line A → B: positive', 'Convex polygon: all turns the same sign', '|orient| = twice the triangle’s area'],
    },
    {
      t: 'code',
      title: 'Orientation and the convexity check',
      code: {
        cpp: `struct Pt { long long x, y; };
// > 0: A → B → C turns left, < 0: right, 0: straight
long long orient(Pt a, Pt b, Pt c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

bool isConvex(const vector<Pt>& p) {          // corners in order
    int n = p.size(), sign = 0;
    for (int i = 0; i < n; i++) {
        long long o = orient(p[i], p[(i + 1) % n], p[(i + 2) % n]);
        if (o == 0) continue;                   // a straight corner
        int s = o > 0 ? 1 : -1;
        if (sign != 0 && s != sign) return false;
        sign = s;
    }
    return true;
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
// > 0: A → B → C turns left, < 0: right, 0: straight
static long orient(Pt a, Pt b, Pt c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

static boolean isConvex(Pt[] p) {              // corners in order
    int n = p.length, sign = 0;
    for (int i = 0; i < n; i++) {
        long o = orient(p[i], p[(i + 1) % n], p[(i + 2) % n]);
        if (o == 0) continue;                   // a straight corner
        int s = o > 0 ? 1 : -1;
        if (sign != 0 && s != sign) return false;
        sign = s;
    }
    return true;
}`,
        python: `def orient(a, b, c):
    """> 0: a → b → c turns left, < 0: right, 0: straight."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def is_convex(p):                         # corners in order
    n, sign = len(p), 0
    for i in range(n):
        o = orient(p[i], p[(i + 1) % n], p[(i + 2) % n])
        if o == 0:
            continue                      # a straight corner
        s = 1 if o > 0 else -1
        if sign and s != sign:
            return False
        sign = s
    return True`,
        js: `// > 0: a → b → c turns left, < 0: right, 0: straight
const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function isConvex(p) {                         // corners in order
  const n = p.length;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const o = orient(p[i], p[(i + 1) % n], p[(i + 2) % n]);
    if (o === 0) continue;                      // a straight corner
    const s = o > 0 ? 1 : -1;
    if (sign !== 0 && s !== sign) return false;
    sign = s;
  }
  return true;
}`,
        c: `typedef struct { long long x, y; } Pt;
/* > 0: a → b → c turns left, < 0: right, 0: straight */
long long orient(Pt a, Pt b, Pt c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

int is_convex(const Pt *p, int n) {            /* corners in order */
    int sign = 0;
    for (int i = 0; i < n; i++) {
        long long o = orient(p[i], p[(i + 1) % n], p[(i + 2) % n]);
        if (o == 0) continue;                   /* a straight corner */
        int s = o > 0 ? 1 : -1;
        if (sign != 0 && s != sign) return 0;
        sign = s;
    }
    return 1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Left depends on the direction',
      md: 'orient(A, B, C) and orient(B, A, C) have opposite signs. Fix the direction of the line first, then read the sign.',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-orient-sign', 'geo-q-orient-swap', 'geo-q-orient-area', 'geo-q-convex-straight'] },
    {
      t: 'deeper',
      title: 'Self-crossing polygons, and robustness',
      blocks: [
        {
          t: 'md',
          md: `
**A trap in the convexity check.** A five-pointed star drawn in one stroke turns the same way at every corner, yet it is not convex: it crosses itself. The check assumes a simple polygon (edges meet only at shared corners). To be safe, also check that the total turning is one full circle: the angles, or the polar order of the edges, go round exactly once.

**Why integers.** With doubles, orient(A, B, C) for three nearly collinear points may come out with the wrong sign, and a hull or an intersection test then breaks. With whole coordinates up to 10⁹, 64-bit products are exact. When the input has decimals with a fixed number of places, scale them to integers first.
`,
        },
      ],
    },
  ],
}

export const segments: Page = {
  id: 'segment-intersection',
  title: 'Segment intersection: do two roads cross?',
  summary: 'Four orientation tests decide whether two segments cross; a ratio of two cross products says exactly where two lines meet.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'A city plans a new road as a straight segment. Does it cross an existing road, so a junction is needed, or do the two just touch at an end? Floating-point slopes fail on vertical roads. Orientation tests never do.',
    },
    {
      t: 'viz',
      algo: 'geo-seg',
      caption: 'Place C and D against line AB, then A and B against line CD. Opposite sides twice means a crossing.',
      ask: [{ at: 'side', nth: 2, q: 'geo-q-seg-next' }],
    },
    {
      t: 'md',
      md: `
Let d1 = orient(A, B, C), d2 = orient(A, B, D), d3 = orient(C, D, A), d4 = orient(C, D, B).

- d1, d2 of opposite signs **and** d3, d4 of opposite signs: a proper crossing.
- Some d is 0: that point is on the other line. It is on the other **segment** only if it also lies in that segment’s bounding box.
- Otherwise the segments are apart.

To find **where** lines AB and CD meet, walk X = A + t·(B − A) and solve cross(X − C, D − C) = 0.
`,
    },
    {
      t: 'viz',
      algo: 'geo-line-meet',
      caption: 't = cross(C − A, D − C) / cross(B − A, D − C). A zero denominator means parallel lines.',
      ask: [{ at: 'num', q: 'geo-q-meet-x' }],
    },
    {
      t: 'idea',
      md: '**Four orientations decide a crossing**: each segment must have the other’s ends on opposite sides. Touching and overlapping cases come from zeros plus a bounding-box check.',
      points: ['Proper crossing: d1·d2 < 0 and d3·d4 < 0', 'A zero d: check the box', 'Meeting point: t = cross(C − A, D − C) / cross(B − A, D − C)'],
    },
    {
      t: 'code',
      title: 'Segment test and line meeting point',
      code: {
        cpp: `struct Pt { long long x, y; };
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
int sgn(long long v) { return (v > 0) - (v < 0); }
bool inBox(Pt a, Pt b, Pt p) {                // p within the box spanned by a and b
    return min(a.x, b.x) <= p.x && p.x <= max(a.x, b.x) && min(a.y, b.y) <= p.y && p.y <= max(a.y, b.y);
}
bool segmentsMeet(Pt a, Pt b, Pt c, Pt d) {
    int d1 = sgn(orient(a, b, c)), d2 = sgn(orient(a, b, d));
    int d3 = sgn(orient(c, d, a)), d4 = sgn(orient(c, d, b));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return (d1 == 0 && inBox(a, b, c)) || (d2 == 0 && inBox(a, b, d)) ||
           (d3 == 0 && inBox(c, d, a)) || (d4 == 0 && inBox(c, d, b));
}
// Where lines ab and cd meet; false if they are parallel.
bool lineMeet(Pt a, Pt b, Pt c, Pt d, double& x, double& y) {
    long long den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (den == 0) return false;
    long long num = (c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x);
    double t = (double)num / den;
    x = a.x + t * (b.x - a.x);
    y = a.y + t * (b.y - a.y);
    return true;
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
static long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
static boolean inBox(Pt a, Pt b, Pt p) {      // p within the box spanned by a and b
    return Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);
}
static boolean segmentsMeet(Pt a, Pt b, Pt c, Pt d) {
    int d1 = Long.signum(orient(a, b, c)), d2 = Long.signum(orient(a, b, d));
    int d3 = Long.signum(orient(c, d, a)), d4 = Long.signum(orient(c, d, b));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return (d1 == 0 && inBox(a, b, c)) || (d2 == 0 && inBox(a, b, d)) ||
           (d3 == 0 && inBox(c, d, a)) || (d4 == 0 && inBox(c, d, b));
}
// Where lines ab and cd meet; null if they are parallel.
static double[] lineMeet(Pt a, Pt b, Pt c, Pt d) {
    long den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (den == 0) return null;
    long num = (c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x);
    double t = (double) num / den;
    return new double[] { a.x + t * (b.x - a.x), a.y + t * (b.y - a.y) };
}`,
        python: `def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def sgn(v):
    return (v > 0) - (v < 0)

def in_box(a, b, p):                      # p within the box spanned by a and b
    return min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])

def segments_meet(a, b, c, d):
    d1, d2 = sgn(orient(a, b, c)), sgn(orient(a, b, d))
    d3, d4 = sgn(orient(c, d, a)), sgn(orient(c, d, b))
    if d1 * d2 < 0 and d3 * d4 < 0:
        return True
    return ((d1 == 0 and in_box(a, b, c)) or (d2 == 0 and in_box(a, b, d)) or
            (d3 == 0 and in_box(c, d, a)) or (d4 == 0 and in_box(c, d, b)))

def line_meet(a, b, c, d):
    """Where lines ab and cd meet; None if they are parallel."""
    den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
    if den == 0:
        return None
    num = (c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])
    t = num / den
    return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))`,
        js: `const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const sgn = (v) => (v > 0) - (v < 0);
const inBox = (a, b, p) =>                     // p within the box spanned by a and b
  Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);

function segmentsMeet(a, b, c, d) {
  const d1 = sgn(orient(a, b, c)), d2 = sgn(orient(a, b, d));
  const d3 = sgn(orient(c, d, a)), d4 = sgn(orient(c, d, b));
  if (d1 * d2 < 0 && d3 * d4 < 0) return true;
  return (d1 === 0 && inBox(a, b, c)) || (d2 === 0 && inBox(a, b, d)) ||
         (d3 === 0 && inBox(c, d, a)) || (d4 === 0 && inBox(c, d, b));
}
// Where lines ab and cd meet; null if they are parallel.
function lineMeet(a, b, c, d) {
  const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (den === 0) return null;
  const num = (c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x);
  const t = num / den;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}`,
        c: `typedef struct { long long x, y; } Pt;
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
int sgn(long long v) { return (v > 0) - (v < 0); }
long long lo(long long a, long long b) { return a < b ? a : b; }
long long hi(long long a, long long b) { return a > b ? a : b; }
int in_box(Pt a, Pt b, Pt p) {                /* p within the box spanned by a and b */
    return lo(a.x, b.x) <= p.x && p.x <= hi(a.x, b.x) && lo(a.y, b.y) <= p.y && p.y <= hi(a.y, b.y);
}
int segments_meet(Pt a, Pt b, Pt c, Pt d) {
    int d1 = sgn(orient(a, b, c)), d2 = sgn(orient(a, b, d));
    int d3 = sgn(orient(c, d, a)), d4 = sgn(orient(c, d, b));
    if (d1 * d2 < 0 && d3 * d4 < 0) return 1;
    return (d1 == 0 && in_box(a, b, c)) || (d2 == 0 && in_box(a, b, d)) ||
           (d3 == 0 && in_box(c, d, a)) || (d4 == 0 && in_box(c, d, b));
}
/* Where lines ab and cd meet; 0 if they are parallel. */
int line_meet(Pt a, Pt b, Pt c, Pt d, double *x, double *y) {
    long long den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (den == 0) return 0;
    long long num = (c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x);
    double t = (double)num / den;
    *x = a.x + t * (b.x - a.x);
    *y = a.y + t * (b.y - a.y);
    return 1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Multiply signs, not values',
      md: 'd1·d2 can overflow 64 bits when each d is near 10¹⁸. Compare sgn(d1)·sgn(d2) instead, as the code does.',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-seg-touch', 'geo-q-seg-collinear', 'geo-q-seg-steps', 'geo-q-meet-parallel'] },
    {
      t: 'deeper',
      title: 'Why the test is right, and many segments at once',
      blocks: [
        {
          t: 'md',
          md: `
**Why four tests.** Line AB splits the plane in two. Segment CD crosses line AB exactly when C and D are on different sides. But crossing the line is not crossing the segment: the meeting point might lie beyond A or B. The second pair of tests, A and B on different sides of line CD, rules that out. Both together pin the meeting point inside both segments.

**Where the formula for t comes from.** X − C = (A − C) + t·(B − A). Taking the cross product with D − C, which kills anything parallel to CD: cross(A − C, D − C) + t·cross(B − A, D − C) = 0, so t = cross(C − A, D − C) / cross(B − A, D − C).
`,
        },
        {
          t: 'md',
          md: `
**Many segments.** Testing every pair of n segments is O(n²). The Shamos–Hoey sweep answers "does any pair cross?" in O(n log n): move a vertical line from left to right, keep the segments it cuts in a balanced tree ordered by height, and test only neighbours in that order when a segment starts or ends. The Bentley–Ottmann algorithm extends it to report all k crossings in O((n + k) log n).
`,
        },
      ],
    },
  ],
}
