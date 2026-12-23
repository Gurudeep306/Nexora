"""Dynamic programming II — judged problems (docs/dsa/PLAN.md, chapter 6.4)."""
import heapq
import random
import re
from functools import lru_cache
from itertools import combinations, permutations, product
from lib import add, fmt, ints, arr_input

T = 'dp-2'
MOD = 10 ** 9 + 7
chk = random.Random(20261223)  # self-checks only; never touches the test generator

MOD_NOTE = '<p>The answer can be huge, so print it modulo 10<sup>9</sup> + 7.</p>'


def rstr(n, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(n))


def cstr(n, alpha):
    return ''.join(chk.choice(alpha) for _ in range(n))


def two_lines(a, b):
    return f'{a}\n{b}\n'


def is_subseq(x, y):
    it = iter(y)
    return all(c in it for c in x)


def subseqs(s):
    for r in range(len(s) + 1):
        for idx in combinations(range(len(s)), r):
            yield ''.join(s[i] for i in idx)


# ═════════════════════════════ Lesson 1: longest common subsequence ═════════════════════════════


def lcs_rows(a, b):
    prev = [0] * (len(b) + 1)
    for ca in a:
        cur = [0] * (len(b) + 1)
        for j, cb in enumerate(b, 1):
            if ca == cb:
                cur[j] = prev[j - 1] + 1
            else:
                x, y = prev[j], cur[j - 1]
                cur[j] = x if x > y else y
        prev = cur
    return prev[-1]


def sol_lcs(s):
    a, b = s.split()
    return str(lcs_rows(a, b))


for _ in range(200):
    _a, _b = cstr(chk.randint(1, 8), 'abc'), cstr(chk.randint(1, 8), 'abc')
    assert sol_lcs(two_lines(_a, _b)) == str(max(len(x) for x in subseqs(_a) if is_subseq(x, _b))), (_a, _b)

LCS_IN = '<p>Two lines, the strings a and b: lowercase letters, 1 ≤ |a|, |b| ≤ 2000.</p>'

add('dp2-c-lcs', 'Longest common subsequence', T, 'lcs', 1300, ['dp', 'strings'],
    '<p>A subsequence keeps some letters of a string in their order, possibly with gaps. Print the length of the longest string that is a subsequence of both a and b.</p>',
    LCS_IN, '<p>One integer: the length of the longest common subsequence.</p>', sol_lcs,
    samples=[two_lines('abcbd', 'bdcb'), two_lines('abc', 'def')],
    edge=[two_lines('a', 'a'), two_lines('a', 'b'), two_lines('aaaa', 'aa'), two_lines('abcdef', 'fedcba')],
    rand=lambda: two_lines(rstr(random.randint(1, 300), 'abcd'), rstr(random.randint(1, 300), 'abcd')), n_rand=8,
    large=lambda: two_lines(rstr(2000, 'abcdefgh'), rstr(2000, 'abcdefgh')), viz='dp2-lcs-table')


def sol_lcs_print(s):
    a, b = s.split()
    n, m = len(a), len(b)
    suf = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            suf[i][j] = suf[i + 1][j + 1] + 1 if a[i] == b[j] else max(suf[i + 1][j], suf[i][j + 1])

    def nexts(x):
        nxt = [[-1] * 26 for _ in range(len(x) + 1)]
        for i in range(len(x) - 1, -1, -1):
            nxt[i] = nxt[i + 1][:]
            nxt[i][ord(x[i]) - 97] = i
        return nxt
    na, nb = nexts(a), nexts(b)
    i = j = 0
    need = suf[0][0]
    out = []
    while need:
        for c in range(26):
            p, q = na[i][c], nb[j][c]
            if p >= 0 and q >= 0 and suf[p + 1][q + 1] == need - 1:
                out.append(chr(97 + c))
                i, j, need = p + 1, q + 1, need - 1
                break
    return ''.join(out)


for _ in range(200):
    _a, _b = cstr(chk.randint(1, 8), 'abc'), cstr(chk.randint(1, 8), 'abc')
    if not set(_a) & set(_b):
        continue
    _c = [x for x in subseqs(_a) if is_subseq(x, _b)]
    _L = max(map(len, _c))
    assert sol_lcs_print(two_lines(_a, _b)) == min(x for x in _c if len(x) == _L), (_a, _b)


def rand_sharing(n, m, alpha):
    a, b = rstr(n, alpha), rstr(m, alpha)
    if not set(a) & set(b):
        b = a[0] + b[1:]
    return two_lines(a, b)


add('dp2-c-lcs-print', 'Print the common subsequence', T, 'lcs', 1800, ['dp', 'strings', 'greedy'],
    '<p>Print a longest common subsequence of a and b. If there are several, print the one that comes first in dictionary order.</p>',
    '<p>Two lines, the strings a and b: lowercase letters, 1 ≤ |a|, |b| ≤ 1000. They share at least one letter.</p>',
    '<p>The longest common subsequence that is smallest in dictionary order.</p>', sol_lcs_print,
    samples=[two_lines('abcbd', 'bdcb'), two_lines('ba', 'ab')],
    edge=[two_lines('a', 'a'), two_lines('zyx', 'xyz'), two_lines('aaab', 'baaa'), two_lines('cab', 'cba')],
    rand=lambda: rand_sharing(random.randint(1, 200), random.randint(1, 200), 'abcd'), n_rand=8,
    large=lambda: rand_sharing(1000, 1000, 'abcdefghij'), viz='dp2-lcs-walk')


def sol_lcs_three(s):
    a, b, c = s.split()
    nb, nc = len(b), len(c)
    prev = [[0] * (nc + 1) for _ in range(nb + 1)]
    for x in a:
        cur = [[0] * (nc + 1) for _ in range(nb + 1)]
        for j in range(1, nb + 1):
            row, up, pj = cur[j], cur[j - 1], prev[j]
            pd = prev[j - 1]
            y = b[j - 1]
            for k in range(1, nc + 1):
                if x == y == c[k - 1]:
                    row[k] = pd[k - 1] + 1
                else:
                    row[k] = max(pj[k], up[k], row[k - 1])
        prev = cur
    return str(prev[nb][nc])


for _ in range(150):
    _a, _b, _c = (cstr(chk.randint(1, 7), 'ab') for _ in range(3))
    assert sol_lcs_three(f'{_a}\n{_b}\n{_c}\n') == str(max(len(x) for x in subseqs(_a) if is_subseq(x, _b) and is_subseq(x, _c)))

add('dp2-c-lcs-three', 'Common to three', T, 'lcs', 1700, ['dp', 'strings'],
    '<p>Print the length of the longest string that is a subsequence of all three strings a, b and c.</p>',
    '<p>Three lines, the strings a, b and c: lowercase letters, each of length 1 to 100.</p>',
    '<p>One integer.</p>', sol_lcs_three,
    samples=['abcd\nacbd\nabd\n', 'abc\nabc\nxyz\n'],
    edge=['a\na\na\n', 'ab\nba\nab\n', 'aaaa\naa\naaa\n'],
    rand=lambda: '\n'.join(rstr(random.randint(1, 40), 'abc') for _ in range(3)) + '\n', n_rand=8,
    large=lambda: '\n'.join(rstr(100, 'abcd') for _ in range(3)) + '\n')


def sol_common_substring(s):
    a, b = s.split()
    best = 0
    prev = [0] * (len(b) + 1)
    for ca in a:
        cur = [0] * (len(b) + 1)
        for j, cb in enumerate(b, 1):
            if ca == cb:
                v = prev[j - 1] + 1
                cur[j] = v
                if v > best:
                    best = v
        prev = cur
    return str(best)


for _ in range(200):
    _a, _b = cstr(chk.randint(1, 9), 'ab'), cstr(chk.randint(1, 9), 'ab')
    _best = max((j - i for i in range(len(_a)) for j in range(i + 1, len(_a) + 1) if _a[i:j] in _b), default=0)
    assert sol_common_substring(two_lines(_a, _b)) == str(_best)

add('dp2-c-common-substring', 'Longest common substring', T, 'lcs', 1400, ['dp', 'strings'],
    '<p>A substring is a block of neighbouring letters, with no gaps. Print the length of the longest string that is a substring of both a and b (0 if they share no letter).</p>',
    LCS_IN, '<p>One integer.</p>', sol_common_substring,
    samples=[two_lines('ababc', 'babca'), two_lines('abc', 'xyz')],
    edge=[two_lines('a', 'a'), two_lines('aaaa', 'aaa'), two_lines('abcde', 'edcba')],
    rand=lambda: two_lines(rstr(random.randint(1, 300), 'ab'), rstr(random.randint(1, 300), 'ab')), n_rand=8,
    large=lambda: (lambda x: two_lines(x[:1500] + rstr(500, 'abc'), rstr(700, 'abc') + x[200:1500]))(rstr(1500, 'abc')),
    viz='dp2-lcsubstring')


def sol_supersequence(s):
    a, b = s.split()
    return str(len(a) + len(b) - lcs_rows(a, b))


@lru_cache(maxsize=None)
def _scs_brute(a, b):
    if not a or not b:
        return len(a) + len(b)
    if a[0] == b[0]:
        return 1 + _scs_brute(a[1:], b[1:])
    return 1 + min(_scs_brute(a[1:], b), _scs_brute(a, b[1:]))


for _ in range(200):
    _a, _b = cstr(chk.randint(1, 8), 'abc'), cstr(chk.randint(1, 8), 'abc')
    assert sol_supersequence(two_lines(_a, _b)) == str(_scs_brute(_a, _b))

add('dp2-c-supersequence', 'Shortest common supersequence', T, 'lcs', 1400, ['dp', 'strings'],
    '<p>Print the length of the shortest string that contains both a and b as subsequences.</p>',
    LCS_IN, '<p>One integer.</p>', sol_supersequence,
    samples=[two_lines('abac', 'cab'), two_lines('abc', 'abc')],
    edge=[two_lines('a', 'b'), two_lines('aaa', 'a'), two_lines('ab', 'ba')],
    rand=lambda: two_lines(rstr(random.randint(1, 300), 'abc'), rstr(random.randint(1, 300), 'abc')), n_rand=8,
    large=lambda: two_lines(rstr(2000, 'abcdef'), rstr(2000, 'abcdef')))


def sol_delete_cost(s):
    a, b = s.split()
    w = lambda c: ord(c) - 96
    prev = [0] * (len(b) + 1)
    for ca in a:
        cur = [0] * (len(b) + 1)
        for j, cb in enumerate(b, 1):
            if ca == cb:
                cur[j] = prev[j - 1] + w(ca)
            else:
                cur[j] = max(prev[j], cur[j - 1])
        prev = cur
    return str(sum(map(w, a)) + sum(map(w, b)) - 2 * prev[-1])


for _ in range(200):
    _a, _b = cstr(chk.randint(1, 8), 'abcz'), cstr(chk.randint(1, 8), 'abcz')
    _tot = sum(ord(c) - 96 for c in _a + _b)
    _keep = max(sum(ord(c) - 96 for c in x) for x in subseqs(_a) if is_subseq(x, _b))
    assert sol_delete_cost(two_lines(_a, _b)) == str(_tot - 2 * _keep)

add('dp2-c-delete-cost', 'Cheapest deletions to make equal', T, 'lcs', 1600, ['dp', 'strings'],
    '<p>You may delete letters from a and from b. Deleting a letter costs its place in the alphabet (a = 1, b = 2, …, z = 26). What is the cheapest total cost that makes the two strings equal?</p>',
    LCS_IN, '<p>One integer: the smallest total cost.</p>', sol_delete_cost,
    samples=[two_lines('sea', 'eat'), two_lines('delete', 'leet')],
    edge=[two_lines('a', 'a'), two_lines('a', 'z'), two_lines('zab', 'abz')],
    rand=lambda: two_lines(rstr(random.randint(1, 300), 'abcxyz'), rstr(random.randint(1, 300), 'abcxyz')), n_rand=8,
    large=lambda: two_lines(rstr(2000), rstr(2000)))


def sol_count_occ(s):
    a, t = s.split()
    m = len(t)
    ways = [1] + [0] * m
    for c in a:
        for j in range(m, 0, -1):
            if t[j - 1] == c:
                ways[j] = (ways[j] + ways[j - 1]) % MOD
    return str(ways[m])


for _ in range(200):
    _a, _t = cstr(chk.randint(1, 10), 'ab'), cstr(chk.randint(1, 4), 'ab')
    _cnt = sum(1 for idx in combinations(range(len(_a)), len(_t)) if ''.join(_a[i] for i in idx) == _t)
    assert sol_count_occ(two_lines(_a, _t)) == str(_cnt)

add('dp2-c-count-occurrences', 'Count hidden copies', T, 'lcs', 1600, ['dp', 'strings', 'counting'],
    '<p>In how many ways can t be read inside s as a subsequence? Two ways differ when they use a different set of positions of s.</p>' + MOD_NOTE,
    '<p>Two lines: s (1 ≤ |s| ≤ 2000) and t (1 ≤ |t| ≤ 2000), lowercase letters.</p>',
    '<p>The number of ways, modulo 10<sup>9</sup> + 7.</p>', sol_count_occ,
    samples=[two_lines('rabbbit', 'rabbit'), two_lines('babgbag', 'bag')],
    edge=[two_lines('a', 'a'), two_lines('a', 'aa'), two_lines('aaaaa', 'aa')],
    rand=lambda: two_lines(rstr(random.randint(1, 300), 'ab'), rstr(random.randint(1, 6), 'ab')), n_rand=8,
    large=lambda: two_lines('a' * 2000, 'a' * 1000))


# ═════════════════════════════ Lesson 2: edit distance ═════════════════════════════


def edit_rows(a, b, ins=1, dele=1, rep=1):
    m = len(b)
    prev = [j * ins for j in range(m + 1)]
    for i, ca in enumerate(a, 1):
        cur = [i * dele] + [0] * m
        for j in range(1, m + 1):
            if ca == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = min(prev[j] + dele, cur[j - 1] + ins, prev[j - 1] + rep)
        prev = cur
    return prev[m]


def _edit_dijkstra(a, b, ins=1, dele=1, rep=1):
    alpha = sorted(set(a + b))
    lim = max(len(a), len(b)) + 1
    dist = {a: 0}
    pq = [(0, a)]
    while pq:
        d, x = heapq.heappop(pq)
        if x == b:
            return d
        if d > dist[x]:
            continue
        nxt = []
        for i in range(len(x)):
            nxt.append((x[:i] + x[i + 1:], dele))
            for c in alpha:
                if c != x[i]:
                    nxt.append((x[:i] + c + x[i + 1:], rep))
        if len(x) < lim:
            for i in range(len(x) + 1):
                for c in alpha:
                    nxt.append((x[:i] + c + x[i:], ins))
        for y, w in nxt:
            if d + w < dist.get(y, 1 << 60):
                dist[y] = d + w
                heapq.heappush(pq, (d + w, y))


def sol_edit(s):
    a, b = s.split()
    return str(edit_rows(a, b))


for _ in range(80):
    _a, _b = cstr(chk.randint(1, 4), 'ab'), cstr(chk.randint(1, 4), 'ab')
    assert sol_edit(two_lines(_a, _b)) == str(_edit_dijkstra(_a, _b)), (_a, _b)


def mutate(a, k, alpha, cap=None):
    cap = cap or 10 ** 9
    x = list(a)
    for _ in range(k):
        op = random.randint(0, 2)
        i = random.randint(0, len(x))
        if op == 0:
            x.insert(i, random.choice(alpha))
        elif x and op == 1:
            del x[min(i, len(x) - 1)]
        elif x:
            x[min(i, len(x) - 1)] = random.choice(alpha)
    return ''.join(x[:max(cap, 1)]) or random.choice(alpha)


add('dp2-c-edit-distance', 'Edit distance', T, 'edit-distance', 1400, ['dp', 'strings'],
    '<p>One edit inserts a letter, deletes a letter or replaces a letter by another. Print the fewest edits that turn a into b.</p>',
    LCS_IN, '<p>One integer.</p>', sol_edit,
    samples=[two_lines('horse', 'ros'), two_lines('intention', 'execution')],
    edge=[two_lines('a', 'a'), two_lines('a', 'b'), two_lines('abc', 'a'), two_lines('a', 'abcd')],
    rand=lambda: (lambda x: two_lines(x, mutate(x, random.randint(0, 20), 'abc')))(rstr(random.randint(1, 300), 'abc')), n_rand=8,
    large=lambda: (lambda x: two_lines(x, mutate(x, 400, 'abcdefgh', 2000)))(rstr(2000, 'abcdefgh')), viz='dp2-edit-table')


def sol_edit_costs(s):
    ins, dele, rep, a, b = s.split()
    return str(edit_rows(a, b, int(ins), int(dele), int(rep)))


for _ in range(80):
    _a, _b = cstr(chk.randint(1, 4), 'ab'), cstr(chk.randint(1, 4), 'ab')
    _w = [chk.randint(1, 5) for _ in range(3)]
    assert sol_edit_costs(f'{fmt(_w)}\n{_a}\n{_b}\n') == str(_edit_dijkstra(_a, _b, *_w)), (_a, _b, _w)

add('dp2-c-edit-costs', 'Edits with prices', T, 'edit-distance', 1600, ['dp', 'strings'],
    '<p>Inserting a letter costs I, deleting one costs D and replacing one by another costs R. Print the cheapest total cost that turns a into b. (A replace may cost more than a delete plus an insert.)</p>',
    '<p>The first line holds I, D and R (1 ≤ I, D, R ≤ 1000). Then two lines, a and b: lowercase letters, 1 ≤ |a|, |b| ≤ 2000.</p>',
    '<p>One integer: the cheapest cost.</p>', sol_edit_costs,
    samples=['1 1 1\nhorse\nros\n', '1 1 5\nabc\nadc\n'],
    edge=['3 2 1\na\na\n', '5 5 1\nab\nba\n', '1 1000 1000\na\nbbbb\n', '1000 1 1000\nbbbb\na\n'],
    rand=lambda: f'{random.randint(1, 9)} {random.randint(1, 9)} {random.randint(1, 20)}\n' + (lambda x: two_lines(x, mutate(x, random.randint(0, 20), 'abc')))(rstr(random.randint(1, 300), 'abc')), n_rand=8,
    large=lambda: '7 3 9\n' + (lambda x: two_lines(x, mutate(x, 500, 'abcdefgh', 2000)))(rstr(2000, 'abcdefgh')))


def wild_match(p, t):
    m = len(t)
    prev = [True] + [False] * m
    for c in p:
        cur = [prev[0] and c == '*'] + [False] * m
        for j in range(1, m + 1):
            if c == '*':
                cur[j] = prev[j] or cur[j - 1]
            elif c == '?' or c == t[j - 1]:
                cur[j] = prev[j - 1]
        prev = cur
    return prev[m]


def sol_wild(s):
    p, t = s.split()
    return 'YES' if wild_match(p, t) else 'NO'


for _ in range(400):
    _p, _t = cstr(chk.randint(1, 6), 'ab?*'), cstr(chk.randint(1, 7), 'ab')
    _rx = ''.join('.*' if c == '*' else '.' if c == '?' else c for c in _p)
    assert sol_wild(two_lines(_p, _t)) == ('YES' if re.fullmatch(_rx, _t) else 'NO'), (_p, _t)


def rand_wild(n):
    t = rstr(n, 'ab')
    p = []
    i = 0
    while i < len(t):
        r = random.random()
        if r < 0.15:
            p.append('*')
            i += random.randint(0, 3)
        elif r < 0.3:
            p.append('?')
            i += 1
        else:
            p.append(t[i])
            i += 1
    if random.random() < 0.4 and p:
        k = random.randrange(len(p))
        p[k] = 'a' if p[k] == 'b' else 'b'
    return two_lines(''.join(p) or '*', t)


add('dp2-c-wildcard', 'Wildcard matching', T, 'edit-distance', 1500, ['dp', 'strings'],
    '<p>In the pattern, <code>?</code> matches any one letter and <code>*</code> matches any run of letters, including an empty one. Other letters match only themselves. Does the pattern match the whole text?</p>',
    '<p>Two lines: the pattern p (lowercase letters, ? and *, 1 ≤ |p| ≤ 2000) and the text t (lowercase letters, 1 ≤ |t| ≤ 2000).</p>',
    '<p>YES or NO.</p>', sol_wild,
    samples=[two_lines('a*?c', 'abbc'), two_lines('a*b', 'aac')],
    edge=[two_lines('*', 'a'), two_lines('?', 'ab'), two_lines('***a', 'a'), two_lines('a*', 'b'), two_lines('*a*a*', 'aa')],
    rand=lambda: rand_wild(random.randint(1, 300)), n_rand=8,
    large=lambda: two_lines('*a' * 500 + '*b' + '*', 'a' * 1999 + 'c'), viz='dp2-wildcard')


def regex_match(t, p):
    n = len(t)
    m = len(p)
    M = [[False] * (n + 1) for _ in range(m + 1)]
    M[0][0] = True
    for i in range(1, m + 1):
        c = p[i - 1]
        if c == '*':
            x = p[i - 2]
            M[i][0] = M[i - 2][0]
            for j in range(1, n + 1):
                M[i][j] = M[i - 2][j] or ((x == '.' or x == t[j - 1]) and M[i][j - 1])
        else:
            for j in range(1, n + 1):
                M[i][j] = (c == '.' or c == t[j - 1]) and M[i - 1][j - 1]
    return M[m][n]


def sol_regex(s):
    t, p = s.split()
    return 'YES' if regex_match(t, p) else 'NO'


def rand_regex_pat(k, alpha):
    out = []
    for _ in range(k):
        out.append(random.choice(alpha + '.'))
        if random.random() < 0.4:
            out.append('*')
    return ''.join(out)


def _cregex(k, alpha):
    out = []
    for _ in range(k):
        out.append(chk.choice(alpha + '.'))
        if chk.random() < 0.4:
            out.append('*')
    return ''.join(out)


for _ in range(400):
    _t, _p = cstr(chk.randint(1, 7), 'ab'), _cregex(chk.randint(1, 5), 'ab')
    assert sol_regex(two_lines(_t, _p)) == ('YES' if re.fullmatch(_p, _t) else 'NO'), (_t, _p)


def rand_regex(n):
    t = rstr(n, 'ab')
    p = []
    i = 0
    while i < len(t):
        r = random.random()
        if r < 0.2:
            run = 0
            while i + run < len(t) and t[i + run] == t[i] and random.random() < 0.7:
                run += 1
            p.append(t[i] + '*')
            i += run
        elif r < 0.3:
            p.append('.*')
            i += random.randint(0, 3)
        elif r < 0.45:
            p.append('.')
            i += 1
        else:
            p.append(t[i])
            i += 1
    if random.random() < 0.4 and p:
        k = random.randrange(len(p))
        if p[k] in 'ab':
            p[k] = 'a' if p[k] == 'b' else 'b'
    return two_lines(t, ''.join(p) or 'a*')


add('dp2-c-regex', 'Dots and stars', T, 'edit-distance', 1900, ['dp', 'strings'],
    '<p>A pattern uses letters, <code>.</code> (any one letter) and <code>x*</code>: zero or more copies of the character x just before the star (x may be a letter or <code>.</code>). Does the pattern match the whole text?</p>',
    '<p>Two lines: the text t (lowercase letters, 1 ≤ |t| ≤ 1000) and the pattern p (1 ≤ |p| ≤ 1000). Every <code>*</code> in p follows a letter or a dot.</p>',
    '<p>YES or NO.</p>', sol_regex,
    samples=[two_lines('aab', 'c*a*b'), two_lines('mississippi', 'mis*is*p*.')],
    edge=[two_lines('a', 'a*'), two_lines('ab', '.*'), two_lines('aaa', 'a*a'), two_lines('a', '.*..a*'), two_lines('aa', 'a')],
    rand=lambda: rand_regex(random.randint(1, 200)), n_rand=8,
    large=lambda: two_lines('a' * 999 + 'b', 'a*' * 400 + 'c'))


def sol_interleave(s):
    a, b, c = (s.split('\n') + ['', '', ''])[:3]
    a, b, c = a.strip(), b.strip(), c.strip()
    if a == '-':
        a = ''
    if b == '-':
        b = ''
    n, m = len(a), len(b)
    if n + m != len(c):
        return 'NO'
    can = [False] * (m + 1)
    for i in range(n + 1):
        for j in range(m + 1):
            if i == 0 and j == 0:
                can[0] = True
                continue
            v = False
            if i and can[j] and a[i - 1] == c[i + j - 1]:
                v = True
            if j and can[j - 1] and b[j - 1] == c[i + j - 1]:
                v = True
            can[j] = v
    return 'YES' if can[m] else 'NO'


@lru_cache(maxsize=None)
def _inter_brute(a, b, c):
    if not c:
        return not a and not b
    return bool((a and a[0] == c[0] and _inter_brute(a[1:], b, c[1:])) or (b and b[0] == c[0] and _inter_brute(a, b[1:], c[1:])))


for _ in range(300):
    _a, _b = cstr(chk.randint(1, 5), 'ab'), cstr(chk.randint(1, 5), 'ab')
    _c = cstr(len(_a) + len(_b), 'ab') if chk.random() < 0.5 else ''.join(chk.sample(_a + _b, len(_a) + len(_b)))
    assert sol_interleave(f'{_a}\n{_b}\n{_c}\n') == ('YES' if _inter_brute(_a, _b, _c) else 'NO')


def rand_inter(n, m):
    a, b = rstr(n, 'ab'), rstr(m, 'ab')
    i = j = 0
    out = []
    while i < n or j < m:
        if j == m or (i < n and random.random() < 0.5):
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    c = ''.join(out)
    if random.random() < 0.4:
        k = random.randrange(len(c))
        c = c[:k] + ('a' if c[k] == 'b' else 'b') + c[k + 1:]
    return f'{a}\n{b}\n{c}\n'


add('dp2-c-interleave', 'Shuffle two strings', T, 'edit-distance', 1700, ['dp', 'strings'],
    '<p>Can c be made by shuffling a and b together, keeping the order of the letters of a and the order of the letters of b? Every letter of a and b is used exactly once.</p>',
    '<p>Three lines: a and b (lowercase letters, 1 ≤ |a|, |b| ≤ 1000) and c (lowercase letters, 1 ≤ |c| ≤ 2000).</p>',
    '<p>YES or NO.</p>', sol_interleave,
    samples=['aabcc\ndbbca\naadbbcbcac\n', 'aabcc\ndbbca\naadbbbaccc\n'],
    edge=['a\nb\nab\n', 'a\nb\nba\n', 'a\nb\naa\n', 'ab\nab\nabab\n', 'a\nb\nabc\n'],
    rand=lambda: rand_inter(random.randint(1, 200), random.randint(1, 200)), n_rand=8,
    large=lambda: rand_inter(1000, 1000))


def sol_edit_k(s):
    k, a, b = s.split()
    k = int(k)
    n, m = len(a), len(b)
    if abs(n - m) > k:
        return '-1'
    INF = k + 1
    prev = {j: j for j in range(0, min(m, k) + 1)}
    for i in range(1, n + 1):
        cur = {}
        lo, hi = max(0, i - k), min(m, i + k)
        ca = a[i - 1]
        for j in range(lo, hi + 1):
            if j == 0:
                cur[0] = i
                continue
            if ca == b[j - 1]:
                v = prev.get(j - 1, INF)
            else:
                v = 1 + min(prev.get(j, INF), cur.get(j - 1, INF), prev.get(j - 1, INF))
            cur[j] = v if v < INF else INF
        prev = cur
    d = prev.get(m, INF)
    return str(d) if d <= k else '-1'


for _ in range(300):
    _a, _b = cstr(chk.randint(1, 10), 'abc'), cstr(chk.randint(1, 10), 'abc')
    _k = chk.randint(0, 6)
    _d = edit_rows(_a, _b)
    assert sol_edit_k(f'{_k}\n{_a}\n{_b}\n') == (str(_d) if _d <= _k else '-1'), (_a, _b, _k)


def rand_edit_k(n, kmax, alpha):
    k = random.randint(0, kmax)
    a = rstr(n, alpha)
    b = mutate(a, random.randint(0, 2 * k + 2), alpha)
    return f'{k}\n{a}\n{b}\n'


add('dp2-c-edit-k', 'Close enough?', T, 'edit-distance', 2000, ['dp', 'strings'],
    '<p>A spell checker only cares about words within k edits (insert, delete or replace one letter). Print the edit distance from a to b if it is at most k, and −1 otherwise. The strings are long, so the full table is too big.</p>',
    '<p>The first line holds k (0 ≤ k ≤ 30). Then two lines, a and b: lowercase letters, 1 ≤ |a|, |b| ≤ 20000.</p>',
    '<p>The edit distance, or −1 if it is larger than k.</p>', sol_edit_k,
    samples=['3\nhorse\nros\n', '2\nhorse\nros\n'],
    edge=['0\nabc\nabc\n', '0\nabc\nabd\n', '5\na\nabcdef\n', '30\na\nb\n'],
    rand=lambda: rand_edit_k(random.randint(1, 400), 10, 'abc'), n_rand=8,
    large=lambda: (lambda a: f'30\n{a}\n{mutate(a, 25, "abcdefgh", 20000)}\n')(rstr(20000, 'abcdefgh')))


# ═════════════════════════════ Lesson 3: palindromes ═════════════════════════════

STR_IN = lambda n: f'<p>One line: the string s, lowercase letters, 1 ≤ |s| ≤ {n}.</p>'


def sol_count_pal(s):
    t = s.strip()
    n = len(t)
    total = 0
    for c in range(2 * n - 1):
        l, r = c // 2, c // 2 + c % 2
        while l >= 0 and r < n and t[l] == t[r]:
            total += 1
            l -= 1
            r += 1
    return str(total)


for _ in range(200):
    _s = cstr(chk.randint(1, 10), 'ab')
    assert sol_count_pal(_s + '\n') == str(sum(_s[i:j] == _s[i:j][::-1] for i in range(len(_s)) for j in range(i + 1, len(_s) + 1)))

add('dp2-c-count-pal', 'Count palindromic substrings', T, 'palindromes', 1300, ['dp', 'strings'],
    '<p>Count the substrings of s that are palindromes. Substrings at different positions count separately, even if they are equal.</p>',
    STR_IN(3000), '<p>One integer.</p>', sol_count_pal,
    samples=['abaab\n', 'aaa\n'],
    edge=['a\n', 'ab\n', 'abcba\n'],
    rand=lambda: rstr(random.randint(1, 500), 'ab') + '\n', n_rand=8,
    large=lambda: 'a' * 3000 + '\n', viz='dp2-pal-table')


def sol_longest_pal(s):
    t = s.strip()
    n = len(t)
    best_l, best_len = 0, 1
    for c in range(2 * n - 1):
        l, r = c // 2, c // 2 + c % 2
        while l >= 0 and r < n and t[l] == t[r]:
            l -= 1
            r += 1
        ln = r - l - 1
        if ln > best_len or (ln == best_len and l + 1 < best_l):
            best_l, best_len = l + 1, ln
    return t[best_l:best_l + best_len]


for _ in range(200):
    _s = cstr(chk.randint(1, 10), 'abc')
    _c = [(-(j - i), i) for i in range(len(_s)) for j in range(i + 1, len(_s) + 1) if _s[i:j] == _s[i:j][::-1]]
    _bl, _bi = min(_c)
    assert sol_longest_pal(_s + '\n') == _s[_bi:_bi - _bl]

add('dp2-c-longest-pal', 'Longest palindromic substring', T, 'palindromes', 1400, ['dp', 'strings'],
    '<p>Print the longest substring of s that is a palindrome. If several have the greatest length, print the one that starts first.</p>',
    STR_IN(3000), '<p>The substring.</p>', sol_longest_pal,
    samples=['babad\n', 'cbbd\n'],
    edge=['a\n', 'ab\n', 'aaaa\n', 'abcdcbx\n'],
    rand=lambda: rstr(random.randint(1, 500), 'ab') + '\n', n_rand=8,
    large=lambda: (lambda x: x + 'z' + x[::-1] + rstr(1000, 'ab'))(rstr(900, 'ab')) + '\n')


def lps_len(t):
    n = len(t)
    # dp over i from right, j from i
    nxt = [0] * n
    for i in range(n - 1, -1, -1):
        cur = [0] * n
        cur[i] = 1
        ci = t[i]
        for j in range(i + 1, n):
            if ci == t[j]:
                cur[j] = nxt[j - 1] + 2 if j - 1 >= i + 1 else 2
            else:
                x, y = nxt[j], cur[j - 1]
                cur[j] = x if x > y else y
        nxt = cur
    return nxt[n - 1]


def sol_lps(s):
    return str(lps_len(s.strip()))


for _ in range(200):
    _s = cstr(chk.randint(1, 10), 'abc')
    assert sol_lps(_s + '\n') == str(max(len(x) for x in subseqs(_s) if x and x == x[::-1]))

add('dp2-c-lps', 'Longest palindromic subsequence', T, 'palindromes', 1400, ['dp', 'strings'],
    '<p>Print the length of the longest subsequence of s (letters kept in order, gaps allowed) that is a palindrome.</p>',
    STR_IN(2000), '<p>One integer.</p>', sol_lps,
    samples=['bbbab\n', 'cbbd\n'],
    edge=['a\n', 'ab\n', 'abcde\n', 'agbdba\n'],
    rand=lambda: rstr(random.randint(1, 300), 'abc') + '\n', n_rand=8,
    large=lambda: rstr(2000, 'abcd') + '\n', viz='dp2-lps')


@lru_cache(maxsize=None)
def _ins_brute(t):
    if len(t) < 2:
        return 0
    if t[0] == t[-1]:
        return _ins_brute(t[1:-1])
    return 1 + min(_ins_brute(t[1:]), _ins_brute(t[:-1]))


def sol_pal_insert(s):
    t = s.strip()
    return str(len(t) - lps_len(t))


for _ in range(200):
    _s = cstr(chk.randint(1, 10), 'abc')
    assert sol_pal_insert(_s + '\n') == str(_ins_brute(_s))

add('dp2-c-pal-insert', 'Fewest letters to a palindrome', T, 'palindromes', 1500, ['dp', 'strings'],
    '<p>You may insert letters anywhere in s. Print the fewest insertions that make it a palindrome.</p>',
    STR_IN(2000), '<p>One integer.</p>', sol_pal_insert,
    samples=['mbadm\n', 'leetcode\n'],
    edge=['a\n', 'ab\n', 'aba\n', 'abcd\n'],
    rand=lambda: rstr(random.randint(1, 300), 'abc') + '\n', n_rand=8,
    large=lambda: rstr(2000, 'abcde') + '\n')


def sol_pal_cuts(s):
    t = s.strip()
    n = len(t)
    P = [bytearray(n) for _ in range(n)]
    cuts = list(range(n))
    for j in range(n):
        cj = t[j]
        for i in range(j + 1):
            if t[i] == cj and (j - i < 2 or P[i + 1][j - 1]):
                P[i][j] = 1
                v = 0 if i == 0 else cuts[i - 1] + 1
                if v < cuts[j]:
                    cuts[j] = v
    return str(cuts[n - 1])


def _cuts_brute(t):
    n = len(t)
    best = n
    for mask in range(1 << (n - 1)):
        pieces, start = [], 0
        for i in range(n - 1):
            if mask >> i & 1:
                pieces.append(t[start:i + 1])
                start = i + 1
        pieces.append(t[start:])
        if all(p == p[::-1] for p in pieces):
            best = min(best, len(pieces) - 1)
    return best


for _ in range(200):
    _s = cstr(chk.randint(1, 10), 'ab')
    assert sol_pal_cuts(_s + '\n') == str(_cuts_brute(_s))

add('dp2-c-pal-cuts', 'Palindrome cuts', T, 'palindromes', 1600, ['dp', 'strings'],
    '<p>Cut s into pieces so that every piece is a palindrome. Print the fewest cuts needed.</p>',
    STR_IN(2000), '<p>One integer.</p>', sol_pal_cuts,
    samples=['aabcb\n', 'ababbbabbababa\n'],
    edge=['a\n', 'ab\n', 'aaaa\n', 'abcde\n'],
    rand=lambda: rstr(random.randint(1, 300), 'ab') + '\n', n_rand=8,
    large=lambda: rstr(2000, 'ab') + '\n', viz='dp2-pal-cuts')


def sol_count_pal_subseq(s):
    t = s.strip()
    n = len(t)
    nxt = [0] * (n + 1)  # row i + 1
    for i in range(n - 1, -1, -1):
        cur = [0] * (n + 1)
        cur[i] = 1
        for j in range(i + 1, n):
            inner = nxt[j - 1] if j - 1 >= i + 1 else 0
            v = nxt[j] + cur[j - 1] - inner
            if t[i] == t[j]:
                v += inner + 1
            cur[j] = v % MOD
        nxt = cur
    return str(nxt[n - 1] % MOD)


for _ in range(200):
    _s = cstr(chk.randint(1, 12), 'ab')
    _cnt = sum(1 for r in range(1, len(_s) + 1) for idx in combinations(range(len(_s)), r)
               if (lambda x: x == x[::-1])(''.join(_s[i] for i in idx)))
    assert sol_count_pal_subseq(_s + '\n') == str(_cnt), _s

add('dp2-c-count-pal-subseq', 'Count palindromic subsequences', T, 'palindromes', 1900, ['dp', 'strings', 'counting'],
    '<p>Count the non-empty subsequences of s that are palindromes. Two subsequences are different when they use different sets of positions, even if they spell the same word.</p>' + MOD_NOTE,
    STR_IN(1000), '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_count_pal_subseq,
    samples=['aab\n', 'abcb\n'],
    edge=['a\n', 'ab\n', 'aaaa\n'],
    rand=lambda: rstr(random.randint(1, 300), 'abc') + '\n', n_rand=8,
    large=lambda: rstr(1000, 'ab') + '\n')


# ═════════════════════════════ Lesson 4: interval DP ═════════════════════════════


def sol_chain(s):
    v = ints(s)
    n, d = v[0], v[1:]
    C = [[0] * (n + 1) for _ in range(n + 1)]
    for ln in range(2, n + 1):
        for i in range(1, n - ln + 2):
            j = i + ln - 1
            di, dj = d[i - 1], d[j]
            Ci = C[i]
            C[i][j] = min(Ci[k] + C[k + 1][j] + di * d[k] * dj for k in range(i, j))
    return str(C[1][n])


def _chain_brute(d, i, j):
    if i == j:
        return 0
    return min(_chain_brute(d, i, k) + _chain_brute(d, k + 1, j) + d[i - 1] * d[k] * d[j] for k in range(i, j))


for _ in range(200):
    _n = chk.randint(1, 7)
    _d = [chk.randint(1, 20) for _ in range(_n + 1)]
    assert sol_chain(f'{_n}\n{fmt(_d)}\n') == str(_chain_brute(_d, 1, _n))

add('dp2-c-matrix-chain', 'Matrix chain', T, 'interval-dp', 1600, ['dp', 'interval dp'],
    '<p>Matrix i has size d<sub>i−1</sub> × d<sub>i</sub>. Multiplying a p × q matrix by a q × r one costs p·q·r. Bracket the product M<sub>1</sub>·M<sub>2</sub>·…·M<sub>n</sub> to make the total cost as small as possible, and print that cost.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 200). The second holds n + 1 integers d<sub>0</sub> … d<sub>n</sub> (1 ≤ d<sub>i</sub> ≤ 100).</p>',
    '<p>The smallest total cost (it fits in 64 bits).</p>', sol_chain,
    samples=['4\n40 20 30 10 30\n', '3\n10 30 5 60\n'],
    edge=['1\n5 7\n', '2\n1 2 3\n', '6\n5 10 3 12 5 50 6\n'],
    rand=lambda: (lambda n: f'{n}\n{fmt([random.randint(1, 100) for _ in range(n + 1)])}\n')(random.randint(1, 60)), n_rand=8,
    large=lambda: f'200\n{fmt([random.randint(1, 100) for _ in range(201)])}\n', viz='dp2-matrix-chain')


def sol_piles(s):
    v = ints(s)
    n, a = v[0], v[1:]
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    C = [[0] * n for _ in range(n)]
    for ln in range(2, n + 1):
        for i in range(0, n - ln + 1):
            j = i + ln - 1
            Ci = C[i]
            Ci[j] = min(Ci[k] + C[k + 1][j] for k in range(i, j)) + pre[j + 1] - pre[i]
    return str(C[0][n - 1])


def _piles_brute(a):
    if len(a) == 1:
        return 0
    return min(a[i] + a[i + 1] + _piles_brute(a[:i] + [a[i] + a[i + 1]] + a[i + 2:]) for i in range(len(a) - 1))


for _ in range(150):
    _a = [chk.randint(1, 20) for _ in range(chk.randint(1, 7))]
    assert sol_piles(arr_input(_a)) == str(_piles_brute(_a))

add('dp2-c-merge-piles', 'Merge neighbouring piles', T, 'interval-dp', 1600, ['dp', 'interval dp'],
    '<p>n piles of stones stand in a row. A move merges two neighbouring piles into one and costs the number of stones in the new pile. Merge everything into one pile as cheaply as possible and print the cost.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 300). The second holds the pile sizes (1 ≤ a<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>The smallest total cost.</p>', sol_piles,
    samples=['4\n4 1 3 2\n', '3\n1 2 3\n'],
    edge=['1\n7\n', '2\n1000000 1000000\n', '5\n1 1 1 1 1\n'],
    rand=lambda: arr_input([random.randint(1, 100) for _ in range(random.randint(1, 80))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10 ** 6) for _ in range(300)]), viz='dp2-merge-piles')


def sol_burst(s):
    v = ints(s)
    n, a = v[0], [1] + v[1:] + [1]
    B = [[0] * (n + 2) for _ in range(n + 2)]
    for ln in range(1, n + 1):
        for i in range(1, n - ln + 2):
            j = i + ln - 1
            w = a[i - 1] * a[j + 1]
            Bi = B[i]
            Bi[j] = max(Bi[k - 1] + w * a[k] + B[k + 1][j] for k in range(i, j + 1))
    return str(B[1][n])


def _burst_brute(a):
    best = 0
    for order in permutations(range(len(a))):
        alive = list(range(len(a)))
        tot = 0
        for b in order:
            p = alive.index(b)
            l = a[alive[p - 1]] if p else 1
            r = a[alive[p + 1]] if p + 1 < len(alive) else 1
            tot += l * a[b] * r
            alive.pop(p)
        best = max(best, tot)
    return best


for _ in range(100):
    _a = [chk.randint(0, 9) for _ in range(chk.randint(1, 6))]
    assert sol_burst(arr_input(_a)) == str(_burst_brute(_a))

add('dp2-c-burst', 'Burst the balloons', T, 'interval-dp', 1900, ['dp', 'interval dp'],
    '<p>Balloons with numbers a<sub>1</sub> … a<sub>n</sub> stand in a row. Bursting balloon i earns left · a<sub>i</sub> · right, where left and right are the numbers of its current neighbours (a missing neighbour counts as 1). Then its neighbours become adjacent. Burst them all and print the most you can earn.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 200). The second holds a<sub>1</sub> … a<sub>n</sub> (0 ≤ a<sub>i</sub> ≤ 100).</p>',
    '<p>The largest total.</p>', sol_burst,
    samples=['4\n3 1 5 8\n', '2\n1 5\n'],
    edge=['1\n7\n', '3\n0 0 0\n', '3\n100 100 100\n'],
    rand=lambda: arr_input([random.randint(0, 100) for _ in range(random.randint(1, 60))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 100) for _ in range(200)]), viz='dp2-burst')


def sol_cut_stick(s):
    v = ints(s)
    L, m, cuts = v[0], v[1], sorted(v[2:])
    p = [0] + cuts + [L]
    k = len(p)
    C = [[0] * k for _ in range(k)]
    for ln in range(2, k):
        for i in range(0, k - ln):
            j = i + ln
            Ci = C[i]
            Ci[j] = min(Ci[x] + C[x][j] for x in range(i + 1, j)) + p[j] - p[i]
    return str(C[0][k - 1])


def _stick_brute(L, cuts):
    best = None
    for order in permutations(cuts):
        pts = [0, L]
        tot = 0
        for c in order:
            lo = max(x for x in pts if x < c)
            hi = min(x for x in pts if x > c)
            tot += hi - lo
            pts.append(c)
        best = tot if best is None else min(best, tot)
    return best


for _ in range(150):
    _L = chk.randint(2, 30)
    _c = chk.sample(range(1, _L), chk.randint(1, min(6, _L - 1)))
    assert sol_cut_stick(f'{_L} {len(_c)}\n{fmt(_c)}\n') == str(_stick_brute(_L, _c))


def rand_stick(L, m):
    c = random.sample(range(1, L), m)
    return f'{L} {m}\n{fmt(c)}\n'


add('dp2-c-cut-stick', 'Cutting a stick', T, 'interval-dp', 1700, ['dp', 'interval dp'],
    '<p>A stick of length L must be cut at m marked points, in any order you like. Each cut costs the length of the piece being cut. Print the cheapest total cost.</p>',
    '<p>The first line holds L and m (2 ≤ L ≤ 10<sup>6</sup>, 1 ≤ m ≤ min(100, L − 1)). The second holds the m different cut points, each between 1 and L − 1, in any order.</p>',
    '<p>The smallest total cost.</p>', sol_cut_stick,
    samples=['7 4\n1 3 4 5\n', '9 5\n5 6 1 4 2\n'],
    edge=['2 1\n1\n', '10 1\n3\n', '6 5\n1 2 3 4 5\n'],
    rand=lambda: (lambda L: rand_stick(L, random.randint(1, min(30, L - 1))))(random.randint(2, 1000)), n_rand=8,
    large=lambda: rand_stick(10 ** 6, 100))


def sol_printer(s):
    t = s.strip()
    u = []
    for c in t:
        if not u or u[-1] != c:
            u.append(c)
    n = len(u)
    D = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        D[i][i] = 1
        for j in range(i + 1, n):
            best = D[i][j - 1] + 1
            cj = u[j]
            for k in range(i, j):
                if u[k] == cj:
                    v = D[i][k] + (D[k + 1][j - 1] if k + 1 <= j - 1 else 0)
                    if v < best:
                        best = v
            D[i][j] = best
    return str(D[0][n - 1])


def _printer_brute(t):
    n = len(t)
    alpha = sorted(set(t))
    start = ('.',) * n
    goal = tuple(t)
    seen = {start: 0}
    frontier = [start]
    d = 0
    while True:
        if goal in seen:
            return seen[goal]
        d += 1
        nxt = []
        for st in frontier:
            for l in range(n):
                for r in range(l, n):
                    for c in alpha:
                        y = st[:l] + (c,) * (r - l + 1) + st[r + 1:]
                        if y not in seen:
                            seen[y] = d
                            nxt.append(y)
        frontier = nxt


for _ in range(120):
    _s = cstr(chk.randint(1, 6), 'abc')
    assert sol_printer(_s + '\n') == str(_printer_brute(_s)), _s

add('dp2-c-printer', 'The strange printer', T, 'interval-dp', 2000, ['dp', 'interval dp'],
    '<p>A printer prints one letter over any block of neighbouring positions in one turn, covering what was there. Starting from a blank line, print the fewest turns needed to produce s.</p>',
    STR_IN(100), '<p>One integer.</p>', sol_printer,
    samples=['aaabbb\n', 'aba\n'],
    edge=['a\n', 'abab\n', 'abcabc\n', 'abcba\n'],
    rand=lambda: rstr(random.randint(1, 60), 'abc') + '\n', n_rand=8,
    large=lambda: rstr(100, 'abcd') + '\n')


def sol_triangulation(s):
    v = ints(s)
    n, a = v[0], v[1:]
    D = [[0] * n for _ in range(n)]
    for ln in range(2, n):
        for i in range(0, n - ln):
            j = i + ln
            w = a[i] * a[j]
            Di = D[i]
            Di[j] = min(Di[k] + D[k][j] + w * a[k] for k in range(i + 1, j))
    return str(D[0][n - 1])


def _tri_brute(a):
    if len(a) < 3:
        return 0
    return min(_tri_brute(a[:k + 1]) + _tri_brute(a[k:]) + a[0] * a[k] * a[-1] for k in range(1, len(a) - 1))


for _ in range(150):
    _a = [chk.randint(1, 9) for _ in range(chk.randint(3, 8))]
    assert sol_triangulation(arr_input(_a)) == str(_tri_brute(_a))

add('dp2-c-triangulation', 'Cheapest triangulation', T, 'interval-dp', 1700, ['dp', 'interval dp', 'geometry'],
    '<p>A convex polygon has n corners, numbered in order around it, and corner i carries a number a<sub>i</sub>. Cut it into n − 2 triangles with diagonals that do not cross. A triangle costs the product of its three corners\' numbers. Print the smallest total cost.</p>',
    '<p>The first line holds n (3 ≤ n ≤ 100). The second holds a<sub>1</sub> … a<sub>n</sub> (1 ≤ a<sub>i</sub> ≤ 100).</p>',
    '<p>The smallest total cost.</p>', sol_triangulation,
    samples=['3\n1 2 3\n', '5\n1 3 1 4 1\n'],
    edge=['4\n3 7 4 5\n', '6\n100 1 100 1 100 1\n'],
    rand=lambda: arr_input([random.randint(1, 100) for _ in range(random.randint(3, 50))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 100) for _ in range(100)]))


def sol_obst(s):
    v = ints(s)
    n, f = v[0], v[1:]
    pre = [0]
    for x in f:
        pre.append(pre[-1] + x)
    C = [[0] * (n + 1) for _ in range(n + 1)]  # C[i][j] for keys i..j-1, empty when i == j
    for ln in range(1, n + 1):
        for i in range(0, n - ln + 1):
            j = i + ln
            Ci = C[i]
            Ci[j] = min(Ci[r] + C[r + 1][j] for r in range(i, j)) + pre[j] - pre[i]
    return str(C[0][n])


def _obst_brute(f, depth=1):
    if not f:
        return 0
    return min(f[r] * depth + _obst_brute(f[:r], depth + 1) + _obst_brute(f[r + 1:], depth + 1) for r in range(len(f)))


for _ in range(150):
    _f = [chk.randint(0, 20) for _ in range(chk.randint(1, 7))]
    assert sol_obst(arr_input(_f)) == str(_obst_brute(_f))

add('dp2-c-optimal-bst', 'Optimal search tree', T, 'interval-dp', 1900, ['dp', 'interval dp', 'trees'],
    '<p>n sorted keys are searched for f<sub>1</sub> … f<sub>n</sub> times. A binary search tree on them answers a search for a key at depth d (the root has depth 1) with d comparisons. Build the tree that makes the total number of comparisons smallest, and print that total.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 200). The second holds f<sub>1</sub> … f<sub>n</sub> (0 ≤ f<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>The smallest total number of comparisons.</p>', sol_obst,
    samples=['3\n34 8 50\n', '2\n1 1\n'],
    edge=['1\n5\n', '4\n0 0 0 0\n', '5\n1 2 3 4 5\n'],
    rand=lambda: arr_input([random.randint(0, 1000) for _ in range(random.randint(1, 60))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10 ** 6) for _ in range(200)]))


PAIR = {')': '(', ']': '['}


def sol_brackets(s):
    t = s.strip()
    n = len(t)
    D = [[0] * (n + 1) for _ in range(n + 1)]  # D[i][j] for t[i..j-1]
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n + 1):
            best = 1 + D[i + 1][j]
            c = t[i]
            if c in '([':
                want = ')' if c == '(' else ']'
                for k in range(i + 1, j):
                    if t[k] == want:
                        v = D[i + 1][k] + D[k + 1][j]
                        if v < best:
                            best = v
            D[i][j] = best
    return str(D[0][n])


def _balanced(x):
    st = []
    for c in x:
        if c in '([':
            st.append(c)
        elif not st or st.pop() != PAIR[c]:
            return False
    return not st


for _ in range(200):
    _s = cstr(chk.randint(1, 10), '()[]')
    _keep = max(len(x) for x in subseqs(_s) if _balanced(x))
    assert sol_brackets(_s + '\n') == str(len(_s) - _keep), _s

add('dp2-c-brackets', 'Repair the brackets', T, 'interval-dp', 1800, ['dp', 'interval dp', 'strings'],
    '<p>s is made of the brackets <code>( ) [ ]</code>. Insert as few brackets as possible, anywhere, so that the result is balanced: every bracket is closed by the matching kind, and pairs nest properly. Print that number.</p>',
    '<p>One line: s, made of ( ) [ ], 1 ≤ |s| ≤ 100.</p>', '<p>One integer.</p>', sol_brackets,
    samples=['([)]\n', '(()\n'],
    edge=['(\n', ']\n', '()[]\n', '][\n', '([[]])\n'],
    rand=lambda: rstr(random.randint(1, 60), '()[]') + '\n', n_rand=8,
    large=lambda: rstr(100, '()[]') + '\n')


# ═════════════════════════════ Lesson 5: partition DP ═════════════════════════════


def read_words(s):
    parts = s.split()
    text, k = parts[0], int(parts[1])
    return text, parts[2:2 + k]


def word_ways(text, words, kind):
    ws = set(words)
    lens = sorted({len(w) for w in ws})
    n = len(text)
    if kind == 'can':
        dp = [True] + [False] * n
    elif kind == 'count':
        dp = [1] + [0] * n
    else:
        INF = n + 1
        dp = [0] + [INF] * n
    for j in range(1, n + 1):
        for L in lens:
            if L > j:
                break
            if text[j - L:j] in ws:
                if kind == 'can':
                    if dp[j - L]:
                        dp[j] = True
                        break
                elif kind == 'count':
                    dp[j] = (dp[j] + dp[j - L]) % MOD
                else:
                    if dp[j - L] + 1 < dp[j]:
                        dp[j] = dp[j - L] + 1
    return dp[n]


def _wb_brute(text, words):
    out = []

    def go(i, k):
        if i == len(text):
            out.append(k)
            return
        for w in set(words):
            if text.startswith(w, i):
                go(i + len(w), k + 1)
    go(0, 0)
    return out


def rand_wb(n, nwords, alpha, maxlen):
    words = list({rstr(random.randint(1, maxlen), alpha) for _ in range(nwords)})
    parts = []
    while sum(map(len, parts)) < n:
        parts.append(random.choice(words))
    text = ''.join(parts)
    if random.random() < 0.3:
        k = random.randrange(len(text))
        text = text[:k] + random.choice(alpha) + text[k + 1:]
    return f'{text}\n{len(words)}\n' + ' '.join(words) + '\n'


for _ in range(200):
    _w = list({cstr(chk.randint(1, 3), 'ab') for _ in range(chk.randint(1, 4))})
    _t = cstr(chk.randint(1, 9), 'ab')
    _ways = _wb_brute(_t, _w)
    assert word_ways(_t, _w, 'can') == bool(_ways)
    assert word_ways(_t, _w, 'count') == len(_ways)
    assert word_ways(_t, _w, 'fewest') == (min(_ways) if _ways else len(_t) + 1)

WB_IN = '<p>The first line holds the text s (lowercase letters, 1 ≤ |s| ≤ 5000). The second holds k (1 ≤ k ≤ 200), the third the k different dictionary words (lowercase, each 1 to 20 letters).</p>'


def sol_wb(s):
    t, w = read_words(s)
    return 'YES' if word_ways(t, w, 'can') else 'NO'


add('dp2-c-word-break', 'Word break', T, 'partition-dp', 1300, ['dp', 'strings'],
    '<p>Can the text s be cut into pieces so that every piece is a word of the dictionary? Words may be used any number of times.</p>',
    WB_IN, '<p>YES or NO.</p>', sol_wb,
    samples=['catsandog\n6\ncat cats and sand dog og\n', 'catsandog\n5\ncat cats and sand dog\n'],
    edge=['a\n1\na\n', 'a\n1\nb\n', 'aaab\n3\na aa aab\n', 'aaaaaaaaab\n2\na aa\n'],
    rand=lambda: rand_wb(random.randint(1, 500), random.randint(1, 10), 'ab', 5), n_rand=8,
    large=lambda: ('a' * 4999 + 'b') + '\n20\n' + ' '.join('a' * i for i in range(1, 21)) + '\n', viz='dp2-word-break')


def sol_wcount(s):
    t, w = read_words(s)
    return str(word_ways(t, w, 'count'))


add('dp2-c-word-count', 'Count the sentences', T, 'partition-dp', 1400, ['dp', 'strings', 'counting'],
    '<p>In how many ways can s be cut into dictionary words? Two ways differ when the cut points differ.</p>' + MOD_NOTE,
    WB_IN, '<p>The number of ways modulo 10<sup>9</sup> + 7.</p>', sol_wcount,
    samples=['catsanddog\n5\ncat cats and sand dog\n', 'pineapplepenapple\n5\napple pen applepen pine pineapple\n'],
    edge=['a\n1\nb\n', 'aaaa\n2\na aa\n', 'ab\n3\na b ab\n'],
    rand=lambda: rand_wb(random.randint(1, 500), random.randint(1, 10), 'ab', 4), n_rand=8,
    large=lambda: 'a' * 5000 + '\n20\n' + ' '.join('a' * i for i in range(1, 21)) + '\n')


def sol_wfewest(s):
    t, w = read_words(s)
    v = word_ways(t, w, 'fewest')
    return str(v if v <= len(t) else -1)


add('dp2-c-word-fewest', 'Fewest words', T, 'partition-dp', 1400, ['dp', 'strings'],
    '<p>Cut s into dictionary words using as few words as possible. Print that number, or −1 if s cannot be cut into words at all.</p>',
    WB_IN, '<p>The fewest words, or −1.</p>', sol_wfewest,
    samples=['catsanddog\n5\ncat cats and sand dog\n', 'abc\n2\nab bc\n'],
    edge=['a\n1\na\n', 'aaaa\n2\na aa\n', 'aaab\n3\na aa aab\n'],
    rand=lambda: rand_wb(random.randint(1, 500), random.randint(1, 10), 'ab', 5), n_rand=8,
    large=lambda: 'ab' * 2500 + '\n4\na b ab ba\n')


def sol_painters(s):
    v = ints(s)
    n, k, a = v[0], v[1], v[2:]
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    best = pre[:]  # one painter
    for _ in range(2, k + 1):
        nb = [0] * (n + 1)
        for j in range(1, n + 1):
            pj = pre[j]
            m = best[j]  # last painter paints nothing
            for i in range(j - 1, -1, -1):
                blk = pj - pre[i]
                if blk >= m:
                    break
                v2 = best[i] if best[i] > blk else blk
                if v2 < m:
                    m = v2
            nb[j] = m
        best = nb
    return str(best[n])


def _painters_brute(a, k):
    n = len(a)
    best = sum(a)
    for cuts in range(1, min(k, n) + 1):
        for cs in combinations(range(1, n), cuts - 1):
            b = [0, *cs, n]
            best = min(best, max(sum(a[b[i]:b[i + 1]]) for i in range(len(b) - 1)))
    return best


for _ in range(200):
    _a = [chk.randint(1, 30) for _ in range(chk.randint(1, 8))]
    _k = chk.randint(1, 5)
    assert sol_painters(f'{len(_a)} {_k}\n{fmt(_a)}\n') == str(_painters_brute(_a, _k)), (_a, _k)

add('dp2-c-painters', 'The painters\' partition', T, 'partition-dp', 1600, ['dp', 'binary search'],
    '<p>n boards stand in a row with lengths a<sub>1</sub> … a<sub>n</sub>. k painters work at the same speed, and each paints one block of neighbouring boards (a painter may paint nothing). Painting a length takes that long. Print the shortest time in which all boards can be painted: the smallest possible largest block.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 300, 1 ≤ k ≤ 20). The second holds a<sub>1</sub> … a<sub>n</sub> (1 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer.</p>', sol_painters,
    samples=['4 2\n10 20 30 40\n', '5 3\n5 10 30 20 15\n'],
    edge=['1 1\n7\n', '1 5\n7\n', '3 3\n1 2 3\n', '4 1\n1 1 1 1\n'],
    rand=lambda: (lambda n: f'{n} {random.randint(1, 20)}\n{fmt([random.randint(1, 10 ** 4) for _ in range(n)])}\n')(random.randint(1, 100)), n_rand=8,
    large=lambda: f'300 20\n{fmt([random.randint(1, 10 ** 4) for _ in range(300)])}\n', viz='dp2-painters')


def sol_max_pieces(s):
    v = ints(s)
    n, k, a = v[0], v[1], v[2:]
    best = [0] * (n + 1)
    for j in range(1, n + 1):
        mx = 0
        b = 0
        for L in range(1, min(k, j) + 1):
            x = a[j - L]
            if x > mx:
                mx = x
            c = best[j - L] + mx * L
            if c > b:
                b = c
        best[j] = b
    return str(best[n])


def _max_pieces_brute(a, k):
    n = len(a)
    best = 0
    for mask in range(1 << (n - 1)):
        b = [0] + [i + 1 for i in range(n - 1) if mask >> i & 1] + [n]
        if all(b[i + 1] - b[i] <= k for i in range(len(b) - 1)):
            best = max(best, sum(max(a[b[i]:b[i + 1]]) * (b[i + 1] - b[i]) for i in range(len(b) - 1)))
    return best


for _ in range(200):
    _a = [chk.randint(1, 20) for _ in range(chk.randint(1, 9))]
    _k = chk.randint(1, 4)
    assert sol_max_pieces(f'{len(_a)} {_k}\n{fmt(_a)}\n') == str(_max_pieces_brute(_a, _k))

add('dp2-c-max-pieces', 'Pieces take their maximum', T, 'partition-dp', 1600, ['dp'],
    '<p>Cut the array into blocks of neighbouring elements, each at most k long. Then every element of a block becomes the block\'s largest value. Print the largest possible sum of the array after this.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 20000, 1 ≤ k ≤ 50). The second holds a<sub>1</sub> … a<sub>n</sub> (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>The largest sum (it fits in 64 bits).</p>', sol_max_pieces,
    samples=['7 3\n1 15 7 9 2 5 10\n', '3 1\n4 1 4\n'],
    edge=['1 1\n5\n', '4 4\n1 2 3 4\n', '5 2\n1000000000 1 1000000000 1 1000000000\n'],
    rand=lambda: (lambda n: f'{n} {random.randint(1, 10)}\n{fmt([random.randint(1, 100) for _ in range(n)])}\n')(random.randint(1, 300)), n_rand=8,
    large=lambda: f'20000 50\n{fmt([random.randint(1, 10 ** 9) for _ in range(20000)])}\n')


def sol_pal_changes(s):
    t, k = s.split()
    k = int(k)
    n = len(t)
    cost = [[0] * n for _ in range(n)]
    for ln in range(2, n + 1):
        for i in range(0, n - ln + 1):
            j = i + ln - 1
            cost[i][j] = (cost[i + 1][j - 1] if ln > 2 else 0) + (t[i] != t[j])
    INF = 10 ** 9
    best = [INF] * (n + 1)  # best[j]: first j letters in p pieces
    best[0] = 0
    for p in range(1, k + 1):
        nb = [INF] * (n + 1)
        for j in range(p, n + 1):
            m = INF
            for i in range(p - 1, j):
                if best[i] < INF:
                    v = best[i] + cost[i][j - 1]
                    if v < m:
                        m = v
            nb[j] = m
        best = nb
    return str(best[n])


def _pal_changes_brute(t, k):
    n = len(t)
    best = None
    for cs in combinations(range(1, n), k - 1):
        b = [0, *cs, n]
        tot = 0
        for i in range(k):
            piece = t[b[i]:b[i + 1]]
            tot += sum(piece[x] != piece[-1 - x] for x in range(len(piece) // 2))
        best = tot if best is None else min(best, tot)
    return best


for _ in range(200):
    _s = cstr(chk.randint(1, 9), 'abc')
    _k = chk.randint(1, len(_s))
    assert sol_pal_changes(f'{_s}\n{_k}\n') == str(_pal_changes_brute(_s, _k))

add('dp2-c-pal-changes', 'Palindromes in k pieces', T, 'partition-dp', 1900, ['dp', 'strings'],
    '<p>Cut s into exactly k non-empty pieces, then change as few letters as possible so that every piece is a palindrome. Print the fewest changes.</p>',
    '<p>The first line holds s (lowercase letters, 1 ≤ |s| ≤ 100). The second holds k (1 ≤ k ≤ |s|).</p>',
    '<p>One integer.</p>', sol_pal_changes,
    samples=['abc\n2\n', 'aabbc\n3\n'],
    edge=['a\n1\n', 'abcd\n1\n', 'abcd\n4\n'],
    rand=lambda: (lambda x: f'{x}\n{random.randint(1, len(x))}\n')(rstr(random.randint(1, 60), 'abc')), n_rand=8,
    large=lambda: f'{rstr(100, "abcde")}\n17\n')


def sol_restore(s):
    t, k = s.split()
    k = int(k)
    n = len(t)
    D = len(str(k))
    ways = [0] * (n + 1)
    ways[n] = 1
    for i in range(n - 1, -1, -1):
        if t[i] == '0':
            continue
        tot = 0
        val = 0
        for j in range(i, min(n, i + D)):
            val = val * 10 + ord(t[j]) - 48
            if val > k:
                break
            tot += ways[j + 1]
        ways[i] = tot % MOD
    return str(ways[0])


def _restore_brute(t, k):
    if not t:
        return 1
    if t[0] == '0':
        return 0
    return sum(_restore_brute(t[j:], k) for j in range(1, len(t) + 1) if int(t[:j]) <= k)


for _ in range(300):
    _s = cstr(chk.randint(1, 9), '0112349')
    _k = chk.choice([1, 9, 10, 25, 100, 1000, 999999999])
    assert sol_restore(f'{_s}\n{_k}\n') == str(_restore_brute(_s, _k))

add('dp2-c-restore', 'Lost spaces between numbers', T, 'partition-dp', 1700, ['dp', 'strings', 'counting'],
    '<p>A list of whole numbers, each between 1 and k and written without leading zeros, was printed with no spaces, giving the digits s. In how many ways could the list have looked?</p>' + MOD_NOTE,
    '<p>The first line holds s (digits, 1 ≤ |s| ≤ 10<sup>5</sup>). The second holds k (1 ≤ k ≤ 10<sup>9</sup>).</p>',
    '<p>The number of lists modulo 10<sup>9</sup> + 7.</p>', sol_restore,
    samples=['1000\n10000\n', '1317\n2000\n'],
    edge=['0\n5\n', '1000\n10\n', '1\n1\n', '2020\n30\n'],
    rand=lambda: f'{rstr(random.randint(1, 300), "0111223456789")}\n{random.choice([9, 30, 100, 999, 10 ** 6, 10 ** 9])}\n', n_rand=8,
    large=lambda: '1' * 100000 + '\n1000000000\n')


# ═════════════════════════════ Lesson 6: state machines ═════════════════════════════


def _stock_brute(p, trades=None, fee=0, cooldown=False):
    @lru_cache(maxsize=None)
    def go(d, hold, left, cool):
        if d == len(p):
            return 0
        best = go(d + 1, hold, left, False)
        if hold:
            best = max(best, p[d] - fee + go(d + 1, False, left, cooldown))
        elif not cool and (left is None or left > 0):
            best = max(best, -p[d] + go(d + 1, True, None if left is None else left - 1, False))
        return best
    return go(0, False, trades, False)


PRICES_IN = '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds the prices p<sub>1</sub> … p<sub>n</sub> (0 ≤ p<sub>i</sub> ≤ 10<sup>4</sup>).</p>'


def sol_stock_one(s):
    v = ints(s)
    low, best = 10 ** 9, 0
    for x in v[1:]:
        if x - low > best:
            best = x - low
        if x < low:
            low = x
    return str(best)


def sol_stock_many(s):
    v = ints(s)[1:]
    return str(sum(max(0, v[i] - v[i - 1]) for i in range(1, len(v))))


def sol_stock_cool(s):
    p = ints(s)[1:]
    hold, sold, rest = -p[0], -10 ** 18, 0
    for x in p[1:]:
        hold, sold, rest = max(hold, rest - x), hold + x, max(rest, sold)
    return str(max(sold, rest))


def sol_stock_fee(s):
    v = ints(s)
    n, fee, p = v[0], v[1], v[2:]
    hold, free = -p[0], 0
    for x in p[1:]:
        hold, free = max(hold, free - x), max(free, hold + x - fee)
    return str(free)


def sol_stock_k(s):
    v = ints(s)
    n, k, p = v[0], v[1], v[2:]
    if k >= n // 2:
        return str(sum(max(0, p[i] - p[i - 1]) for i in range(1, n)))
    prev = [0] * n
    for _ in range(k):
        cur = [0] * n
        best_buy = prev[0] - p[0]
        for d in range(1, n):
            c = cur[d - 1]
            sell = p[d] + best_buy
            cur[d] = c if c > sell else sell
            b = prev[d] - p[d]
            if b > best_buy:
                best_buy = b
        prev = cur
    return str(prev[n - 1])


for _ in range(200):
    _p = [chk.randint(0, 9) for _ in range(chk.randint(1, 9))]
    _n = len(_p)
    assert sol_stock_one(arr_input(_p)) == str(_stock_brute(_p, 1))
    assert sol_stock_many(arr_input(_p)) == str(_stock_brute(_p))
    assert sol_stock_cool(arr_input(_p)) == str(_stock_brute(_p, cooldown=True))
    _f = chk.randint(0, 4)
    assert sol_stock_fee(f'{_n} {_f}\n{fmt(_p)}\n') == str(_stock_brute(_p, fee=_f))
    _k = chk.randint(0, 5)
    assert sol_stock_k(f'{_n} {_k}\n{fmt(_p)}\n') == str(_stock_brute(_p, _k)), (_p, _k)

rand_prices = lambda n, hi=10 ** 4: [random.randint(0, hi) for _ in range(n)]
walk_prices = lambda n: [max(0, min(10 ** 4, 5000 + int(3000 * __import__('math').sin(i / 50)) + random.randint(-300, 300))) for i in range(n)]

add('dp2-c-stock-one', 'Buy once, sell once', T, 'stock-state-machine', 1000, ['dp', 'greedy'],
    '<p>p<sub>i</sub> is a share\'s price on day i. Buy one share on some day and sell it on a later day. Print the largest profit, or 0 if no trade makes money.</p>',
    PRICES_IN, '<p>One integer.</p>', sol_stock_one,
    samples=['6\n7 1 5 3 6 4\n', '5\n7 6 4 3 1\n'],
    edge=['1\n5\n', '2\n1 2\n', '2\n2 1\n'],
    rand=lambda: arr_input(rand_prices(random.randint(1, 1000))), n_rand=8,
    large=lambda: arr_input(walk_prices(100000)), viz='dp2-stock-one')

add('dp2-c-stock-many', 'Trade as often as you like', T, 'stock-state-machine', 1100, ['dp', 'greedy'],
    '<p>You may hold at most one share at a time but may trade any number of times (buy, later sell, later buy again; selling and buying again on the same day is fine). Print the largest total profit.</p>',
    PRICES_IN, '<p>One integer.</p>', sol_stock_many,
    samples=['6\n7 1 5 3 6 4\n', '5\n1 2 3 4 5\n'],
    edge=['1\n5\n', '5\n5 4 3 2 1\n', '4\n1 9 1 9\n'],
    rand=lambda: arr_input(rand_prices(random.randint(1, 1000))), n_rand=8,
    large=lambda: arr_input(walk_prices(100000)))

add('dp2-c-stock-cooldown', 'Trading with a rest day', T, 'stock-state-machine', 1500, ['dp', 'state machine'],
    '<p>Trade any number of times, one share at a time, but after selling you must wait one full day before buying again. Print the largest total profit.</p>',
    PRICES_IN, '<p>One integer.</p>', sol_stock_cool,
    samples=['5\n1 2 3 0 2\n', '1\n1\n'],
    edge=['2\n1 5\n', '4\n1 4 2 7\n', '6\n3 3 5 0 0 3\n'],
    rand=lambda: arr_input(rand_prices(random.randint(1, 1000), 100)), n_rand=8,
    large=lambda: arr_input(walk_prices(100000)), viz='dp2-stock-cooldown')

add('dp2-c-stock-fee', 'Trading with a fee', T, 'stock-state-machine', 1500, ['dp', 'state machine'],
    '<p>Trade any number of times, one share at a time. Every sale costs a fee f. Print the largest total profit.</p>',
    '<p>The first line holds n and f (1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ f ≤ 10<sup>4</sup>). The second holds the prices (0 ≤ p<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer.</p>', sol_stock_fee,
    samples=['6 2\n1 3 2 8 4 9\n', '6 3\n1 3 7 5 10 3\n'],
    edge=['1 0\n5\n', '2 10\n1 5\n', '4 0\n1 9 1 9\n'],
    rand=lambda: (lambda p: f'{len(p)} {random.randint(0, 30)}\n{fmt(p)}\n')(rand_prices(random.randint(1, 1000), 100)), n_rand=8,
    large=lambda: (lambda p: f'{len(p)} 250\n{fmt(p)}\n')(walk_prices(100000)))

add('dp2-c-stock-k', 'At most k trades', T, 'stock-state-machine', 1800, ['dp', 'state machine'],
    '<p>Make at most k trades (a trade is one buy and one later sale), holding at most one share at a time. Print the largest total profit.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 1000, 0 ≤ k ≤ 100). The second holds the prices (0 ≤ p<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer.</p>', sol_stock_k,
    samples=['8 2\n3 3 5 0 0 3 1 4\n', '3 2\n2 4 1\n'],
    edge=['1 1\n5\n', '5 0\n1 2 3 4 5\n', '6 100\n1 5 1 5 1 5\n', '6 1\n1 5 1 5 1 5\n'],
    rand=lambda: (lambda p: f'{len(p)} {random.randint(0, 10)}\n{fmt(p)}\n')(rand_prices(random.randint(1, 300), 100)), n_rand=8,
    large=lambda: f'1000 100\n{fmt(rand_prices(1000))}\n', viz='dp2-stock-k')


def sol_paint(s):
    v = ints(s)
    n = v[0]
    a, b, c = v[1], v[2], v[3]
    for i in range(1, n):
        x, y, z = v[1 + 3 * i: 4 + 3 * i]
        a, b, c = x + min(b, c), y + min(a, c), z + min(a, b)
    return str(min(a, b, c))


for _ in range(200):
    _n = chk.randint(1, 7)
    _c = [[chk.randint(1, 20) for _ in range(3)] for _ in range(_n)]
    _best = min(sum(_c[i][col[i]] for i in range(_n)) for col in product(range(3), repeat=_n) if all(col[i] != col[i + 1] for i in range(_n - 1)))
    assert sol_paint(f'{_n}\n' + '\n'.join(map(fmt, _c)) + '\n') == str(_best)


def rand_paint(n, hi):
    return f'{n}\n' + '\n'.join(fmt([random.randint(1, hi) for _ in range(3)]) for _ in range(n)) + '\n'


add('dp2-c-paint-houses', 'Paint the street', T, 'stock-state-machine', 1200, ['dp', 'state machine'],
    '<p>n houses stand in a row. Painting house i red, green or blue costs r<sub>i</sub>, g<sub>i</sub> or b<sub>i</sub>. Neighbouring houses must get different colours. Print the cheapest total.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 5·10<sup>4</sup>). Each of the next n lines holds r<sub>i</sub> g<sub>i</sub> b<sub>i</sub> (1 ≤ each ≤ 10<sup>4</sup>).</p>',
    '<p>One integer.</p>', sol_paint,
    samples=['3\n17 2 17\n16 16 5\n14 3 19\n', '1\n7 6 2\n'],
    edge=['2\n1 100 100\n1 100 100\n', '2\n5 5 5\n5 5 5\n'],
    rand=lambda: rand_paint(random.randint(1, 500), 100), n_rand=8,
    large=lambda: rand_paint(50000, 1000))


def sol_attendance(s):
    n = ints(s)[0]
    # state: (absences 0/1, trailing lates 0/1/2)
    st = [1, 0, 0, 0, 0, 0]
    for _ in range(n):
        a0 = st[0] + st[1] + st[2]
        a1 = st[3] + st[4] + st[5]
        st = [a0 % MOD, st[0], st[1], (a0 + a1) % MOD, st[3], st[4]]
    return str(sum(st) % MOD)


for _n in range(0, 9):
    _cnt = sum(1 for w in product('PAL', repeat=_n) if w.count('A') < 2 and 'LLL' not in ''.join(w))
    assert sol_attendance(f'{_n}\n') == str(_cnt), _n

add('dp2-c-attendance', 'A good attendance record', T, 'stock-state-machine', 1700, ['dp', 'state machine', 'counting'],
    '<p>An attendance record of n days writes P (present), A (absent) or L (late) for each day. It is good when it has fewer than 2 A in total and never 3 L in a row. How many good records of length n are there?</p>' + MOD_NOTE,
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>', '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_attendance,
    samples=['2\n', '1\n'],
    edge=['3\n', '4\n', '1000000\n'],
    rand=lambda: f'{random.randint(1, 10 ** 5)}\n', n_rand=7)


# ═════════════════════════════ Lesson 7: game DP ═════════════════════════════


def win_table(moves, n):
    W = [False] * (n + 1)
    for x in range(1, n + 1):
        for m in moves:
            if m <= x and not W[x - m]:
                W[x] = True
                break
    return W


def sol_takeaway(s):
    v = ints(s)
    m = v[0]
    moves = v[1:1 + m]
    q = v[1 + m]
    qs = v[2 + m:2 + m + q]
    W = win_table(moves, max(qs))
    return '\n'.join('First' if W[x] else 'Second' for x in qs)


@lru_cache(maxsize=None)
def _mover_wins(moves, x):
    return any(not _mover_wins(moves, x - m) for m in moves if m <= x)


for _ in range(100):
    _mv = tuple(sorted(chk.sample(range(1, 7), chk.randint(1, 3))))
    _qs = [chk.randint(1, 30) for _ in range(5)]
    _inp = f'{len(_mv)}\n{fmt(_mv)}\n{len(_qs)}\n{fmt(_qs)}\n'
    assert sol_takeaway(_inp) == '\n'.join('First' if _mover_wins(_mv, x) else 'Second' for x in _qs)


def rand_takeaway(q, nmax):
    mv = sorted(random.sample(range(1, 20), random.randint(1, 5)))
    qs = [random.randint(1, nmax) for _ in range(q)]
    return f'{len(mv)}\n{fmt(mv)}\n{q}\n{fmt(qs)}\n'


add('dp2-c-take-away', 'Take-away game', T, 'game-dp', 1300, ['dp', 'games'],
    '<p>A pile has x stones. Two players move in turn; a move removes exactly m stones for some m in the set S (if the pile has at least m). The player who cannot move loses. For each starting pile, print who wins with perfect play.</p>',
    '<p>The first line holds |S| (1 ≤ |S| ≤ 10), the second the distinct moves (1 ≤ m ≤ 100). Then q (1 ≤ q ≤ 10<sup>5</sup>), and q pile sizes (1 ≤ x ≤ 10<sup>5</sup>).</p>',
    '<p>For each pile, First or Second, one per line.</p>', sol_takeaway,
    samples=['3\n1 3 4\n4\n9 7 8 2\n', '2\n1 2\n3\n3 4 6\n'],
    edge=['1\n1\n2\n1 2\n', '1\n5\n3\n1 4 5\n'],
    rand=lambda: rand_takeaway(random.randint(1, 50), 1000), n_rand=8,
    large=lambda: rand_takeaway(40000, 100000), viz='dp2-win-lose')


def grundy_table(moves, n):
    g = [0] * (n + 1)
    for x in range(1, n + 1):
        seen = {g[x - m] for m in moves if m <= x}
        v = 0
        while v in seen:
            v += 1
        g[x] = v
    return g


def sol_grundy_piles(s):
    v = ints(s)
    m = v[0]
    moves = v[1:1 + m]
    k = v[1 + m]
    piles = v[2 + m:2 + m + k]
    g = grundy_table(moves, max(piles))
    x = 0
    for p in piles:
        x ^= g[p]
    return 'First' if x else 'Second'


@lru_cache(maxsize=None)
def _multi_wins(moves, piles):
    for i, p in enumerate(piles):
        for m in moves:
            if m <= p:
                nxt = tuple(sorted(piles[:i] + (p - m,) + piles[i + 1:]))
                if not _multi_wins(moves, nxt):
                    return True
    return False


for _ in range(150):
    _mv = tuple(sorted(chk.sample(range(1, 6), chk.randint(1, 3))))
    _pl = tuple(sorted(chk.randint(1, 9) for _ in range(chk.randint(1, 3))))
    _inp = f'{len(_mv)}\n{fmt(_mv)}\n{len(_pl)}\n{fmt(_pl)}\n'
    assert sol_grundy_piles(_inp) == ('First' if _multi_wins(_mv, _pl) else 'Second'), (_mv, _pl)


def rand_grundy(k, pmax):
    mv = sorted(random.sample(range(1, 12), random.randint(1, 4)))
    piles = [random.randint(1, pmax) for _ in range(k)]
    return f'{len(mv)}\n{fmt(mv)}\n{k}\n{fmt(piles)}\n'


add('dp2-c-grundy-piles', 'Many piles at once', T, 'game-dp', 1800, ['dp', 'games', 'grundy'],
    '<p>Now there are k piles. A move picks one pile and removes exactly m stones from it, for some m in S. The player who cannot move loses. Who wins with perfect play?</p>',
    '<p>The first line holds |S| (1 ≤ |S| ≤ 10), the second the distinct moves (1 ≤ m ≤ 100). Then k (1 ≤ k ≤ 10<sup>5</sup>) and the k pile sizes (1 ≤ size ≤ 10<sup>5</sup>).</p>',
    '<p>First or Second.</p>', sol_grundy_piles,
    samples=['2\n1 2\n2\n4 5\n', '3\n1 3 4\n3\n2 7 9\n'],
    edge=['1\n1\n1\n1\n', '1\n1\n2\n3 3\n', '1\n2\n2\n1 1\n'],
    rand=lambda: rand_grundy(random.randint(1, 20), 300), n_rand=8,
    large=lambda: rand_grundy(80000, 100000), viz='dp2-grundy')


def sol_take_ends(s):
    v = ints(s)
    n, a = v[0], v[1:]
    diff = a[:]  # diff over length 1, indexed by i
    for ln in range(2, n + 1):
        nd = [0] * (n - ln + 1)
        for i in range(n - ln + 1):
            j = i + ln - 1
            l = a[i] - diff[i + 1]
            r = a[j] - diff[i]
            nd[i] = l if l > r else r
        diff = nd
    return str((sum(a) + diff[0]) // 2)


@lru_cache(maxsize=None)
def _ends_best(a):
    if not a:
        return 0
    return max(a[0] + sum(a[1:]) - _ends_best(a[1:]), a[-1] + sum(a[:-1]) - _ends_best(a[:-1]))


for _ in range(200):
    _a = tuple(chk.randint(1, 30) for _ in range(chk.randint(1, 9)))
    assert sol_take_ends(arr_input(list(_a))) == str(_ends_best(_a))

add('dp2-c-take-ends', 'Coins at the ends', T, 'game-dp', 1500, ['dp', 'games', 'interval dp'],
    '<p>Coins with values a<sub>1</sub> … a<sub>n</sub> lie in a row. Two players take turns; each turn takes the coin at the left end or at the right end. Both play to collect as much as possible. How much does the first player collect?</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2000). The second holds a<sub>1</sub> … a<sub>n</sub> (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>The first player\'s total (it fits in 64 bits).</p>', sol_take_ends,
    samples=['4\n8 15 3 7\n', '3\n1 5 2\n'],
    edge=['1\n9\n', '2\n1 1000000000\n', '4\n3 9 1 2\n'],
    rand=lambda: arr_input([random.randint(1, 1000) for _ in range(random.randint(1, 300))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10 ** 9) for _ in range(2000)]), viz='dp2-take-ends')


def sol_stone_three(s):
    v = ints(s)
    n, a = v[0], v[1:]
    best = [0] * (n + 4)
    for i in range(n - 1, -1, -1):
        tot = 0
        b = -10 ** 18
        for k in range(3):
            if i + k >= n:
                break
            tot += a[i + k]
            c = tot - best[i + k + 1]
            if c > b:
                b = c
        best[i] = b
    d = best[0]
    return 'First' if d > 0 else 'Second' if d < 0 else 'Tie'


@lru_cache(maxsize=None)
def _three_diff(a):
    if not a:
        return 0
    return max(sum(a[:k]) - _three_diff(a[k:]) for k in range(1, min(3, len(a)) + 1))


for _ in range(300):
    _a = tuple(chk.randint(-5, 5) for _ in range(chk.randint(1, 9)))
    _d = _three_diff(_a)
    assert sol_stone_three(arr_input(list(_a))) == ('First' if _d > 0 else 'Second' if _d < 0 else 'Tie')

add('dp2-c-stone-three', 'Take one, two or three', T, 'game-dp', 1600, ['dp', 'games'],
    '<p>Stones with values (possibly negative) lie in a row. Players take turns; each turn takes 1, 2 or 3 stones from the front of the row and adds their values to their score. When the row is empty, the higher score wins. Who wins with perfect play, or is it a tie?</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds the values (−1000 ≤ v<sub>i</sub> ≤ 1000).</p>',
    '<p>First, Second or Tie.</p>', sol_stone_three,
    samples=['4\n1 2 3 7\n', '4\n1 2 3 -9\n'],
    edge=['1\n0\n', '1\n-5\n', '4\n1 2 3 6\n'],
    rand=lambda: arr_input([random.randint(-20, 20) for _ in range(random.randint(1, 300))]), n_rand=8,
    large=lambda: arr_input([random.randint(-1000, 1000) for _ in range(100000)]))


def grundy_split_table(n):
    g = [0] * (n + 1)
    for x in range(3, n + 1):
        seen = set()
        for a in range(1, (x + 1) // 2):
            seen.add(g[a] ^ g[x - a])
        v = 0
        while v in seen:
            v += 1
        g[x] = v
    return g


def sol_grundy_split(s):
    v = ints(s)
    k, piles = v[0], v[1:]
    g = grundy_split_table(max(piles))
    x = 0
    for p in piles:
        x ^= g[p]
    return 'First' if x else 'Second'


@lru_cache(maxsize=None)
def _split_wins(piles):
    for i, p in enumerate(piles):
        for a in range(1, (p + 1) // 2):
            nxt = tuple(sorted(piles[:i] + piles[i + 1:] + (a, p - a)))
            if not _split_wins(nxt):
                return True
    return False


for _ in range(150):
    _pl = tuple(sorted(chk.randint(1, 10) for _ in range(chk.randint(1, 3))))
    assert sol_grundy_split(f'{len(_pl)}\n{fmt(_pl)}\n') == ('First' if _split_wins(_pl) else 'Second'), _pl

add('dp2-c-grundy-split', 'Split the piles', T, 'game-dp', 2000, ['dp', 'games', 'grundy'],
    '<p>There are k piles of stones. A move picks one pile and splits it into two non-empty piles of <b>different</b> sizes (so piles of 1 or 2 stones can never be split). The player who cannot move loses. Who wins with perfect play?</p>',
    '<p>The first line holds k (1 ≤ k ≤ 10<sup>5</sup>). The second holds the pile sizes (1 ≤ size ≤ 1000).</p>',
    '<p>First or Second.</p>', sol_grundy_split,
    samples=['1\n3\n', '2\n3 3\n'],
    edge=['1\n1\n', '1\n2\n', '3\n1 2 4\n', '1\n1000\n'],
    rand=lambda: (lambda k: f'{k}\n{fmt([random.randint(1, 200) for _ in range(k)])}\n')(random.randint(1, 20)), n_rand=8,
    large=lambda: f'100000\n{fmt([random.randint(1, 1000) for _ in range(100000)])}\n')
