"""Geometry — judged problems.

Every coordinate is an integer and every answer is exact: signs, whole
numbers, halves or reduced fractions, so no floating-point output is ever
compared. Coordinates are kept small enough that every intermediate value
stays below 2^53, so JavaScript numbers are exact too. Efficient references
are cross-checked against brute force on small random inputs (the asserts
after each section).
"""
import math
import random
from fractions import Fraction
from lib import *  # noqa: F401,F403

T = 'geometry'


def nums(s):
    return list(map(int, s.split()))


def out_lines(xs):
    return '\n'.join(map(str, xs)) + ('\n' if xs else '')


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def on_seg(a, b, p):
    return orient(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def rp(lo, hi):
    return (random.randint(lo, hi), random.randint(lo, hi))


def pts_text(ps):
    return f'{len(ps)}\n' + ''.join(f'{x} {y}\n' for x, y in ps)


def read_pts(v, n, at=0):
    return [(v[at + 2 * i], v[at + 2 * i + 1]) for i in range(n)]


def distinct_pts(n, lo, hi):
    s = set()
    while len(s) < n:
        s.add(rp(lo, hi))
    ps = list(s)
    random.shuffle(ps)
    return ps


def hull_strict(points):
    """Hull corners counter-clockwise from the smallest (x, y); collinear points dropped."""
    p = sorted(set(points))
    if len(p) < 3:
        return p
    h = []
    for q in p:
        while len(h) >= 2 and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    t = len(h) + 1
    for q in reversed(p[:-1]):
        while len(h) >= t and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]


def hull_brute(points):
    """Corners by definition: a point is a corner if some line through it has every other point strictly on one side...
    checked as: not inside or on any triangle / segment of other points."""
    p = sorted(set(points))
    if len(p) < 3:
        return set(p)
    res = set()
    for q in p:
        others = [r for r in p if r != q]
        corner = True
        for i in range(len(others)):
            for j in range(i + 1, len(others)):
                if on_seg(others[i], others[j], q):
                    corner = False
                    break
                for k in range(j + 1, len(others)):
                    a, b, c = others[i], others[j], others[k]
                    o1, o2, o3 = orient(a, b, q), orient(b, c, q), orient(c, a, q)
                    if orient(a, b, c) != 0 and ((o1 >= 0 and o2 >= 0 and o3 >= 0) or (o1 <= 0 and o2 <= 0 and o3 <= 0)):
                        corner = False
                        break
                if not corner:
                    break
            if not corner:
                break
        if corner:
            res.add(q)
    return res


for _ in range(150):
    ps = [rp(0, 6) for _ in range(random.randint(1, 9))]
    assert set(hull_strict(ps)) == hull_brute(ps), ps


def half_text(twice):
    """twice ≥ 0: print twice / 2 exactly, as N or N.5."""
    return f'{twice // 2}' + ('.5' if twice % 2 else '')


# ───────────────────────── points and vectors ─────────────────────────

def sol_ahead(inp):
    v = nums(inp)
    ox, oy, dx, dy, q = v[:5]
    ux, uy = dx - ox, dy - oy
    res = []
    for i in range(q):
        px, py = v[5 + 2 * i], v[6 + 2 * i]
        d = ux * (px - ox) + uy * (py - oy)
        res.append('AHEAD' if d > 0 else 'BEHIND' if d < 0 else 'SIDE')
    return out_lines(res)


def ahead_case(q, lo, hi):
    o = rp(lo, hi)
    d = o
    while d == o:
        d = rp(lo, hi)
    qs = [rp(lo, hi) for _ in range(q)]
    # a few points exactly to the side
    ux, uy = d[0] - o[0], d[1] - o[1]
    for k in range(min(3, q)):
        p = (o[0] - uy * (k + 1), o[1] + ux * (k + 1))
        if abs(p[0]) <= 10 ** 7 and abs(p[1]) <= 10 ** 7:
            qs[k] = p
    random.shuffle(qs)
    return f'{o[0]} {o[1]} {d[0]} {d[1]}\n{q}\n' + ''.join(f'{x} {y}\n' for x, y in qs)


add('geo-c-ahead', 'Ahead or behind?', T, 'points-vectors', 800, ['geometry', 'dot product'],
    '<p>You stand at O and face the point D. For each point P, say whether it is ahead of you (less than 90° from where you face), '
    'behind you (more than 90°), or exactly to your side (90°).</p>',
    '<p>Line 1: O<sub>x</sub> O<sub>y</sub> D<sub>x</sub> D<sub>y</sub> (O ≠ D). Line 2: q. Then q lines, each a point P. '
    '1 ≤ q ≤ 10<sup>5</sup>; all coordinates are integers with absolute value at most 10<sup>7</sup>. P may equal O; then print <code>SIDE</code>.</p>',
    '<p>q lines: <code>AHEAD</code>, <code>BEHIND</code> or <code>SIDE</code>.</p>',
    sol_ahead,
    samples=['3 3 6 4\n4\n4 6\n1 6\n5 0\n3 3\n'],
    edge=['0 0 1 0\n3\n5 0\n-5 0\n0 7\n', '0 0 0 -1\n2\n0 -9\n3 0\n', ahead_case(20, -3, 3)],
    rand=lambda: ahead_case(random.randint(1, 300), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7)),
    n_rand=6,
    large=lambda: ahead_case(30000, -10 ** 7, 10 ** 7),
    viz='geo-dot')


def upper(p):
    return p[1] > 0 or (p[1] == 0 and p[0] > 0)


def sol_angle_sort(inp):
    v = nums(inp)
    n = v[0]
    ps = read_pts(v, n, 1)
    import functools

    def cmp(a, b):
        ha, hb = upper(a), upper(b)
        if ha != hb:
            return -1 if ha else 1
        c = a[0] * b[1] - a[1] * b[0]
        if c != 0:
            return -1 if c > 0 else 1
        da, db = a[0] ** 2 + a[1] ** 2, b[0] ** 2 + b[1] ** 2
        return (da > db) - (da < db)
    ps.sort(key=functools.cmp_to_key(cmp))
    return ''.join(f'{x} {y}\n' for x, y in ps)


def angle_brute(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    def ang(p):
        a = math.atan2(p[1], p[0])
        return a if a >= 0 else a + 2 * math.pi
    ps.sort(key=lambda p: (ang(p), p[0] ** 2 + p[1] ** 2))
    return ''.join(f'{x} {y}\n' for x, y in ps)


def angle_case(n, lo, hi):
    s = set()
    while len(s) < n:
        p = rp(lo, hi)
        if p != (0, 0):
            s.add(p)
    ps = list(s)
    random.shuffle(ps)
    return pts_text(ps)


for _ in range(200):
    c = angle_case(random.randint(1, 12), -4, 4)
    assert sol_angle_sort(c) == angle_brute(c), c

add('geo-c-angle-sort', 'Radar sweep', T, 'points-vectors', 1500, ['geometry', 'cross product', 'sorting'],
    '<p>A radar at the origin sweeps counter-clockwise, starting from the direction of the positive x-axis. '
    'List the n targets in the order the sweep meets them. Targets in the same direction are listed nearest first.</p>'
    '<p>The angle of a target is in [0°, 360°): the positive x-axis is 0°, the positive y-axis 90°, and the point (0, −1) is at 270°.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a target x y: distinct integers points, not the origin, |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>n lines: the targets in sweep order.</p>',
    sol_angle_sort,
    samples=[pts_text([(-2, -1), (3, 1), (-1, 3), (2, -3), (1, 2), (-3, 0)]), pts_text([(2, 0), (0, -1), (1, 0), (-1, 0), (0, 5)])],
    edge=[pts_text([(5, 5)]), pts_text([(1, 0), (2, 0), (-1, 0), (-2, 0), (0, 1), (0, -1)]), angle_case(40, -3, 3)],
    rand=lambda: angle_case(random.randint(1, 300), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7)),
    n_rand=6,
    large=lambda: angle_case(15000, -10 ** 7, 10 ** 7),
    viz='geo-polar-sort')


def sol_right_pairs(inp):
    v = nums(inp)
    n = v[0]
    ps = read_pts(v, n, 1)
    from collections import Counter
    def norm(x, y):
        g = math.gcd(abs(x), abs(y))
        x, y = x // g, y // g
        return (x, y)
    cnt = Counter(norm(x, y) for x, y in ps)
    total = 0
    for (x, y), c in cnt.items():
        total += c * cnt.get((-y, x), 0)   # count each pair once: d is +90° from c
    return f'{total}\n'


def right_brute(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    return f'{sum(1 for i in range(len(ps)) for j in range(i + 1, len(ps)) if ps[i][0] * ps[j][0] + ps[i][1] * ps[j][1] == 0)}\n'


def right_case(n, lo, hi):
    base = [rp(lo, hi) for _ in range(max(1, n // 6))]
    base = [b for b in base if b != (0, 0)] or [(1, 2)]
    ps = []
    for _ in range(n):
        x, y = random.choice(base)
        k = random.randint(1, 3)
        r = random.randint(0, 3)
        for _ in range(r):
            x, y = -y, x
        p = (x * k, y * k)
        if random.random() < 0.3:
            p = rp(lo, hi)
        if p == (0, 0):
            p = (1, 0)
        ps.append(p)
    return pts_text(ps)


for _ in range(200):
    c = right_case(random.randint(1, 15), -4, 4)
    assert sol_right_pairs(c) == right_brute(c), c

add('geo-c-right-pairs', 'Square corners', T, 'points-vectors', 1400, ['geometry', 'dot product', 'hashing'],
    '<p>You have n non-zero vectors (repeats allowed). Count the pairs i &lt; j whose vectors are at a right angle: '
    'v<sub>i</sub>·v<sub>j</sub> = 0.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a vector x y: integers, not both 0, |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One number: the count of pairs (it can exceed 2<sup>31</sup>).</p>',
    sol_right_pairs,
    samples=[pts_text([(1, 2), (-2, 1), (4, -2), (2, 4), (3, 0), (0, -5)])],
    edge=[pts_text([(1, 0)]), pts_text([(1, 0), (2, 0), (-3, 0)]), pts_text([(1, 1)] * 5 + [(-1, 1)] * 4), right_case(40, -3, 3)],
    rand=lambda: right_case(random.randint(1, 400), -10 ** random.randint(1, 4), 10 ** random.randint(1, 4)),
    n_rand=6,
    large=lambda: pts_text([(1, 0)] * 50000 + [(0, 3)] * 50000))


# ───────────────────────── cross product and orientation ─────────────────────────

def sol_turns(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    res = []
    for i in range(1, len(ps) - 1):
        o = orient(ps[i - 1], ps[i], ps[i + 1])
        res.append('L' if o > 0 else 'R' if o < 0 else 'S')
    return ''.join(res) + '\n'


def path_case(n, lo, hi):
    ps = [rp(lo, hi)]
    while len(ps) < n:
        p = rp(lo, hi)
        if p != ps[-1]:
            if len(ps) >= 2 and random.random() < 0.15:   # straight on, sometimes
                p = (2 * ps[-1][0] - ps[-2][0], 2 * ps[-1][1] - ps[-2][1])
            ps.append(p)
    return pts_text(ps)


add('geo-c-turns', 'Left, right or straight', T, 'cross-product', 800, ['geometry', 'cross product'],
    '<p>A delivery rider follows a path of n points. At every inner point, does the path turn left, turn right, or go straight on '
    '(the three points in a line, even if the rider turns back)?</p>',
    '<p>Line 1: n (3 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a point x y; consecutive points differ. |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One line of n − 2 letters: <code>L</code>, <code>R</code> or <code>S</code>, one per inner point.</p>',
    sol_turns,
    samples=[pts_text([(0, 0), (3, 1), (4, 4), (6, 5), (8, 3), (6, 2)]), pts_text([(0, 0), (1, 1), (2, 2), (0, 0)])],
    edge=[pts_text([(0, 0), (1, 0), (2, 0)]), pts_text([(0, 0), (1, 0), (1, 1)]), path_case(30, -2, 2)],
    rand=lambda: path_case(random.randint(3, 300), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7)),
    n_rand=6,
    large=lambda: path_case(30000, -10 ** 7, 10 ** 7),
    viz='geo-orient')


def sol_convex(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    n = len(ps)
    pos = neg = False
    for i in range(n):
        o = orient(ps[i - 1], ps[i], ps[(i + 1) % n])
        pos |= o > 0
        neg |= o < 0
    return 'YES\n' if not (pos and neg) else 'NO\n'


def convex_brute(inp):
    """Simple polygon convex ⇔ for every edge, all corners on one side (or on its line)."""
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    n = len(ps)
    for i in range(n):
        a, b = ps[i], ps[(i + 1) % n]
        s = [orient(a, b, c) for c in ps]
        if min(s) < 0 < max(s):
            return 'NO\n'
    return 'YES\n'


def star_polygon(n, lo, hi, convex=False):
    """A simple polygon: distinct points sorted by angle round their centre; or a convex one."""
    while True:
        ps = distinct_pts(n, lo, hi)
        if convex:
            ps = hull_strict(ps)
            if len(ps) < 3:
                continue
        cx = sum(p[0] for p in ps) / len(ps)
        cy = sum(p[1] for p in ps) / len(ps)
        ps.sort(key=lambda p: (math.atan2(p[1] - cy, p[0] - cx), (p[0] - cx) ** 2 + (p[1] - cy) ** 2))
        # reject polygons with a repeated direction from the centre (could self-touch)
        angs = [math.atan2(p[1] - cy, p[0] - cx) for p in ps]
        if len(set(round(a, 12) for a in angs)) != len(angs):
            continue
        gaps = [(angs[(i + 1) % len(angs)] - angs[i]) % (2 * math.pi) for i in range(len(angs))]
        if max(gaps) >= math.pi - 1e-9:
            continue
        tw = sum(ps[i][0] * ps[(i + 1) % len(ps)][1] - ps[(i + 1) % len(ps)][0] * ps[i][1] for i in range(len(ps)))
        if tw == 0:
            continue
        if random.random() < 0.5:
            ps.reverse()
        k = random.randrange(len(ps))
        return ps[k:] + ps[:k]


def with_straight(ps):
    """Insert a midpoint on one edge when it is a lattice point (a straight corner)."""
    for i in range(len(ps)):
        a, b = ps[i], ps[(i + 1) % len(ps)]
        if (a[0] + b[0]) % 2 == 0 and (a[1] + b[1]) % 2 == 0:
            return ps[:i + 1] + [((a[0] + b[0]) // 2, (a[1] + b[1]) // 2)] + ps[i + 1:]
    return ps


def convex_case(n, lo, hi):
    r = random.random()
    ps = star_polygon(n, lo, hi, convex=r < 0.55)
    if random.random() < 0.3:
        ps = with_straight(ps)
    return pts_text(ps)


for _ in range(300):
    c = convex_case(random.randint(3, 9), -5, 5)
    assert sol_convex(c) == convex_brute(c), c

add('geo-c-convex', 'Is the plot convex?', T, 'cross-product', 1300, ['geometry', 'cross product'],
    '<p>A plot of land is a simple polygon (its sides do not cross), with its n corners listed in order, clockwise or counter-clockwise. '
    'Is it convex? A corner where the boundary goes straight on (three corners in a line) does not make it non-convex.</p>',
    '<p>Line 1: n (3 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a corner x y. |x|, |y| ≤ 10<sup>7</sup>. The polygon has positive area.</p>',
    '<p><code>YES</code> if it is convex, otherwise <code>NO</code>.</p>',
    sol_convex,
    samples=[pts_text([(0, 0), (4, 0), (6, 3), (3, 2), (2, 5)]), pts_text([(0, 0), (2, 0), (4, 0), (4, 3), (0, 3)])],
    edge=[pts_text([(0, 0), (1, 0), (0, 1)]), pts_text([(0, 0), (0, 3), (3, 3), (3, 0)]), pts_text([(0, 0), (2, 0), (2, 2), (1, 1), (0, 2)])],
    rand=lambda: convex_case(random.randint(3, 60), -10 ** random.randint(1, 3), 10 ** random.randint(1, 3)),
    n_rand=8,
    large=lambda: pts_text(with_straight(star_polygon(3000, -10 ** 7, 10 ** 7, convex=True))) if random.random() < 0.6 else convex_case(5000, -10 ** 7, 10 ** 7),
    viz='geo-convex-check')


def sol_sides(inp):
    v = nums(inp)
    ax, ay, bx, by, n = v[:5]
    left = right = on = 0
    for i in range(n):
        o = orient((ax, ay), (bx, by), (v[5 + 2 * i], v[6 + 2 * i]))
        if o > 0:
            left += 1
        elif o < 0:
            right += 1
        else:
            on += 1
    return f'{left} {right} {on}\n'


def sides_case(n, lo, hi):
    a = rp(lo, hi)
    b = a
    while b == a:
        b = rp(lo, hi)
    ps = [rp(lo, hi) for _ in range(n)]
    for k in range(min(n, 4)):
        t = random.randint(-3, 3)
        ps[k] = (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
    ps = [p for p in ps if abs(p[0]) <= 10 ** 7 and abs(p[1]) <= 10 ** 7] or [a]
    random.shuffle(ps)
    return f'{a[0]} {a[1]} {b[0]} {b[1]}\n' + pts_text(ps)


add('geo-c-sides', 'Which side of the road?', T, 'cross-product', 900, ['geometry', 'cross product'],
    '<p>A straight road runs through A and B, and you travel from A towards B (the road goes on forever both ways). '
    'Count the houses on your left, on your right, and exactly on the road.</p>',
    '<p>Line 1: A<sub>x</sub> A<sub>y</sub> B<sub>x</sub> B<sub>y</sub> (A ≠ B). Line 2: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a house x y. '
    'All coordinates are integers with absolute value at most 10<sup>7</sup>.</p>',
    '<p>Three numbers: left, right, on the road.</p>',
    sol_sides,
    samples=['0 1 6 4\n5\n1 5\n5 0\n2 2\n-2 0\n3 6\n'],
    edge=['0 0 1 0\n3\n5 1\n5 -1\n9 0\n', sides_case(30, -3, 3)],
    rand=lambda: sides_case(random.randint(1, 300), -10 ** random.randint(1, 6), 10 ** random.randint(1, 6)),
    n_rand=6,
    large=lambda: sides_case(40000, -10 ** 6, 10 ** 6))


# ───────────────────────── segment intersection ─────────────────────────

def seg_meet(a, b, c, d):
    d1, d2, d3, d4 = orient(a, b, c), orient(a, b, d), orient(c, d, a), orient(c, d, b)
    if ((d1 > 0 and d2 < 0) or (d1 < 0 and d2 > 0)) and ((d3 > 0 and d4 < 0) or (d3 < 0 and d4 > 0)):
        return True
    return on_seg(a, b, c) or on_seg(a, b, d) or on_seg(c, d, a) or on_seg(c, d, b)


def seg_brute(a, b, c, d):
    """Exact: solve a + t(b − a) = c + u(d − c) with fractions, or overlap on one line."""
    bx, by = b[0] - a[0], b[1] - a[1]
    ex, ey = d[0] - c[0], d[1] - c[1]
    den = bx * ey - by * ex
    if den != 0:
        t = Fraction((c[0] - a[0]) * ey - (c[1] - a[1]) * ex, den)
        u = Fraction((c[0] - a[0]) * by - (c[1] - a[1]) * bx, den)
        return 0 <= t <= 1 and 0 <= u <= 1
    if orient(a, b, c) != 0:
        return False
    # same line: project on the axis with spread
    k = 0 if (a[0], b[0]) != (a[0], a[0]) or (c[0] != d[0]) else 1
    if a[0] == b[0] and c[0] == d[0]:
        k = 1
    lo1, hi1 = sorted((a[k], b[k]))
    lo2, hi2 = sorted((c[k], d[k]))
    return max(lo1, lo2) <= min(hi1, hi2)


def seg_pair(lo, hi):
    a = rp(lo, hi)
    b = rp(lo, hi)
    while b == a:
        b = rp(lo, hi)
    r = random.random()
    if r < 0.25:   # on the same line
        t1, t2 = random.randint(-3, 3), random.randint(-3, 3)
        while t2 == t1:
            t2 = random.randint(-3, 3)
        c = (a[0] + t1 * (b[0] - a[0]), a[1] + t1 * (b[1] - a[1]))
        d = (a[0] + t2 * (b[0] - a[0]), a[1] + t2 * (b[1] - a[1]))
    elif r < 0.4:   # an end on the other segment
        c = random.choice([a, b])
        d = rp(lo, hi)
        while d == c:
            d = rp(lo, hi)
    else:
        c = rp(lo, hi)
        d = rp(lo, hi)
        while d == c:
            d = rp(lo, hi)
    return a, b, c, d


for _ in range(3000):
    s = seg_pair(-3, 3)
    assert seg_meet(*s) == seg_brute(*s), s


def sol_seg_meet(inp):
    v = nums(inp)
    q = v[0]
    res = []
    for i in range(q):
        w = v[1 + 8 * i: 9 + 8 * i]
        res.append('YES' if seg_meet((w[0], w[1]), (w[2], w[3]), (w[4], w[5]), (w[6], w[7])) else 'NO')
    return out_lines(res)


def segq_case(q, lo, hi):
    rows = []
    for _ in range(q):
        a, b, c, d = seg_pair(lo, hi)
        if abs(c[0]) > 10 ** 7 or abs(c[1]) > 10 ** 7 or abs(d[0]) > 10 ** 7 or abs(d[1]) > 10 ** 7:
            c, d = rp(lo, hi), rp(lo, hi)
            while d == c:
                d = rp(lo, hi)
        rows.append(f'{a[0]} {a[1]} {b[0]} {b[1]} {c[0]} {c[1]} {d[0]} {d[1]}\n')
    return f'{q}\n' + ''.join(rows)


add('geo-c-seg-meet', 'Do the wires touch?', T, 'segment-intersection', 1400, ['geometry', 'cross product', 'segments'],
    '<p>Two straight wires are stretched between their end points. Do they touch? Touching at a single point, an end on the other wire, '
    'or lying along each other all count.</p><p>Answer q such questions.</p>',
    '<p>Line 1: q (1 ≤ q ≤ 5·10<sup>4</sup>). Then q lines, each with eight integers: A B for the first wire and C D for the second (A ≠ B, C ≠ D). '
    'All coordinates have absolute value at most 10<sup>7</sup>.</p>',
    '<p>q lines: <code>YES</code> or <code>NO</code>.</p>',
    sol_seg_meet,
    samples=['5\n0 1 6 4 1 5 5 0\n0 0 4 0 2 0 2 3\n0 0 2 0 3 0 5 0\n0 0 2 2 1 1 3 3\n0 0 1 1 2 0 3 -5\n'],
    edge=['3\n0 0 0 4 0 4 0 9\n0 0 0 4 0 5 0 9\n0 0 4 4 4 0 0 4\n', '2\n0 0 2 0 1 1 1 5\n0 0 10 1 5 0 5 1\n', segq_case(60, -2, 2)],
    rand=lambda: segq_case(random.randint(1, 300), -10 ** random.randint(1, 6), 10 ** random.randint(1, 6)),
    n_rand=6,
    large=lambda: segq_case(8000, -10 ** 7, 10 ** 7),
    viz='geo-seg')


def frac_text(p, q):
    f = Fraction(p, q)
    return f'{f.numerator}' if f.denominator == 1 else f'{f.numerator}/{f.denominator}'


def sol_line_point(inp):
    v = nums(inp)
    q = v[0]
    res = []
    for i in range(q):
        ax, ay, bx_, by_, cx, cy, dx, dy = v[1 + 8 * i: 9 + 8 * i]
        bx, by = bx_ - ax, by_ - ay
        ex, ey = dx - cx, dy - cy
        den = bx * ey - by * ex
        if den == 0:
            res.append('SAME' if orient((ax, ay), (bx_, by_), (cx, cy)) == 0 else 'PARALLEL')
            continue
        num = (cx - ax) * ey - (cy - ay) * ex
        res.append(f'{frac_text(ax * den + num * bx, den)} {frac_text(ay * den + num * by, den)}')
    return out_lines(res)


def line_brute(a, b, c, d):
    """Solve the 2×2 system with Fraction and Cramer's rule in another arrangement."""
    # line through a, b: (b.y − a.y)x − (b.x − a.x)y = (b.y − a.y)a.x − (b.x − a.x)a.y
    A1, B1 = b[1] - a[1], -(b[0] - a[0])
    C1 = A1 * a[0] + B1 * a[1]
    A2, B2 = d[1] - c[1], -(d[0] - c[0])
    C2 = A2 * c[0] + B2 * c[1]
    det = A1 * B2 - A2 * B1
    if det == 0:
        return 'SAME' if A1 * c[0] + B1 * c[1] == C1 else 'PARALLEL'
    x = Fraction(C1 * B2 - C2 * B1, det)
    y = Fraction(A1 * C2 - A2 * C1, det)
    t = lambda f: f'{f.numerator}' if f.denominator == 1 else f'{f.numerator}/{f.denominator}'  # noqa: E731
    return f'{t(x)} {t(y)}'


def lineq_case(q, lo, hi):
    rows = []
    for _ in range(q):
        a, b, c, d = seg_pair(lo, hi)
        if random.random() < 0.15:   # parallel, off the line
            sh = rp(1, 3)
            c, d = (a[0] + sh[0], a[1] + sh[1] + 1), (b[0] + sh[0], b[1] + sh[1] + 1)
        if max(abs(x) for p in (a, b, c, d) for x in p) > 10 ** 4:
            c, d = rp(lo, hi), rp(lo, hi)
            while d == c:
                d = rp(lo, hi)
        rows.append((a, b, c, d))
    return f'{q}\n' + ''.join(f'{a[0]} {a[1]} {b[0]} {b[1]} {c[0]} {c[1]} {d[0]} {d[1]}\n' for a, b, c, d in rows)


for _ in range(100):
    c = lineq_case(20, -4, 4)
    v = nums(c)
    exp = [line_brute(*[(v[1 + 8 * i + 2 * k], v[2 + 8 * i + 2 * k]) for k in range(4)]) for i in range(20)]
    assert sol_line_point(c) == out_lines(exp), c

add('geo-c-line-point', 'Where the roads cross', T, 'segment-intersection', 1500, ['geometry', 'cross product', 'lines', 'fractions'],
    '<p>Two straight roads go on forever: one through A and B, the other through C and D. Where do they cross?</p>'
    '<p>Print the crossing point exactly. Write each coordinate as a whole number, or as a reduced fraction <code>p/q</code> with q &gt; 1 '
    '(a minus sign, if any, goes on p). If the roads never meet print <code>PARALLEL</code>; if they are the same road print <code>SAME</code>.</p>',
    '<p>Line 1: q (1 ≤ q ≤ 5·10<sup>4</sup>). Then q lines of eight integers: A B C D (A ≠ B, C ≠ D), each coordinate with absolute value at most 10<sup>4</sup>.</p>',
    '<p>q lines: <code>x y</code>, <code>PARALLEL</code> or <code>SAME</code>.</p>',
    sol_line_point,
    samples=['4\n0 1 6 4 1 5 5 0\n0 0 1 1 0 1 1 0\n0 0 1 1 0 1 1 2\n0 0 2 2 5 5 7 7\n'],
    edge=['2\n0 0 0 1 3 0 3 7\n-1 0 1 0 0 -3 0 3\n', '1\n0 0 3 1 1 1 -2 2\n', lineq_case(50, -2, 2)],
    rand=lambda: lineq_case(random.randint(1, 300), -10 ** random.randint(1, 4), 10 ** random.randint(1, 4)),
    n_rand=6,
    large=lambda: lineq_case(10000, -10 ** 4, 10 ** 4),
    viz='geo-line-meet')


def sol_cross_count(inp):
    v = nums(inp)
    n = v[0]
    s = [((v[1 + 4 * i], v[2 + 4 * i]), (v[3 + 4 * i], v[4 + 4 * i])) for i in range(n)]
    total = 0
    for i in range(n):
        a, b = s[i]
        for j in range(i + 1, n):
            if seg_meet(a, b, s[j][0], s[j][1]):
                total += 1
    return f'{total}\n'


def segs_case(n, lo, hi):
    rows = []
    for _ in range(n):
        a = rp(lo, hi)
        b = rp(lo, hi)
        while b == a:
            b = rp(lo, hi)
        rows.append(f'{a[0]} {a[1]} {b[0]} {b[1]}\n')
    return f'{n}\n' + ''.join(rows)


add('geo-c-cross-count', 'Tangled cables', T, 'segment-intersection', 1500, ['geometry', 'segments', 'brute force'],
    '<p>n cables lie on the floor as straight segments. Count the pairs of cables that touch (cross, meet at an end, or overlap).</p>',
    '<p>Line 1: n (1 ≤ n ≤ 1500). Then n lines, each x<sub>1</sub> y<sub>1</sub> x<sub>2</sub> y<sub>2</sub> (the two ends differ), '
    'with absolute values at most 10<sup>7</sup>.</p>',
    '<p>One number: the count of touching pairs.</p>',
    sol_cross_count,
    samples=['4\n0 0 4 4\n0 4 4 0\n4 4 6 4\n7 0 7 3\n'],
    edge=['1\n0 0 1 1\n', '3\n0 0 2 0\n1 0 3 0\n3 0 5 0\n', segs_case(40, 0, 4)],
    rand=lambda: segs_case(random.randint(1, 200), -10 ** random.randint(1, 3), 10 ** random.randint(1, 3)),
    n_rand=6,
    large=lambda: segs_case(1500, -60, 60))


# ───────────────────────── polygon area and point in polygon ─────────────────────────

def twice_area(ps):
    n = len(ps)
    return sum(ps[i][0] * ps[(i + 1) % n][1] - ps[(i + 1) % n][0] * ps[i][1] for i in range(n))


def sol_area(inp):
    v = nums(inp)
    return half_text(abs(twice_area(read_pts(v, v[0], 1)))) + '\n'


def area_brute(inp):
    """Triangulate from corner 0 with Fractions (any simple polygon: signed fan)."""
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    s = sum(Fraction(orient(ps[0], ps[i], ps[i + 1]), 2) for i in range(1, len(ps) - 1))
    s = abs(s)
    return (f'{s.numerator}' if s.denominator == 1 else f'{s.numerator // 2}.5') + '\n'


def poly_case(n, lo, hi):
    return pts_text(star_polygon(n, lo, hi, convex=random.random() < 0.3))


for _ in range(200):
    c = poly_case(random.randint(3, 10), -6, 6)
    assert sol_area(c) == area_brute(c), c

add('geo-c-area', 'The land record', T, 'polygon-area', 1000, ['geometry', 'shoelace'],
    '<p>A plot is a simple polygon whose n corners are listed in order (clockwise or counter-clockwise). What is its area?</p>',
    '<p>Line 1: n (3 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a corner x y: integers with |x|, |y| ≤ 10<sup>4</sup>.</p>',
    '<p>The area, exactly: a whole number, or a whole number followed by <code>.5</code>.</p>',
    sol_area,
    samples=[pts_text([(1, 0), (6, 1), (5, 5), (2, 4), (0, 2)]), pts_text([(0, 0), (0, 3), (1, 0)])],
    edge=[pts_text([(0, 0), (1, 0), (0, 1)]), pts_text([(0, 0), (4, 0), (4, 4), (2, 1), (0, 4)]), pts_text([(-3, -3), (-3, 3), (3, 3), (3, -3)])],
    rand=lambda: poly_case(random.randint(3, 200), -10 ** random.randint(1, 4), 10 ** random.randint(1, 4)),
    n_rand=6,
    large=lambda: poly_case(20000, -10 ** 4, 10 ** 4),
    viz='geo-shoelace')


def locate(ps, q):
    n = len(ps)
    inside = False
    for i in range(n):
        a, b = ps[i], ps[(i + 1) % n]
        if on_seg(a, b, q):
            return 'BOUNDARY'
        if (a[1] > q[1]) != (b[1] > q[1]):
            o = orient(a, b, q)
            if (o > 0) == (b[1] > a[1]):
                inside = not inside
    return 'INSIDE' if inside else 'OUTSIDE'


def locate_brute(ps, q):
    """Winding by summing exact signed angles is awkward; instead count crossings of a ray with an irrational-like slope:
    the ray from q towards (q.x + 10^6, q.y + 1) misses every lattice point other than q within range."""
    n = len(ps)
    for i in range(n):
        if on_seg(ps[i], ps[(i + 1) % n], q):
            return 'BOUNDARY'
    far = (q[0] + 10 ** 6, q[1] + 1)
    c = 0
    for i in range(n):
        if seg_meet(q, far, ps[i], ps[(i + 1) % n]):
            c += 1
    return 'INSIDE' if c % 2 else 'OUTSIDE'


def pip_case(n, q, lo, hi):
    ps = star_polygon(n, lo, hi, convex=random.random() < 0.25)
    qs = [rp(lo - 1, hi + 1) for _ in range(q)]
    for k in range(min(q, 3)):
        qs[k] = random.choice(ps)
    return pts_text(ps) + f'{q}\n' + ''.join(f'{x} {y}\n' for x, y in qs)


def sol_pip(inp):
    v = nums(inp)
    n = v[0]
    ps = read_pts(v, n, 1)
    q = v[1 + 2 * n]
    qs = read_pts(v, q, 2 + 2 * n)
    return out_lines([locate(ps, p) for p in qs])


for _ in range(150):
    c = pip_case(random.randint(3, 9), 30, -5, 5)
    v = nums(c)
    n = v[0]
    ps = read_pts(v, n, 1)
    qs = read_pts(v, v[1 + 2 * n], 2 + 2 * n)
    assert sol_pip(c) == out_lines([locate_brute(ps, p) for p in qs]), c

add('geo-c-pip', 'Inside the boundary?', T, 'polygon-area', 1600, ['geometry', 'ray casting'],
    '<p>A park is a simple polygon with n corners in order. For each of q benches, say whether it is inside the park, outside, or exactly on its boundary.</p>',
    '<p>Line 1: n (3 ≤ n ≤ 1000). Then n lines, the corners. Next line: q (1 ≤ q ≤ 1000). Then q lines, the benches. '
    'All coordinates are integers with absolute value at most 10<sup>6</sup>.</p>',
    '<p>q lines: <code>INSIDE</code>, <code>OUTSIDE</code> or <code>BOUNDARY</code>.</p>',
    sol_pip,
    samples=[pts_text([(1, 0), (6, 1), (5, 5), (2, 4), (0, 2)]) + '4\n3 3\n6 3\n0 2\n0 4\n'],
    edge=[pts_text([(0, 0), (4, 0), (4, 4), (2, 2), (0, 4)]) + '6\n2 3\n1 1\n2 2\n3 2\n5 2\n4 1\n',
          pts_text([(0, 0), (2, 0), (2, 2), (0, 2)]) + '3\n-1 0\n3 2\n1 2\n', pip_case(12, 40, -4, 4)],
    rand=lambda: pip_case(random.randint(3, 120), random.randint(1, 200), -10 ** random.randint(1, 6), 10 ** random.randint(1, 6)),
    n_rand=6,
    large=lambda: pip_case(1000, 1000, -10 ** 6, 10 ** 6),
    viz='geo-pip')


def sol_lattice(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    n = len(ps)
    A2 = abs(twice_area(ps))
    B = sum(math.gcd(abs(ps[i][0] - ps[(i + 1) % n][0]), abs(ps[i][1] - ps[(i + 1) % n][1])) for i in range(n))
    return f'{(A2 - B + 2) // 2} {B}\n'


def lattice_brute(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    xs = [p[0] for p in ps]
    ys = [p[1] for p in ps]
    I = B = 0
    for x in range(min(xs), max(xs) + 1):
        for y in range(min(ys), max(ys) + 1):
            r = locate(ps, (x, y))
            if r == 'INSIDE':
                I += 1
            elif r == 'BOUNDARY':
                B += 1
    return f'{I} {B}\n'


for _ in range(150):
    c = poly_case(random.randint(3, 8), -5, 5)
    assert sol_lattice(c) == lattice_brute(c), c

add('geo-c-lattice', 'Saplings in the plot', T, 'polygon-area', 1800, ['geometry', 'shoelace', 'pick', 'gcd'],
    '<p>A plot is a simple polygon whose corners are on whole-number coordinates. Saplings are planted at every whole-number point. '
    'How many saplings stand strictly inside the plot, and how many on its boundary?</p>',
    '<p>Line 1: n (3 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a corner x y in order: integers with |x|, |y| ≤ 10<sup>4</sup>.</p>',
    '<p>Two numbers: the saplings strictly inside, then the saplings on the boundary.</p>',
    sol_lattice,
    samples=[pts_text([(0, 0), (4, 0), (0, 4)]), pts_text([(1, 0), (6, 1), (5, 5), (2, 4), (0, 2)])],
    edge=[pts_text([(0, 0), (1, 0), (0, 1)]), pts_text([(0, 0), (10000, 0), (10000, 10000), (0, 10000)]), pts_text([(0, 0), (6, 0), (6, 6), (3, 1), (0, 6)])],
    rand=lambda: poly_case(random.randint(3, 200), -10 ** random.randint(1, 4), 10 ** random.randint(1, 4)),
    n_rand=6,
    large=lambda: poly_case(20000, -10 ** 4, 10 ** 4))


def convex_locate(h, q):
    """h: convex polygon counter-clockwise, no three corners in a line. O(log n)."""
    n = len(h)
    o = h[0]
    if orient(o, h[1], q) < 0 or orient(o, h[n - 1], q) > 0:
        return 'OUTSIDE'
    lo, hi = 1, n - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if orient(o, h[mid], q) >= 0:
            lo = mid
        else:
            hi = mid
    w = orient(h[lo], h[lo + 1], q)
    if w < 0:
        return 'OUTSIDE'
    if w == 0:
        return 'BOUNDARY'
    if lo == 1 and orient(o, h[1], q) == 0:
        return 'BOUNDARY'
    if lo + 1 == n - 1 and orient(o, h[n - 1], q) == 0:
        return 'BOUNDARY'
    return 'INSIDE'


def sol_pip_convex(inp):
    v = nums(inp)
    n = v[0]
    h = read_pts(v, n, 1)
    q = v[1 + 2 * n]
    qs = read_pts(v, q, 2 + 2 * n)
    return out_lines([convex_locate(h, p) for p in qs])


def convex_poly(n, lo, hi):
    while True:
        h = hull_strict(distinct_pts(n, lo, hi))
        if len(h) >= 3:
            return h


def pipc_case(n, q, lo, hi):
    h = convex_poly(n, lo, hi)
    k = random.randrange(len(h))
    h = h[k:] + h[:k]
    qs = [rp(lo - 1, hi + 1) for _ in range(q)]
    for i in range(min(q, 4)):
        qs[i] = random.choice(h)
    for i in range(4, min(q, 8)):
        a = random.randrange(len(h))
        b = h[(a + 1) % len(h)]
        a = h[a]
        if (a[0] + b[0]) % 2 == 0 and (a[1] + b[1]) % 2 == 0:
            qs[i] = ((a[0] + b[0]) // 2, (a[1] + b[1]) // 2)
    random.shuffle(qs)
    return pts_text(h) + f'{q}\n' + ''.join(f'{x} {y}\n' for x, y in qs)


for _ in range(300):
    c = pipc_case(random.randint(3, 12), 40, -5, 5)
    v = nums(c)
    n = v[0]
    h = read_pts(v, n, 1)
    qs = read_pts(v, v[1 + 2 * n], 2 + 2 * n)
    assert sol_pip_convex(c) == out_lines([locate(h, p) for p in qs]), c

def pipc_large():
    h = hull_strict([(i, i * i) for i in range(-1500, 1501)] + [(0, 3000000)])
    qs = [(random.randint(-1600, 1600), random.randint(-10, 3000010)) for _ in range(20000)]
    qs += [(i, i * i) for i in random.sample(range(-1500, 1501), 200)]
    qs += [(i, i * i + 1) for i in random.sample(range(-1500, 1501), 200)]
    random.shuffle(qs)
    return pts_text(h) + f'{len(qs)}\n' + ''.join(f'{x} {y}\n' for x, y in qs)


add('geo-c-pip-convex', 'Many guests, one fence', T, 'polygon-area', 1900, ['geometry', 'binary search', 'convex polygon'],
    '<p>A convex fence has n corners, given counter-clockwise with no three in a line. q guests arrive; for each, say whether they are '
    'inside the fence, outside, or on it. There are too many guests to walk the whole fence for each one.</p>',
    '<p>Line 1: n (3 ≤ n ≤ 10<sup>5</sup>). Then n lines, the corners. Next line: q (1 ≤ q ≤ 10<sup>5</sup>). Then q lines, the guests. '
    'All coordinates are integers with absolute value at most 10<sup>7</sup>.</p>',
    '<p>q lines: <code>INSIDE</code>, <code>OUTSIDE</code> or <code>BOUNDARY</code>.</p>',
    sol_pip_convex,
    samples=[pts_text([(0, 0), (4, 0), (6, 3), (3, 6), (0, 4)]) + '5\n2 2\n4 0\n2 0\n7 3\n-1 1\n'],
    edge=[pts_text([(0, 0), (2, 0), (0, 2)]) + '6\n0 1\n1 1\n1 0\n0 0\n2 2\n0 3\n', pipc_case(8, 60, -3, 3)],
    rand=lambda: pipc_case(random.randint(3, 400), random.randint(1, 300), -10 ** random.randint(1, 5), 10 ** random.randint(1, 5)),
    n_rand=7,
    large=pipc_large)


# ───────────────────────── convex hull ─────────────────────────

def sol_hull(inp):
    v = nums(inp)
    h = hull_strict(read_pts(v, v[0], 1))
    return f'{len(h)}\n' + ''.join(f'{x} {y}\n' for x, y in h)


def hull_case(n, lo, hi, shape='random'):
    if shape == 'line':
        a, d = rp(lo, hi), rp(-3, 3)
        ps = [(a[0] + d[0] * random.randint(-5, 5), a[1] + d[1] * random.randint(-5, 5)) for _ in range(n)]
        return pts_text(ps)
    if shape == 'circle':
        r = (hi - lo) // 2
        ps = []
        for _ in range(n):
            t = random.random() * 2 * math.pi
            ps.append((int(r * math.cos(t)), int(r * math.sin(t))))
        return pts_text(ps)
    return pts_text([rp(lo, hi) for _ in range(n)])


add('geo-c-hull', 'The rubber band', T, 'convex-hull', 1600, ['geometry', 'convex hull'],
    '<p>Nails are hammered into a board at n points (some may share a spot). A rubber band is stretched round all of them and let go. '
    'Which nails does it bend at?</p>'
    '<p>Print the corners of the convex hull counter-clockwise, starting from the corner with the smallest x (and the smallest y among those). '
    'Nails in the middle of a straight stretch are not corners. If all nails are on one line, the corners are its two ends; if all share one spot, that spot alone.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a nail x y, with |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>Line 1: the number of corners k. Then k lines, the corners in order.</p>',
    sol_hull,
    samples=[pts_text([(0, 1), (2, 0), (3, 3), (5, 1), (6, 4), (4, 5), (1, 4), (3, 2)]), pts_text([(0, 0), (1, 1), (2, 2), (1, 1)])],
    edge=[pts_text([(5, 5)]), pts_text([(3, 3), (3, 3)]), pts_text([(0, 0), (4, 0), (4, 4), (0, 4), (2, 0), (2, 2), (4, 2)]), hull_case(30, 0, 3)],
    rand=lambda: hull_case(random.randint(1, 400), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7), random.choice(['random', 'random', 'line', 'circle'])),
    n_rand=7,
    large=lambda: hull_case(16000, -10 ** 7, 10 ** 7, 'circle'),
    viz='geo-monotone')


def sol_hull_area(inp):
    v = nums(inp)
    h = hull_strict(read_pts(v, v[0], 1))
    return half_text(abs(twice_area(h)) if len(h) >= 3 else 0) + '\n'


def hull_area_brute(inp):
    v = nums(inp)
    ps = list(set(read_pts(v, v[0], 1)))
    # largest-area triangulation fact: hull area = area of union; brute via corners from hull_brute sorted by angle round centroid
    cs = list(hull_brute(ps))
    if len(cs) < 3:
        return '0\n'
    cx = sum(p[0] for p in cs) / len(cs)
    cy = sum(p[1] for p in cs) / len(cs)
    cs.sort(key=lambda p: math.atan2(p[1] - cy, p[0] - cx))
    return half_text(abs(twice_area(cs))) + '\n'


for _ in range(150):
    c = hull_case(random.randint(1, 9), 0, 6, random.choice(['random', 'line']))
    assert sol_hull_area(c) == hull_area_brute(c), c

add('geo-c-hull-area', 'Fencing the herd', T, 'convex-hull', 1600, ['geometry', 'convex hull', 'shoelace'],
    '<p>n cows stand in a field. The farmer builds the smallest convex fence that holds every cow (cows may stand on the fence). '
    'How much area does it enclose?</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a cow x y, with |x|, |y| ≤ 10<sup>6</sup>.</p>',
    '<p>The area, exactly: a whole number, or a whole number followed by <code>.5</code>. It is 0 when the cows are all on one line.</p>',
    sol_hull_area,
    samples=[pts_text([(0, 1), (2, 0), (3, 3), (5, 1), (6, 4), (4, 5), (1, 4), (3, 2)]), pts_text([(0, 0), (2, 2), (5, 5)])],
    edge=[pts_text([(7, 7)]), pts_text([(0, 0), (1, 0), (0, 1)]), hull_case(25, 0, 3)],
    rand=lambda: hull_case(random.randint(1, 400), -10 ** random.randint(1, 6), 10 ** random.randint(1, 6), random.choice(['random', 'random', 'line', 'circle'])),
    n_rand=6,
    large=lambda: hull_case(40000, -10 ** 6, 10 ** 6, random.choice(['random', 'circle'])))


def hull_boundary_count(points):
    """Points (with repeats) that lie on the hull's boundary."""
    p = sorted(set(points))
    if len(p) <= 2:
        return len(points)
    h = hull_strict(p)
    if len(h) <= 2:   # all on one line
        return len(points)
    k = len(h)
    on = set()
    for q in p:
        for i in range(k):
            if on_seg(h[i], h[(i + 1) % k], q):
                on.add(q)
                break
    return sum(1 for q in points if q in on)


def sol_hull_count(inp):
    v = nums(inp)
    pts = read_pts(v, v[0], 1)
    return f'{hull_boundary_keep(pts)}\n'


def hull_boundary_keep(points):
    """O(n log n): monotone chain that keeps collinear points (pop only on a right turn)."""
    from collections import Counter
    cnt = Counter(points)
    p = sorted(cnt)
    if len(p) <= 2:
        return len(points)
    if all(orient(p[0], p[-1], q) == 0 for q in p):
        return len(points)
    lower, upper_ = [], []
    for q in p:
        while len(lower) >= 2 and orient(lower[-2], lower[-1], q) < 0:
            lower.pop()
        lower.append(q)
    for q in reversed(p):
        while len(upper_) >= 2 and orient(upper_[-2], upper_[-1], q) < 0:
            upper_.pop()
        upper_.append(q)
    on = set(lower) | set(upper_)
    return sum(cnt[q] for q in on)


for _ in range(300):
    c = hull_case(random.randint(1, 12), 0, 4, random.choice(['random', 'random', 'line']))
    v = nums(c)
    pts = read_pts(v, v[0], 1)
    assert hull_boundary_keep(pts) == hull_boundary_count(pts), c

add('geo-c-hull-count', 'Posts on the fence', T, 'convex-hull', 1700, ['geometry', 'convex hull'],
    '<p>n posts stand in a field (several may share a spot). The smallest convex fence round all of them is built. '
    'How many posts touch the fence: at a corner or anywhere along a side? Posts sharing a spot each count. If every post is on one line, they all count.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a post x y, with |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One number: the posts on the fence.</p>',
    sol_hull_count,
    samples=[pts_text([(0, 0), (4, 0), (4, 4), (0, 4), (2, 0), (2, 2), (4, 2)]), pts_text([(1, 1), (2, 2), (3, 3), (2, 2)])],
    edge=[pts_text([(0, 0)]), pts_text([(0, 0), (0, 0), (5, 0)]), pts_text([(0, 0), (6, 0), (3, 3), (3, 1), (2, 0), (4, 0), (2, 0)]), hull_case(30, 0, 3)],
    rand=lambda: hull_case(random.randint(1, 400), -10 ** random.randint(0, 3), 10 ** random.randint(0, 3), random.choice(['random', 'random', 'line'])),
    n_rand=7,
    large=lambda: pts_text([(x, y) for x in range(-150, 151, 1) for y in (-150, 150)] + [(random.choice([-150, 150]), random.randint(-150, 150)) for _ in range(10000)]
                           + [rp(-149, 149) for _ in range(30000)]))


def sol_onion(inp):
    v = nums(inp)
    rest = sorted(set(read_pts(v, v[0], 1)))
    layers = 0
    while rest:
        layers += 1
        if len(rest) <= 2 or all(orient(rest[0], rest[-1], q) == 0 for q in rest):
            break
        lower, upper_ = [], []
        for q in rest:
            while len(lower) >= 2 and orient(lower[-2], lower[-1], q) < 0:
                lower.pop()
            lower.append(q)
        for q in reversed(rest):
            while len(upper_) >= 2 and orient(upper_[-2], upper_[-1], q) < 0:
                upper_.pop()
            upper_.append(q)
        on = set(lower) | set(upper_)
        rest = [q for q in rest if q not in on]
    return f'{layers}\n'


def onion_brute(inp):
    v = nums(inp)
    rest = list(set(read_pts(v, v[0], 1)))
    layers = 0
    while rest:
        layers += 1
        p = sorted(rest)
        if len(p) <= 2:
            break
        h = hull_strict(p)
        if len(h) <= 2:
            break
        k = len(h)
        rest = [q for q in p if not any(on_seg(h[i], h[(i + 1) % k], q) for i in range(k))]
    return f'{layers}\n'


def onion_case(n, lo, hi):
    if random.random() < 0.3:   # nested squares
        ps = []
        for r in range(1, n // 4 + 2):
            ps += [(r, r), (-r, r), (r, -r), (-r, -r)]
        return pts_text(ps[:n])
    return pts_text([rp(lo, hi) for _ in range(n)])


for _ in range(200):
    c = onion_case(random.randint(1, 14), 0, 5)
    assert sol_onion(c) == onion_brute(c), c

add('geo-c-onion', 'Peeling the onion', T, 'convex-hull', 1900, ['geometry', 'convex hull'],
    '<p>Take n points. Build their convex hull and remove every point on its boundary (corners and points along the sides). '
    'Repeat with the points that are left until none remain. How many layers did you peel? Repeated points count once. '
    'When the remaining points are all on one line (or there are at most two), they form one last layer.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 2000). Then n lines, each a point x y, with |x|, |y| ≤ 10<sup>6</sup>.</p>',
    '<p>One number: the number of layers.</p>',
    sol_onion,
    samples=[pts_text([(0, 0), (6, 0), (6, 6), (0, 6), (2, 2), (4, 2), (3, 4), (3, 3)]), pts_text([(0, 0), (1, 1), (2, 2)])],
    edge=[pts_text([(1, 1)]), pts_text([(0, 0), (0, 0)]), onion_case(40, 0, 4)],
    rand=lambda: onion_case(random.randint(1, 300), -10 ** random.randint(1, 6), 10 ** random.randint(1, 6)),
    n_rand=6,
    large=lambda: onion_case(2000, -10 ** 6, 10 ** 6) if random.random() < 0.5 else pts_text(
        [p for r in range(1, 251) for p in ((r, r), (-r, r), (r, -r), (-r, -r), (0, r * 2), (0, -r * 2), (r * 2, 0), (-r * 2, 0))]))


# ───────────────────────── closest and farthest pairs ─────────────────────────

def closest2(points):
    import heapq

    def rec(p):
        if len(p) <= 3:
            best = min((dist2(p[i], p[j]) for i in range(len(p)) for j in range(i + 1, len(p))), default=float('inf'))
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


def sol_closest(inp):
    v = nums(inp)
    return f'{closest2(read_pts(v, v[0], 1))}\n'


def closest_brute(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    return f'{min(dist2(ps[i], ps[j]) for i in range(len(ps)) for j in range(i + 1, len(ps)))}\n'


def closest_case(n, lo, hi, shape='random'):
    if shape == 'column':
        x = random.randint(lo, hi)
        return pts_text([(x + random.randint(0, 1), random.randint(lo, hi)) for _ in range(n)])
    return pts_text([rp(lo, hi) for _ in range(n)])


for _ in range(300):
    c = closest_case(random.randint(2, 30), -6, 6, random.choice(['random', 'column']))
    assert sol_closest(c) == closest_brute(c), c

add('geo-c-closest', 'Too close for comfort', T, 'closest-pair', 1900, ['geometry', 'divide and conquer'],
    '<p>Air traffic control sees n planes as points on the map. What is the smallest squared distance between two of them? '
    'Two planes at the same spot are at distance 0.</p>',
    '<p>Line 1: n (2 ≤ n ≤ 5·10<sup>4</sup>). Then n lines, each a plane x y, with |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One number: the smallest squared distance (it can exceed 2<sup>31</sup>).</p>',
    sol_closest,
    samples=[pts_text([(0, 2), (1, 7), (2, 4), (3, 0), (4, 5), (5, 3), (6, 7), (7, 1)])],
    edge=[pts_text([(0, 0), (10 ** 7, 10 ** 7)]), pts_text([(-10 ** 7, -10 ** 7), (10 ** 7, 10 ** 7), (0, 0)]), pts_text([(3, 3), (3, 3), (9, 9)]),
          closest_case(40, 0, 1000, 'column')],
    rand=lambda: closest_case(random.randint(2, 500), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7), random.choice(['random', 'random', 'column'])),
    n_rand=6,
    large=lambda: closest_case(25000, -10 ** 7, 10 ** 7, random.choice(['random', 'column'])),
    viz='geo-closest')


def farthest2(points):
    h = hull_strict(points)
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
    return best


def sol_farthest(inp):
    v = nums(inp)
    return f'{farthest2(read_pts(v, v[0], 1))}\n'


def farthest_brute(inp):
    v = nums(inp)
    ps = read_pts(v, v[0], 1)
    return f'{max((dist2(ps[i], ps[j]) for i in range(len(ps)) for j in range(i + 1, len(ps))), default=0)}\n'


for _ in range(400):
    c = hull_case(random.randint(1, 30), -8, 8, random.choice(['random', 'line', 'circle']))
    assert sol_farthest(c) == farthest_brute(c), c

add('geo-c-farthest', 'Sizing the radar', T, 'closest-pair', 1900, ['geometry', 'convex hull', 'rotating calipers'],
    '<p>A radar must cover every one of n towers, so the engineers need the largest distance between two towers. '
    'Print the largest squared distance (0 if all towers share a spot).</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each a tower x y, with |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One number: the largest squared distance.</p>',
    sol_farthest,
    samples=[pts_text([(0, 1), (2, 0), (3, 3), (5, 1), (6, 4), (4, 5), (1, 4), (3, 2)])],
    edge=[pts_text([(4, 4)]), pts_text([(1, 1), (1, 1)]), pts_text([(0, 0), (1, 1), (5, 5), (3, 3)]), pts_text([(0, 0), (5, 0), (5, 2), (0, 2)])],
    rand=lambda: hull_case(random.randint(1, 500), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7), random.choice(['random', 'line', 'circle'])),
    n_rand=7,
    large=lambda: hull_case(30000, -10 ** 7, 10 ** 7, 'circle'),
    viz='geo-calipers')


def largest_triangle2(points):
    h = hull_strict(points)
    k = len(h)
    if k < 3:
        return 0
    best = 0
    for i in range(k):
        m = (i + 2) % k
        for jj in range(1, k - 1):
            j = (i + jj) % k
            if m == j:
                m = (m + 1) % k
            # for this chord i–j, move m forward while the area grows
            while (m + 1) % k != i and abs(orient(h[i], h[j], h[(m + 1) % k])) >= abs(orient(h[i], h[j], h[m])):
                m = (m + 1) % k
            best = max(best, abs(orient(h[i], h[j], h[m])))
    return best


def sol_triangle(inp):
    v = nums(inp)
    return f'{largest_triangle2(read_pts(v, v[0], 1))}\n'


def triangle_brute(inp):
    v = nums(inp)
    ps = list(set(read_pts(v, v[0], 1)))
    n = len(ps)
    return f'{max((abs(orient(ps[a], ps[b], ps[c])) for a in range(n) for b in range(a + 1, n) for c in range(b + 1, n)), default=0)}\n'


for _ in range(500):
    c = hull_case(random.randint(1, 14), -6, 6, random.choice(['random', 'circle', 'line']))
    assert sol_triangle(c) == triangle_brute(c), c

add('geo-c-triangle', 'The biggest tent', T, 'closest-pair', 2100, ['geometry', 'convex hull', 'rotating calipers'],
    '<p>A tent has three poles, and its floor is the triangle between them. Poles may only stand on n marked spots. '
    'What is the largest floor? Print twice the area (a whole number), or 0 if no triangle has positive area.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 800). Then n lines, each a spot x y, with |x|, |y| ≤ 10<sup>7</sup>.</p>',
    '<p>One number: twice the largest area.</p>',
    sol_triangle,
    samples=[pts_text([(0, 1), (2, 0), (3, 3), (5, 1), (6, 4), (4, 5), (1, 4), (3, 2)])],
    edge=[pts_text([(0, 0)]), pts_text([(0, 0), (1, 1), (2, 2)]), pts_text([(0, 0), (4, 0), (4, 4), (0, 4)])],
    rand=lambda: hull_case(random.randint(1, 300), -10 ** random.randint(1, 7), 10 ** random.randint(1, 7), random.choice(['random', 'circle'])),
    n_rand=7,
    large=lambda: hull_case(800, -10 ** 7, 10 ** 7, 'circle'))
