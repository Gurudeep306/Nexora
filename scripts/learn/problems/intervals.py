"""Intervals and sweep line — judged problems."""
import heapq
import random
from bisect import bisect_left, bisect_right
from lib import *  # noqa: F401,F403

T = 'intervals'

# Each interval is a whole line of input, so these tests use fewer of them than the list topics do.
SIZE = 500
LARGE = 12000


# ─────────────────────────── input helpers ───────────────────────────

def read_iv(s, at=0):
    """n, then n lines 's e'. Returns (intervals, next position)."""
    v = ints(s)
    n = v[at]
    return [(v[at + 1 + 2 * i], v[at + 2 + 2 * i]) for i in range(n)], at + 1 + 2 * n


def ivs(s):
    return read_iv(s)[0]


def in_iv(v, head=''):
    return f"{len(v)}{(' ' + head) if head else ''}\n" + ''.join(f"{a} {b}\n" for a, b in v)


def lines(xs):
    return '\n'.join(map(str, xs))


def pairs_out(v):
    return f"{len(v)}\n" + ''.join(f"{a} {b}\n" for a, b in v).rstrip('\n')


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def rand_closed(n, lo, hi, maxlen):
    out = []
    for _ in range(n):
        a = random.randint(lo, hi)
        out.append((a, min(hi, a + random.randint(0, maxlen))))
    return out


def rand_open(n, lo, hi, maxlen):
    """Half-open [s, e) with s < e."""
    out = []
    for _ in range(n):
        a = random.randint(lo, hi - 1)
        out.append((a, min(hi, a + random.randint(1, maxlen))))
    return out


def clean_list(n, lo, hi, gap_min=1, maxlen=5):
    """Sorted, non-overlapping closed intervals with at least gap_min between them."""
    out, x = [], lo + random.randint(0, 3)
    while len(out) < n and x <= hi:
        e = min(hi, x + random.randint(0, maxlen))
        out.append((x, e))
        x = e + gap_min + random.randint(0, maxlen)
    return out or [(lo, lo)]


def big_closed(n, lo=0, hi=10**9, maxlen=None):
    maxlen = maxlen or (hi - lo) // 50
    return rand_closed(n, lo, hi, maxlen)


def big_open(n, lo=0, hi=10**9, maxlen=None):
    maxlen = maxlen or (hi - lo) // 50
    return rand_open(n, lo, hi, maxlen)


def merge_closed(v):
    out = []
    for s, e in sorted(v):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return [tuple(x) for x in out]


def merge_open(v):
    """Half-open: [1, 3) and [3, 5) join, since together they cover [1, 5) with no gap."""
    out = []
    for s, e in sorted(v):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return [tuple(x) for x in out]


CLOSED = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains two integers s and e (0 ≤ s ≤ e ≤ 10<sup>9</sup>): the interval [s, e], both ends included.</p>'
OPEN = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains two integers s and e (0 ≤ s &lt; e ≤ 10<sup>9</sup>): a meeting from s up to, but not including, e.</p>'
PAIRS_OUT = '<p>First the number of intervals k, then k lines "s e", sorted by start.</p>'


# ─────────────────────────── Merging ───────────────────────────

def sol_merge(s):
    return pairs_out(merge_closed(ivs(s)))


def brute_merge(s):
    v = ivs(s)
    pts = set()
    for a, b in v:
        pts.update(range(2 * a, 2 * b + 1))   # doubled, so touching ends share a point
    out, cur = [], None
    for p in sorted(pts):
        if cur and p == cur[1] + 1:
            cur[1] = p
        else:
            if cur:
                out.append(cur)
            cur = [p, p]
    out.append(cur)
    return pairs_out([(a // 2, b // 2) for a, b in out])


check(sol_merge, brute_merge, lambda: in_iv(rand_closed(random.randint(1, 7), 0, 20, 5)))
add('iv-c-merge', 'Merge intervals', T, 'merging', 900, ['intervals', 'sorting'],
    '<p>Merge every group of overlapping intervals into one and print the result. Both ends are included, so [1, 3] and [3, 5] overlap and become [1, 5].</p>',
    CLOSED, PAIRS_OUT, sol_merge,
    [in_iv([(1, 3), (2, 6), (8, 10), (15, 18)]), in_iv([(1, 4), (4, 5)])],
    [in_iv([(5, 5)]), in_iv([(1, 10), (2, 3), (4, 5)]), in_iv([(3, 4), (1, 2)]), in_iv([(0, 10**9), (0, 10**9)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE // 2, maxlen=10**5)), viz='iv-merge')


def sol_total(s):
    return str(sum(b - a for a, b in merge_closed(ivs(s))))


def brute_total(s):
    v = ivs(s)
    cover = set()
    for a, b in v:
        cover.update(range(a, b))   # unit pieces [x, x + 1]
    return str(len(cover))


check(sol_total, brute_total, lambda: in_iv(rand_closed(random.randint(1, 7), 0, 30, 6)))
add('iv-c-total-busy', 'Total time covered', T, 'merging', 1000, ['intervals', 'sorting'],
    '<p>Segments [s, e] lie on a number line. What total length do they cover together? A part covered twice counts once; a segment with s = e has length 0.</p><p>The answer can exceed 2<sup>31</sup>.</p>',
    CLOSED, '<p>One integer: the total covered length.</p>', sol_total,
    [in_iv([(1, 5), (3, 7), (10, 12)])],
    [in_iv([(4, 4)]), in_iv([(0, 10**9), (5, 6)]), in_iv([(0, 1), (2, 3), (1, 2)]), in_iv([(0, 10**9)] * 3)],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**5)), viz='iv-merge')


def sol_covered(s):
    v = sorted(ivs(s), key=lambda x: (x[0], -x[1]))
    far, kept = -1, 0
    for a, b in v:
        if b > far:
            kept += 1
            far = b
    return str(kept)


def brute_covered(s):
    v = ivs(s)
    kept = 0
    for i, (a, b) in enumerate(v):
        inside = any(j != i and c <= a and b <= d and ((c, d) != (a, b) or j < i) for j, (c, d) in enumerate(v))
        kept += not inside
    return str(kept)


check(sol_covered, brute_covered, lambda: in_iv(rand_closed(random.randint(1, 7), 0, 12, 6)))
add('iv-c-covered', 'Remove covered intervals', T, 'merging', 1200, ['intervals', 'sorting'],
    '<p>Interval [a, b] is covered by [c, d] when c ≤ a and b ≤ d. Remove every interval covered by another one, and print how many remain. If the same interval appears several times, one copy remains.</p>',
    CLOSED, '<p>One integer: the number of intervals that remain.</p>', sol_covered,
    [in_iv([(1, 4), (3, 6), (2, 8)]), in_iv([(1, 4), (2, 3)])],
    [in_iv([(5, 9)]), in_iv([(1, 2), (1, 4), (3, 4)]), in_iv([(2, 3), (2, 3), (2, 3)]), in_iv([(1, 5), (2, 5), (1, 6)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**6)), viz='iv-covered')


def sol_attend(s):
    v = sorted(ivs(s))
    return 'YES' if all(v[i][0] >= v[i - 1][1] for i in range(1, len(v))) else 'NO'


def brute_attend(s):
    v = ivs(s)
    for i in range(len(v)):
        for j in range(i):
            if max(v[i][0], v[j][0]) < min(v[i][1], v[j][1]):
                return 'NO'
    return 'YES'


check(sol_attend, brute_attend, lambda: in_iv(rand_open(random.randint(1, 5), 0, 30, 4)))


def gen_attend():
    if random.random() < 0.5:
        x, v = 0, []
        for _ in range(random.randint(1, SIZE)):
            x += random.randint(0, 3)
            v.append((x, x + random.randint(1, 5)))
            x = v[-1][1]
        random.shuffle(v)
        return in_iv(v)
    return in_iv(big_open(random.randint(1, 60), maxlen=10**6))


add('iv-c-can-attend', 'Can one person attend every meeting?', T, 'merging', 800, ['intervals', 'sorting'],
    '<p>Given meeting times, can one person attend all of them? A meeting that ends at time t and one that starts at t do not clash.</p>',
    OPEN, '<p>YES or NO.</p>', sol_attend,
    [in_iv([(0, 30), (5, 10), (15, 20)]), in_iv([(7, 10), (2, 4), (4, 7)])],
    [in_iv([(1, 2)]), in_iv([(1, 5), (1, 5)]), in_iv([(1, 3), (3, 5)]), in_iv([(5, 6), (0, 100)])],
    gen_attend, large=lambda: in_iv(sorted([(2 * i, 2 * i + 2) for i in range(LARGE)], key=lambda _: random.random())), viz='iv-merge')


def sol_longest(s):
    return str(max(b - a for a, b in merge_closed(ivs(s))))


def brute_longest(s):
    v = ivs(s)
    best = 0
    pts = sorted({p for iv in v for p in iv})
    # a block from x to y exists when every unit piece between is covered or x = y is inside one interval
    for i, x in enumerate(pts):
        for y in pts[i:]:
            ok = all(any(a <= m and m + 1 <= b for a, b in v) for m in range(x, y)) and any(a <= x <= b for a, b in v)
            if ok:
                best = max(best, y - x)
    return str(best)


check(sol_longest, brute_longest, lambda: in_iv(rand_closed(random.randint(1, 6), 0, 20, 5)), rounds=200)
add('iv-c-longest-busy', 'Longest busy stretch', T, 'merging', 1000, ['intervals', 'sorting'],
    '<p>A worker\'s tasks are intervals [s, e], both ends included; touching tasks run back to back with no break. What is the length (end − start) of the longest stretch without a break?</p>',
    CLOSED, '<p>One integer: the longest length.</p>', sol_longest,
    [in_iv([(1, 3), (2, 6), (8, 10), (10, 15)])],
    [in_iv([(3, 3)]), in_iv([(1, 2), (3, 4)]), in_iv([(0, 10**9), (10**9, 10**9)]), in_iv([(5, 8), (1, 100)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**5)), viz='iv-merge')


def read_free(s):
    v = ints(s)
    k, D = v[0], v[1]
    p, busy = 2, []
    for _ in range(k):
        m = v[p]
        busy += [(v[p + 1 + 2 * i], v[p + 2 + 2 * i]) for i in range(m)]
        p += 1 + 2 * m
    return D, busy


def in_free(D, people):
    return f"{len(people)} {D}\n" + ''.join(in_iv(b) for b in people)


def sol_free(s):
    D, busy = read_free(s)
    out, t = [], 0
    for a, b in merge_open(busy):
        if a > t:
            out.append((t, a))
        t = max(t, b)
    if t < D:
        out.append((t, D))
    return pairs_out(out)


def brute_free(s):
    D, busy = read_free(s)
    freeu = [all(not (a <= x < b) for a, b in busy) for x in range(D)]
    out, x = [], 0
    while x < D:
        if freeu[x]:
            y = x
            while y < D and freeu[y]:
                y += 1
            out.append((x, y))
            x = y
        else:
            x += 1
    return pairs_out(out)


def gen_free(k, m, D):
    people = [rand_open(random.randint(1, m), 0, D, max(1, D // 8)) for _ in range(k)]
    return in_free(D, people)


check(sol_free, brute_free, lambda: gen_free(random.randint(1, 3), 3, random.randint(2, 30)))
add('iv-c-common-free', 'Free time for everyone', T, 'merging', 1300, ['intervals', 'sorting'],
    '<p>The day runs from time 0 to D. Each of k people lists busy times [s, e) (s included, e not; a person\'s own times may overlap). Find every stretch of the day when nobody is busy.</p>',
    '<p>The first line contains k and D (1 ≤ k, 1 ≤ D ≤ 10<sup>9</sup>). Then, for each person, a line with m, followed by m lines "s e" (0 ≤ s &lt; e ≤ D). There are at most 2·10<sup>5</sup> busy times in total.</p>',
    '<p>First the number of free stretches k, then k lines "s e", each a stretch [s, e), in time order. Print 0 if there are none.</p>', sol_free,
    [in_free(12, [[(1, 3), (6, 7)], [(2, 4)], [(9, 12)]])],
    [in_free(5, [[(0, 5)]]), in_free(10, [[(2, 3)]]), in_free(10, [[(0, 2), (2, 4)], [(4, 6)]]), in_free(10**9, [[(1, 2)], [(10**9 - 1, 10**9)]])],
    lambda: gen_free(random.randint(1, 20), 60, 10**9), large=lambda: gen_free(50, LARGE // 25, 10**9), viz='iv-merge')


# ─────────────────────────── Insert, remove, intersect ───────────────────────────

def read_insert(s):
    v, p = read_iv(s)
    w = ints(s)
    return v, (w[p], w[p + 1])


def in_insert(v, new):
    return in_iv(v) + f"{new[0]} {new[1]}\n"


def sol_insert(s):
    v, (a, b) = read_insert(s)
    out, i = [], 0
    while i < len(v) and v[i][1] < a:
        out.append(v[i])
        i += 1
    while i < len(v) and v[i][0] <= b:
        a, b = min(a, v[i][0]), max(b, v[i][1])
        i += 1
    out.append((a, b))
    out += v[i:]
    return pairs_out(out)


check(sol_insert, lambda s: pairs_out(merge_closed(read_insert(s)[0] + [read_insert(s)[1]])),
      lambda: in_insert(clean_list(random.randint(1, 6), 0, 40), tuple(sorted(random.sample(range(0, 45), 2)))))


def gen_insert(n, hi):
    v = clean_list(n, 0, hi, gap_min=1, maxlen=max(2, hi // (3 * n)))
    a = random.randint(0, hi)
    return in_insert(v, (a, min(hi + 5, a + random.randint(0, hi // 10))))


add('iv-c-insert', 'Insert an interval', T, 'insert', 1000, ['intervals', 'two pointers'],
    '<p>A list of intervals [s, e] (both ends included) is sorted by start and no two of them overlap or touch. Insert a new interval, merging wherever needed, and print the new list. Aim for one pass, without sorting.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" sorted and apart (0 ≤ s ≤ e ≤ 10<sup>9</sup>). The last line contains the new interval "a b" (0 ≤ a ≤ b ≤ 10<sup>9</sup>).</p>',
    PAIRS_OUT, sol_insert,
    [in_insert([(1, 3), (6, 9)], (2, 5)), in_insert([(1, 2), (3, 5), (6, 7), (8, 10), (12, 16)], (4, 8))],
    [in_insert([(5, 7)], (1, 2)), in_insert([(5, 7)], (8, 9)), in_insert([(1, 2), (4, 5)], (2, 4)), in_insert([(3, 3)], (0, 10**9))],
    lambda: gen_insert(random.randint(1, SIZE), 10**9), large=lambda: gen_insert(LARGE // 2, 10**9), viz='iv-insert')


def sol_remove(s):
    v, (a, b) = read_insert(s)
    out = []
    for x, y in v:
        if y <= a or x >= b:
            out.append((x, y))
        else:
            if x < a:
                out.append((x, a))
            if y > b:
                out.append((b, y))
    return pairs_out(out)


def brute_remove(s):
    v, (a, b) = read_insert(s)
    units = set()
    for x, y in v:
        units.update(range(x, y))
    units -= set(range(a, b))
    out, cur = [], None
    for u in sorted(units):
        if cur and u == cur[1]:
            cur[1] = u + 1
        else:
            if cur:
                out.append(tuple(cur))
            cur = [u, u + 1]
    if cur:
        out.append(tuple(cur))
    # pieces of different input intervals stay separate in the fast answer: rebuild them the same way
    pieces = []
    for x, y in v:
        for p, q in out:
            lo, hi = max(x, p), min(y, q)
            if lo < hi:
                pieces.append((lo, hi))
    return pairs_out(sorted(pieces))


def open_clean(n, hi, maxlen):
    out, x = [], random.randint(0, 3)
    while len(out) < n and x < hi:
        e = min(hi, x + random.randint(1, maxlen))
        out.append((x, e))
        x = e + random.randint(1, maxlen)
    return out or [(0, 1)]


check(sol_remove, brute_remove, lambda: in_insert(open_clean(random.randint(1, 5), 40, 6), tuple(sorted(random.sample(range(0, 45), 2)))))


def gen_remove(n, hi):
    v = open_clean(n, hi, max(2, hi // (2 * n)))
    a = random.randint(0, hi - 1)
    return in_insert(v, (a, min(hi, a + random.randint(1, hi // 8))))


add('iv-c-remove', 'Remove a range', T, 'insert', 1200, ['intervals', 'two pointers'],
    '<p>A list of half-open intervals [s, e) is sorted and no two overlap or touch. Remove the range [a, b) from them: parts inside [a, b) disappear, so an interval may shrink, vanish, or split in two. Print what is left.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" (0 ≤ s &lt; e ≤ 10<sup>9</sup>), sorted and apart. The last line contains "a b" (0 ≤ a &lt; b ≤ 10<sup>9</sup>).</p>',
    '<p>First the number of intervals left k (possibly 0), then k lines "s e" in order.</p>', sol_remove,
    [in_insert([(0, 2), (3, 4), (5, 7)], (1, 6)), in_insert([(0, 10)], (3, 7))],
    [in_insert([(0, 5)], (0, 5)), in_insert([(0, 5)], (5, 9)), in_insert([(2, 4), (6, 8)], (0, 10**9)), in_insert([(1, 3)], (2, 3))],
    lambda: gen_remove(random.randint(1, SIZE), 10**9), large=lambda: gen_remove(LARGE // 2, 10**9), viz='iv-insert')


def read_two(s):
    a, p = read_iv(s)
    b, _ = read_iv(s, p)
    return a, b


def in_two(a, b):
    return in_iv(a) + in_iv(b)


def sol_intersect(s):
    A, B = read_two(s)
    out, i, j = [], 0, 0
    while i < len(A) and j < len(B):
        lo, hi = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if lo <= hi:
            out.append((lo, hi))
        if A[i][1] < B[j][1]:
            i += 1
        else:
            j += 1
    return pairs_out(out)


def brute_intersect(s):
    A, B = read_two(s)
    out = []
    for a in A:
        for b in B:
            lo, hi = max(a[0], b[0]), min(a[1], b[1])
            if lo <= hi:
                out.append((lo, hi))
    return pairs_out(sorted(out))


check(sol_intersect, brute_intersect, lambda: in_two(clean_list(random.randint(1, 5), 0, 30), clean_list(random.randint(1, 5), 0, 30)))
add('iv-c-intersect', 'Intersection of two lists', T, 'insert', 1100, ['intervals', 'two pointers'],
    '<p>Two lists of closed intervals, each sorted with no overlaps or touching inside the list. Print every interval of time that is in both lists.</p>',
    '<p>The first list: a line with n, then n lines "s e". The second list: a line with m, then m lines "s e". 1 ≤ n, m ≤ 2·10<sup>5</sup>, 0 ≤ s ≤ e ≤ 10<sup>9</sup>.</p>',
    '<p>First the number of common intervals k (possibly 0), then k lines "s e" in order.</p>', sol_intersect,
    [in_two([(0, 2), (5, 10), (13, 23), (24, 25)], [(1, 5), (8, 12), (15, 24), (25, 26)])],
    [in_two([(1, 3)], [(4, 6)]), in_two([(1, 3)], [(3, 6)]), in_two([(0, 10**9)], [(5, 5), (7, 9)]), in_two([(2, 2)], [(2, 2)])],
    lambda: in_two(clean_list(random.randint(1, SIZE), 0, 10**9, maxlen=10**6), clean_list(random.randint(1, SIZE), 0, 10**9, maxlen=10**6)),
    large=lambda: in_two(clean_list(LARGE // 4, 0, 10**9, maxlen=80000), clean_list(LARGE // 4, 0, 10**9, maxlen=80000)), viz='iv-intersect')


def read_slot(s):
    A, p = read_iv(s)
    B, p = read_iv(s, p)
    return A, B, ints(s)[p]


def in_slot(A, B, d):
    return in_iv(A) + in_iv(B) + f"{d}\n"


def sol_slot(s):
    A, B, d = read_slot(s)
    i = j = 0
    while i < len(A) and j < len(B):
        lo, hi = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if hi - lo >= d:
            return f"{lo} {lo + d}"
        if A[i][1] < B[j][1]:
            i += 1
        else:
            j += 1
    return '-1'


def brute_slot(s):
    A, B, d = read_slot(s)
    for t in range(0, 60):
        if any(a <= t and t + d <= b for a, b in A) and any(a <= t and t + d <= b for a, b in B):
            return f"{t} {t + d}"
    return '-1'


check(sol_slot, brute_slot, lambda: in_slot(open_clean(random.randint(1, 4), 40, 8), open_clean(random.randint(1, 4), 40, 8), random.randint(1, 6)))
add('iv-c-meet-slot', 'Meeting scheduler', T, 'insert', 1300, ['intervals', 'two pointers'],
    '<p>Two people each give their free times as half-open intervals [s, e), sorted and apart within each list. Find the earliest time t such that both are free for the whole of [t, t + d). Print "t t+d", or −1 if no such time exists.</p>',
    '<p>The first list: a line with n, then n lines "s e". The second list: a line with m, then m lines "s e". The last line contains d. 1 ≤ n, m ≤ 2·10<sup>5</sup>, 0 ≤ s &lt; e ≤ 10<sup>9</sup>, 1 ≤ d ≤ 10<sup>9</sup>.</p>',
    '<p>Two integers t and t + d, or −1.</p>', sol_slot,
    [in_slot([(10, 50), (60, 120), (140, 210)], [(0, 15), (60, 70)], 8), in_slot([(10, 50), (60, 120)], [(0, 15), (60, 70)], 12)],
    [in_slot([(0, 5)], [(5, 10)], 1), in_slot([(0, 10)], [(0, 10)], 10), in_slot([(0, 3), (4, 9)], [(1, 9)], 4), in_slot([(0, 10**9)], [(0, 10**9)], 10**9)],
    lambda: in_slot(open_clean(random.randint(1, SIZE), 10**9, 10**6), open_clean(random.randint(1, SIZE), 10**9, 10**6), random.randint(1, 10**6)),
    large=lambda: in_slot(open_clean(LARGE // 2, 10**9, 50000), open_clean(LARGE // 2, 10**9, 50000), 10**9), viz='iv-intersect')


def read_inlist(s):
    v, p = read_iv(s)
    w = ints(s)
    q = w[p]
    return v, w[p + 1:p + 1 + q]


def in_inlist(v, qs):
    return in_iv(v) + f"{len(qs)}\n" + ' '.join(map(str, qs)) + '\n'


def sol_inlist(s):
    v, qs = read_inlist(s)
    starts = [a for a, _ in v]
    out = []
    for x in qs:
        i = bisect_right(starts, x) - 1
        out.append(f"{v[i][0]} {v[i][1]}" if i >= 0 and x <= v[i][1] else '-1')
    return lines(out)


def brute_inlist(s):
    v, qs = read_inlist(s)
    return lines(next((f"{a} {b}" for a, b in v if a <= x <= b), '-1') for x in qs)


def gen_inlist(n, hi, q):
    v = clean_list(n, 0, hi, maxlen=max(2, hi // (3 * n)))
    qs = [random.choice(random.choice(v)) if random.random() < 0.3 else random.randint(0, hi) for _ in range(q)]
    return in_inlist(v, qs)


check(sol_inlist, brute_inlist, lambda: gen_inlist(random.randint(1, 6), 40, 6))
add('iv-c-which-interval', 'Which interval holds x?', T, 'insert', 1100, ['intervals', 'binary search'],
    '<p>A list of closed intervals [s, e] is sorted and apart. For each query x, print the interval that contains x, or −1 if none does.</p>',
    '<p>A line with n, then n lines "s e" (sorted, apart, 0 ≤ s ≤ e ≤ 10<sup>9</sup>). Then a line with q and a line with q values x (0 ≤ x ≤ 10<sup>9</sup>). 1 ≤ n, q ≤ 2·10<sup>5</sup>.</p>',
    '<p>q lines: "s e" of the interval holding x, or −1.</p>', sol_inlist,
    [in_inlist([(1, 3), (5, 5), (8, 12)], [2, 5, 6, 12, 0, 13])],
    [in_inlist([(4, 4)], [3, 4, 5]), in_inlist([(0, 10**9)], [0, 10**9])],
    lambda: gen_inlist(random.randint(1, SIZE), 10**9, random.randint(1, SIZE)),
    large=lambda: gen_inlist(LARGE // 2, 10**9, LARGE // 2), viz='iv-stab')


# ─────────────────────────── Greedy by end ───────────────────────────

def max_kept_open(v):
    kept, last = 0, -1
    for a, b in sorted(v, key=lambda x: x[1]):
        if a >= last:
            kept += 1
            last = b
    return kept


def brute_kept(v, clash):
    best = 0
    n = len(v)
    for mask in range(1 << n):
        sel = [v[i] for i in range(n) if mask >> i & 1]
        if all(not clash(sel[i], sel[j]) for i in range(len(sel)) for j in range(i)):
            best = max(best, len(sel))
    return best


def open_clash(x, y):
    return max(x[0], y[0]) < min(x[1], y[1])


def sol_erase(s):
    v = ivs(s)
    return str(len(v) - max_kept_open(v))


check(sol_erase, lambda s: str(len(ivs(s)) - brute_kept(ivs(s), open_clash)), lambda: in_iv(rand_open(random.randint(1, 8), 0, 20, 6)))
add('iv-c-erase', 'Fewest meetings to cancel', T, 'greedy', 1100, ['intervals', 'greedy', 'sorting'],
    '<p>One hall, many meetings [s, e) (a meeting ending at t and one starting at t do not clash). Cancel as few meetings as possible so that the rest never overlap. Print that number.</p>',
    OPEN, '<p>One integer: the fewest meetings to cancel.</p>', sol_erase,
    [in_iv([(1, 2), (2, 3), (3, 4), (1, 3)]), in_iv([(1, 2), (1, 2), (1, 2)])],
    [in_iv([(0, 1)]), in_iv([(1, 100), (2, 3), (3, 4), (4, 5)]), in_iv([(0, 10**9), (0, 1), (10**9 - 1, 10**9)])],
    lambda: in_iv(big_open(SIZE)), large=lambda: in_iv(big_open(LARGE, maxlen=10**5)), viz='iv-erase')


def sol_arrows(s):
    pts, point = 0, -1
    for a, b in sorted(ivs(s), key=lambda x: x[1]):
        if a > point:
            point = b
            pts += 1
    return str(pts)


def brute_arrows(s):
    v = ivs(s)
    cand = sorted({b for _, b in v})
    from itertools import combinations
    for k in range(1, len(v) + 1):
        for c in combinations(cand, k):
            if all(any(a <= x <= b for x in c) for a, b in v):
                return str(k)


check(sol_arrows, brute_arrows, lambda: in_iv(rand_closed(random.randint(1, 6), 0, 20, 6)), rounds=200)
add('iv-c-arrows', 'Fewest arrows to pop balloons', T, 'greedy', 1100, ['intervals', 'greedy', 'sorting'],
    '<p>Balloons are stretched along a line; balloon i covers [s, e], both ends included. An arrow shot at position x pops every balloon with s ≤ x ≤ e. What is the fewest number of arrows that pops all balloons?</p>',
    CLOSED, '<p>One integer: the fewest arrows.</p>', sol_arrows,
    [in_iv([(10, 16), (2, 8), (1, 6), (7, 12)]), in_iv([(1, 2), (2, 3), (3, 4), (4, 5)])],
    [in_iv([(5, 5)]), in_iv([(1, 2), (3, 4), (5, 6)]), in_iv([(0, 10**9), (0, 0), (10**9, 10**9)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**5)), viz='iv-arrows')


def sol_chain(s):
    kept, last = 0, -1
    for a, b in sorted(ivs(s), key=lambda x: x[1]):
        if a > last:
            kept += 1
            last = b
    return str(kept)


check(sol_chain, lambda s: str(brute_kept(ivs(s), lambda x, y: max(x[0], y[0]) <= min(x[1], y[1]))), lambda: in_iv(rand_closed(random.randint(1, 8), 0, 20, 6)))
add('iv-c-chain', 'Longest chain of pairs', T, 'greedy', 1200, ['intervals', 'greedy', 'sorting'],
    '<p>Pairs (a, b) with a ≤ b. Pair (c, d) can follow (a, b) in a chain when b &lt; c. Pairs may be used in any order, each at most once. What is the longest chain?</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains a and b (0 ≤ a ≤ b ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the length of the longest chain.</p>', sol_chain,
    [in_iv([(1, 2), (2, 3), (3, 4)]), in_iv([(1, 2), (7, 8), (4, 5)])],
    [in_iv([(3, 3)]), in_iv([(1, 1), (1, 1), (2, 2)]), in_iv([(0, 10**9), (1, 1), (2, 2), (3, 3)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**5)), viz='iv-erase')


def read_cover(s):
    v, p = read_iv(s)
    return v, ints(s)[p]


def in_cover(v, L):
    return in_iv(v) + f"{L}\n"


def sol_cover(s):
    v, L = read_cover(s)
    v.sort()
    used, reach, i = 0, 0, 0
    while reach < L:
        best = reach
        while i < len(v) and v[i][0] <= reach:
            best = max(best, v[i][1])
            i += 1
        if best == reach:
            return '-1'
        reach = best
        used += 1
    return str(used)


def brute_cover(s):
    v, L = read_cover(s)
    from itertools import combinations
    for k in range(1, len(v) + 1):
        for c in combinations(v, k):
            if all(any(a <= x and x + 1 <= b for a, b in c) for x in range(L)):
                return str(k)
    return '-1'


check(sol_cover, brute_cover, lambda: in_cover(rand_closed(random.randint(1, 6), 0, 12, 6), random.randint(1, 12)), rounds=200)


def gen_cover(n, L):
    v = rand_closed(n, 0, L, max(2, L // max(1, n // 8)))
    if random.random() < 0.7:
        x = 0
        while x < L:
            y = min(L, x + random.randint(1, max(1, L // 10)))
            v.append((max(0, x - random.randint(0, 3)), y))
            x = y
    random.shuffle(v)
    return in_cover(v, L)


add('iv-c-cover-line', 'Cover a line with the fewest clips', T, 'greedy', 1500, ['intervals', 'greedy', 'sorting'],
    '<p>Video clips cover times [s, e]. Choose the fewest clips that together cover the whole of [0, L] with no gap (clips may overlap; two clips that touch at a point leave no gap). Print that number, or −1 if it is impossible.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" (0 ≤ s ≤ e ≤ 10<sup>9</sup>). The last line contains L (1 ≤ L ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the fewest clips, or −1.</p>', sol_cover,
    [in_cover([(0, 2), (4, 6), (8, 10), (1, 9), (1, 5), (5, 9)], 10), in_cover([(0, 1), (1, 2)], 5)],
    [in_cover([(0, 5)], 5), in_cover([(1, 5)], 5), in_cover([(0, 2), (3, 5)], 5), in_cover([(0, 10**9)], 10**9)],
    lambda: gen_cover(random.randint(1, SIZE), random.randint(1, 10**9)), large=lambda: gen_cover(LARGE, 10**9), viz='iv-arrows')


# ─────────────────────────── Meeting rooms ───────────────────────────

def rooms(v):
    ends = []
    for a, b in sorted(v):
        if ends and ends[0] <= a:
            heapq.heapreplace(ends, b)
        else:
            heapq.heappush(ends, b)
    return len(ends)


def brute_overlap_open(v):
    pts = {a for a, _ in v}
    return max(sum(1 for a, b in v if a <= t < b) for t in pts)


check(lambda s: str(rooms(ivs(s))), lambda s: str(brute_overlap_open(ivs(s))), lambda: in_iv(rand_open(random.randint(1, 8), 0, 20, 6)))
add('iv-c-rooms', 'Meeting rooms', T, 'rooms', 1100, ['intervals', 'heap', 'sweep line'],
    '<p>Meetings [s, e): a meeting ending at t and one starting at t can share a room. What is the fewest number of rooms that holds every meeting?</p>',
    OPEN, '<p>One integer: the fewest rooms.</p>', lambda s: str(rooms(ivs(s))),
    [in_iv([(0, 30), (5, 10), (15, 20)]), in_iv([(7, 10), (2, 4)])],
    [in_iv([(1, 2)]), in_iv([(1, 5), (1, 5), (1, 5)]), in_iv([(1, 3), (3, 5), (5, 7)]), in_iv([(0, 10**9), (1, 2), (2, 3)])],
    lambda: in_iv(big_open(SIZE)), large=lambda: in_iv(big_open(LARGE, maxlen=10**6)), viz='iv-rooms')


def sol_assign(s):
    v = ivs(s)
    order = sorted(range(len(v)), key=lambda i: (v[i][0], i))
    busy, free, room, count = [], [], [0] * len(v), 0
    for i in order:
        a, b = v[i]
        while busy and busy[0][0] <= a:
            heapq.heappush(free, heapq.heappop(busy)[1])
        if free:
            r = heapq.heappop(free)
        else:
            count += 1
            r = count
        room[i] = r
        heapq.heappush(busy, (b, r))
    return f"{count}\n{fmt(room)}"


def brute_assign(s):
    v = ivs(s)
    order = sorted(range(len(v)), key=lambda i: (v[i][0], i))
    room, used = [0] * len(v), []
    for i in order:
        a, b = v[i]
        r = 1
        while any(room[j] == r and max(a, v[j][0]) < min(b, v[j][1]) for j in used):
            r += 1
        room[i] = r
        used.append(i)
    return f"{max(room)}\n{fmt(room)}"


check(sol_assign, brute_assign, lambda: in_iv(rand_open(random.randint(1, 8), 0, 20, 6)))
add('iv-c-assign-rooms', 'Give every meeting a room', T, 'rooms', 1400, ['intervals', 'heap'],
    '<p>Meetings [s, e) are handled in order of start time (equal starts: in input order). Each takes the lowest-numbered room that is free at its start; a room is free if its last meeting ended at or before s. If no room is free, a new room is opened with the next number (rooms are numbered from 1). Print the number of rooms used and each meeting\'s room.</p><p>With up to 2·10<sup>5</sup> meetings, checking every room for every meeting is too slow.</p>',
    OPEN, '<p>The number of rooms k on the first line, then n room numbers in input order.</p>', sol_assign,
    [in_iv([(1, 2), (2, 4), (4, 5)]), in_iv([(5, 10), (1, 4), (3, 9), (4, 6)])],
    [in_iv([(0, 1)]), in_iv([(1, 5), (1, 5), (1, 5)]), in_iv([(1, 10), (2, 3), (3, 4), (2, 6), (6, 7)])],
    lambda: in_iv(big_open(SIZE)), large=lambda: in_iv(big_open(LARGE, maxlen=10**6)), viz='iv-rooms')


def sol_busiest(s):
    v = ivs(s)
    ev = sorted([(a, 1) for a, _ in v] + [(b, -1) for _, b in v], key=lambda x: (x[0], x[1]))
    cnt, best, at = 0, 0, 0
    for t, d in ev:
        cnt += d
        if cnt > best:
            best, at = cnt, t
    return f"{best} {at}"


def brute_busiest(s):
    v = ivs(s)
    best, at = 0, 0
    for t in sorted({a for a, _ in v}):
        c = sum(1 for a, b in v if a <= t < b)
        if c > best:
            best, at = c, t
    return f"{best} {at}"


check(sol_busiest, brute_busiest, lambda: in_iv(rand_open(random.randint(1, 8), 0, 20, 6)))
add('iv-c-busiest-time', 'The busiest moment', T, 'rooms', 1200, ['intervals', 'sweep line'],
    '<p>Meetings [s, e). Find the largest number of meetings running at the same moment, and the earliest time when that many are running.</p>',
    OPEN, '<p>Two integers: the maximum and the earliest time it is reached.</p>', sol_busiest,
    [in_iv([(0, 5), (1, 3), (2, 7), (3, 6), (6, 9), (7, 10)]), in_iv([(1, 3), (3, 5)])],
    [in_iv([(4, 9)]), in_iv([(5, 6), (1, 2)]), in_iv([(0, 10**9), (10**9 - 1, 10**9)]), in_iv([(1, 4), (2, 3), (5, 8), (6, 7)])],
    lambda: in_iv(big_open(SIZE)), large=lambda: in_iv(big_open(LARGE, maxlen=10**6)), viz='iv-sweep')


def sol_groups(s):
    v = ivs(s)
    ev = sorted([(a, 0) for a, _ in v] + [(b, 1) for _, b in v])   # start before end at equal times
    cnt = best = 0
    for _, kind in ev:
        cnt += 1 if kind == 0 else -1
        best = max(best, cnt)
    return str(best)


def brute_groups(s):
    v = ivs(s)
    return str(max(sum(1 for a, b in v if a <= t <= b) for t in {a for a, _ in v}))


check(sol_groups, brute_groups, lambda: in_iv(rand_closed(random.randint(1, 8), 0, 20, 6)))
add('iv-c-groups', 'Split into groups with no overlap', T, 'rooms', 1200, ['intervals', 'sweep line'],
    '<p>Split closed intervals [s, e] into the fewest groups so that no two intervals in a group intersect. Both ends count: [1, 3] and [3, 5] intersect at 3.</p>',
    CLOSED, '<p>One integer: the fewest groups.</p>', sol_groups,
    [in_iv([(5, 10), (6, 8), (1, 5), (2, 3), (1, 10)]), in_iv([(1, 3), (5, 6), (8, 10), (11, 13)])],
    [in_iv([(0, 0)]), in_iv([(1, 3), (3, 5)]), in_iv([(2, 2), (2, 2)]), in_iv([(0, 10**9), (10**9, 10**9)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**6)), viz='iv-sweep')


# ─────────────────────────── Sweep line and difference arrays ───────────────────────────

def read_trips(s):
    v = ints(s)
    n, cap = v[0], v[1]
    return [(v[2 + 3 * i], v[3 + 3 * i], v[4 + 3 * i]) for i in range(n)], cap


def in_trips(tr, cap):
    return f"{len(tr)} {cap}\n" + ''.join(f"{p} {a} {b}\n" for p, a, b in tr)


def sol_pool(s):
    tr, cap = read_trips(s)
    S = max(b for _, _, b in tr)
    d = [0] * (S + 1)
    for p, a, b in tr:
        d[a] += p
        d[b] -= p
    load = 0
    for x in range(S + 1):
        load += d[x]
        if load > cap:
            return 'NO'
    return 'YES'


def brute_pool(s):
    tr, cap = read_trips(s)
    return 'YES' if all(sum(p for p, a, b in tr if a <= x < b) <= cap for x in range(1001)) else 'NO'


def gen_pool(n, S, pmax):
    tr = []
    for _ in range(n):
        a = random.randint(0, S - 1)
        tr.append((random.randint(1, pmax), a, random.randint(a + 1, min(S, a + max(1, S // 5)))))
    loads = [0] * (S + 1)
    for p, a, b in tr:
        for x in range(a, b) if S <= 2000 else ():
            loads[x] += p
    cap = max(loads) - random.randint(-1, 1) if S <= 2000 else random.randint(1, n * pmax // 4)
    return in_trips(tr, max(1, cap))


check(sol_pool, brute_pool, lambda: gen_pool(random.randint(1, 6), 15, 5))
add('iv-c-car-pool', 'Car pooling', T, 'sweep', 1100, ['difference array', 'sweep line'],
    '<p>A car with a fixed number of seats drives one way from stop 0. Trip i picks up p people at stop a and drops them at stop b (they are not in the car from stop b on). Can the car take every trip without ever carrying more people than its seats?</p>',
    '<p>The first line contains n and the capacity c (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ c ≤ 10<sup>9</sup>). Each of the next n lines contains p, a and b (1 ≤ p ≤ 1000, 0 ≤ a &lt; b ≤ 10<sup>6</sup>).</p>',
    '<p>YES or NO.</p>', sol_pool,
    [in_trips([(2, 1, 5), (3, 3, 7)], 4), in_trips([(2, 1, 5), (3, 5, 7)], 3)],
    [in_trips([(5, 0, 1)], 5), in_trips([(5, 0, 1)], 4), in_trips([(1000, 0, 10**6)] * 3, 3000)],
    lambda: gen_pool(random.randint(1, SIZE), random.randint(2, 2000), 1000),
    large=lambda: gen_pool(LARGE, 10**6, 1000), viz='iv-diff')


def read_flights(s):
    v = ints(s)
    n, k = v[0], v[1]
    return n, [(v[2 + 3 * i], v[3 + 3 * i], v[4 + 3 * i]) for i in range(k)]


def in_flights(n, bk):
    return f"{n} {len(bk)}\n" + ''.join(f"{a} {b} {c}\n" for a, b, c in bk)


def sol_flights(s):
    n, bk = read_flights(s)
    d = [0] * (n + 2)
    for a, b, c in bk:
        d[a] += c
        d[b + 1] -= c
    out, run = [], 0
    for i in range(1, n + 1):
        run += d[i]
        out.append(run)
    return fmt(out)


def brute_flights(s):
    n, bk = read_flights(s)
    return fmt([sum(c for a, b, c in bk if a <= i <= b) for i in range(1, n + 1)])


def gen_flights(n, k):
    bk = []
    for _ in range(k):
        a = random.randint(1, n)
        bk.append((a, random.randint(a, n), random.randint(1, 10**4)))
    return in_flights(n, bk)


check(sol_flights, brute_flights, lambda: gen_flights(random.randint(1, 8), random.randint(1, 6)))
add('iv-c-flights', 'Seat bookings on flights', T, 'sweep', 1000, ['difference array', 'prefix sums'],
    '<p>Flights are numbered 1 to n. Booking (a, b, c) reserves c seats on every flight from a to b, both included. Print the total seats reserved on each flight.</p>',
    '<p>The first line contains n and k (1 ≤ n, k ≤ 2·10<sup>5</sup>). Each of the next k lines contains a, b and c (1 ≤ a ≤ b ≤ n, 1 ≤ c ≤ 10<sup>4</sup>).</p>',
    '<p>n integers: the seats reserved on flights 1 to n.</p>', sol_flights,
    [in_flights(5, [(1, 2, 10), (2, 3, 20), (2, 5, 25)])],
    [in_flights(1, [(1, 1, 7)]), in_flights(3, [(3, 3, 1), (1, 3, 2)]), in_flights(4, [(1, 4, 10**4)] * 5)],
    lambda: gen_flights(random.randint(1, SIZE), random.randint(1, SIZE)), large=lambda: gen_flights(LARGE, LARGE), viz='iv-diff')


def read_stab(s):
    v, p = read_iv(s)
    w = ints(s)
    q = w[p]
    return v, w[p + 1:p + 1 + q]


def sol_stab(s):
    v, qs = read_stab(s)
    S = sorted(a for a, _ in v)
    E = sorted(b for _, b in v)
    return lines(bisect_right(S, x) - bisect_left(E, x) for x in qs)


def brute_stab(s):
    v, qs = read_stab(s)
    return lines(sum(1 for a, b in v if a <= x <= b) for x in qs)


def gen_stab(n, q, hi):
    v = rand_closed(n, 0, hi, max(1, hi // 20))
    qs = [random.choice(random.choice(v)) if random.random() < 0.3 else random.randint(0, hi) for _ in range(q)]
    return in_inlist(v, qs)


check(sol_stab, brute_stab, lambda: gen_stab(random.randint(1, 8), 6, 20))
add('iv-c-stab', 'How many intervals contain x?', T, 'sweep', 1300, ['intervals', 'binary search', 'sorting'],
    '<p>Closed intervals [s, e] and q queries. For each query x, print how many intervals contain x.</p><p>With 2·10<sup>5</sup> intervals and queries, checking every interval per query is too slow.</p>',
    '<p>A line with n, then n lines "s e" (0 ≤ s ≤ e ≤ 10<sup>9</sup>). Then a line with q and a line with q values x (0 ≤ x ≤ 10<sup>9</sup>). 1 ≤ n, q ≤ 2·10<sup>5</sup>.</p>',
    '<p>q lines: the count for each query.</p>', sol_stab,
    [in_inlist([(1, 4), (2, 8), (3, 5), (6, 9), (9, 12), (10, 11)], [5, 9, 0])],
    [in_inlist([(3, 3)], [2, 3, 4]), in_inlist([(0, 10**9)] * 3, [0, 10**9])],
    lambda: gen_stab(random.randint(1, SIZE), random.randint(1, SIZE), 10**9), large=lambda: gen_stab(LARGE // 2, LARGE // 2, 10**9), viz='iv-stab')


def read_k(s):
    v, p = read_iv(s)
    return v, ints(s)[p]


def sol_atleast(s):
    v, k = read_k(s)
    M = max(b for _, b in v)
    d = [0] * (M + 2)
    for a, b in v:
        d[a] += 1
        d[b + 1] -= 1
    run = cnt = 0
    for x in range(M + 1):
        run += d[x]
        cnt += run >= k
    return str(cnt)


def brute_atleast(s):
    v, k = read_k(s)
    return str(sum(1 for x in range(0, 60) if sum(1 for a, b in v if a <= x <= b) >= k))


def gen_atleast(n, hi):
    v = rand_closed(n, 0, hi, max(1, hi // 10))
    return in_iv(v) + f"{random.randint(1, max(1, n // 3))}\n"


check(sol_atleast, brute_atleast, lambda: gen_atleast(random.randint(1, 8), 30))
add('iv-c-at-least-k', 'Points covered k times', T, 'sweep', 1200, ['difference array', 'prefix sums'],
    '<p>Closed intervals [s, e] on whole numbers. How many whole numbers x are inside at least k of them?</p>',
    '<p>A line with n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" (0 ≤ s ≤ e ≤ 10<sup>6</sup>). The last line contains k (1 ≤ k ≤ n).</p>',
    '<p>One integer: how many whole numbers are covered at least k times.</p>', sol_atleast,
    [in_iv([(1, 4), (3, 6), (5, 8)]) + "2\n"],
    [in_iv([(0, 0)]) + "1\n", in_iv([(0, 10**6)]) + "1\n", in_iv([(1, 2), (3, 4)]) + "2\n"],
    lambda: gen_atleast(random.randint(1, SIZE), 10**6), large=lambda: gen_atleast(LARGE, 10**6), viz='iv-diff')


def sol_population(s):
    v = ivs(s)
    d = {}
    for a, b in v:
        d[a] = d.get(a, 0) + 1
        d[b] = d.get(b, 0) - 1
    run, best, year = 0, 0, 0
    for t in sorted(d):
        run += d[t]
        if run > best:
            best, year = run, t
    return str(year)


def brute_population(s):
    v = ivs(s)
    best, year = 0, 0
    for t in range(1950, 2051):
        c = sum(1 for a, b in v if a <= t < b)
        if c > best:
            best, year = c, t
    return str(year)


def gen_pop(n):
    v = []
    for _ in range(n):
        a = random.randint(1950, 2049)
        v.append((a, random.randint(a + 1, 2050)))
    return in_iv(v)


check(sol_population, brute_population, lambda: gen_pop(random.randint(1, 8)))
add('iv-c-population', 'The year with the most people', T, 'sweep', 1000, ['sweep line', 'difference array'],
    '<p>Person i was born in year b and died in year d. They are counted as alive in years b to d − 1 (not in the year they died). Print the earliest year with the most people alive.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains b and d (1950 ≤ b &lt; d ≤ 2050).</p>',
    '<p>One integer: the earliest year with the largest population.</p>', sol_population,
    [in_iv([(1993, 1999), (2000, 2010)]), in_iv([(1950, 1961), (1960, 1971), (1970, 1981)])],
    [in_iv([(2000, 2001)]), in_iv([(1950, 2050), (2049, 2050)]), in_iv([(1990, 2000), (2000, 2010)])],
    lambda: gen_pop(random.randint(1, SIZE)), large=lambda: gen_pop(LARGE), viz='iv-sweep')


def read_lamps(s):
    return ivs(s)


def sol_lamps(s):
    v = read_lamps(s)
    ev = sorted([(p - r, 0) for p, r in v] + [(p + r, 1) for p, r in v])   # closed: a start at x before an end at x
    run, best, at = 0, 0, None
    for x, kind in ev:
        if kind == 0:
            run += 1
            if run > best:
                best, at = run, x
        else:
            run -= 1
    return f"{best} {at}"


def brute_lamps(s):
    v = read_lamps(s)
    best, at = 0, None
    for x in sorted({p - r for p, r in v}):
        c = sum(1 for p, r in v if p - r <= x <= p + r)
        if c > best:
            best, at = c, x
    return f"{best} {at}"


def gen_lamps(n, hi, rmax):
    return in_iv([(random.randint(0, hi), random.randint(0, rmax)) for _ in range(n)])


check(sol_lamps, brute_lamps, lambda: gen_lamps(random.randint(1, 8), 30, 6))
add('iv-c-brightest', 'The brightest spot on the street', T, 'sweep', 1300, ['sweep line', 'sorting'],
    '<p>Street lamp i stands at position p and lights every position from p − r to p + r, both included (positions may be negative). Find how many lamps light the brightest position, and the smallest position that bright.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains p and r (0 ≤ p ≤ 10<sup>9</sup>, 0 ≤ r ≤ 10<sup>9</sup>).</p>',
    '<p>Two integers: the brightness and the smallest brightest position.</p>', sol_lamps,
    [in_iv([(0, 2), (1, 2), (5, 3)]), in_iv([(1, 0), (0, 1)])],
    [in_iv([(7, 0)]), in_iv([(0, 10**9), (10**9, 10**9)]), in_iv([(1, 1), (4, 1), (7, 1)])],
    lambda: gen_lamps(random.randint(1, SIZE), 10**9, 10**7), large=lambda: gen_lamps(LARGE, 10**9, 10**7), viz='iv-sweep')


def sol_pairs(s):
    v = ivs(s)
    n = len(v)
    E = sorted(b for _, b in v)
    apart = sum(bisect_left(E, a) for a, _ in v)   # intervals that end before this one starts
    return str(n * (n - 1) // 2 - apart)


def brute_pairs(s):
    v = ivs(s)
    return str(sum(1 for i in range(len(v)) for j in range(i) if max(v[i][0], v[j][0]) <= min(v[i][1], v[j][1])))


check(sol_pairs, brute_pairs, lambda: in_iv(rand_closed(random.randint(1, 9), 0, 20, 5)))
add('iv-c-overlap-pairs', 'Count overlapping pairs', T, 'sweep', 1500, ['intervals', 'binary search', 'counting'],
    '<p>Count the pairs of closed intervals that share at least one point. With 2·10<sup>5</sup> intervals there are about 2·10<sup>10</sup> pairs, so count the pairs that do not overlap instead.</p>',
    CLOSED, '<p>One integer: the number of overlapping pairs.</p>', sol_pairs,
    [in_iv([(1, 3), (2, 5), (4, 6), (7, 8)]), in_iv([(1, 2), (2, 3)])],
    [in_iv([(5, 5)]), in_iv([(1, 1), (1, 1), (1, 1)]), in_iv([(0, 1), (2, 3), (4, 5)])],
    lambda: in_iv(big_closed(SIZE)), large=lambda: in_iv(big_closed(LARGE, maxlen=10**6)), viz='iv-stab')


# ─────────────────────────── Coordinate compression ───────────────────────────

def read_arr(s):
    v = ints(s)
    return v[1:1 + v[0]]


def in_arr(a):
    return f"{len(a)}\n{fmt(a)}\n"


def sol_compress(s):
    a = read_arr(s)
    u = sorted(set(a))
    return fmt(bisect_left(u, x) for x in a)


check(sol_compress, lambda s: fmt(len({y for y in read_arr(s) if y < x}) for x in read_arr(s)), lambda: in_arr([random.randint(-9, 9) for _ in range(random.randint(1, 8))]))


def gen_compress(n):
    pool = [random.randint(-10**18, 10**18) for _ in range(max(1, n // 3))]
    return in_arr([random.choice(pool) for _ in range(n)])


add('iv-c-compress', 'Compress the values', T, 'compress', 900, ['coordinate compression', 'sorting'],
    '<p>Replace each value by its rank among the distinct values: the smallest becomes 0, the next distinct value 1, and so on. Equal values get equal ranks.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>), the second n integers with |x| ≤ 10<sup>18</sup>.</p>',
    '<p>n integers: the ranks.</p>', sol_compress,
    [in_arr([1000000, 7, 300, 7, 1000000000, 42, 300]), in_arr([-5, -5, -5])],
    [in_arr([0]), in_arr([10**18, -10**18, 0, 10**18])],
    lambda: gen_compress(random.randint(1, SIZE)), large=lambda: gen_compress(LARGE), viz='iv-compress')


def sol_exactly(s):
    v, k = read_k(s)
    ev = {}
    for a, b in v:
        ev[a] = ev.get(a, 0) + 1
        ev[b + 1] = ev.get(b + 1, 0) - 1
    xs = sorted(ev)
    run, total = 0, 0
    for i in range(len(xs) - 1):
        run += ev[xs[i]]
        if run == k:
            total += xs[i + 1] - xs[i]
    return str(total)


def brute_exactly(s):
    v, k = read_k(s)
    return str(sum(1 for x in range(0, 60) if sum(1 for a, b in v if a <= x <= b) == k))


check(sol_exactly, brute_exactly, lambda: gen_atleast(random.randint(1, 8), 30))


def gen_exactly(n, hi):
    v = rand_closed(n, 0, hi, hi // max(1, n // 4))
    return in_iv(v) + f"{random.randint(1, max(1, min(n, 4)))}\n"


add('iv-c-exactly-k', 'Points covered exactly k times', T, 'compress', 1500, ['coordinate compression', 'sweep line'],
    '<p>Closed intervals [s, e] on whole numbers, with ends up to 10<sup>18</sup>. How many whole numbers lie in exactly k of them? The answer can be huge, so a difference array over every number is impossible.</p>',
    '<p>A line with n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" (0 ≤ s ≤ e ≤ 10<sup>18</sup>). The last line contains k (1 ≤ k ≤ n).</p>',
    '<p>One integer: the count of whole numbers covered exactly k times.</p>', sol_exactly,
    [in_iv([(1, 4), (3, 6), (5, 8)]) + "2\n", in_iv([(0, 10**18)]) + "1\n"],
    [in_iv([(5, 5)]) + "1\n", in_iv([(1, 2), (3, 4)]) + "2\n", in_iv([(0, 10**18), (0, 10**18)]) + "2\n"],
    lambda: gen_exactly(random.randint(1, SIZE // 2), 10**18), large=lambda: gen_exactly(LARGE // 2, 10**18), viz='iv-union')


def sol_maxpoint(s):
    v = ivs(s)
    ev = sorted([(a, 0) for a, _ in v] + [(b, 1) for _, b in v])
    run, best, at = 0, 0, 0
    for x, kind in ev:
        if kind == 0:
            run += 1
            if run > best:
                best, at = run, x
        else:
            run -= 1
    return f"{best} {at}"


def brute_maxpoint(s):
    v = ivs(s)
    best, at = 0, 0
    for x in sorted({a for a, _ in v}):
        c = sum(1 for a, b in v if a <= x <= b)
        if c > best:
            best, at = c, x
    return f"{best} {at}"


check(sol_maxpoint, brute_maxpoint, lambda: in_iv(rand_closed(random.randint(1, 8), 0, 20, 6)))
add('iv-c-deepest-point', 'The most covered point', T, 'compress', 1300, ['sweep line', 'coordinate compression'],
    '<p>Closed intervals [s, e] with ends up to 10<sup>18</sup>. Find the largest number of intervals that share a common point, and the smallest such point.</p>',
    '<p>A line with n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "s e" (0 ≤ s ≤ e ≤ 10<sup>18</sup>).</p>',
    '<p>Two integers: the largest count and the smallest point that reaches it.</p>', sol_maxpoint,
    [in_iv([(1, 4), (3, 6), (5, 8), (6, 6)]), in_iv([(10**18, 10**18), (0, 10**18)])],
    [in_iv([(9, 9)]), in_iv([(1, 2), (3, 4)]), in_iv([(1, 3), (3, 5), (3, 3)])],
    lambda: in_iv(big_closed(SIZE // 2, hi=10**18)), large=lambda: in_iv(big_closed(LARGE // 2, hi=10**18, maxlen=10**14)), viz='iv-sweep')


def read_adds(s):
    v = ints(s)
    n = v[0]
    ops = [(v[1 + 3 * i], v[2 + 3 * i], v[3 + 3 * i]) for i in range(n)]
    p = 1 + 3 * n
    q = v[p]
    return ops, v[p + 1:p + 1 + q]


def in_adds(ops, qs):
    return f"{len(ops)}\n" + ''.join(f"{l} {r} {w}\n" for l, r, w in ops) + f"{len(qs)}\n{fmt(qs)}\n"


def sol_adds(s):
    ops, qs = read_adds(s)
    ev = {}
    for l, r, w in ops:
        ev[l] = ev.get(l, 0) + w
        ev[r + 1] = ev.get(r + 1, 0) - w
    xs = sorted(ev)
    pref, run = [], 0
    for x in xs:
        run += ev[x]
        pref.append(run)
    out = []
    for x in qs:
        i = bisect_right(xs, x) - 1
        out.append(pref[i] if i >= 0 else 0)
    return lines(out)


def brute_adds(s):
    ops, qs = read_adds(s)
    return lines(sum(w for l, r, w in ops if l <= x <= r) for x in qs)


def gen_adds(n, q, hi):
    ops = []
    for _ in range(n):
        l = random.randint(-hi, hi)
        ops.append((l, min(hi, l + random.randint(0, max(1, hi // 5))), random.randint(-10**9, 10**9)))
    pts = [p for l, r, _ in ops for p in (l, r, r + 1, l - 1)]
    qs = [random.choice(pts) if random.random() < 0.5 else random.randint(-hi, hi) for _ in range(q)]
    return in_adds(ops, qs)


check(sol_adds, brute_adds, lambda: gen_adds(random.randint(1, 6), 6, 20))
add('iv-c-range-adds', 'Range adds on a huge line', T, 'compress', 1500, ['coordinate compression', 'difference array', 'binary search'],
    '<p>Every position on a number line starts at 0. Operation (l, r, w) adds w to every position from l to r, both included. After all operations, answer q questions: the value at position x.</p>',
    '<p>A line with n (1 ≤ n ≤ 2·10<sup>5</sup>), then n lines "l r w" (−10<sup>9</sup> ≤ l ≤ r ≤ 10<sup>9</sup>, |w| ≤ 10<sup>9</sup>). Then a line with q (1 ≤ q ≤ 2·10<sup>5</sup>) and a line with q positions x (|x| ≤ 10<sup>9</sup>).</p>',
    '<p>q lines: the value at each position. Values can exceed 2<sup>31</sup>.</p>', sol_adds,
    [in_adds([(1, 5, 3), (4, 10, -2), (-3, 0, 7)], [0, 4, 5, 6, 11, -4])],
    [in_adds([(0, 0, 10**9)], [0, 1, -1]), in_adds([(-10**9, 10**9, 10**9)] * 3, [-10**9, 10**9, 0])],
    lambda: gen_adds(random.randint(1, SIZE), random.randint(1, SIZE), 10**9), large=lambda: gen_adds(LARGE // 2, LARGE // 2, 10**9), viz='iv-union')
