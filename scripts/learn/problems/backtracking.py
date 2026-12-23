"""Backtracking — judged problems (docs/dsa/PLAN.md, chapter 6.2)."""
import random
from itertools import combinations, permutations, product
from lib import add, fmt, ints, arr_input

T = 'backtracking'
chk = random.Random(20261223)  # self-checks only; never touches the test generator


def rand_word(n, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(n))


def num_input(*xs):
    return ' '.join(map(str, xs)) + '\n'


# ═════════════════════════════ Lesson 1: choose, explore, un-choose ═════════════════════════════


def sol_binary(s):
    n = int(s.split()[0])
    out = []

    def go(p):
        if len(p) == n:
            out.append(p)
            return
        go(p + '0')
        go(p + '1')
    go('')
    return '\n'.join(out)


assert sol_binary('2\n') == '00\n01\n10\n11'

add('bk-c-binary', 'Every binary string', T, 'choose-explore-unchoose', 900, ['backtracking', 'recursion'],
    '<p>Print every string of 0s and 1s of length n, one per line, in increasing (dictionary) order.</p>',
    '<p>One integer n (1 ≤ n ≤ 12).</p>',
    '<p>2<sup>n</sup> lines.</p>', sol_binary,
    samples=['2\n', '3\n'],
    edge=['1\n', '12\n'],
    rand=lambda: num_input(random.randint(1, 10)), n_rand=5, viz='bk-binary')


def sol_no_adjacent(s):
    n = int(s.split()[0])
    out = []

    def go(p):
        if len(p) == n:
            out.append(p)
            return
        go(p + '0')
        if not p.endswith('1'):
            go(p + '1')
    go('')
    return f"{len(out)}\n" + '\n'.join(out)


for _n in range(1, 9):
    _want = [x for x in (''.join(b) for b in product('01', repeat=_n)) if '11' not in x]
    assert sol_no_adjacent(f"{_n}\n") == f"{len(_want)}\n" + '\n'.join(_want)

add('bk-c-no-adjacent', 'No two 1s together', T, 'choose-explore-unchoose', 1000, ['backtracking', 'strings'],
    '<p>Print how many strings of 0s and 1s of length n have no two 1s next to each other, then all of them in dictionary order, one per line.</p>',
    '<p>One integer n (1 ≤ n ≤ 16).</p>',
    '<p>The count, then the strings.</p>', sol_no_adjacent,
    samples=['3\n', '1\n'],
    edge=['2\n', '16\n'],
    rand=lambda: num_input(random.randint(1, 14)), n_rand=5, viz='bk-no-adjacent')


def sol_happy(s):
    n, k = ints(s)[:2]
    count = 0
    res = None

    def go(p):
        nonlocal count, res
        if res is not None:
            return
        if len(p) == n:
            count += 1
            if count == k:
                res = p
            return
        for ch in 'abc':
            if p and p[-1] == ch:
                continue
            go(p + ch)
    go('')
    return res if res is not None else '-1'


for _n in range(1, 6):
    _all = sorted(''.join(w) for w in product('abc', repeat=_n) if all(w[i] != w[i + 1] for i in range(_n - 1)))
    for _k in range(1, len(_all) + 3):
        assert sol_happy(f"{_n} {_k}\n") == (_all[_k - 1] if _k <= len(_all) else '-1')

add('bk-c-happy', 'The k-th happy string', T, 'choose-explore-unchoose', 1300, ['backtracking', 'strings'],
    '<p>A <b>happy</b> string uses only the letters a, b and c, and no two neighbouring letters are equal. '
    'List all happy strings of length n in dictionary order. Print the k-th one (counting from 1), or <code>-1</code> if there are fewer than k.</p>',
    '<p>One line with <code>n k</code> (1 ≤ n ≤ 10, 1 ≤ k ≤ 2000).</p>',
    '<p>One line.</p>', sol_happy,
    samples=['1 3\n', '1 4\n', '3 9\n'],
    edge=['10 1536\n', '10 1537\n', '10 1\n', '2 6\n'],
    rand=lambda: num_input(random.randint(1, 10), random.randint(1, 2000)), n_rand=8)


def sol_digit_sum(s):
    n, S = ints(s)[:2]
    out = []

    def go(p, left):
        if len(p) == n:
            if left == 0:
                out.append(p)
            return
        lo = 1 if not p else 0
        for d in range(lo, 10):
            if d > left:
                break
            if left - d > 9 * (n - len(p) - 1):
                continue
            go(p + str(d), left - d)
    go('', S)
    return f"{len(out)}\n" + '\n'.join(out) if out else '0'


for _n in range(1, 4):
    for _S in range(0, 30):
        _want = [str(x) for x in range(10 ** (_n - 1) if _n > 1 else 1, 10 ** _n) if sum(map(int, str(x))) == _S]
        assert sol_digit_sum(f"{_n} {_S}\n") == (f"{len(_want)}\n" + '\n'.join(_want) if _want else '0')

add('bk-c-digit-sum', 'Numbers with a given digit sum', T, 'choose-explore-unchoose', 1200, ['backtracking', 'pruning'],
    '<p>Print how many n-digit numbers (no leading zero) have digits adding up to S, then all of them in increasing order, one per line. '
    'If there are none, print only <code>0</code>.</p>',
    '<p>One line with <code>n S</code> (1 ≤ n ≤ 5, 1 ≤ S ≤ 45). When n = 5, S ≤ 20 or S ≥ 26 (so at most 5000 numbers are printed).</p>',
    '<p>The count, then the numbers.</p>', sol_digit_sum,
    samples=['2 3\n', '1 7\n', '2 19\n'],
    edge=['1 9\n', '5 45\n', '5 1\n', '3 27\n', '4 2\n'],
    rand=lambda: (lambda n: num_input(n, random.choice([random.randint(1, 9 * n), random.randint(1, 6), random.randint(max(1, 9 * n - 6), 9 * n)])))(random.randint(1, 4)), n_rand=8)

# ═════════════════════════════ Lesson 2: subsets ═════════════════════════════


def sub_input(a):
    return arr_input(a)


def sol_subsets(s):
    v = ints(s)
    a = sorted(v[1:1 + v[0]])
    out = []

    def go(start, cur):
        if cur:
            out.append(fmt(cur))
        for i in range(start, len(a)):
            cur.append(a[i])
            go(i + 1, cur)
            cur.pop()
    go(0, [])
    return f"{len(out)}\n" + '\n'.join(out)


add('bk-c-subsets', 'All non-empty subsets', T, 'subsets', 1000, ['backtracking', 'subsets'],
    '<p>Given n different numbers, print how many non-empty subsets they have, then every non-empty subset on its own line with its numbers in increasing order. '
    'List the subsets in dictionary order, comparing them number by number (a shorter subset that is a prefix of a longer one comes first).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 12). The second line has n different integers between −1000 and 1000.</p>',
    '<p>The count, then the subsets.</p>', sol_subsets,
    samples=[sub_input([1, 2, 3]), sub_input([5])],
    edge=[sub_input([-3, 10]), sub_input(list(range(12, 0, -1)))],
    rand=lambda: sub_input(random.sample(range(-1000, 1001), random.randint(1, 10))), n_rand=6, viz='bk-subsets-loop')


def sol_subsets_dup(s):
    v = ints(s)
    a = sorted(v[1:1 + v[0]])
    out = []

    def go(start, cur):
        if cur:
            out.append(fmt(cur))
        for i in range(start, len(a)):
            if i > start and a[i] == a[i - 1]:
                continue
            cur.append(a[i])
            go(i + 1, cur)
            cur.pop()
    go(0, [])
    return f"{len(out)}\n" + '\n'.join(out)


for _ in range(200):
    _a = [chk.randint(1, 3) for _ in range(chk.randint(1, 7))]
    _want = sorted({tuple(sorted(c)) for r in range(1, len(_a) + 1) for c in combinations(_a, r)})
    assert sol_subsets_dup(sub_input(_a)) == f"{len(_want)}\n" + '\n'.join(fmt(x) for x in _want)

add('bk-c-subsets-dup', 'Subsets without repeats', T, 'subsets', 1300, ['backtracking', 'subsets', 'sorting'],
    '<p>The n numbers may repeat. Print how many <b>different</b> non-empty subsets there are, then each of them once, numbers in increasing order, '
    'subsets in dictionary order (number by number; a prefix comes first).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 14). The second line has n integers between 1 and 9.</p>',
    '<p>The count, then the subsets.</p>', sol_subsets_dup,
    samples=[sub_input([1, 2, 2]), sub_input([4, 4, 4])],
    edge=[sub_input([7]), sub_input([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]), sub_input([9] * 14)],
    rand=lambda: sub_input([random.randint(1, random.choice([3, 5, 9])) for _ in range(random.randint(1, 12))]), n_rand=7, viz='bk-subsets-dup')


def sol_subset_sum_count(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    cnt = 0

    def go(i, left):
        nonlocal cnt
        if i == n:
            if left == 0:
                cnt += 1
            return
        go(i + 1, left)
        go(i + 1, left - a[i])
    go(0, t)
    return str(cnt)


add('bk-c-subset-sum', 'Subsets with a given sum', T, 'subsets', 1100, ['backtracking', 'subsets'],
    '<p>Count the subsets of the n numbers (by position: equal values at different positions are different elements) whose sum is exactly T. '
    'The empty subset has sum 0.</p>',
    '<p>The first line has <code>n T</code> (1 ≤ n ≤ 18, |T| ≤ 10<sup>7</sup>). The second line has n integers, each with absolute value at most 10<sup>6</sup>.</p>',
    '<p>One integer.</p>', sol_subset_sum_count,
    samples=['4 5\n1 2 3 4\n', '3 0\n1 -1 0\n'],
    edge=['1 7\n7\n', '1 0\n7\n', '18 0\n' + fmt([0] * 18) + '\n', '18 9\n' + fmt([1] * 18) + '\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(-20, 40)}\n{fmt([random.randint(-10, 10) for _ in range(n)])}\n")(random.randint(1, 16)), n_rand=8)


def sol_closest(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    best = abs(t)
    for mask in range(1 << n):
        sm = sum(a[i] for i in range(n) if mask >> i & 1)
        best = min(best, abs(sm - t))
    return str(best)


add('bk-c-closest', 'Closest subset sum', T, 'subsets', 1300, ['backtracking', 'subsets', 'pruning'],
    '<p>Choose any subset of the n positive numbers (possibly empty). Print the smallest possible value of |sum − T|.</p>',
    '<p>The first line has <code>n T</code> (1 ≤ n ≤ 18, 1 ≤ T ≤ 10<sup>9</sup>). The second line has n integers between 1 and 10<sup>8</sup>.</p>',
    '<p>One integer.</p>', sol_closest,
    samples=['3 10\n3 4 8\n', '2 1\n5 7\n'],
    edge=['1 5\n5\n', '18 1000000000\n' + fmt([10 ** 8] * 18) + '\n', '18 7\n' + fmt([2] * 18) + '\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, 10 ** random.randint(2, 9))}\n{fmt([random.randint(1, 10 ** random.randint(1, 8)) for _ in range(n)])}\n")(random.randint(1, 14)), n_rand=8)


def sol_min_diff(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    tot = sum(a)
    best = tot
    for mask in range(1 << (n - 1)):  # element n−1 always in the second group
        sm = sum(a[i] for i in range(n - 1) if mask >> i & 1)
        best = min(best, abs(tot - 2 * sm))
    return str(best)


add('bk-c-min-diff', 'Two teams, closest totals', T, 'subsets', 1200, ['backtracking', 'subsets'],
    '<p>Split the n numbers into two groups (a group may be empty). Print the smallest possible difference between the two group totals.</p>',
    '<p>The first line has n (1 ≤ n ≤ 18). The second line has n integers between 1 and 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_min_diff,
    samples=[arr_input([3, 1, 4, 2, 2]), arr_input([10, 3])],
    edge=[arr_input([7]), arr_input([10 ** 9] * 18), arr_input([1] * 17 + [10 ** 9])],
    rand=lambda: arr_input([random.randint(1, 10 ** random.randint(1, 9)) for _ in range(random.randint(1, 16))]), n_rand=8)

# ═════════════════════════════ Lesson 3: permutations ═════════════════════════════


def sol_perms(s):
    v = ints(s)
    a = sorted(v[1:1 + v[0]])
    return f"{len(list(permutations(a)))}\n" + '\n'.join(fmt(p) for p in permutations(a))


add('bk-c-perms', 'All orders', T, 'permutations', 1000, ['backtracking', 'permutations'],
    '<p>Print how many orders the n different numbers have, then every order on its own line, in dictionary order.</p>',
    '<p>The first line has n (1 ≤ n ≤ 7). The second line has n different integers between −100 and 100.</p>',
    '<p>The count, then the orders.</p>', sol_perms,
    samples=[arr_input([1, 2, 3]), arr_input([9, -4])],
    edge=[arr_input([42]), arr_input([7, 6, 5, 4, 3, 2, 1])],
    rand=lambda: arr_input(random.sample(range(-100, 101), random.randint(1, 6))), n_rand=5, viz='bk-perm')


def sol_perms_dup(s):
    v = ints(s)
    a = sorted(v[1:1 + v[0]])
    ps = sorted(set(permutations(a)))
    return f"{len(ps)}\n" + '\n'.join(fmt(p) for p in ps)


add('bk-c-perms-dup', 'Orders without repeats', T, 'permutations', 1300, ['backtracking', 'permutations', 'sorting'],
    '<p>The n numbers may repeat. Print how many <b>different</b> orders there are, then each of them once, in dictionary order.</p>',
    '<p>The first line has n (1 ≤ n ≤ 8). The second line has n integers between 1 and 9; at most 7 of them are different.</p>',
    '<p>The count, then the orders.</p>', sol_perms_dup,
    samples=[arr_input([1, 1, 2]), arr_input([3, 3, 3])],
    edge=[arr_input([5]), arr_input([1, 1, 2, 2, 3, 3, 4, 4]), arr_input([2, 1, 1, 1, 1, 1, 1, 1])],
    rand=lambda: arr_input([random.randint(1, random.choice([2, 3, 4])) for _ in range(random.randint(1, 8))]), n_rand=6, viz='bk-perm-dup')


def sol_kth_perm(s):
    n, k = ints(s)[:2]
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i
    items = list(range(1, n + 1))
    k -= 1
    out = []
    for i in range(n, 0, -1):
        q, k = divmod(k, fact[i - 1])
        out.append(items.pop(q))
    return fmt(out)


for _n in range(1, 6):
    for _k, _p in enumerate(permutations(range(1, _n + 1)), 1):
        assert sol_kth_perm(f"{_n} {_k}\n") == fmt(_p)

add('bk-c-kth-perm', 'The k-th order', T, 'permutations', 1400, ['permutations', 'math', 'factorial number system'],
    '<p>List the orders of 1, 2, …, n in dictionary order. Print the k-th one (counting from 1).</p>',
    '<p>One line with <code>n k</code> (1 ≤ n ≤ 20, 1 ≤ k ≤ n!).</p>',
    '<p>n numbers.</p>', sol_kth_perm,
    samples=['3 3\n', '4 9\n'],
    edge=['1 1\n', '20 1\n', '20 2432902008176640000\n', '12 479001600\n'],
    rand=lambda: (lambda n: num_input(n, random.randint(1, __import__('math').factorial(n))))(random.randint(1, 20)), n_rand=8)


def next_perm(a):
    a = a[:]
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i < 0:
        return a[::-1]
    j = len(a) - 1
    while a[j] <= a[i]:
        j -= 1
    a[i], a[j] = a[j], a[i]
    a[i + 1:] = a[i + 1:][::-1]
    return a


def sol_next_perm(s):
    v = ints(s)
    return fmt(next_perm(v[1:1 + v[0]]))


for _ in range(300):
    _a = [chk.randint(1, 3) for _ in range(chk.randint(1, 6))]
    _all = sorted(set(permutations(_a)))
    _i = _all.index(tuple(_a))
    assert sol_next_perm(arr_input(_a)) == fmt(_all[(_i + 1) % len(_all)])

add('bk-c-next-perm', 'Next order', T, 'permutations', 1300, ['permutations', 'two pointers'],
    '<p>Print the next arrangement of the sequence in dictionary order. If it is already the largest arrangement, print the smallest one (sorted increasing).</p>',
    '<p>The first line has n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has n integers between 1 and 10<sup>9</sup>; they may repeat.</p>',
    '<p>n numbers.</p>', sol_next_perm,
    samples=[arr_input([1, 2, 3]), arr_input([3, 2, 1]), arr_input([1, 1, 5])],
    edge=[arr_input([7]), arr_input([2, 2, 2]), arr_input([1, 5, 1]), arr_input([1, 3, 2])],
    rand=lambda: arr_input([random.randint(1, random.choice([3, 10, 10 ** 9])) for _ in range(random.randint(1, 30))]),
    n_rand=7, large=lambda: arr_input([random.randint(1, 10 ** 9) for _ in range(30000)]))


def sol_beautiful(s):
    n = int(s.split()[0])
    used = [False] * (n + 1)

    def go(pos):
        if pos > n:
            return 1
        total = 0
        for v in range(1, n + 1):
            if not used[v] and (v % pos == 0 or pos % v == 0):
                used[v] = True
                total += go(pos + 1)
                used[v] = False
        return total
    return str(go(1))


for _n in range(1, 7):
    assert int(sol_beautiful(f"{_n}\n")) == sum(1 for p in permutations(range(1, _n + 1)) if all(p[i] % (i + 1) == 0 or (i + 1) % p[i] == 0 for i in range(_n)))

add('bk-c-beautiful', 'Divisible arrangements', T, 'permutations', 1500, ['backtracking', 'permutations', 'pruning'],
    '<p>Count the orders p<sub>1</sub>, …, p<sub>n</sub> of the numbers 1 … n in which, for every position i, '
    'p<sub>i</sub> is divisible by i or i is divisible by p<sub>i</sub>.</p>',
    '<p>One integer n (1 ≤ n ≤ 14).</p>',
    '<p>One integer.</p>', sol_beautiful,
    samples=['2\n', '3\n'],
    edge=['1\n', '14\n', '13\n'],
    rand=lambda: num_input(random.randint(1, 12)), n_rand=6)

# ═════════════════════════════ Lesson 4: combinations and target sums ═════════════════════════════


def sol_comb(s):
    n, k = ints(s)[:2]
    cs = list(combinations(range(1, n + 1), k))
    return f"{len(cs)}\n" + '\n'.join(fmt(c) for c in cs)


add('bk-c-comb', 'k numbers from 1 to n', T, 'combinations', 900, ['backtracking', 'combinations'],
    '<p>Print how many ways there are to choose k different numbers from 1 … n, then every choice in increasing order on its own line, the lines in dictionary order.</p>',
    '<p>One line with <code>n k</code> (1 ≤ k ≤ n ≤ 14).</p>',
    '<p>The count, then the combinations.</p>', sol_comb,
    samples=['4 2\n', '3 3\n'],
    edge=['1 1\n', '14 7\n', '14 1\n', '14 13\n'],
    rand=lambda: (lambda n: num_input(n, random.randint(1, n)))(random.randint(1, 12)), n_rand=5, viz='bk-comb')


def sol_comb_sum(s):
    v = ints(s)
    n, t = v[0], v[1]
    c = sorted(set(v[2:2 + n]))
    out = []

    def go(start, left, cur):
        if left == 0:
            out.append(fmt(cur))
            return
        for i in range(start, len(c)):
            if c[i] > left:
                break
            cur.append(c[i])
            go(i, left - c[i], cur)
            cur.pop()
    go(0, t, [])
    return f"{len(out)}\n" + '\n'.join(out) if out else '0'


def cs_input(c, t):
    return f"{len(c)} {t}\n{fmt(c)}\n"


add('bk-c-comb-sum', 'Make the total, reuse allowed', T, 'combinations', 1300, ['backtracking', 'combinations'],
    '<p>The candidates are different positive numbers, and each may be used any number of times. '
    'Print how many multisets of candidates add up to T, then each one on its own line in non-decreasing order, the lines in dictionary order. '
    'If there are none, print only <code>0</code>.</p>',
    '<p>The first line has <code>n T</code> (1 ≤ n ≤ 10, 1 ≤ T ≤ 40). The second line has n different integers between 2 and 40. At most 3000 multisets are printed.</p>',
    '<p>The count, then the multisets.</p>', sol_comb_sum,
    samples=[cs_input([2, 3, 6, 7], 7), cs_input([2, 3, 5], 8), cs_input([2], 1)],
    edge=[cs_input([40], 40), cs_input([2, 3], 40), cs_input([7, 11, 13], 5)],
    rand=lambda: cs_input(random.sample(range(2, 41), random.randint(1, 8)), random.randint(1, 30)), n_rand=8, viz='bk-comb-sum')


def sol_comb_sum2(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    out = []

    def go(start, left, cur):
        if left == 0:
            out.append(fmt(cur))
            return
        for i in range(start, len(a)):
            if a[i] > left:
                break
            if i > start and a[i] == a[i - 1]:
                continue
            cur.append(a[i])
            go(i + 1, left - a[i], cur)
            cur.pop()
    go(0, t, [])
    return f"{len(out)}\n" + '\n'.join(out) if out else '0'


for _ in range(200):
    _a = [chk.randint(1, 6) for _ in range(chk.randint(1, 7))]
    _t = chk.randint(1, 15)
    _want = sorted({tuple(sorted(c)) for r in range(1, len(_a) + 1) for c in combinations(_a, r) if sum(c) == _t})
    assert sol_comb_sum2(cs_input(_a, _t)) == (f"{len(_want)}\n" + '\n'.join(fmt(x) for x in _want) if _want else '0')

add('bk-c-comb-sum2', 'Make the total, each number once', T, 'combinations', 1400, ['backtracking', 'combinations', 'pruning'],
    '<p>Each of the n numbers (they may repeat) can be used at most once. Print how many <b>different</b> multisets add up to T, '
    'then each one on its own line in non-decreasing order, the lines in dictionary order. If there are none, print only <code>0</code>.</p>',
    '<p>The first line has <code>n T</code> (1 ≤ n ≤ 30, 1 ≤ T ≤ 30). The second line has n integers between 1 and 50.</p>',
    '<p>The count, then the multisets.</p>', sol_comb_sum2,
    samples=[cs_input([10, 1, 2, 7, 6, 1, 5], 8), cs_input([2, 5, 2, 1, 2], 5)],
    edge=[cs_input([1] * 30, 30), cs_input([50], 1), cs_input(list(range(1, 31)), 30)],
    rand=lambda: cs_input([random.randint(1, random.choice([5, 12, 50])) for _ in range(random.randint(1, 30))], random.randint(1, 30)), n_rand=8, viz='bk-comb-sum2')


def sol_comb_sum3(s):
    k, t = ints(s)[:2]
    cs = [c for c in combinations(range(1, 10), k) if sum(c) == t]
    return f"{len(cs)}\n" + '\n'.join(fmt(c) for c in cs) if cs else '0'


add('bk-c-comb-sum3', 'k digits, one total', T, 'combinations', 1100, ['backtracking', 'combinations'],
    '<p>Choose k different digits from 1 to 9 that add up to T. Print how many choices there are, then each one in increasing order on its own line, '
    'the lines in dictionary order. If there are none, print only <code>0</code>.</p>',
    '<p>One line with <code>k T</code> (1 ≤ k ≤ 9, 1 ≤ T ≤ 60).</p>',
    '<p>The count, then the choices.</p>', sol_comb_sum3,
    samples=['3 7\n', '3 9\n', '4 1\n'],
    edge=['9 45\n', '1 9\n', '1 10\n', '5 25\n'],
    rand=lambda: num_input(random.randint(1, 9), random.randint(1, 50)), n_rand=8)


def sol_factors(s):
    n = int(s.split()[0])

    def go(m, start):
        total = 0
        f = start
        while f * f <= m:
            if m % f == 0:
                total += 1 + go(m // f, f)
            f += 1
        return total
    return str(go(n, 2))


def _brute_factors(n):
    def go(m, start):
        if m == 1:
            return 1
        return sum(go(m // f, f) for f in range(start, m + 1) if m % f == 0)
    return go(n, 2) - 1


for _n in range(1, 200):
    assert int(sol_factors(f"{_n}\n")) == _brute_factors(_n)

add('bk-c-factors', 'Products of factors', T, 'combinations', 1500, ['backtracking', 'math'],
    '<p>Count the ways to write n as a product of two or more factors, each at least 2, ignoring order '
    '(12 = 2·6 = 3·4 = 2·2·3 gives 3).</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>7</sup>).</p>',
    '<p>One integer.</p>', sol_factors,
    samples=['12\n', '37\n', '1\n'],
    edge=['8388608\n', '9699690\n', '9999991\n', '7207200\n'],
    rand=lambda: num_input(random.choice([random.randint(1, 10 ** 7), random.randint(1, 1000), 2 ** random.randint(1, 23)])), n_rand=8)

# ═════════════════════════════ Lesson 5: N-queens ═════════════════════════════


def queens_count(n, blocked=None):
    blocked = blocked or set()
    full = (1 << n) - 1

    def go(r, cols, d1, d2):
        if r == n:
            return 1
        total = 0
        free = full & ~(cols | d1 | d2)
        while free:
            b = free & -free
            free ^= b
            c = b.bit_length() - 1
            if (r, c) in blocked:
                continue
            total += go(r + 1, cols | b, (d1 | b) << 1 & full, (d2 | b) >> 1)
        return total
    return go(0, 0, 0, 0)


def _queens_slow(n, blocked=frozenset()):
    return sum(1 for p in permutations(range(n)) if all((r, p[r]) not in blocked for r in range(n)) and all(abs(p[i] - p[j]) != j - i for i in range(n) for j in range(i + 1, n)))


for _n in range(1, 8):
    assert queens_count(_n) == _queens_slow(_n)


def sol_queens_count(s):
    return str(queens_count(int(s.split()[0])))


add('bk-c-queens', 'Count the N-queens boards', T, 'n-queens', 1300, ['backtracking', 'bitmasks'],
    '<p>Count the ways to place n queens on an n × n board so that no two attack each other.</p>',
    '<p>One integer n (1 ≤ n ≤ 12).</p>',
    '<p>One integer.</p>', sol_queens_count,
    samples=['4\n', '1\n'],
    edge=['2\n', '3\n', '12\n', '11\n'],
    rand=lambda: num_input(random.randint(1, 10)), n_rand=6, viz='bk-queens')


def sol_queens_first(s):
    n = int(s.split()[0])
    q = []
    cols, d1, d2 = set(), set(), set()

    def go(r):
        if r == n:
            return True
        for c in range(n):
            if c in cols or r + c in d1 or r - c in d2:
                continue
            q.append(c)
            cols.add(c)
            d1.add(r + c)
            d2.add(r - c)
            if go(r + 1):
                return True
            q.pop()
            cols.discard(c)
            d1.discard(r + c)
            d2.discard(r - c)
        return False
    return fmt(x + 1 for x in q) if go(0) else '-1'


assert sol_queens_first('4\n') == '2 4 1 3'

add('bk-c-queens-first', 'The first N-queens board', T, 'n-queens', 1400, ['backtracking'],
    '<p>Among all ways to place n non-attacking queens, one per row, take the one whose list of columns (row 1 first, columns numbered from 1) '
    'is smallest in dictionary order. Print that list, or <code>-1</code> if there is no way.</p>',
    '<p>One integer n (1 ≤ n ≤ 20).</p>',
    '<p>n numbers or <code>-1</code>.</p>', sol_queens_first,
    samples=['4\n', '3\n'],
    edge=['1\n', '2\n', '20\n', '19\n', '14\n'],
    rand=lambda: num_input(random.randint(4, 18)), n_rand=6, viz='bk-queens-sets')


def board_input(rows):
    return f"{len(rows)}\n" + '\n'.join(rows) + '\n'


def sol_queens_blocked(s):
    lines = s.split()
    n = int(lines[0])
    rows = lines[1:1 + n]
    blocked = {(r, c) for r in range(n) for c in range(n) if rows[r][c] == '#'}
    return str(queens_count(n, blocked))


def rand_blocked_board():
    n = random.randint(1, 10)
    p = random.choice([0.05, 0.15, 0.3])
    return board_input([''.join('#' if random.random() < p else '.' for _ in range(n)) for _ in range(n)])


for _ in range(60):
    _n = chk.randint(1, 6)
    _rows = [''.join('#' if chk.random() < 0.2 else '.' for _ in range(_n)) for _ in range(_n)]
    _b = frozenset((r, c) for r in range(_n) for c in range(_n) if _rows[r][c] == '#')
    assert int(sol_queens_blocked(board_input(_rows))) == _queens_slow(_n, _b)

add('bk-c-queens-blocked', 'Queens on a board with holes', T, 'n-queens', 1500, ['backtracking'],
    '<p>Some squares of the n × n board are broken (<code>#</code>) and cannot hold a queen; the others are <code>.</code>. '
    'Count the ways to place n non-attacking queens on good squares. Broken squares do not block attacks.</p>',
    '<p>The first line has n (1 ≤ n ≤ 10). Then n lines of n characters.</p>',
    '<p>One integer.</p>', sol_queens_blocked,
    samples=[board_input(['....', '....', '....', '....']), board_input(['.#..', '....', '....', '....'])],
    edge=[board_input(['#']), board_input(['.']), board_input(['.' * 10] * 10), board_input(['#' * 10] + ['.' * 10] * 9)],
    rand=rand_blocked_board, n_rand=8)


def sol_kings(s):
    n, k = ints(s)[:2]
    cells = n * n
    total = 0

    def go(idx, left, placed):
        nonlocal total
        if left == 0:
            total += 1
            return
        if cells - idx < left:
            return
        for i in range(idx, cells):
            if cells - i < left:
                break
            r, c = divmod(i, n)
            if any(abs(r - pr) <= 1 and abs(c - pc) <= 1 for pr, pc in placed):
                continue
            placed.append((r, c))
            go(i + 1, left - 1, placed)
            placed.pop()
    go(0, k, [])
    return str(total)


for _n in range(1, 4):
    for _k in range(0, 6):
        _cnt = sum(1 for cs in combinations(range(_n * _n), _k) if all(max(abs(a // _n - b // _n), abs(a % _n - b % _n)) > 1 for a, b in combinations(cs, 2)))
        assert int(sol_kings(f"{_n} {_k}\n")) == _cnt

add('bk-c-kings', 'Kings that do not touch', T, 'n-queens', 1600, ['backtracking', 'pruning'],
    '<p>Count the ways to place k kings on an n × n board so that no two are on neighbouring squares (including diagonal neighbours). The kings are identical.</p>',
    '<p>One line with <code>n k</code> (1 ≤ n ≤ 6, 0 ≤ k ≤ 9).</p>',
    '<p>One integer.</p>', sol_kings,
    samples=['3 2\n', '2 2\n', '3 4\n'],
    edge=['1 0\n', '1 1\n', '6 9\n', '6 1\n', '4 4\n'],
    rand=lambda: num_input(random.randint(1, 5), random.randint(0, 6)), n_rand=8)

# ═════════════════════════════ Lesson 6: sudoku ═════════════════════════════


def solve_sudoku(g):
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    empty = []
    for r in range(9):
        for c in range(9):
            if g[r][c]:
                rows[r].add(g[r][c])
                cols[c].add(g[r][c])
                boxes[r // 3 * 3 + c // 3].add(g[r][c])
            else:
                empty.append((r, c))

    def go():
        best = None
        for r, c in empty:
            if g[r][c]:
                continue
            opts = [d for d in range(1, 10) if d not in rows[r] and d not in cols[c] and d not in boxes[r // 3 * 3 + c // 3]]
            if best is None or len(opts) < len(best[2]):
                best = (r, c, opts)
                if not opts:
                    break
        if best is None:
            return True
        r, c, opts = best
        b = r // 3 * 3 + c // 3
        for d in opts:
            g[r][c] = d
            rows[r].add(d)
            cols[c].add(d)
            boxes[b].add(d)
            if go():
                return True
            g[r][c] = 0
            rows[r].discard(d)
            cols[c].discard(d)
            boxes[b].discard(d)
        return False
    return go()


def sol_sudoku(s):
    rows = s.split()[:9]
    g = [[int(ch) for ch in row] for row in rows]
    solve_sudoku(g)
    return '\n'.join(''.join(map(str, r)) for r in g)


BASE = [[(r * 3 + r // 3 + c) % 9 + 1 for c in range(9)] for r in range(9)]


def make_full():
    g = [row[:] for row in BASE]
    perm = list(range(1, 10))
    random.shuffle(perm)
    g = [[perm[v - 1] for v in row] for row in g]
    bands = random.sample(range(3), 3)
    rows = [b * 3 + i for b in bands for i in random.sample(range(3), 3)]
    g = [g[r] for r in rows]
    stacks = random.sample(range(3), 3)
    cols = [b * 3 + i for b in stacks for i in random.sample(range(3), 3)]
    return [[row[c] for c in cols] for row in g]


def count_solutions(g, limit=2):
    g = [row[:] for row in g]
    cnt = 0

    def go():
        nonlocal cnt
        for r in range(9):
            for c in range(9):
                if not g[r][c]:
                    for d in range(1, 10):
                        if all(g[r][i] != d and g[i][c] != d for i in range(9)) and all(g[r // 3 * 3 + i // 3][c // 3 * 3 + i % 3] != d for i in range(9)):
                            g[r][c] = d
                            go()
                            g[r][c] = 0
                            if cnt >= limit:
                                return
                    return
        cnt += 1
    go()
    return cnt


def make_puzzle(holes):
    full = make_full()
    g = [row[:] for row in full]
    cells = random.sample(range(81), 81)
    removed = 0
    for idx in cells:
        if removed >= holes:
            break
        r, c = divmod(idx, 9)
        keep = g[r][c]
        g[r][c] = 0
        if count_solutions(g) != 1:
            g[r][c] = keep
        else:
            removed += 1
    return '\n'.join(''.join(map(str, row)) for row in g) + '\n'


SUDOKU_SAMPLE = '530070000\n600195000\n098000060\n800060003\n400803001\n700020006\n060000280\n000419005\n000080079\n'

add('bk-c-sudoku', 'Solve the sudoku', T, 'sudoku', 1600, ['backtracking', 'constraint search'],
    '<p>Fill the empty cells (<code>0</code>) of the 9 × 9 grid so that every row, every column and every 3 × 3 box contains each digit 1 to 9 once. '
    'The puzzle has exactly one solution.</p>',
    '<p>Nine lines of nine digits; <code>0</code> is an empty cell.</p>',
    '<p>Nine lines of nine digits: the solved grid.</p>', sol_sudoku,
    samples=[SUDOKU_SAMPLE],
    edge=['\n'.join(''.join(map(str, r)) for r in BASE) + '\n'],
    rand=lambda: make_puzzle(random.randint(30, 56)), n_rand=8, viz='bk-sudoku')


def sol_latin(s):
    v = s.split()
    n = int(v[0])
    rows = v[1:1 + n]
    g = [[int(ch) for ch in row] for row in rows]
    for r in range(n):
        for c in range(n):
            if g[r][c]:
                d = g[r][c]
                if any(g[r][i] == d for i in range(n) if i != c) or any(g[i][c] == d for i in range(n) if i != r):
                    return '0'
    cells = [(r, c) for r in range(n) for c in range(n) if not g[r][c]]

    def go(k):
        if k == len(cells):
            return 1
        r, c = cells[k]
        total = 0
        for d in range(1, n + 1):
            if any(g[r][i] == d for i in range(n)) or any(g[i][c] == d for i in range(n)):
                continue
            g[r][c] = d
            total += go(k + 1)
            g[r][c] = 0
        return total
    return str(go(0))


def latin_input(rows):
    return f"{len(rows)}\n" + '\n'.join(rows) + '\n'


def rand_latin():
    n = random.randint(1, 5)
    base = [[(r + c) % n + 1 for c in range(n)] for r in range(n)]
    perm = random.sample(range(1, n + 1), n)
    base = [[perm[x - 1] for x in row] for row in base]
    random.shuffle(base)
    keep = random.choice([0.25, 0.4, 0.6]) if n == 5 else random.choice([0.0, 0.3, 0.5])
    while True:
        rows = [''.join(str(x) if random.random() < keep else '0' for x in row) for row in base]
        if n < 5 or sum(ch != '0' for r in rows for ch in r) >= 5:
            return latin_input(rows)


add('bk-c-latin', 'Complete the Latin square', T, 'sudoku', 1700, ['backtracking', 'constraint search'],
    '<p>An n × n Latin square has each of 1 … n once in every row and every column. Some cells are given, others are <code>0</code>. '
    'Count the ways to fill the empty cells (print 0 if the given cells already break the rule).</p>',
    '<p>The first line has n (1 ≤ n ≤ 5). Then n lines of n digits. When n = 5, at least 5 cells are given.</p>',
    '<p>One integer.</p>', sol_latin,
    samples=[latin_input(['00', '00']), latin_input(['100', '000', '003'])],
    edge=[latin_input(['0']), latin_input(['0000', '0000', '0000', '0000']), latin_input(['11', '00']), latin_input(['10000', '02000', '00300', '00040', '00005'])],
    rand=rand_latin, n_rand=8)


def sol_mini(s):
    rows = s.split()[:4]
    g = [[int(ch) for ch in row] for row in rows]

    def bad(r, c, d):
        return any(g[r][i] == d for i in range(4) if i != c) or any(g[i][c] == d for i in range(4) if i != r) or \
            any(g[r // 2 * 2 + i // 2][c // 2 * 2 + i % 2] == d for i in range(4) if (r // 2 * 2 + i // 2, c // 2 * 2 + i % 2) != (r, c))
    for r in range(4):
        for c in range(4):
            if g[r][c] and bad(r, c, g[r][c]):
                return '0'
    cells = [(r, c) for r in range(4) for c in range(4) if not g[r][c]]

    def go(k):
        if k == len(cells):
            return 1
        r, c = cells[k]
        total = 0
        for d in range(1, 5):
            if bad(r, c, d):
                continue
            g[r][c] = d
            total += go(k + 1)
            g[r][c] = 0
        return total
    return str(go(0))


def rand_mini():
    full = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]
    perm = random.sample(range(1, 5), 4)
    full = [[perm[x - 1] for x in row] for row in full]
    if random.random() < 0.5:
        full = [list(r) for r in zip(*full)]
    keep = random.choice([0.0, 0.2, 0.35, 0.5])
    g = [''.join(str(x) if random.random() < keep else '0' for x in row) for row in full]
    if random.random() < 0.15:
        r, c = random.randrange(4), random.randrange(4)
        g[r] = g[r][:c] + str(random.randint(1, 4)) + g[r][c + 1:]
    return '\n'.join(g) + '\n'


add('bk-c-mini-sudoku', 'How many ways to finish?', T, 'sudoku', 1300, ['backtracking'],
    '<p>A 4 × 4 sudoku uses digits 1 to 4: each row, each column and each 2 × 2 box holds every digit once. '
    'Count the ways to fill the empty cells (<code>0</code>). Print 0 if the given digits already break a rule.</p>',
    '<p>Four lines of four digits.</p>',
    '<p>One integer.</p>', sol_mini,
    samples=['1000\n0002\n0300\n0004\n', '0000\n0000\n0000\n0000\n'],
    edge=['1234\n3412\n2143\n4321\n', '1100\n0000\n0000\n0000\n'],
    rand=rand_mini, n_rand=10, viz='bk-sudoku')

# ═════════════════════════════ Lesson 7: word search and string building ═════════════════════════════


def grid_word_input(rows, word):
    return f"{len(rows)} {len(rows[0])}\n" + '\n'.join(rows) + f"\n{word}\n"


def count_paths(rows, w, stop_at_one=False):
    R, C = len(rows), len(rows[0])
    used = [[False] * C for _ in range(R)]
    total = 0

    def dfs(r, c, k):
        nonlocal total
        if r < 0 or c < 0 or r >= R or c >= C or used[r][c] or rows[r][c] != w[k]:
            return
        if k == len(w) - 1:
            total += 1
            return
        used[r][c] = True
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dfs(r + dr, c + dc, k + 1)
            if stop_at_one and total:
                break
        used[r][c] = False
    for r in range(R):
        for c in range(C):
            dfs(r, c, 0)
            if stop_at_one and total:
                return total
    return total


def sol_word_search(s):
    v = s.split()
    R = int(v[0])
    rows, w = v[2:2 + R], v[2 + R]
    return 'YES' if count_paths(rows, w, True) else 'NO'


def rand_grid_word(maxR=6, maxL=10):
    R, C = random.randint(1, maxR), random.randint(1, maxR)
    alpha = 'abcdefghij'[:random.randint(2, 5)]
    rows = [''.join(random.choice(alpha) for _ in range(C)) for _ in range(R)]
    if random.random() < 0.6:
        r, c = random.randrange(R), random.randrange(C)
        w = rows[r][c]
        seen = {(r, c)}
        for _ in range(random.randint(0, maxL - 1)):
            nb = [(r + dr, c + dc) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= r + dr < R and 0 <= c + dc < C and (r + dr, c + dc) not in seen]
            if not nb:
                break
            r, c = random.choice(nb)
            seen.add((r, c))
            w += rows[r][c]
    else:
        w = ''.join(random.choice(alpha) for _ in range(random.randint(1, maxL)))
    return grid_word_input(rows, w)


add('bk-c-word-search', 'Is the word in the grid?', T, 'word-search', 1300, ['backtracking', 'grid', 'dfs'],
    '<p>Can the word be spelled by a path of cells, each next cell sharing a side with the one before, with no cell used twice? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line has <code>R C</code> (1 ≤ R, C ≤ 6). Then R lines of C lowercase letters, then the word (1 to 12 lowercase letters).</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_word_search,
    samples=[grid_word_input(['abce', 'sfcs', 'adee'], 'abcced'), grid_word_input(['abce', 'sfcs', 'adee'], 'abcb')],
    edge=[grid_word_input(['a'], 'a'), grid_word_input(['a'], 'aa'), grid_word_input(['aaaaaa'] * 6, 'aaaaaaaaaaab'), grid_word_input(['aaaaaa'] * 6, 'aaaaaaaaaaaa')],
    rand=rand_grid_word, n_rand=10, viz='bk-word-search')


def sol_parens(s):
    n = int(s.split()[0])
    out = []

    def go(p, o, c):
        if len(p) == 2 * n:
            out.append(p)
            return
        if o < n:
            go(p + '(', o + 1, c)
        if c < o:
            go(p + ')', o, c + 1)
    go('', 0, 0)
    return f"{len(out)}\n" + '\n'.join(out)


add('bk-c-parens', 'Every balanced bracket string', T, 'word-search', 1100, ['backtracking', 'strings'],
    '<p>Print how many balanced strings of n pairs of round brackets there are, then all of them in dictionary order, where <code>(</code> comes before <code>)</code>.</p>',
    '<p>One integer n (1 ≤ n ≤ 9).</p>',
    '<p>The count, then the strings.</p>', sol_parens,
    samples=['2\n', '3\n'],
    edge=['1\n', '9\n'],
    rand=lambda: num_input(random.randint(1, 7)), n_rand=5, viz='bk-parens')


KEYS = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}


def sol_phone(s):
    d = s.split()[0]
    out = [''.join(p) for p in product(*(KEYS[ch] for ch in d))]
    return f"{len(out)}\n" + '\n'.join(out)


add('bk-c-phone', 'Phone keypad words', T, 'word-search', 900, ['backtracking', 'strings'],
    '<p>On a phone keypad 2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz. '
    'Print how many letter strings the digits can stand for, then all of them in dictionary order.</p>',
    '<p>One line of 1 to 7 digits, each from 2 to 9.</p>',
    '<p>The count, then the strings.</p>', sol_phone,
    samples=['23\n', '7\n'],
    edge=['2\n', '9999999\n', '2345678\n'],
    rand=lambda: ''.join(random.choice('23456789') for _ in range(random.randint(1, 5))) + '\n', n_rand=6)


def sol_ip(s):
    d = s.split()[0]
    out = []

    def ok(p):
        return 1 <= len(p) <= 3 and (p == '0' or p[0] != '0') and int(p) <= 255

    def go(i, parts):
        if len(parts) == 4:
            if i == len(d):
                out.append('.'.join(parts))
            return
        for ln in (1, 2, 3):
            if i + ln <= len(d) and ok(d[i:i + ln]):
                go(i + ln, parts + [d[i:i + ln]])
    go(0, [])
    out.sort()
    return f"{len(out)}\n" + '\n'.join(out) if out else '0'


add('bk-c-ip', 'Restore the IP addresses', T, 'word-search', 1400, ['backtracking', 'strings'],
    '<p>Insert three dots into the digit string to make a valid IPv4 address: four parts, each a number from 0 to 255, '
    'written without leading zeros (but <code>0</code> itself is fine). Print how many addresses are possible, then all of them in dictionary order (as text). '
    'If none, print only <code>0</code>.</p>',
    '<p>One line of 1 to 20 digits.</p>',
    '<p>The count, then the addresses.</p>', sol_ip,
    samples=['25525511135\n', '0000\n', '101023\n'],
    edge=['1\n', '1111\n', '255255255255\n', '256256256256\n', '010010\n', '99999999999999999999\n'],
    rand=lambda: ''.join(random.choice(random.choice(['0123456789', '012', '125'])) for _ in range(random.randint(4, 12))) + '\n', n_rand=8)


def sol_word_count(s):
    v = s.split()
    R = int(v[0])
    rows, w = v[2:2 + R], v[2 + R]
    return str(count_paths(rows, w))


add('bk-c-word-count', 'Count the spellings', T, 'word-search', 1500, ['backtracking', 'grid', 'dfs'],
    '<p>Count the paths that spell the word: a sequence of cells, each next one sharing a side with the one before, no cell used twice, '
    'whose letters read the word. Two paths are different if their lists of cells differ.</p>',
    '<p>The first line has <code>R C</code> (1 ≤ R, C ≤ 5). Then R lines of C lowercase letters, then the word (1 to 9 lowercase letters).</p>',
    '<p>One integer.</p>', sol_word_count,
    samples=[grid_word_input(['ab', 'ba'], 'aba'), grid_word_input(['abce', 'sfcs', 'adee'], 'see')],
    edge=[grid_word_input(['a'], 'a'), grid_word_input(['aaaaa'] * 5, 'aaaaaaaaa'), grid_word_input(['ab'], 'abc')],
    rand=lambda: rand_grid_word(5, 9), n_rand=10)

# ═════════════════════════════ Lesson 8: pruning ═════════════════════════════


def sol_pal_count(s):
    st = s.split()[0]
    n = len(st)
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            pal[i][j] = st[i] == st[j] and (j - i < 2 or pal[i + 1][j - 1])

    def go(i):
        if i == n:
            return 1
        return sum(go(j + 1) for j in range(i, n) if pal[i][j])
    return str(go(0))


def _pal_brute(st):
    n = len(st)
    total = 0
    for mask in range(1 << (n - 1)):
        parts, cur = [], st[0]
        for i in range(1, n):
            if mask >> (i - 1) & 1:
                parts.append(cur)
                cur = st[i]
            else:
                cur += st[i]
        parts.append(cur)
        total += all(p == p[::-1] for p in parts)
    return total


for _ in range(200):
    _s = ''.join(chk.choice('ab') for _ in range(chk.randint(1, 10)))
    assert int(sol_pal_count(_s + '\n')) == _pal_brute(_s)

add('bk-c-pal-count', 'Palindrome cuttings', T, 'pruning', 1400, ['backtracking', 'strings', 'pruning'],
    '<p>Count the ways to cut the string into pieces so that every piece is a palindrome (reads the same backwards).</p>',
    '<p>One line: 1 to 20 lowercase letters.</p>',
    '<p>One integer.</p>', sol_pal_count,
    samples=['aab\n', 'abba\n', 'abc\n'],
    edge=['a\n', 'aaaaaaaaaaaaaaaaaaaa\n', 'abababababababababab\n', 'racecar\n'],
    rand=lambda: ''.join(random.choice('abc'[:random.randint(1, 3)]) for _ in range(random.randint(1, 18))) + '\n', n_rand=8, viz='bk-pal-part')


def can_partition(a, k):
    tot = sum(a)
    if tot % k:
        return False
    tgt = tot // k
    a = sorted(a, reverse=True)
    if a[0] > tgt:
        return False
    b = [0] * k

    def go(i):
        if i == len(a):
            return True
        seen = set()
        for j in range(k):
            if b[j] + a[i] > tgt or b[j] in seen:
                continue
            seen.add(b[j])
            b[j] += a[i]
            if go(i + 1):
                return True
            b[j] -= a[i]
        return False
    return go(0)


def _can_partition_slow(a, k):
    tot = sum(a)
    if tot % k:
        return False
    tgt = tot // k
    return any(all(sum(a[i] for i in range(len(a)) if lab[i] == g) == tgt for g in range(k)) for lab in product(range(k), repeat=len(a)))


for _ in range(150):
    _a = [chk.randint(1, 6) for _ in range(chk.randint(1, 6))]
    _k = chk.randint(1, 3)
    assert can_partition(_a, _k) == _can_partition_slow(_a, _k)


def sol_k_partition(s):
    v = ints(s)
    n, k = v[0], v[1]
    return 'YES' if can_partition(v[2:2 + n], k) else 'NO'


def rand_kpart():
    k = random.randint(2, 5)
    if random.random() < 0.5:
        tgt = random.randint(5, 40)
        a = []
        for _ in range(k):
            left = tgt
            while left:
                x = random.randint(1, left)
                a.append(x)
                left -= x
        random.shuffle(a)
        a = a[:16]
    else:
        a = [random.randint(1, 30) for _ in range(random.randint(1, 16))]
    return f"{len(a)} {k}\n{fmt(a)}\n"


add('bk-c-k-partition', 'Equal-sum groups', T, 'pruning', 1700, ['backtracking', 'pruning'],
    '<p>Can the n numbers be split into exactly k groups (every number in one group) whose sums are all equal? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line has <code>n k</code> (1 ≤ n ≤ 16, 1 ≤ k ≤ 8). The second line has n integers between 1 and 10<sup>4</sup>.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_k_partition,
    samples=['7 4\n4 3 2 3 5 2 1\n', '4 3\n1 2 3 4\n'],
    edge=['1 1\n5\n', '16 8\n' + fmt([1] * 16) + '\n', '16 4\n' + fmt([10000] * 15 + [9999]) + '\n', '16 2\n' + fmt([3] * 15 + [45]) + '\n'],
    rand=rand_kpart, n_rand=10, viz='bk-k-partition')


def sol_workers(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = sorted(v[2:2 + n], reverse=True)
    best = sum(a)
    load = [0] * k

    def go(i):
        nonlocal best
        if i == n:
            best = min(best, max(load))
            return
        seen = set()
        for j in range(k):
            if load[j] in seen or load[j] + a[i] >= best:
                continue
            seen.add(load[j])
            load[j] += a[i]
            go(i + 1)
            load[j] -= a[i]
    go(0)
    return str(best)


def _workers_slow(a, k):
    return min(max(sum(a[i] for i in range(len(a)) if lab[i] == g) for g in range(k)) for lab in product(range(k), repeat=len(a)))


for _ in range(120):
    _a = [chk.randint(1, 9) for _ in range(chk.randint(1, 6))]
    _k = chk.randint(1, 3)
    assert int(sol_workers(f"{len(_a)} {_k}\n{fmt(_a)}\n")) == _workers_slow(_a, _k)

add('bk-c-workers', 'Share the jobs fairly', T, 'pruning', 1900, ['backtracking', 'branch and bound'],
    '<p>n jobs take t<sub>1</sub>, …, t<sub>n</sub> hours. Give every job to one of k workers. A worker\'s load is the sum of their jobs. '
    'Print the smallest possible largest load.</p>',
    '<p>The first line has <code>n k</code> (1 ≤ k ≤ n ≤ 12). The second line has n integers between 1 and 10<sup>7</sup>.</p>',
    '<p>One integer.</p>', sol_workers,
    samples=['3 3\n3 2 3\n', '5 2\n1 2 4 7 8\n'],
    edge=['1 1\n9\n', '12 12\n' + fmt(range(1, 13)) + '\n', '12 1\n' + fmt([10 ** 7] * 12) + '\n', '12 5\n' + fmt([5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 2, 2]) + '\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, n)}\n{fmt([random.randint(1, random.choice([10, 100, 10 ** 7])) for _ in range(n)])}\n")(random.randint(1, 11)), n_rand=10)


def sol_word_break(s):
    v = s.split()
    st, m = v[0], int(v[1])
    words = set(v[2:2 + m])
    n = len(st)
    can = [False] * (n + 1)
    can[n] = True
    for i in range(n - 1, -1, -1):
        can[i] = any(st[i:j] in words and can[j] for j in range(i + 1, n + 1))
    out = []

    def go(i, parts):
        if i == n:
            out.append(' '.join(parts))
            return
        for j in range(i + 1, n + 1):
            if st[i:j] in words and can[j]:
                go(j, parts + [st[i:j]])
    go(0, [])
    out.sort()
    return f"{len(out)}\n" + '\n'.join(out) if out else '0'


def wb_input(st, words):
    return f"{st}\n{len(words)}\n{' '.join(words)}\n"


def rand_wb():
    vocab = list({rand_word(random.randint(1, 3), 'ab') for _ in range(random.randint(2, 6))})
    st = ''.join(random.choice(vocab) for _ in range(random.randint(1, 8)))[:16]
    if random.random() < 0.2:
        st = st + 'c'
    return wb_input(st, vocab)


add('bk-c-word-break', 'Every way to split into words', T, 'pruning', 1600, ['backtracking', 'strings', 'memoization'],
    '<p>Split the string into words from the dictionary (a word may be used many times). Print how many splits exist, '
    'then each split as words separated by single spaces, the lines in dictionary order. If none, print only <code>0</code>.</p>',
    '<p>The first line is the string (1 to 16 lowercase letters). The second line has m (1 ≤ m ≤ 10), the third m different words of 1 to 16 letters. '
    'At most 2000 splits exist.</p>',
    '<p>The count, then the splits.</p>', sol_word_break,
    samples=[wb_input('catsanddog', ['cat', 'cats', 'and', 'sand', 'dog']), wb_input('catsandog', ['cats', 'dog', 'sand', 'and', 'cat'])],
    edge=[wb_input('a', ['a']), wb_input('aaaaaaaaaaaaaaab', ['a', 'aa', 'aaa', 'aaaa']), wb_input('aaaaaaaaaa', ['a', 'aa', 'aaa'])],
    rand=rand_wb, n_rand=10)
