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
      t: 'why',
      problem: 'The robot sees only what is ahead of it. For six parcels at known spots it must decide: ahead or behind? And which one does the turning scanner meet first?',
      first: 'Work out the angle of each parcel with a calculator function, and compare the angles.',
      hurts: 'Angle functions give rounded decimals. Two parcels in exactly the same direction can come out a tiny bit different, and the order is then a matter of luck.',
      idea: 'We never needed the angle, only **which side** something is on. Two multiplications and an addition give a number whose sign says it, exactly.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Point', md: 'A place, written as two numbers (x, y).' },
        { term: 'Vector', md: 'A step from one point to another: how far right, and how far up.' },
        { term: 'Dot product', md: 'Multiply the x parts, multiply the y parts, and add. It says how much two steps agree.' },
        { term: 'Cross product', md: 'x of the first times y of the second, minus the other way round. It says to which side the second step turns.' },
      ],
    },
    { t: 'viz', algo: 'geo-treasure', caption: 'Three walks, one arrow. Change the order of the walks: where do you end up now?' },
    {
      t: 'think',
      items: [
        { ask: 'What is a direction, for a program?', md: 'Not an angle. Two numbers: so far to the east, so far to the north. Walks are added number by number.' },
        { ask: 'Do I need the angle to say "ahead" or "behind"?', md: 'No. If I walk 3 east, something 5 to the east is ahead, and something 5 to the west is behind. The **sign** says it.' },
        { ask: 'And when I walk at a slant?', md: 'Then east and north both count, each as much as I move that way: 3 × its east + 1 × its north. That is the **dot product**.' },
        { ask: 'What about left and right?', md: 'The same idea with the numbers crossed over: the **cross product**. Its sign says left or right.' },
        { ask: 'So what is the method?', md: 'Keep whole numbers, multiply, add, and look only at the sign. Angles and roots can stay in the drawer.' },
      ],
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
      t: 'steps',
      title: 'By hand: is the parcel at (5, 0) ahead?',
      items: [
        { title: 'The direction the robot faces', md: 'From O (3, 3) to D (6, 4): 3 right and 1 up, so u = (3, 1).' },
        { title: 'The step to the parcel', md: 'From O to (5, 0): 2 right and 3 down, so v = (2, −3).' },
        { title: 'Multiply and add', md: '3·2 + 1·(−3) = 3. It is positive, so the parcel is ahead.' },
        { title: 'Try the parcel at (1, 6)', md: 'v = (−2, 3), and 3·(−2) + 1·3 = −3. It is negative, so that one is behind.' },
        { title: 'Which does the scanner meet first?', md: 'From the centre (0, 0), take (3, 1) and (1, 2). The cross product 3·2 − 1·1 = 5 is positive, so (1, 2) comes after (3, 1), turning counter-clockwise.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Games', md: 'A guard "sees" you if the dot product of its view and the step to you is large enough.' },
        { place: 'Lighting in 3D pictures', md: 'How bright a surface is follows from the dot product of its direction and the direction of the light.' },
        { place: 'Search by meaning', md: 'Texts are turned into long vectors, and the dot product says how alike two of them are.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Who is closer?',
          ask: 'You are at (0, 0). A shop is at (5, 5), and another at (1, 7). Which one is closer? No roots allowed.',
          work: [
            'Squares of the distances: 25 + 25 = 50.',
            'And 1 + 49 = 50.',
            'With roots, both are 7.0710…, and a rounding error might call one of them closer.',
          ],
          answer: 'neither, they are exactly equally far',
        },
        {
          title: 'Square corners',
          ask: 'Is the corner at B a right angle, for A (1, 2), B (3, 3), C (2, 5)?',
          work: [
            'From B to A: (−2, −1). From B to C: (−1, 2).',
            'Dot product: (−2)·(−1) + (−1)·2 = 2 − 2.',
            '0 means: neither ahead nor behind.',
          ],
          answer: 'yes, a right angle',
        },
      ],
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
      t: 'why',
      problem: 'A GPS log holds a car\'s positions, one after another. We want to say "turn left" or "turn right" at each of them.',
      first: 'Compare the slopes of the road before and after the point.',
      hurts: 'Slope is rise divided by run. A road going straight north has a run of 0, and dividing by 0 fails. A road going back west has the same slope as one going east.',
      idea: 'Forget slopes. Take the two steps as vectors and ask for the **sign of their cross product**. There is no division, so no direction is special.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Orientation', md: 'Whether A → B → C turns left, turns right or goes straight on.' },
        { term: 'Counter-clockwise', md: 'Against the hands of a clock. Turning left all the time takes you round this way.' },
        { term: 'Collinear', md: 'All on one straight line.' },
        { term: 'Convex', md: 'A shape without dents. Going round it, you always turn the same way.' },
      ],
    },
    { t: 'viz', algo: 'geo-road-side', caption: 'You see it at a glance. The number under the picture says the same, by its sign.' },
    {
      t: 'think',
      items: [
        { ask: 'Why not compare slopes?', md: 'A road that goes straight up has no slope: the division would be by 0. And a slope does not say which way I drive.' },
        { ask: 'What do I really ask?', md: 'On which side of my direction does the next step go?' },
        { ask: 'When is a step exactly straight ahead?', md: 'When it is a multiple of my direction: (2, 1) and (4, 2). Then 2·2 − 1·4 = 0.' },
        { ask: 'And if it is a little more to the north, (4, 3)?', md: '2·3 − 1·4 = 2, above 0. That is left. With (4, 1) it is −2, which is right.' },
        { ask: 'So what is the method?', md: 'a.x·b.y − a.y·b.x, and look at the sign. Above 0 left, below 0 right, 0 straight. That is the **orientation test**.' },
      ],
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
      t: 'steps',
      title: 'By hand: the road (0, 0) → (3, 1) → (4, 4) → (6, 5)',
      items: [
        { title: 'The first two steps', md: 'From A to B is (3, 1). From B to C is (1, 3).' },
        { title: 'Cross them', md: '3·3 − 1·1 = 8. It is positive, so the road bends left at B.' },
        { title: 'The next two steps', md: 'From B to C is (1, 3). From C to D is (2, 1).' },
        { title: 'Cross them', md: '1·1 − 3·2 = −5. It is negative, so the road bends right at C.' },
        { title: 'Is it convex?', md: 'One left turn and one right turn. A closed shape with both of them has a dent.' },
      ],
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
      t: 'world',
      items: [
        { place: '3D graphics', md: 'The sign of a triangle\'s turn on the screen says whether we see its front or its back. Backs need not be drawn.' },
        { place: 'Maps', md: 'Whether a house is to the left or to the right of a street is one orientation test.' },
        { place: 'Robots and drones', md: '"Is the target left or right of my path?" decides which way to steer.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Left or right?',
          ask: 'You drive (2, 1) → (5, 2) → (6, 5). Which way do you turn?',
          work: [
            'First step: (3, 1). Second step: (1, 3).',
            '3·3 − 1·1 = 8.',
            'Above 0.',
          ],
          answer: 'left',
        },
        {
          title: 'Is the well inside the triangle?',
          ask: 'The corners are (0, 0), (6, 0) and (0, 6), going round to the left. Is (2, 3) inside?',
          work: [
            'Side 1: 6·3 − 0·2 = 18, so left.',
            'Side 2, from (6, 0) by (−6, 6): the well is (−4, 3) away, (−6)·3 − 6·(−4) = 6, so left.',
            'Side 3, from (0, 6) by (0, −6): the well is (2, −3) away, 0·(−3) − (−6)·2 = 12, so left.',
          ],
          answer: 'yes, it is on the left of all three sides',
        },
      ],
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
      t: 'why',
      problem: 'The planned road runs from (0, 1) to (6, 4). An old one runs from (1, 5) to (5, 0). Do they cross?',
      first: 'Write both roads as y = mx + c, solve for the meeting point, and check that it lies on both.',
      hurts: 'A north–south road has no m. Parallel roads divide by zero. And rounding can put a meeting point just beside a road\'s end, so "touches" becomes "misses".',
      idea: 'Two roads cross when **each one separates the ends of the other**. "Which side?" is the orientation test of the last lesson, in whole numbers.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Segment', md: 'A straight piece with two ends. A line goes on for ever, a segment does not.' },
        { term: 'Proper crossing', md: 'The two cross at a point inside both, not at an end.' },
        { term: 'Bounding box', md: 'The smallest upright rectangle around a segment.' },
        { term: 'Parameter t', md: 'How far along AB you are: 0 at A, 1 at B, ½ in the middle.' },
      ],
    },
    { t: 'viz', algo: 'geo-sight', caption: 'Three walls, three different reasons. Then move Ana and look again.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I want to know first?', md: 'Only **whether** the two roads cross. Where they cross is a second question, and often nobody asks it.' },
        { ask: 'How do I see that two roads do not cross?', md: 'Both ends of one road lie on the same side of the other. Then it never gets across.' },
        { ask: 'Is it enough to test one of the roads?', md: 'No. The road C–D may be split by the long line through A and B, far away from the real road. So test it the other way round, too.' },
        { ask: 'What if a side is exactly 0?', md: 'Then an end lies on the other line. It touches the road only if it also lies between its ends.' },
        { ask: 'So what is the method?', md: 'Four times "which side?": C and D seen from A–B, then A and B seen from C–D. Both pairs separated means that the roads **cross**.' },
      ],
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
      t: 'steps',
      title: 'By hand: A(0, 1), B(6, 4) and C(1, 5), D(5, 0)',
      items: [
        { title: 'Where is C, seen from AB?', md: 'The cross product is 6·4 − 3·1 = 21, so C is on the left.' },
        { title: 'Where is D?', md: '6·(−1) − 3·5 = −21, so D is on the right. The road AB separates C and D.' },
        { title: 'Now from CD', md: 'A gives −21 and B gives 21. The road CD separates A and B too.' },
        { title: 'Decide', md: 'Both are separated, so there is a proper crossing.' },
        { title: 'Where is it?', md: 't = (−21) / (−42) = ½. Halfway from A to B is (3, 2.5).' },
      ],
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
      t: 'world',
      items: [
        { place: 'Circuit boards', md: 'Two copper tracks on one layer must not cross, so design programs test them against each other.' },
        { place: 'Games', md: '"Can this player see that one?" asks whether the line between them crosses a wall.' },
        { place: 'Maps', md: 'Laying one map over another needs all the points where their borders cross.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Do they cross?',
          ask: 'A (0, 0), B (4, 4), and C (0, 4), D (4, 0).',
          work: [
            'Seen from A–B: C gives 4·4 − 4·0 = 16, D gives 4·0 − 4·4 = −16. Different sides.',
            'Seen from C–D, which goes (4, −4): A gives 4·(−4) − (−4)·0 = −16, B gives 4·0 − (−4)·4 = 16. Different sides.',
          ],
          answer: 'yes, they cross',
        },
        {
          title: 'On the line, but too far',
          ask: 'A (0, 0), B (2, 2). C (5, 5) lies on the same line, and D (6, 2) does not. Do they touch?',
          work: [
            'C gives 0, so it is on the line through A and B.',
            'But 5 is not between 0 and 2.',
            'So C is beyond the end of the road, and D gives 2·2 − 2·6 = −8.',
          ],
          answer: 'no',
        },
      ],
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
