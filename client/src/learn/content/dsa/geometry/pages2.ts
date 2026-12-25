import type { Page } from '../../../types'

export const polygons: Page = {
  id: 'polygon-area',
  title: 'Polygon area and point in polygon',
  summary: 'The shoelace formula gives any simple polygon’s area from its corners; a ray from the point, counting crossings, says inside or outside.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'A farmer’s plot is fenced by straight posts, and the land record lists the corners. What is its area? And is the well at (3, 3) inside the plot? Both answers come from cross products of the corners.',
    },
    {
      t: 'why',
      problem: 'The plot has five corners and slanted sides. The land office needs its area from the corner list, and the farmer asks whether the well is on their land.',
      first: 'Cut the plot into triangles and rectangles by hand, and add up the pieces.',
      hurts: 'Every plot needs a new cutting plan, and dents make it harder. An office with thousands of plots needs one rule for all.',
      idea: 'Walk round the fence. **Each side gives one signed triangle with the origin**, and whatever lies outside cancels out. For the well, look in one direction and count the fences you see.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Polygon', md: 'A closed shape with straight sides, given by its corners in order.' },
        { term: 'Simple polygon', md: 'Its sides do not cross each other. Dents are allowed.' },
        { term: 'Signed area', md: 'Positive when the corners go counter-clockwise, negative when they go clockwise.' },
        { term: 'Ray', md: 'A line that starts at a point and goes one way for ever.' },
      ],
    },
    { t: 'viz', algo: 'geo-strips', caption: 'Follow the sum. It goes below zero first, and at the end exactly the field is left.' },
    {
      t: 'think',
      items: [
        { ask: 'What can I measure easily?', md: 'The land between one side and the road below: its width times its middle height.' },
        { ask: 'But I want the field, not the land down to the road.', md: 'Under the upper sides I measure field and land together. Under the lower sides, I measure only the land. So: upper minus lower.' },
        { ask: 'How does the program know upper from lower?', md: 'It need not. Walk round the field: on the upper sides you go left, on the lower ones right. The **sign of the width** does it.' },
        { ask: 'And the well: inside or outside?', md: 'Look from it in one direction. Each fence changes inside to outside, or outside to inside. Far away I am outside.' },
        { ask: 'So what is the method?', md: 'Add signed pieces, once round: the **shoelace formula**. For a point, count the fences on one ray: an odd number means inside.' },
      ],
    },
    {
      t: 'viz',
      algo: 'geo-shoelace',
      caption: 'One term per edge: x_i·y_(i+1) − x_(i+1)·y_i. Half the total is the signed area.',
      ask: [{ at: 'term', nth: 3, q: 'geo-q-shoe-next' }],
    },
    {
      t: 'md',
      md: `
**Shoelace.** Each term x_i·y_(i+1) − x_(i+1)·y_i is cross(P_i, P_(i+1)): twice the signed area of the triangle origin–P_i–P_(i+1). Triangles outside the polygon are added once and taken away once, so the total is twice the polygon’s area. Positive means the corners go counter-clockwise.

**Point in polygon.** Shoot a ray from Q to the right. Each time it crosses an edge it goes from inside to outside or back. Odd crossings: inside.
`,
    },
    {
      t: 'viz',
      algo: 'geo-pip',
      caption: 'An edge counts only if exactly one end is strictly above Q. That rule handles a ray through a corner.',
      ask: [{ at: 'miss', nth: 4, q: 'geo-q-pip-next' }],
    },
    {
      t: 'idea',
      md: '**Area = |Σ cross(P_i, P_(i+1))| / 2**, and **odd crossings mean inside**. Both run in O(n) and stay in whole numbers.',
      points: ['Sign of the sum: + counter-clockwise, − clockwise', 'Count an edge when exactly one end is above Q', 'Check “on an edge” first if the boundary matters'],
    },
    {
      t: 'steps',
      title: 'By hand: corners (1, 0), (6, 1), (5, 5), (2, 4), (0, 2)',
      items: [
        { title: 'First side', md: '1·1 − 6·0 = 1. The sum is 1.' },
        { title: 'Second and third', md: '6·5 − 5·1 = 25 and 5·4 − 2·5 = 10. The sum is 36.' },
        { title: 'Fourth and fifth', md: '2·2 − 0·4 = 4, and back to the start 0·0 − 1·2 = −2. The sum is 38.' },
        { title: 'Halve it', md: '38 / 2 = 19 square units. The sum is positive, so the corners go counter-clockwise.' },
        { title: 'Is (3, 3) inside?', md: 'Look to the right. Only the side from (6, 1) to (5, 5) is in the way. One crossing is odd, so yes.' },
      ],
    },
    {
      t: 'code',
      title: 'Shoelace and point in polygon',
      code: {
        cpp: `struct Pt { long long x, y; };
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

long long twiceArea(const vector<Pt>& p) {      // signed: > 0 counter-clockwise
    long long s = 0;
    int n = p.size();
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        s += a.x * b.y - b.x * a.y;
    }
    return s;
}

// 2: on the boundary, 1: inside, 0: outside
int locate(const vector<Pt>& p, Pt q) {
    int n = p.size();
    bool inside = false;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long long o = orient(a, b, q);
        if (o == 0 && min(a.x, b.x) <= q.x && q.x <= max(a.x, b.x) && min(a.y, b.y) <= q.y && q.y <= max(a.y, b.y)) return 2;
        if ((a.y > q.y) != (b.y > q.y) && (o > 0) == (b.y > a.y)) inside = !inside;
    }
    return inside ? 1 : 0;
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
static long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

static long twiceArea(Pt[] p) {                 // signed: > 0 counter-clockwise
    long s = 0;
    int n = p.length;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        s += a.x * b.y - b.x * a.y;
    }
    return s;
}

// 2: on the boundary, 1: inside, 0: outside
static int locate(Pt[] p, Pt q) {
    int n = p.length;
    boolean inside = false;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long o = orient(a, b, q);
        if (o == 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return 2;
        if ((a.y > q.y) != (b.y > q.y) && (o > 0) == (b.y > a.y)) inside = !inside;
    }
    return inside ? 1 : 0;
}`,
        python: `def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def twice_area(p):                        # signed: > 0 counter-clockwise
    n = len(p)
    return sum(p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1] for i in range(n))

def locate(p, q):                         # 2: on the boundary, 1: inside, 0: outside
    n, inside = len(p), False
    for i in range(n):
        a, b = p[i], p[(i + 1) % n]
        o = orient(a, b, q)
        if o == 0 and min(a[0], b[0]) <= q[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= q[1] <= max(a[1], b[1]):
            return 2
        if (a[1] > q[1]) != (b[1] > q[1]) and (o > 0) == (b[1] > a[1]):
            inside = not inside
    return 1 if inside else 0`,
        js: `const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function twiceArea(p) {                         // signed: > 0 counter-clockwise
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

// 2: on the boundary, 1: inside, 0: outside
function locate(p, q) {
  let inside = false;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const o = orient(a, b, q);
    if (o === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return 2;
    if ((a.y > q.y) !== (b.y > q.y) && (o > 0) === (b.y > a.y)) inside = !inside;
  }
  return inside ? 1 : 0;
}`,
        c: `typedef struct { long long x, y; } Pt;
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
long long lo(long long a, long long b) { return a < b ? a : b; }
long long hi(long long a, long long b) { return a > b ? a : b; }

long long twice_area(const Pt *p, int n) {      /* signed: > 0 counter-clockwise */
    long long s = 0;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        s += a.x * b.y - b.x * a.y;
    }
    return s;
}

/* 2: on the boundary, 1: inside, 0: outside */
int locate(const Pt *p, int n, Pt q) {
    int inside = 0;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        long long o = orient(a, b, q);
        if (o == 0 && lo(a.x, b.x) <= q.x && q.x <= hi(a.x, b.x) && lo(a.y, b.y) <= q.y && q.y <= hi(a.y, b.y)) return 2;
        if ((a.y > q.y) != (b.y > q.y) && (o > 0) == (b.y > a.y)) inside = !inside;
    }
    return inside;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Land records', md: 'Surveyors measure the corners and get the area by this very sum.' },
        { place: 'Delivery zones', md: '"Do we deliver to this address?" is a point-in-polygon test on the zone drawn on the map.' },
        { place: 'Clicking on a map', md: 'The program must find the state or district under your finger.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A triangle',
          ask: 'Corners (0, 0), (4, 0), (1, 3). What is the area?',
          work: [
            'Cross products round the triangle: 0·0 − 4·0 = 0.',
            '4·3 − 1·0 = 12.',
            '1·0 − 0·3 = 0. The sum is 12, which is twice the area.',
          ],
          answer: '6',
        },
        {
          title: 'Counting fences',
          ask: 'From a house you look to the east and see 3 fences of the same field. From the next house you see 2. Which house is inside?',
          work: [
            'At the end of the view you are outside.',
            'Go back: 1 fence means inside, 2 outside, 3 inside.',
            'The other house: 1 inside, 2 outside.',
          ],
          answer: 'the first one',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Rays through corners',
      md: 'A ray that passes exactly through a corner touches two edges. With “strictly above” on one side and “not above” on the other, it is counted once or zero times, never wrongly twice.',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-shoe-area', 'geo-q-shoe-sign', 'geo-q-pip-parity', 'geo-q-pick'] },
    {
      t: 'deeper',
      title: 'Why the shoelace works, Pick’s theorem, and faster point location',
      blocks: [
        {
          t: 'md',
          md: `
**Why the shoelace works.** Fix any point O, say the origin. For each edge, the triangle O–P_i–P_(i+1) has signed area cross(P_i, P_(i+1)) / 2: positive when the edge goes counter-clockwise round O, negative otherwise. A point inside the polygon is covered by the triangles of the edges in front of it one more time positively than negatively; a point outside, equally often both ways. So the sum is exactly the polygon’s signed area. The same argument is the discrete form of Green’s theorem.

**Pick’s theorem.** For a polygon whose corners are lattice points, Area = I + B/2 − 1, where I counts lattice points strictly inside and B those on the boundary. An edge from P to Q carries gcd(|Δx|, |Δy|) boundary points (not counting P). So I = Area − B/2 + 1 comes straight from the shoelace.
`,
        },
        {
          t: 'md',
          md: `
**Winding number.** For a polygon that crosses itself, "inside" can mean an odd number of crossings (even–odd rule) or a non-zero winding number (how many times the boundary goes round Q). Drawing programs offer both fill rules.

**Many queries on a convex polygon.** Sort nothing: from corner P_0, the other corners are already in angle order. Binary search the wedge P_0, P_i, P_(i+1) that contains Q, then one orientation test settles it. O(log n) per query instead of O(n).
`,
        },
      ],
    },
  ],
}

export const hull: Page = {
  id: 'convex-hull',
  title: 'Convex hull: the rubber band around the points',
  summary: 'Stretch a rubber band round all the points and let go: the shape it takes is the convex hull. The monotone chain finds it in O(n log n).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'Phone towers stand at known spots. What is the smallest convex fence that encloses all of them? Which two towers are farthest apart? Both questions start with the convex hull: the points a rubber band would touch.',
    },
    {
      t: 'why',
      problem: 'Eight towers stand in a field. We want the shortest fence that goes round all of them.',
      first: 'Take every pair of towers. The straight line between them is part of the fence if all the other towers are on one side.',
      hurts: 'There are about n²/2 pairs, and each looks at n towers. For 1,000 towers that is about 500 million checks.',
      idea: 'Go through the towers from left to right, and **always turn the same way**. If the newest tower makes the fence bend inwards, the one before it was not on the fence. Drop it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Convex hull', md: 'The smallest shape without dents that holds all the points.' },
        { term: 'Lower and upper hull', md: 'The part of the fence below, and the part above, from the leftmost to the rightmost point.' },
        { term: 'Chain', md: 'The points kept so far, as a stack: the newest is on top.' },
        { term: 'Pop', md: 'Take the newest point off the stack.' },
      ],
    },
    { t: 'viz', algo: 'geo-fence-pairs', caption: 'Testing pairs gives the right fence. The number of checks is the trouble.' },
    {
      t: 'think',
      items: [
        { ask: 'What does a fence round all trees look like?', md: 'Like a rubber band. Going round it, I always turn the same way. An inward bend could be cut off, and the fence would be shorter.' },
        { ask: 'Which trees are on it for certain?', md: 'The one furthest to the left, and the one furthest to the right.' },
        { ask: 'Can I build it in order, from left to right?', md: 'Yes. Each new tree is the furthest right so far, so it belongs to the fence for the moment.' },
        { ask: 'What may be wrong now?', md: 'The tree **before** it. If the fence bends inwards there, that tree was on it too early. Take it out, and look at the one before that.' },
        { ask: 'So what is the method?', md: 'Sort by x, keep a stack, and pop while the last turn goes the wrong way. Once below, once above. That is the **monotone chain**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'geo-monotone',
      caption: 'Sorted left to right, the chain keeps only left turns. A right turn pops the last point.',
      ask: [{ at: 'pop', nth: 3, q: 'geo-q-mono-next' }],
    },
    {
      t: 'md',
      md: `
**Monotone chain (Andrew).** Sort by x, then y. The lower hull goes left to right turning only left: before pushing a point, pop the chain’s last point while it would make a right turn or a straight line. Then walk right to left the same way for the upper hull. After sorting, the walks are O(n).

**Gift wrapping (Jarvis)** starts at the lowest point and repeatedly picks the point with everything else on its left: O(n·h), fast when the hull h is small.
`,
    },
    {
      t: 'viz',
      algo: 'geo-jarvis',
      caption: 'From the current hull point, the candidate is replaced whenever a point lies to its right.',
      ask: [{ at: 'try', nth: 1, q: 'geo-q-jarvis-next' }],
    },
    {
      t: 'idea',
      md: '**A hull only turns one way**: keep a stack and pop while the newest three points do not turn left. Sorting dominates: O(n log n).',
      points: ['Pop on cross ≤ 0 to drop collinear points', 'Lower hull left to right, upper hull right to left', 'Jarvis: O(n·h), good when h is tiny'],
    },
    {
      t: 'steps',
      title: 'By hand: the lower fence of the eight points',
      items: [
        { title: 'Sort from left to right', md: 'A(0, 1), G(1, 4), B(2, 0), H(3, 2), C(3, 3), F(4, 5), D(5, 1), E(6, 4).' },
        { title: 'A, G, then B', md: 'The path A → G → B turns right. So G is not on the lower fence, and we pop it.' },
        { title: 'H, C and F come', md: 'Popping whenever the path turns right, we now hold A, B, H, F.' },
        { title: 'D comes', md: 'H → F → D turns right, so F goes. B → H → D turns right, so H goes too. We hold A, B, D.' },
        { title: 'E comes', md: 'The path turns left. The lower fence is A, B, D, E. Walk back in the same way for the upper one.' },
      ],
    },
    {
      t: 'code',
      title: 'Monotone chain',
      code: {
        cpp: `struct Pt { long long x, y; };
bool operator<(Pt a, Pt b) { return a.x != b.x ? a.x < b.x : a.y < b.y; }
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// Hull corners counter-clockwise, starting from the lowest-left point; collinear points dropped.
vector<Pt> convexHull(vector<Pt> p) {
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end(), [](Pt a, Pt b) { return a.x == b.x && a.y == b.y; }), p.end());
    int n = p.size(), k = 0;
    if (n < 3) return p;
    vector<Pt> h(2 * n);
    for (int i = 0; i < n; i++) {                       // lower hull
        while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {       // upper hull
        while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    h.resize(k - 1);                                    // the last point repeats the first
    return h;
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
static long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// Hull corners counter-clockwise, starting from the lowest-left point; collinear points dropped.
static List<Pt> convexHull(List<Pt> pts) {
    List<Pt> p = new ArrayList<>();
    List<Pt> sorted = new ArrayList<>(pts);
    sorted.sort((a, b) -> a.x != b.x ? Long.compare(a.x, b.x) : Long.compare(a.y, b.y));
    for (Pt q : sorted)
        if (p.isEmpty() || p.get(p.size() - 1).x != q.x || p.get(p.size() - 1).y != q.y) p.add(q);
    int n = p.size(), k = 0;
    if (n < 3) return p;
    Pt[] h = new Pt[2 * n];
    for (int i = 0; i < n; i++) {                       // lower hull
        while (k >= 2 && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
        h[k++] = p.get(i);
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {       // upper hull
        while (k >= t && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
        h[k++] = p.get(i);
    }
    return new ArrayList<>(Arrays.asList(h).subList(0, k - 1));   // the last point repeats the first
}`,
        python: `def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def convex_hull(points):
    """Hull corners counter-clockwise, from the lowest-left point; collinear points dropped."""
    p = sorted(set(points))
    if len(p) < 3:
        return p
    h = []
    for q in p:                               # lower hull
        while len(h) >= 2 and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    t = len(h) + 1
    for q in reversed(p[:-1]):                # upper hull
        while len(h) >= t and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]                             # the last point repeats the first`,
        js: `const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

// Hull corners counter-clockwise, starting from the lowest-left point; collinear points dropped.
function convexHull(points) {
  const p = points.slice().sort((a, b) => a.x - b.x || a.y - b.y)
    .filter((q, i, s) => i === 0 || q.x !== s[i - 1].x || q.y !== s[i - 1].y);
  if (p.length < 3) return p;
  const h = [];
  for (const q of p) {                                // lower hull
    while (h.length >= 2 && orient(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
    h.push(q);
  }
  for (let i = p.length - 2, t = h.length + 1; i >= 0; i--) {   // upper hull
    while (h.length >= t && orient(h[h.length - 2], h[h.length - 1], p[i]) <= 0) h.pop();
    h.push(p[i]);
  }
  h.pop();                                            // the last point repeats the first
  return h;
}`,
        c: `#include <stdlib.h>
typedef struct { long long x, y; } Pt;
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
int cmp_pt(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    if (a->x != b->x) return a->x < b->x ? -1 : 1;
    return (a->y > b->y) - (a->y < b->y);
}
/* Writes the hull corners counter-clockwise into h (room for 2n points) and returns how many.
   Collinear points are dropped; p is sorted in place. */
int convex_hull(Pt *p, int n, Pt *h) {
    qsort(p, n, sizeof(Pt), cmp_pt);
    int m = 0;
    for (int i = 0; i < n; i++)
        if (m == 0 || p[m - 1].x != p[i].x || p[m - 1].y != p[i].y) p[m++] = p[i];
    if (m < 3) { for (int i = 0; i < m; i++) h[i] = p[i]; return m; }
    int k = 0;
    for (int i = 0; i < m; i++) {                       /* lower hull */
        while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    for (int i = m - 2, t = k + 1; i >= 0; i--) {       /* upper hull */
        while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    return k - 1;                                       /* the last point repeats the first */
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Collision tests', md: 'Games wrap an odd shape in its hull, because shapes without dents are quick to test against each other.' },
        { place: 'Animal ranges', md: 'Biologists draw the hull around all sightings to estimate where a group lives.' },
        { place: 'When it misleads', md: 'One far-away wrong point stretches the whole hull. Check for such points first.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The lower fence by hand',
          ask: 'Trees, sorted: (0, 1), (2, 0), (4, 2), (6, 0). Which are on the lower fence?',
          work: [
            '(0, 1), (2, 0), then (4, 2): the turn goes left. Fine so far.',
            'Now (6, 0): from (2, 0) by (4, 2) to (6, 0) it turns right. Take out (4, 2).',
            '(0, 1), (2, 0), (6, 0): left.',
          ],
          answer: '(0, 1), (2, 0), (6, 0)',
        },
        {
          title: 'Each tree out only once',
          ask: '100,000 trees, and at some new tree 500 old ones are taken out at once. Is the method slow, then?',
          work: [
            'A tree that was taken out never comes back on this side.',
            'So there are at most 100,000 removals in all.',
            'The sorting is the larger part of the work.',
          ],
          answer: 'no, 500 once is not 500 each time',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Keep or drop collinear points?',
      md: 'Popping on cross ≤ 0 drops points in the middle of a hull edge. If the problem wants them, pop only on cross < 0, and take care with all points on one line.',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-hull-pops', 'geo-q-hull-cost', 'geo-q-hull-collinear', 'geo-q-hull-order'] },
    {
      t: 'deeper',
      title: 'Why O(n log n) is the best possible, and other hull algorithms',
      blocks: [
        {
          t: 'md',
          md: `
**Why the stack is right.** After processing the sorted points up to p, the chain is the lower hull of those points: it turns left everywhere, and every processed point lies on or above it. A popped point lies on or above the segment that replaces it, so it can never be on the lower hull of more points. Each point is pushed once per half and popped at most once, so the walks are linear.

**A lower bound.** Put the numbers x₁, …, x_n on the parabola as points (x_i, x_i²). All of them are hull corners, and the hull lists them in sorted order. So any hull algorithm can sort, and sorting by comparisons needs Ω(n log n). Hull algorithms cannot beat O(n log n) in general.
`,
        },
        {
          t: 'md',
          md: `
**Other algorithms.** Graham scan sorts by angle round the lowest point and uses the same stack. Quickhull splits by the farthest point from a line, like quicksort: fast on random input, O(n²) at worst. Chan's algorithm combines Graham and Jarvis to reach O(n log h), which is optimal when the hull is small.

**Dynamic hulls.** Points arriving one by one can keep an upper and a lower hull in ordered sets, each insert costing O(log n) amortised. This is the "convex hull trick" used to speed up dynamic programming over lines.
`,
        },
      ],
    },
  ],
}

export const pairs: Page = {
  id: 'closest-pair',
  title: 'Closest and farthest pairs',
  summary: 'Divide and conquer finds the two nearest points in O(n log n); rotating calipers on the hull find the two farthest in O(n) after the hull.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'Air traffic control tracks 10⁵ planes. Which two are dangerously close? Comparing every pair is 5·10⁹ checks. Which two are farthest apart, to size the radar? Both can be found in O(n log n).',
    },
    {
      t: 'why',
      problem: 'The radar shows 10⁵ planes. Controllers must know the two that are closest, again and again.',
      first: 'Measure the distance of every pair.',
      hurts: 'That is about 5·10⁹ distances for one picture of the sky. At 10⁸ a second it takes 50 seconds, and by then the planes have moved.',
      idea: 'Split the sky down the middle and solve each half. Then only **pairs across the middle** are left, and they must be very near the line. Hardly any plane has to be looked at again.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Divide and conquer', md: 'Split the problem, solve the parts, and join the answers.' },
        { term: 'Strip', md: 'The band on both sides of the middle line, as wide as the best distance so far.' },
        { term: 'Squared distance', md: 'dx² + dy². It gives the same order as the distance, without a square root.' },
        { term: 'Calipers', md: 'Two parallel jaws, like the tool that measures a pipe, turned once around the hull.' },
      ],
    },
    {
      t: 'viz',
      algo: 'geo-all-pairs',
      caption: 'The obvious way. Watch the counter: eight planes already need 28 distances.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is wasted?', md: 'Most pairs are far apart. A plane over Delhi is measured against one over Chennai.' },
        { ask: 'How do I leave out far pairs?', md: 'Split the sky down the middle. Each half is the same question with fewer planes. Say the best of both halves is 5 km.' },
        { ask: 'What have I missed?', md: 'Pairs with one plane on each side. But only planes **within 5 km of the line** can still beat the 5 km.' },
        { ask: 'And if all planes are near the line?', md: 'Look at them from bottom to top. Within 5 km of height there is room for only a few, because on each side any two are at least 5 km apart.' },
        { ask: 'So what is the method?', md: 'Solve both halves, then check the strip, each plane against at most 7 others. That is **divide and conquer**, with n log n steps.' },
      ],
    },
    {
      t: 'viz',
      algo: 'geo-closest',
      caption: 'Solve each half, then check only the strip near the split line, in order of y.',
      ask: [{ at: 'base', nth: 2, q: 'geo-q-closest-strip' }],
    },
    {
      t: 'md',
      md: `
**Closest pair.** Sort by x and split at the middle. Recursively, each half gives its best distance; let d be the smaller. A closer pair must have one point on each side, both within d of the split line. Sort that strip by y: each point needs to check at most 7 points above it.

**Farthest pair.** It is always two hull corners. Walk the hull’s edges; the corner farthest from the current edge only moves forward.
`,
    },
    {
      t: 'viz',
      algo: 'geo-calipers',
      caption: 'For each hull edge, the opposite corner moves forward while the next one is farther from the edge.',
      ask: [{ at: 'check', nth: 1, q: 'geo-q-calipers-next' }],
    },
    {
      t: 'idea',
      md: '**Closest: the strip holds few candidates. Farthest: two hull corners, found by a pointer that never goes back.**',
      points: ['Closest pair: T(n) = 2T(n/2) + O(n) with a merge by y', 'Each strip point checks at most 7 neighbours', 'Rotating calipers: O(h) after the hull'],
    },
    {
      t: 'steps',
      title: 'By hand: eight planes',
      items: [
        { title: 'Split at x = 4', md: 'On the left (0, 2), (1, 7), (2, 4), (3, 0). On the right (4, 5), (5, 3), (6, 7), (7, 1).' },
        { title: 'Best on the left', md: '(0, 2) and (2, 4): 4 + 4 = 8, squared.' },
        { title: 'Best on the right', md: '(4, 5) and (5, 3): 1 + 4 = 5. This is the best so far, about 2.24 apart.' },
        { title: 'Now across the middle', md: 'Only planes nearer than 2.24 to the line x = 4 matter. That leaves out (0, 2), (1, 7) and (7, 1).' },
        { title: 'Check that strip', md: 'Going up by height, no pair in it is closer. The answer is √5.' },
      ],
    },
    {
      t: 'code',
      title: 'Closest pair and the farthest pair (squared distances)',
      code: {
        cpp: `struct Pt { long long x, y; };
long long dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// p[l..r) is sorted by x; on return it is sorted by y. best: smallest squared distance so far.
void rec(vector<Pt>& p, int l, int r, long long& best, vector<Pt>& tmp) {
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) best = min(best, dist2(p[i], p[j]));
        sort(p.begin() + l, p.begin() + r, [](Pt a, Pt b) { return a.y < b.y; });
        return;
    }
    int m = (l + r) / 2;
    long long midx = p[m].x;
    rec(p, l, m, best, tmp);
    rec(p, m, r, best, tmp);
    inplace_merge(p.begin() + l, p.begin() + m, p.begin() + r, [](Pt a, Pt b) { return a.y < b.y; });
    int k = 0;
    for (int i = l; i < r; i++) {
        if ((p[i].x - midx) * (p[i].x - midx) >= best) continue;
        for (int j = k - 1; j >= 0 && (p[i].y - tmp[j].y) * (p[i].y - tmp[j].y) < best; j--)
            best = min(best, dist2(p[i], tmp[j]));
        tmp[k++] = p[i];
    }
}
long long closestPair(vector<Pt> p) {           // needs at least 2 points
    sort(p.begin(), p.end(), [](Pt a, Pt b) { return a.x != b.x ? a.x < b.x : a.y < b.y; });
    long long best = LLONG_MAX;
    vector<Pt> tmp(p.size());
    rec(p, 0, p.size(), best, tmp);
    return best;
}

// h: convex hull, counter-clockwise, no three corners in a line.
long long farthestPair(const vector<Pt>& h) {
    int k = h.size();
    if (k == 1) return 0;
    if (k == 2) return dist2(h[0], h[1]);
    long long best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
        best = max({best, dist2(h[i], h[j]), dist2(h[i2], h[j])});
    }
    return best;
}`,
        java: `static class Pt { long x, y; Pt(long x, long y) { this.x = x; this.y = y; } }
static long dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
static long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

static long best;
static Pt[] tmp;
// p[l..r) is sorted by x; on return it is sorted by y.
static void rec(Pt[] p, int l, int r) {
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) best = Math.min(best, dist2(p[i], p[j]));
        Arrays.sort(p, l, r, (a, b) -> Long.compare(a.y, b.y));
        return;
    }
    int m = (l + r) / 2;
    long midx = p[m].x;
    rec(p, l, m);
    rec(p, m, r);
    Pt[] merged = new Pt[r - l];                        // merge the halves by y
    for (int i = l, j = m, t = 0; t < r - l; t++)
        merged[t] = (j >= r || (i < m && p[i].y <= p[j].y)) ? p[i++] : p[j++];
    System.arraycopy(merged, 0, p, l, r - l);
    int k = 0;
    for (int i = l; i < r; i++) {
        if ((p[i].x - midx) * (p[i].x - midx) >= best) continue;
        for (int j = k - 1; j >= 0 && (p[i].y - tmp[j].y) * (p[i].y - tmp[j].y) < best; j--)
            best = Math.min(best, dist2(p[i], tmp[j]));
        tmp[k++] = p[i];
    }
}
static long closestPair(Pt[] pts) {             // needs at least 2 points
    Pt[] p = pts.clone();
    Arrays.sort(p, (a, b) -> a.x != b.x ? Long.compare(a.x, b.x) : Long.compare(a.y, b.y));
    best = Long.MAX_VALUE;
    tmp = new Pt[p.length];
    rec(p, 0, p.length);
    return best;
}

// h: convex hull, counter-clockwise, no three corners in a line.
static long farthestPair(Pt[] h) {
    int k = h.length;
    if (k == 1) return 0;
    if (k == 2) return dist2(h[0], h[1]);
    long best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
        best = Math.max(best, Math.max(dist2(h[i], h[j]), dist2(h[i2], h[j])));
    }
    return best;
}`,
        python: `import heapq

def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def closest_pair(points):                 # needs at least 2 points
    def rec(p):                           # p sorted by x; returns (best, p sorted by y)
        if len(p) <= 3:
            best = min(dist2(p[i], p[j]) for i in range(len(p)) for j in range(i + 1, len(p))) if len(p) > 1 else float('inf')
            return best, sorted(p, key=lambda q: q[1])
        m = len(p) // 2
        midx = p[m][0]
        b1, left = rec(p[:m])
        b2, right = rec(p[m:])
        best = min(b1, b2)
        by_y = list(heapq.merge(left, right, key=lambda q: q[1]))
        strip = []
        for q in by_y:
            if (q[0] - midx) ** 2 >= best:
                continue
            for s in reversed(strip):
                if (q[1] - s[1]) ** 2 >= best:
                    break
                best = min(best, dist2(q, s))
            strip.append(q)
        return best, by_y
    return rec(sorted(points))[0]

def farthest_pair(h):                     # h: hull, counter-clockwise, no three corners in a line
    k = len(h)
    if k == 1:
        return 0
    if k == 2:
        return dist2(h[0], h[1])
    best, j = 0, 1
    for i in range(k):
        i2 = (i + 1) % k
        while orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j]):
            j = (j + 1) % k
        best = max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]))
    return best`,
        js: `const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function closestPair(points) {                 // needs at least 2 points
  const p = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const tmp = new Array(p.length);
  let best = Infinity;
  function rec(l, r) {                         // p[l..r) sorted by x; left sorted by y
    if (r - l <= 3) {
      for (let i = l; i < r; i++) for (let j = i + 1; j < r; j++) best = Math.min(best, dist2(p[i], p[j]));
      const part = p.slice(l, r).sort((a, b) => a.y - b.y);
      for (let i = l; i < r; i++) p[i] = part[i - l];
      return;
    }
    const m = (l + r) >> 1, midx = p[m].x;
    rec(l, m);
    rec(m, r);
    const merged = [];
    for (let i = l, j = m; merged.length < r - l;) merged.push(j >= r || (i < m && p[i].y <= p[j].y) ? p[i++] : p[j++]);
    for (let i = l; i < r; i++) p[i] = merged[i - l];
    let k = 0;
    for (let i = l; i < r; i++) {
      if ((p[i].x - midx) ** 2 >= best) continue;
      for (let j = k - 1; j >= 0 && (p[i].y - tmp[j].y) ** 2 < best; j--) best = Math.min(best, dist2(p[i], tmp[j]));
      tmp[k++] = p[i];
    }
  }
  rec(0, p.length);
  return best;
}

// h: convex hull, counter-clockwise, no three corners in a line.
function farthestPair(h) {
  const k = h.length;
  if (k === 1) return 0;
  if (k === 2) return dist2(h[0], h[1]);
  let best = 0;
  for (let i = 0, j = 1; i < k; i++) {
    const i2 = (i + 1) % k;
    while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
    best = Math.max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]));
  }
  return best;
}`,
        c: `#include <stdlib.h>
#include <string.h>
typedef struct { long long x, y; } Pt;
long long dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
int by_x(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    if (a->x != b->x) return a->x < b->x ? -1 : 1;
    return (a->y > b->y) - (a->y < b->y);
}
int by_y(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    return (a->y > b->y) - (a->y < b->y);
}

long long best;
Pt *tmp, *buf;
/* p[l..r) is sorted by x; on return it is sorted by y. */
void rec(Pt *p, int l, int r) {
    if (r - l <= 3) {
        for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) if (dist2(p[i], p[j]) < best) best = dist2(p[i], p[j]);
        qsort(p + l, r - l, sizeof(Pt), by_y);
        return;
    }
    int m = (l + r) / 2;
    long long midx = p[m].x;
    rec(p, l, m);
    rec(p, m, r);
    for (int i = l, j = m, t = 0; t < r - l; t++)       /* merge the halves by y */
        buf[t] = (j >= r || (i < m && p[i].y <= p[j].y)) ? p[i++] : p[j++];
    memcpy(p + l, buf, (r - l) * sizeof(Pt));
    int k = 0;
    for (int i = l; i < r; i++) {
        if ((p[i].x - midx) * (p[i].x - midx) >= best) continue;
        for (int j = k - 1; j >= 0 && (p[i].y - tmp[j].y) * (p[i].y - tmp[j].y) < best; j--)
            if (dist2(p[i], tmp[j]) < best) best = dist2(p[i], tmp[j]);
        tmp[k++] = p[i];
    }
}
long long closest_pair(Pt *p, int n) {          /* needs n >= 2; reorders p */
    qsort(p, n, sizeof(Pt), by_x);
    best = 0x7fffffffffffffffLL;
    tmp = malloc(n * sizeof(Pt));
    buf = malloc(n * sizeof(Pt));
    rec(p, 0, n);
    free(tmp);
    free(buf);
    return best;
}

/* h: convex hull, counter-clockwise, no three corners in a line. */
long long farthest_pair(const Pt *h, int k) {
    if (k == 1) return 0;
    if (k == 2) return dist2(h[0], h[1]);
    long long res = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
        if (dist2(h[i], h[j]) > res) res = dist2(h[i], h[j]);
        if (dist2(h[i2], h[j]) > res) res = dist2(h[i2], h[j]);
    }
    return res;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Avoiding collisions', md: 'Ships, planes and drones need warnings about the nearest pair.' },
        { place: 'Finding doubles', md: 'Two shops at almost the same place on a map are often one shop, entered twice.' },
        { place: 'Farthest pair', md: 'It gives the width of a set of points: how large a cover or a plate must be.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'What is in the strip?',
          ask: 'The line is at x = 10, and the best so far is 3. Planes at x = 2, 6, 8, 9, 12, 13, 15. Which of them are looked at again?',
          work: [
            'Closer than 3 to the line: x between 7 and 13.',
            '8, 9 and 12 are inside.',
            '13 is exactly 3 away, so it cannot be part of a **better** pair.',
          ],
          answer: '8, 9 and 12',
        },
        {
          title: 'One dimension only',
          ask: 'Times of the day: 14, 3, 27, 9, 25. Which two are closest?',
          work: [
            'Sort them: 3, 9, 14, 25, 27.',
            'The closest pair stands side by side.',
            'Differences: 6, 5, 11, 2.',
          ],
          answer: '25 and 27; on a line, sorting alone is enough',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Sort the strip by y without re-sorting',
      md: 'Sorting the strip from scratch at every level costs O(n log² n). Merging the two halves by y as the recursion returns, as in the code, keeps it O(n log n).',
    },
    { t: 'check', title: 'Check yourself', ids: ['geo-q-closest-seven', 'geo-q-closest-cost', 'geo-q-far-hull', 'geo-q-far-cost'] },
    {
      t: 'deeper',
      title: 'The packing argument, and a randomized closest pair',
      blocks: [
        {
          t: 'md',
          md: `
**Why few neighbours.** Take a point p in the strip and look at the points above it, less than d higher. They sit in a rectangle 2d wide and d tall, centred on the split line. Cut it into eight d/2 × d/2 squares. Two points in one square would be less than d apart (the diagonal is d/√2), but both lie on the same side of the split, where every pair is at least d apart. So each square holds at most one point: p needs at most 7 comparisons.

**Recurrence.** T(n) = 2T(n/2) + O(n) gives O(n log n).
`,
        },
        {
          t: 'md',
          md: `
**A randomized way.** Shuffle the points and add them one at a time into a grid of d × d cells, where d is the best distance so far. A new point looks in its 3 × 3 cells. If it makes d smaller, rebuild the grid. The chance that point i lowers d is at most 2/i, so the expected total work is O(n). Rabin (1976) first reached expected linear time; this grid version is from Golin, Raman, Schwarz and Smid.

**Calipers do more.** The same moving pointer gives the minimum width of a point set, the smallest enclosing rectangle and the largest triangle with corners on the hull.
`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: geometry',
  summary: 'The formulas, which algorithm for which question, and the traps.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
| Formula | Meaning |
|---|---|
| a·b = a.x·b.x + a.y·b.y | > 0 under 90°, 0 at a right angle |
| a×b = a.x·b.y − a.y·b.x | > 0 when b is counter-clockwise from a |
| orient(A, B, C) = (B − A)×(C − A) | left turn, right turn or straight |
| abs(orient(A, B, C)) / 2 | the triangle’s area |
| Σ cross(P_i, P_(i+1)) / 2 | a polygon’s signed area |
| A = I + B/2 − 1 | Pick’s theorem for lattice polygons |
`,
    },
    {
      t: 'md',
      md: `
| You need… | Use | Cost |
|---|---|---|
| Do two segments meet? | Four orientations plus a box check | O(1) |
| Where do two lines meet? | t = cross(C − A, D − C) / cross(B − A, D − C) | O(1) |
| Is Q inside a polygon? | Ray casting, count crossings | O(n) |
| The convex hull | Monotone chain | O(n log n) |
| The closest two points | Divide and conquer with a strip | O(n log n) |
| The farthest two points | Hull, then rotating calipers | O(n log n) |
`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The traps',
      md: 'Use 64-bit integers for every cross product. Compare squared distances. Multiply signs, not big values. A ray through a corner needs the half-open rule. Decide whether collinear hull points stay. Check the case of all points on one line.',
    },
    {
      t: 'complexity',
      title: 'At a glance',
      rows: [
        { op: 'Dot, cross, orientation', time: 'O(1)', space: 'O(1)' },
        { op: 'Sort by angle', time: 'O(n log n)', space: 'O(1) extra' },
        { op: 'Shoelace area, point in polygon', time: 'O(n)', space: 'O(1)' },
        { op: 'Monotone chain hull', time: 'O(n log n)', space: 'O(n)' },
        { op: 'Gift wrapping hull', time: 'O(n·h)', space: 'O(h)' },
        { op: 'Closest pair', time: 'O(n log n)', space: 'O(n)' },
        { op: 'Rotating calipers', time: 'O(h) after the hull', space: 'O(1)' },
      ],
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: geometry',
  summary: 'Sixteen questions from the whole chapter: signs, areas, crossings, hulls and pairs.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Sixteen questions from every lesson. Work each one on paper first, then open its explanation, and go back to the lesson for any you miss.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'geo-q-t-dot', 'geo-q-t-cross', 'geo-q-t-orient', 'geo-q-t-area',
        'geo-q-t-tri', 'geo-q-t-seg', 'geo-q-t-pip', 'geo-q-t-pick',
        'geo-q-t-hull', 'geo-q-t-hull-size', 'geo-q-t-pick-algo', 'geo-q-t-closest',
        'geo-q-t-far', 'geo-q-t-bug-int', 'geo-q-t-bug-ray', 'geo-q-t-term',
      ],
    },
  ],
}
