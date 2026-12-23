"""String algorithms — judged problems.

Reference solutions are written for obvious correctness first; where a
brute force would be too slow for the large test, the efficient reference is
cross-checked against a brute force on small random inputs (the asserts at
the bottom of each helper section).
"""
import random
from collections import deque
from lib import *  # noqa: F401,F403

T = 'string-algorithms'
ABC = 'abcdefghijklmnopqrstuvwxyz'


def rs(n, abc='ab'):
    return ''.join(random.choice(abc) for _ in range(n))


def periodic(n, k, abc='ab', noise=0):
    """A string with period k (plus a few random changes): lots of repeats."""
    base = rs(k, abc)
    s = list((base * (n // k + 1))[:n])
    for _ in range(noise):
        s[random.randrange(n)] = random.choice(abc)
    return ''.join(s)


# ───────────────────────── shared helpers ─────────────────────────

def prefix_function(s):
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def z_function(s):
    n = len(s)
    z = [0] * n
    if n:
        z[0] = n
    l = r = 0
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z


def suffix_array(s):
    n = len(s)
    rank = [ord(c) for c in s]
    sa = list(range(n))
    k = 1
    while True:
        key = [rank[i] * (n + 300) + (rank[i + k] + 1 if i + k < n else 0) for i in range(n)]
        sa.sort(key=key.__getitem__)
        new = [0] * n
        for a in range(1, n):
            new[sa[a]] = new[sa[a - 1]] + (key[sa[a - 1]] != key[sa[a]])
        rank = new
        if n == 0 or rank[sa[-1]] == n - 1:
            return sa
        k *= 2


def lcp_array(s, sa):
    n = len(s)
    rank = [0] * n
    for r, i in enumerate(sa):
        rank[i] = r
    lcp = [0] * n
    h = 0
    for i in range(n):
        if rank[i] == 0:
            h = 0
            continue
        j = sa[rank[i] - 1]
        while i + h < n and j + h < n and s[i + h] == s[j + h]:
            h += 1
        lcp[rank[i]] = h
        if h:
            h -= 1
    return lcp


MOD61 = (1 << 61) - 1
BASE61 = 911382323


class Hasher:
    def __init__(self, s):
        n = len(s)
        self.h = [0] * (n + 1)
        self.p = [1] * (n + 1)
        for i, c in enumerate(s):
            self.h[i + 1] = (self.h[i] * BASE61 + ord(c)) % MOD61
            self.p[i + 1] = self.p[i] * BASE61 % MOD61

    def get(self, l, r):  # s[l:r]
        return (self.h[r] - self.h[l] * self.p[r - l]) % MOD61


def manacher_odd_even(s):
    """d[i] on '#'-joined string: the length (in s) of the longest palindrome centred there."""
    t = '#' + '#'.join(s) + '#'
    m = len(t)
    d = [0] * m
    l, r = 0, -1
    for i in range(m):
        k = 0 if i > r else min(d[l + r - i], r - i)
        while i - k - 1 >= 0 and i + k + 1 < m and t[i - k - 1] == t[i + k + 1]:
            k += 1
        d[i] = k
        if i + k > r:
            l, r = i - k, i + k
    return d


# cross-checks of the helpers against brute force
for _ in range(300):
    s = rs(random.randint(1, 12), random.choice(['ab', 'abc']))
    n = len(s)
    assert prefix_function(s) == [max([k for k in range(i + 1) if s[:k] == s[i - k + 1:i + 1]]) for i in range(n)]
    assert z_function(s) == [n] + [next(k for k in range(n - i, -1, -1) if s[:k] == s[i:i + k]) for i in range(1, n)]
    sa = suffix_array(s)
    assert sa == sorted(range(n), key=lambda i: s[i:])
    lc = lcp_array(s, sa)
    for r in range(1, n):
        a, b = s[sa[r - 1]:], s[sa[r]:]
        k = 0
        while k < min(len(a), len(b)) and a[k] == b[k]:
            k += 1
        assert lc[r] == k


# ───────────────────────── KMP ─────────────────────────

def two_lines(a, b):
    return f'{a}\n{b}\n'


def sol_find_all(inp):
    t, p = inp.split('\n')[:2]
    t, p = t.strip(), p.strip()
    pi = prefix_function(p + '#' + t)
    m = len(p)
    pos = [i - 2 * m for i in range(len(pi)) if pi[i] == m]
    return f'{len(pos)}\n{fmt(pos)}'


add('sal-c-find-all', 'Find every occurrence', T, 'kmp', 1000, ['strings', 'kmp'],
    '<p>Given a text <code>T</code> and a pattern <code>P</code>, find every position where <code>P</code> occurs in <code>T</code>. '
    'Occurrences may overlap: in <code>aaaa</code> the pattern <code>aa</code> occurs at 0, 1 and 2.</p>'
    '<p>Comparing the pattern at every position is too slow here: the text and pattern can both be long.</p>',
    '<p>Line 1: the text <code>T</code>. Line 2: the pattern <code>P</code>. Both are lowercase letters, '
    '1 ≤ |P| ≤ |T| ≤ 2·10<sup>5</sup>.</p>',
    '<p>Line 1: the number of occurrences. Line 2: their starting positions (0-based) in increasing order, separated by spaces (an empty line if there are none).</p>',
    sol_find_all,
    samples=[two_lines('abababa', 'aba'), two_lines('hello', 'xyz')],
    edge=[two_lines('a', 'a'), two_lines('aaaa', 'aa'), two_lines('ab', 'b'), two_lines('abcabcabd', 'abcabd'),
          two_lines('aaaaaaaaab', 'aaab')],
    rand=lambda: (lambda t: two_lines(t, t[random.randint(0, len(t) // 2):][:random.randint(1, 6)]))(periodic(random.randint(20, 2000), random.randint(1, 5), noise=random.randint(0, 5))),
    n_rand=7,
    large=lambda: two_lines('a' * 199999 + 'b', 'a' * 4000 + 'b'),
    viz='sal-kmp')


def sol_rotation(inp):
    a, b = inp.split('\n')[1:3]
    a, b = a.strip(), b.strip()
    pi = prefix_function(b + '#' + a + a)
    m = len(b)
    for i in range(len(pi)):
        if pi[i] == m:
            k = i - 2 * m
            return str(k) if k < len(a) else '-1'
    return '-1'


def rot_case():
    n = random.randint(1, 60)
    a = periodic(n, random.randint(1, 4), noise=random.randint(0, 2))
    if random.random() < 0.7:
        k = random.randrange(n)
        b = a[k:] + a[:k]
    else:
        b = list(a)
        b[random.randrange(n)] = random.choice('ab')
        b = ''.join(b)
    return f'{n}\n{a}\n{b}\n'


add('sal-c-rotation', 'Is it a rotation?', T, 'kmp', 1100, ['strings', 'kmp'],
    '<p>Rotating a string left by <code>k</code> moves its first <code>k</code> letters to the end: rotating <code>abcde</code> left by 2 gives <code>cdeab</code>.</p>'
    '<p>Given two strings <code>A</code> and <code>B</code> of the same length, print the <b>smallest</b> <code>k</code> (0 ≤ k &lt; n) such that rotating <code>A</code> left by <code>k</code> gives <code>B</code>, or <code>-1</code> if no rotation does.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 10<sup>5</sup>). Lines 2 and 3: the strings A and B, each of n lowercase letters.</p>',
    '<p>The smallest k, or -1.</p>',
    sol_rotation,
    samples=['5\nabcde\ncdeab\n', '4\nabab\nbaba\n', '3\nabc\nacb\n'],
    edge=['1\na\na\n', '1\na\nb\n', '6\naaaaaa\naaaaaa\n', '4\nabab\nabab\n', '6\naabaab\nbaabaa\n'],
    rand=rot_case, n_rand=8,
    large=lambda: (lambda a: f'{len(a)}\n{a}\n{a[77777:] + a[:77777]}\n')('a' * 99999 + 'b'))


def sol_prefix_function(inp):
    s = inp.split()[0]
    return fmt(prefix_function(s))


add('sal-c-prefix-function', 'Compute the prefix function', T, 'kmp', 1100, ['strings', 'kmp'],
    '<p>For a string <code>s</code>, <code>π[i]</code> is the length of the longest proper prefix of <code>s[0..i]</code> that is also a suffix of it. '
    'For <code>aabaaab</code> the answer is <code>0 1 0 1 2 2 3</code>.</p><p>Print π for the given string.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>5</sup> lowercase letters.</p>',
    '<p>|s| integers: π[0] … π[n−1].</p>',
    sol_prefix_function,
    samples=['aabaaab\n', 'abcd\n'],
    edge=['a\n', 'aaaaa\n', 'abababab\n', 'abacaba\n'],
    rand=lambda: periodic(random.randint(5, 1000), random.randint(1, 6), noise=random.randint(0, 4)) + '\n',
    n_rand=7,
    large=lambda: periodic(50000, 7, noise=3) + '\n',
    viz='sal-prefix')


# ───────────────────────── borders and periods ─────────────────────────

def sol_string_power(inp):
    s = inp.split()[0]
    n = len(s)
    p = n - prefix_function(s)[-1]
    return str(n // p if n % p == 0 else 1)


add('sal-c-string-power', 'The highest power', T, 'borders-periods', 1300, ['strings', 'kmp', 'periods'],
    '<p>A string is the k-th power of <code>t</code> if it is <code>t</code> written k times in a row: <code>abcabcabc</code> is <code>abc</code> to the power 3.</p>'
    '<p>Print the largest k such that the given string is the k-th power of some string.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>The largest k.</p>',
    sol_string_power,
    samples=['abcabcabc\n', 'abab\n', 'abcab\n'],
    edge=['a\n', 'aaaaaa\n', 'abaaba\n', 'abababa\n', 'aabaab\n'],
    rand=lambda: (lambda b: (b * random.randint(1, 30))[:None if random.random() < 0.7 else -1] or b)(rs(random.randint(1, 8))) + '\n',
    n_rand=8,
    large=lambda: ('ab' * 3 + 'c') * 30000 + '\n')


def sol_borders(inp):
    s = inp.split()[0]
    pi = prefix_function(s)
    out = []
    b = pi[-1]
    while b:
        out.append(b)
        b = pi[b - 1]
    out.reverse()
    return f'{len(out)}\n{fmt(out)}'


add('sal-c-borders', 'Every border', T, 'borders-periods', 1400, ['strings', 'kmp', 'borders'],
    '<p>A <b>border</b> of a string is a non-empty proper prefix that is also a suffix. <code>abacaba</code> has the borders <code>a</code> and <code>aba</code>.</p>'
    '<p>Print the lengths of all borders of the given string.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>Line 1: the number of borders. Line 2: their lengths in increasing order (an empty line if there are none).</p>',
    sol_borders,
    samples=['abacaba\n', 'abcd\n'],
    edge=['a\n', 'aa\n', 'aaaaa\n', 'abaababaab\n'],
    rand=lambda: periodic(random.randint(3, 1000), random.randint(1, 8), noise=random.randint(0, 2)) + '\n',
    n_rand=8,
    large=lambda: rs(500, 'abc') * 200 + '\n',
    viz='sal-borders')


def sol_periods(inp):
    s = inp.split()[0]
    n = len(s)
    pi = prefix_function(s)
    out = []
    b = pi[-1]
    while b:
        out.append(n - b)
        b = pi[b - 1]
    out.append(n)
    return fmt(out)


add('sal-c-periods', 'Every period', T, 'borders-periods', 1500, ['strings', 'kmp', 'periods'],
    '<p>A number p (1 ≤ p ≤ n) is a <b>period</b> of s if <code>s[i] = s[i + p]</code> for every i with i + p &lt; n. '
    'In other words, repeating the first p letters forever and cutting at length n gives s back. '
    '<code>abcabca</code> has the periods 3, 6 and 7.</p><p>Print all periods of the given string.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>All periods in increasing order, on one line.</p>',
    sol_periods,
    samples=['abcabca\n', 'aaa\n'],
    edge=['a\n', 'ab\n', 'abaababaab\n', 'abcab\n'],
    rand=lambda: periodic(random.randint(3, 1000), random.randint(1, 8), noise=random.randint(0, 2)) + '\n',
    n_rand=8,
    large=lambda: rs(400, 'ab') * 250 + '\n',
    viz='sal-borders')


def sol_shortest_pal(inp):
    s = inp.split()[0]
    r = s[::-1]
    k = prefix_function(s + '#' + r)[-1]
    return r[:len(s) - k] + s


def brute_shortest_pal(s):
    for k in range(len(s) + 1):
        c = s[len(s) - k:][::-1] + s
        if c == c[::-1]:
            return c


for _ in range(300):
    x = rs(random.randint(1, 10))
    assert sol_shortest_pal(x + '\n') == brute_shortest_pal(x)


add('sal-c-shortest-palindrome', 'Shortest palindrome by adding in front', T, 'borders-periods', 1600, ['strings', 'kmp', 'palindromes'],
    '<p>You may add letters only at the <b>front</b> of a string. Add as few as possible so that it becomes a palindrome, and print the result. '
    'From <code>aacecaaa</code> you get <code>aaacecaaa</code>; from <code>abcd</code> you get <code>dcbabcd</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>The shortest palindrome that ends with s.</p>',
    sol_shortest_pal,
    samples=['aacecaaa\n', 'abcd\n'],
    edge=['a\n', 'aa\n', 'ab\n', 'aba\n', 'aab\n', 'abb\n'],
    rand=lambda: (lambda p: p + rs(random.randint(0, 6)))((lambda h: h + h[::-1][random.randint(0, 1):])(rs(random.randint(1, 800)))) + '\n',
    n_rand=8,
    large=lambda: 'a' * 30000 + 'b' + 'a' * 29998 + '\n')


def sol_prefix_counts(inp):
    s = inp.split()[0]
    n = len(s)
    pi = prefix_function(s)
    cnt = [0] * (n + 1)
    for v in pi:
        cnt[v] += 1
    for i in range(n, 0, -1):
        cnt[pi[i - 1]] += cnt[i]
    return fmt([cnt[i] + 1 for i in range(1, n + 1)])


def brute_prefix_counts(s):
    n = len(s)
    return fmt([sum(1 for j in range(n - i + 1) if s[j:j + i] == s[:i]) for i in range(1, n + 1)])


for _ in range(200):
    x = rs(random.randint(1, 12))
    assert sol_prefix_counts(x) == brute_prefix_counts(x)


add('sal-c-prefix-counts', 'How often does each prefix occur?', T, 'borders-periods', 1800, ['strings', 'kmp', 'counting'],
    '<p>For every i from 1 to n, count how many times the prefix of length i occurs in s (occurrences may overlap; the prefix itself counts). '
    'For <code>abab</code>: <code>a</code> occurs twice, <code>ab</code> twice, <code>aba</code> once and <code>abab</code> once.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>n integers: the count for lengths 1, 2, …, n.</p>',
    sol_prefix_counts,
    samples=['abab\n', 'aaa\n'],
    edge=['a\n', 'ab\n', 'abacaba\n', 'aabaabaab\n'],
    rand=lambda: periodic(random.randint(3, 1000), random.randint(1, 6), noise=random.randint(0, 3)) + '\n',
    n_rand=7,
    large=lambda: periodic(50000, 3, noise=5) + '\n',
    viz='sal-prefix')


# ───────────────────────── Z-function ─────────────────────────

def sol_z_array(inp):
    return fmt(z_function(inp.split()[0]))


add('sal-c-z-array', 'Compute the Z-function', T, 'z-function', 1100, ['strings', 'z-function'],
    '<p>For a string s of length n, <code>z[i]</code> is the length of the longest common prefix of s and its suffix starting at i, with <code>z[0] = n</code>. '
    'For <code>aabxaab</code> the answer is <code>7 1 0 0 3 1 0</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>n integers z[0] … z[n−1].</p>',
    sol_z_array,
    samples=['aabxaab\n', 'abc\n'],
    edge=['a\n', 'aaaaa\n', 'abababab\n', 'aabxaabxcaab\n'],
    rand=lambda: periodic(random.randint(5, 1000), random.randint(1, 6), noise=random.randint(0, 4)) + '\n',
    n_rand=7,
    large=lambda: periodic(50000, 5, noise=3) + '\n',
    viz='sal-z')


def sol_prefix_at(inp):
    p, t = [x.strip() for x in inp.split('\n')[:2]]
    m = len(p)
    z = z_function(p + '#' + t)
    return fmt(z[m + 1:])


add('sal-c-prefix-at', 'Longest prefix starting here', T, 'z-function', 1400, ['strings', 'z-function'],
    '<p>Given a pattern P and a text T, for every position i of T print how many letters of P match starting at <code>T[i]</code>: '
    'the length of the longest common prefix of P and <code>T[i..]</code>.</p>',
    '<p>Line 1: P. Line 2: T. Lowercase letters, 1 ≤ |P|, |T| ≤ 2·10<sup>5</sup>.</p>',
    '<p>|T| integers.</p>',
    sol_prefix_at,
    samples=['aab\nbaabaa\n', 'abc\nxyz\n'],
    edge=['a\na\n', 'aaa\naaaaa\n', 'ab\nb\n', 'abcabd\nabcabcabd\n'],
    rand=lambda: (lambda b: f'{(b * 5)[:random.randint(1, 30)]}\n{periodic(random.randint(5, 1000), len(b), noise=random.randint(0, 9))}\n')(rs(random.randint(1, 4))),
    n_rand=7,
    large=lambda: f"{'a' * 30000}\n{'a' * 50000}\n",
    viz='sal-z')


def sol_password(inp):
    s = inp.split()[0]
    n = len(s)
    z = z_function(s)
    best_mid = 0
    for i in range(1, n):
        # an occurrence strictly inside: starts at i ≥ 1 and ends before n - 1
        best_mid = max(best_mid, min(z[i], n - 1 - i))
    for i in range(1, n):
        if i + z[i] == n and z[i] <= best_mid:
            return s[:z[i]]
    return 'NONE'


def brute_password(s):
    n = len(s)
    for L in range(n - 1, 0, -1):
        t = s[:L]
        if s.endswith(t) and any(s[i:i + L] == t for i in range(1, n - L)):
            return t
    return 'NONE'


for _ in range(400):
    x = periodic(random.randint(1, 14), random.randint(1, 4), noise=random.randint(0, 2))
    assert sol_password(x) == brute_password(x), x


add('sal-c-password', 'Prefix, suffix and in the middle', T, 'z-function', 1700, ['strings', 'z-function', 'borders'],
    '<p>Find the longest string t that is a prefix of s, a suffix of s, and also occurs somewhere <b>strictly inside</b> s '
    '(an occurrence that is neither at the very start nor at the very end). Print t, or <code>NONE</code> if no such string exists.</p>'
    '<p>For <code>fixprefixsuffix</code> the answer is <code>fix</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>The string t, or NONE.</p>',
    sol_password,
    samples=['fixprefixsuffix\n', 'abcdabc\n'],
    edge=['a\n', 'aa\n', 'aaa\n', 'abab\n', 'ababa\n', 'abcabcabc\n'],
    rand=lambda: periodic(random.randint(3, 1000), random.randint(1, 7), noise=random.randint(0, 3)) + '\n',
    n_rand=8,
    large=lambda: 'ab' * 60000 + 'a' + '\n',
    viz='sal-z')


# ───────────────────────── hashing ─────────────────────────

def sol_substring_equal(inp):
    it = inp.split()
    s = it[0]
    q = int(it[1])
    H = Hasher(s)
    out = []
    k = 2
    for _ in range(q):
        a, b, c, d = map(int, it[k:k + 4])
        k += 4
        out.append('YES' if b - a == d - c and H.get(a, b + 1) == H.get(c, d + 1) else 'NO')
    return '\n'.join(out)


def eq_case(n, q):
    s = periodic(n, random.randint(1, 6), noise=random.randint(0, 3))
    lines = []
    for _ in range(q):
        L = random.randint(1, n)
        a = random.randint(0, n - L)
        if random.random() < 0.5:
            c = random.randint(0, n - L)
            d = c + L - 1
        else:
            L2 = max(1, L + random.choice([-1, 0, 1]))
            L2 = min(L2, n)
            c = random.randint(0, n - L2)
            d = c + L2 - 1
        lines.append(f'{a} {a + L - 1} {c} {d}')
    return f'{s}\n{q}\n' + '\n'.join(lines) + '\n'


add('sal-c-substring-equal', 'Are these two pieces equal?', T, 'rolling-hash', 1400, ['strings', 'hashing'],
    '<p>Given a string s and q questions. Each question gives two pieces <code>s[a..b]</code> and <code>s[c..d]</code> (0-based, both ends included). '
    'Answer whether the two pieces are exactly the same string.</p>',
    '<p>Line 1: s (1 ≤ |s| ≤ 10<sup>5</sup>, lowercase letters). Line 2: q (1 ≤ q ≤ 10<sup>5</sup>). '
    'Then q lines with a b c d (0 ≤ a ≤ b &lt; |s|, 0 ≤ c ≤ d &lt; |s|).</p>',
    '<p>For each question, YES or NO on its own line.</p>',
    sol_substring_equal,
    samples=['abcabc\n3\n0 2 3 5\n0 1 1 2\n1 1 4 4\n'],
    edge=['a\n1\n0 0 0 0\n', 'ab\n2\n0 0 1 1\n0 1 0 0\n', 'aaaa\n2\n0 2 1 3\n0 1 0 2\n'],
    rand=lambda: eq_case(random.randint(5, 300), random.randint(5, 300)),
    n_rand=8,
    large=lambda: eq_case(50000, 15000),
    viz='sal-hash')


def sol_distinct_k(inp):
    it = inp.split()
    k = int(it[1])
    s = it[2]
    H = Hasher(s)
    return str(len({H.get(i, i + k) for i in range(len(s) - k + 1)}))


for _ in range(200):
    x = rs(random.randint(1, 15))
    kk = random.randint(1, len(x))
    assert sol_distinct_k(f'{len(x)} {kk}\n{x}') == str(len({x[i:i + kk] for i in range(len(x) - kk + 1)}))


def dk_case(n):
    s = periodic(n, random.randint(1, 9), 'abc', noise=random.randint(0, 6))
    return f'{n} {random.randint(1, n)}\n{s}\n'


add('sal-c-distinct-k', 'Different pieces of length k', T, 'rolling-hash', 1400, ['strings', 'hashing'],
    '<p>Count how many <b>different</b> strings appear as a piece (a contiguous substring) of length exactly k in s. '
    'In <code>abab</code> with k = 2 the pieces are <code>ab</code>, <code>ba</code>, <code>ab</code>: 2 different ones.</p>',
    '<p>Line 1: n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). Line 2: s, n lowercase letters.</p>',
    '<p>One integer.</p>',
    sol_distinct_k,
    samples=['4 2\nabab\n', '5 1\nabcab\n'],
    edge=['1 1\na\n', '5 5\naaaaa\n', '5 2\naaaaa\n', '6 3\nabcabc\n'],
    rand=lambda: dk_case(random.randint(5, 1000)),
    n_rand=7,
    large=lambda: f'200000 1000\n{periodic(200000, 1500, "ab", noise=40)}\n',
    viz='sal-rabin-karp')


def sol_lcp_queries(inp):
    it = inp.split()
    s, q = it[0], int(it[1])
    n = len(s)
    H = Hasher(s)
    out = []
    for k in range(q):
        i, j = int(it[2 + 2 * k]), int(it[3 + 2 * k])
        lo, hi = 0, n - max(i, j)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if H.get(i, i + mid) == H.get(j, j + mid):
                lo = mid
            else:
                hi = mid - 1
        out.append(str(lo))
    return '\n'.join(out)


def brute_lcp(s, i, j):
    k = 0
    while i + k < len(s) and j + k < len(s) and s[i + k] == s[j + k]:
        k += 1
    return k


for _ in range(200):
    x = rs(random.randint(1, 14))
    qs = [(random.randrange(len(x)), random.randrange(len(x))) for _ in range(5)]
    case = f'{x}\n5\n' + '\n'.join(f'{a} {b}' for a, b in qs)
    assert sol_lcp_queries(case).split('\n') == [str(brute_lcp(x, a, b)) for a, b in qs]


def lcpq_case(n, q):
    s = periodic(n, random.randint(1, 8), 'ab', noise=random.randint(0, 3))
    lines = []
    for _ in range(q):
        i = random.randrange(n)
        p = random.randint(1, 8)
        j = i + p if random.random() < 0.6 and i + p < n else random.randrange(n)
        lines.append(f'{i} {j}')
    return f'{s}\n{q}\n' + '\n'.join(lines) + '\n'


add('sal-c-lcp-queries', 'How far do two suffixes agree?', T, 'rolling-hash', 1600, ['strings', 'hashing', 'binary search'],
    '<p>For each query (i, j), print the length of the longest common prefix of the suffixes s[i..] and s[j..]: how many letters match, starting at i and at j, before the first difference or the end of the string.</p>'
    '<p>In <code>abcabd</code>, the suffixes at 0 and 3 are <code>abcabd</code> and <code>abd</code>: they agree on 2 letters.</p>',
    '<p>Line 1: s, 1 ≤ |s| ≤ 10<sup>5</sup> lowercase letters. Line 2: q (1 ≤ q ≤ 10<sup>5</sup>). Then q lines, each with i and j (0 ≤ i, j &lt; |s|, 0-based).</p>',
    '<p>q lines: the answer to each query.</p>',
    sol_lcp_queries,
    samples=['abcabd\n3\n0 3\n1 4\n2 2\n', 'aaaa\n2\n0 1\n3 0\n'],
    edge=['a\n1\n0 0\n', 'ab\n2\n0 1\n1 1\n', 'abababab\n3\n0 2\n1 3\n0 6\n'],
    rand=lambda: lcpq_case(random.randint(5, 1000), random.randint(1, 150)),
    n_rand=7,
    large=lambda: lcpq_case(100000, 20000),
    viz='sal-hash')


def sol_longest_repeat(inp):
    s = inp.split()[0]
    sa = suffix_array(s)
    lcp = lcp_array(s, sa)
    return str(max(lcp) if lcp else 0)


for _ in range(200):
    x = rs(random.randint(1, 12))
    best = 0
    for L in range(1, len(x)):
        seen = {}
        for i in range(len(x) - L + 1):
            seen[x[i:i + L]] = seen.get(x[i:i + L], 0) + 1
        if max(seen.values()) >= 2:
            best = L
    assert sol_longest_repeat(x) == str(best)

add('sal-c-longest-repeat', 'Longest repeated piece', T, 'rolling-hash', 1800, ['strings', 'hashing', 'binary search'],
    '<p>Find the length of the longest string that occurs at least twice in s as a piece (the two occurrences may overlap). '
    'In <code>banana</code> it is <code>ana</code>, so the answer is 3. Print 0 if no letter repeats.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>5</sup> lowercase letters.</p>',
    '<p>One integer.</p>',
    sol_longest_repeat,
    samples=['banana\n', 'abc\n'],
    edge=['a\n', 'aa\n', 'aaaaa\n', 'abcab\n', 'abab\n'],
    rand=lambda: periodic(random.randint(5, 1000), random.randint(2, 40), 'abc', noise=random.randint(1, 20)) + '\n',
    n_rand=7,
    large=lambda: rs(100000, 'abcdefghij') + '\n',
    viz='sal-hash')


# ───────────────────────── palindromes ─────────────────────────

def sol_longest_pal(inp):
    s = inp.split()[0]
    d = manacher_odd_even(s)
    best, bi = -1, 0
    for i, k in enumerate(d):
        start = (i - k) // 2
        if k > best or (k == best and start < (bi - best) // 2):
            best, bi = k, i
    start = (bi - best) // 2
    return s[start:start + best]


def brute_longest_pal(s):
    best = ''
    for i in range(len(s)):
        for j in range(i, len(s)):
            p = s[i:j + 1]
            if p == p[::-1] and len(p) > len(best):
                best = p
    return best


for _ in range(300):
    x = rs(random.randint(1, 12), random.choice(['ab', 'abc']))
    assert sol_longest_pal(x) == brute_longest_pal(x), x


def pal_text(n):
    s = list(rs(n, 'abc'))
    for _ in range(random.randint(1, 4)):
        L = random.randint(1, max(1, n // 3))
        c = random.randint(0, n - 1)
        for k in range(L):
            if 0 <= c - k and c + k < n:
                s[c + k] = s[c - k]
    return ''.join(s)


add('sal-c-longest-palindrome', 'Longest palindromic piece', T, 'manacher', 1500, ['strings', 'palindromes', 'manacher'],
    '<p>Print the longest piece of s that reads the same forwards and backwards. If several are equally long, print the one that starts first.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>The palindrome.</p>',
    sol_longest_pal,
    samples=['babad\n', 'cbbd\n'],
    edge=['a\n', 'ab\n', 'aaaa\n', 'abacdfgdcaba\n', 'forgeeksskeegfor\n'],
    rand=lambda: pal_text(random.randint(5, 1000)) + '\n',
    n_rand=8,
    large=lambda: 'ab' * 30000 + 'c' + 'ba' * 29999 + '\n',
    viz='sal-manacher')


def sol_count_pal(inp):
    s = inp.split()[0]
    d = manacher_odd_even(s)
    return str(sum((k + 1) // 2 for k in d))


for _ in range(200):
    x = rs(random.randint(1, 12))
    assert sol_count_pal(x) == str(sum(1 for i in range(len(x)) for j in range(i, len(x)) if x[i:j + 1] == x[i:j + 1][::-1]))

add('sal-c-count-palindromes', 'Count palindromic pieces', T, 'manacher', 1500, ['strings', 'palindromes', 'manacher'],
    '<p>Count the pieces <code>s[l..r]</code> (l ≤ r) that are palindromes. Pieces at different positions count separately even if they are the same string: '
    '<code>aaa</code> has 6 (three <code>a</code>, two <code>aa</code>, one <code>aaa</code>).</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>One integer (it may not fit in 32 bits).</p>',
    sol_count_pal,
    samples=['aaa\n', 'abc\n'],
    edge=['a\n', 'ab\n', 'abba\n', 'abacaba\n'],
    rand=lambda: pal_text(random.randint(5, 1000)) + '\n',
    n_rand=8,
    large=lambda: 'a' * 200000 + '\n',
    viz='sal-manacher')


def sol_pal_prefixes(inp):
    s = inp.split()[0]
    d = manacher_odd_even(s)
    # The prefix s[0..L-1] is centred at index L of the '#'-joined string.
    return str(sum(1 for L in range(1, len(s) + 1) if d[L] >= L))


for _ in range(300):
    x = rs(random.randint(1, 14), random.choice(['ab', 'abc']))
    assert sol_pal_prefixes(x) == str(sum(1 for L in range(1, len(x) + 1) if x[:L] == x[:L][::-1]))


add('sal-c-pal-prefixes', 'Palindromic prefixes', T, 'manacher', 1400, ['strings', 'palindromes', 'manacher'],
    '<p>How many prefixes of s are palindromes? A prefix is s[0..L−1] for some L from 1 to |s|.</p>'
    '<p>For <code>abacaba</code> the palindromic prefixes are <code>a</code>, <code>aba</code> and <code>abacaba</code>: the answer is 3.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>One integer.</p>',
    sol_pal_prefixes,
    samples=['abacaba\n', 'abc\n'],
    edge=['a\n', 'aaaaa\n', 'ab\n', 'aabaa\n'],
    rand=lambda: pal_text(random.randint(5, 2000)) + '\n',
    n_rand=7,
    large=lambda: 'a' * 200000 + '\n',
    viz='sal-manacher')


def sol_pal_queries(inp):
    it = inp.split()
    s = it[0]
    q = int(it[1])
    d = manacher_odd_even(s)
    out = []
    for k in range(q):
        l, r = int(it[2 + 2 * k]), int(it[3 + 2 * k])
        out.append('YES' if d[l + r + 1] >= r - l + 1 else 'NO')
    return '\n'.join(out)


def pq_case(n, q):
    s = pal_text(n)
    qs = []
    for _ in range(q):
        l = random.randint(0, n - 1)
        r = random.randint(l, min(n - 1, l + random.choice([1, 3, 10, n])))
        qs.append(f'{l} {r}')
    return f'{s}\n{q}\n' + '\n'.join(qs) + '\n'


for _ in range(100):
    case = pq_case(random.randint(1, 12), 10)
    it = case.split()
    exp = []
    for k in range(int(it[1])):
        l, r = int(it[2 + 2 * k]), int(it[3 + 2 * k])
        p = it[0][l:r + 1]
        exp.append('YES' if p == p[::-1] else 'NO')
    assert sol_pal_queries(case) == '\n'.join(exp)

add('sal-c-palindrome-queries', 'Is this piece a palindrome?', T, 'manacher', 1700, ['strings', 'palindromes', 'manacher'],
    '<p>Answer q questions on a fixed string s: is <code>s[l..r]</code> (0-based, both ends included) a palindrome?</p>',
    '<p>Line 1: s (1 ≤ |s| ≤ 2·10<sup>5</sup>). Line 2: q (1 ≤ q ≤ 2·10<sup>5</sup>). Then q lines l r with 0 ≤ l ≤ r &lt; |s|.</p>',
    '<p>YES or NO for each question, one per line.</p>',
    sol_pal_queries,
    samples=['abacaba\n4\n0 6\n1 3\n0 1\n4 4\n'],
    edge=['a\n1\n0 0\n', 'ab\n3\n0 1\n0 0\n1 1\n', 'aaaa\n2\n0 3\n1 2\n'],
    rand=lambda: pq_case(random.randint(5, 500), random.randint(5, 500)),
    n_rand=7,
    large=lambda: pq_case(50000, 20000),
    viz='sal-manacher')


# ───────────────────────── suffix arrays ─────────────────────────

def sa_text(n):
    r = random.random()
    if r < 0.4:
        return rs(n, 'ab')
    if r < 0.7:
        return periodic(n, random.randint(1, 6), 'abc', noise=random.randint(0, 5))
    return rs(n, ABC[:random.randint(2, 26)])


def sol_sa(inp):
    return fmt(suffix_array(inp.split()[0]))


add('sal-c-suffix-array', 'Build the suffix array', T, 'suffix-array', 1700, ['strings', 'suffix array'],
    '<p>The suffix array of s lists the starting positions of all suffixes of s in dictionary order. '
    'For <code>banana</code> the suffixes in order are <code>a, ana, anana, banana, na, nana</code>, so the answer is <code>5 3 1 0 4 2</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>5</sup> lowercase letters.</p>',
    '<p>n integers: the suffix array.</p>',
    sol_sa,
    samples=['banana\n', 'abc\n'],
    edge=['a\n', 'aaaaa\n', 'abab\n', 'mississippi\n'],
    rand=lambda: sa_text(random.randint(5, 1000)) + '\n',
    n_rand=7,
    large=lambda: 'a' * 30000 + '\n',
    viz='sal-suffix-array')


def sol_lcp(inp):
    s = inp.split()[0]
    sa = suffix_array(s)
    return fmt(lcp_array(s, sa)[1:])


add('sal-c-lcp-array', 'Build the LCP array', T, 'suffix-array', 1800, ['strings', 'suffix array', 'lcp'],
    '<p>Sort the suffixes of s. For each pair of neighbours in that order, print how many letters they share at the start. '
    'For <code>banana</code> (sorted <code>a, ana, anana, banana, na, nana</code>) the answer is <code>1 3 0 0 2</code>.</p>',
    '<p>One line: s, 2 ≤ |s| ≤ 10<sup>5</sup> lowercase letters.</p>',
    '<p>n − 1 integers.</p>',
    sol_lcp,
    samples=['banana\n', 'abc\n'],
    edge=['aa\n', 'aaaaa\n', 'abab\n', 'mississippi\n'],
    rand=lambda: sa_text(random.randint(5, 1000)) + '\n',
    n_rand=7,
    large=lambda: periodic(30000, 3, 'ab', noise=2) + '\n',
    viz='sal-kasai')


def sol_distinct_sub(inp):
    s = inp.split()[0]
    n = len(s)
    sa = suffix_array(s)
    return str(n * (n + 1) // 2 - sum(lcp_array(s, sa)))


for _ in range(200):
    x = rs(random.randint(1, 12), 'abc')
    assert sol_distinct_sub(x) == str(len({x[i:j] for i in range(len(x)) for j in range(i + 1, len(x) + 1)}))

add('sal-c-distinct-substrings', 'Count different substrings', T, 'suffix-array', 1800, ['strings', 'suffix array', 'lcp'],
    '<p>Count how many <b>different</b> non-empty strings occur in s as a piece. <code>abaa</code> has 8: '
    '<code>a, b, ab, ba, aa, aba, baa, abaa</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>5</sup> lowercase letters.</p>',
    '<p>One integer (it may not fit in 32 bits).</p>',
    sol_distinct_sub,
    samples=['abaa\n', 'aaa\n'],
    edge=['a\n', 'ab\n', 'abcde\n', 'banana\n'],
    rand=lambda: sa_text(random.randint(5, 1000)) + '\n',
    n_rand=7,
    large=lambda: rs(100000, ABC) + '\n',
    viz='sal-kasai')


def sol_lcs_two(inp):
    a, b = inp.split()[:2]
    s = a + '{' + b  # '{' sorts after every lowercase letter and occurs once
    sa = suffix_array(s)
    lcp = lcp_array(s, sa)
    n = len(a)
    best = 0
    for r in range(1, len(s)):
        if (sa[r] < n) != (sa[r - 1] < n):
            best = max(best, lcp[r])
    return str(best)


for _ in range(200):
    x, y = rs(random.randint(1, 9)), rs(random.randint(1, 9))
    exp = max([j - i for i in range(len(x)) for j in range(i + 1, len(x) + 1) if x[i:j] in y] or [0])
    assert sol_lcs_two(f'{x}\n{y}') == str(exp)

add('sal-c-lcs-two', 'Longest common piece of two strings', T, 'suffix-array', 2000, ['strings', 'suffix array', 'lcp'],
    '<p>Given two strings A and B, find the length of the longest string that occurs as a piece of both. '
    'For <code>xabcy</code> and <code>zabcw</code> it is <code>abc</code>, length 3. Print 0 if they share no letter.</p>',
    '<p>Line 1: A. Line 2: B. Lowercase letters, 1 ≤ |A|, |B| ≤ 5·10<sup>4</sup>.</p>',
    '<p>One integer.</p>',
    sol_lcs_two,
    samples=['xabcy\nzabcw\n', 'abc\ndef\n'],
    edge=['a\na\n', 'a\nb\n', 'aaaa\naa\n', 'abab\nbaba\n'],
    rand=lambda: (lambda c: f'{rs(random.randint(0, 200), "abc")}{c}{rs(random.randint(0, 200), "abc")}\n{rs(random.randint(0, 200), "abc")}{c}{rs(random.randint(1, 200), "abc")}\n')(rs(random.randint(1, 60), 'abc')),
    n_rand=7,
    large=lambda: (lambda c: f'{rs(20000, "ab")}{c}{rs(20000, "ab")}\n{rs(20000, "ab")}{c}{rs(20000, "ab")}\n')(rs(3000, 'ab')),
    viz='sal-kasai')


def sol_min_rotation(inp):
    s = inp.split()[0]
    n = len(s)
    # two candidates i < j; k letters of their rotations agree
    i, j, k = 0, 1, 0
    while i < n and j < n and k < n:
        a, b = s[(i + k) % n], s[(j + k) % n]
        if a == b:
            k += 1
            continue
        if a > b:
            i += k + 1
        else:
            j += k + 1
        if i == j:
            j += 1
        k = 0
    st = min(i, j)
    return s[st:] + s[:st]


for _ in range(400):
    x = periodic(random.randint(1, 12), random.randint(1, 4), noise=random.randint(0, 2))
    assert sol_min_rotation(x) == min(x[i:] + x[:i] for i in range(len(x)))

add('sal-c-min-rotation', 'Smallest rotation', T, 'suffix-array', 1800, ['strings', 'rotations'],
    '<p>Of all rotations of s, print the one that comes first in dictionary order. The rotations of <code>bca</code> are <code>bca, cab, abc</code>, so the answer is <code>abc</code>.</p>',
    '<p>One line: s, 1 ≤ |s| ≤ 10<sup>6</sup> lowercase letters.</p>',
    '<p>The smallest rotation.</p>',
    sol_min_rotation,
    samples=['bca\n', 'acab\n'],
    edge=['a\n', 'aaaa\n', 'ba\n', 'abab\n', 'baabaa\n'],
    rand=lambda: periodic(random.randint(3, 1000), random.randint(1, 8), noise=random.randint(0, 3)) + '\n',
    n_rand=8,
    large=lambda: 'b' * 29999 + 'a' + 'b' * 30000 + '\n',
    viz='sal-suffix-array')


def sol_kth(inp):
    it = inp.split()
    s, k = it[0], int(it[1])
    sa = suffix_array(s)
    lcp = lcp_array(s, sa)
    n = len(s)
    for r in range(n):
        new = n - sa[r] - lcp[r]
        if k <= new:
            return s[sa[r]:sa[r] + lcp[r] + k]
        k -= new
    return '-1'


for _ in range(200):
    x = rs(random.randint(1, 9), 'abc')
    subs = sorted({x[i:j] for i in range(len(x)) for j in range(i + 1, len(x) + 1)})
    kk = random.randint(1, len(subs))
    assert sol_kth(f'{x}\n{kk}') == subs[kk - 1]


def kth_case(n):
    s = sa_text(n)
    sa = suffix_array(s)
    total = n * (n + 1) // 2 - sum(lcp_array(s, sa))
    return f'{s}\n{random.randint(1, total)}\n'


add('sal-c-kth-substring', 'The k-th different substring', T, 'suffix-array', 2100, ['strings', 'suffix array', 'lcp'],
    '<p>List all <b>different</b> non-empty pieces of s in dictionary order and print the k-th one. '
    'For <code>aab</code> the list is <code>a, aa, aab, ab, b</code>, so k = 4 gives <code>ab</code>.</p>',
    '<p>Line 1: s (1 ≤ |s| ≤ 10<sup>5</sup>, lowercase letters). Line 2: k, at least 1 and at most the number of different pieces.</p>',
    '<p>The k-th piece.</p>',
    sol_kth,
    samples=['aab\n4\n', 'banana\n1\n'],
    edge=['a\n1\n', 'aaaa\n4\n', 'abc\n6\n', 'ba\n3\n'],
    rand=lambda: kth_case(random.randint(5, 1000)),
    n_rand=7,
    large=lambda: kth_case(100000),
    viz='sal-kasai')


def sol_repeat_k(inp):
    it = inp.split()
    n, k, s = int(it[0]), int(it[1]), it[2]
    if k == 1:
        return str(n)
    sa = suffix_array(s)
    lcp = lcp_array(s, sa)
    # k suffixes in a row (rows r-k+1..r) share min(lcp[r-k+2..r]) letters.
    w = k - 1
    best = 0
    dq = deque()
    for r in range(1, n):
        while dq and lcp[dq[-1]] >= lcp[r]:
            dq.pop()
        dq.append(r)
        if dq[0] <= r - w:
            dq.popleft()
        if r >= w:
            best = max(best, lcp[dq[0]])
    return str(best)


def brute_repeat_k(s, k):
    n = len(s)
    for L in range(n, 0, -1):
        cnt = {}
        for i in range(n - L + 1):
            cnt[s[i:i + L]] = cnt.get(s[i:i + L], 0) + 1
        if max(cnt.values()) >= k:
            return L
    return 0


for _ in range(300):
    x = rs(random.randint(1, 12), random.choice(['ab', 'abc']))
    kk = random.randint(1, len(x))
    assert sol_repeat_k(f'{len(x)} {kk}\n{x}') == str(brute_repeat_k(x, kk)), (x, kk)


def rk_case(n):
    s = periodic(n, random.randint(1, 12), random.choice(['ab', 'abc']), noise=random.randint(0, 8))
    return f'{n} {random.randint(1, min(n, 12))}\n{s}\n'


add('sal-c-repeat-k', 'Repeated at least k times', T, 'suffix-array', 2000, ['strings', 'suffix array', 'lcp', 'sliding window'],
    '<p>Find the length of the longest string that occurs at least k times in s as a piece (occurrences may overlap). Print 0 if no single letter occurs k times.</p>'
    '<p>In <code>banana</code> with k = 2 the answer is 3 (<code>ana</code> at 1 and 3); with k = 3 it is 1 (<code>a</code>).</p>',
    '<p>Line 1: n and k (1 ≤ k ≤ n ≤ 10<sup>5</sup>). Line 2: s, n lowercase letters.</p>',
    '<p>One integer.</p>',
    sol_repeat_k,
    samples=['6 2\nbanana\n', '6 3\nbanana\n', '3 2\nabc\n'],
    edge=['1 1\na\n', '5 5\naaaaa\n', '5 3\naaaaa\n', '4 4\nabab\n'],
    rand=lambda: rk_case(random.randint(5, 1500)),
    n_rand=7,
    large=lambda: f'100000 7\n{periodic(100000, 300, "ab", noise=30)}\n',
    viz='sal-kasai')


# ───────────────────────── Aho–Corasick ─────────────────────────

def aho(patterns):
    nxt, fail = [{}], [0]
    term = []
    for w in patterns:
        u = 0
        for c in w:
            if c not in nxt[u]:
                nxt[u][c] = len(nxt)
                nxt.append({})
                fail.append(0)
            u = nxt[u][c]
        term.append(u)
    order = []
    q = deque(nxt[0].values())
    while q:
        u = q.popleft()
        order.append(u)
        for c, v in nxt[u].items():
            f = fail[u]
            while f and c not in nxt[f]:
                f = fail[f]
            g = nxt[f].get(c, 0)
            fail[v] = g if g != v else 0
            q.append(v)
    return nxt, fail, term, order


def walk(text, nxt, fail):
    u = 0
    for c in text:
        while u and c not in nxt[u]:
            u = fail[u]
        u = nxt[u].get(c, 0)
        yield u


def read_multi(inp):
    it = inp.split()
    text, k = it[0], int(it[1])
    return text, it[2:2 + k]


def sol_pat_count(inp):
    text, pats = read_multi(inp)
    nxt, fail, term, order = aho(pats)
    cnt = [0] * len(nxt)
    for u in walk(text, nxt, fail):
        cnt[u] += 1
    for u in reversed(order):
        cnt[fail[u]] += cnt[u]
    return '\n'.join(str(cnt[t]) for t in term)


def sol_pat_exists(inp):
    return '\n'.join('YES' if c != '0' else 'NO' for c in sol_pat_count(inp).split('\n'))


def sol_pat_first(inp):
    text, pats = read_multi(inp)
    nxt, fail, term, order = aho(pats)
    INF = 10 ** 9
    first = [INF] * len(nxt)
    for i, u in enumerate(walk(text, nxt, fail)):
        if first[u] == INF:
            first[u] = i
    for u in reversed(order):
        first[fail[u]] = min(first[fail[u]], first[u])
    return '\n'.join(str(first[t] - len(w) + 1) if first[t] < INF else '-1' for t, w in zip(term, pats))


for _ in range(200):
    tx = rs(random.randint(1, 20))
    ps = [rs(random.randint(1, 4)) for _ in range(random.randint(1, 6))]
    case = f'{tx}\n{len(ps)}\n' + '\n'.join(ps)
    assert sol_pat_count(case).split('\n') == [str(sum(1 for i in range(len(tx)) if tx.startswith(p, i))) for p in ps]
    assert sol_pat_first(case).split('\n') == [str(tx.find(p)) for p in ps]


def multi_case(n, k, maxlen, abc='ab'):
    tx = periodic(n, random.randint(1, 7), abc, noise=random.randint(0, n // 10 + 1))
    ps = []
    for _ in range(k):
        L = random.randint(1, maxlen)
        if random.random() < 0.6 and L <= n:
            i = random.randint(0, n - L)
            ps.append(tx[i:i + L])
        else:
            ps.append(rs(L, abc))
    return f'{tx}\n{k}\n' + '\n'.join(ps) + '\n'


def sol_censor(inp):
    text, pats = read_multi(inp)
    nxt, fail, term, order = aho(pats)
    longest = [0] * len(nxt)
    for t, w in zip(term, pats):
        longest[t] = max(longest[t], len(w))
    for u in order:  # BFS order: fail[u] is done first
        longest[u] = max(longest[u], longest[fail[u]])
    n = len(text)
    cover = [0] * (n + 1)
    for i, u in enumerate(walk(text, nxt, fail)):
        L = longest[u]
        if L:
            cover[i - L + 1] += 1
            cover[i + 1] -= 1
    out, run = [], 0
    for i, c in enumerate(text):
        run += cover[i]
        out.append('*' if run else c)
    return ''.join(out)


for _ in range(300):
    tx = rs(random.randint(1, 20))
    ps = [rs(random.randint(1, 4)) for _ in range(random.randint(1, 6))]
    case = f'{tx}\n{len(ps)}\n' + '\n'.join(ps)
    hit = [False] * len(tx)
    for p in ps:
        for i in range(len(tx) - len(p) + 1):
            if tx.startswith(p, i):
                for k in range(i, i + len(p)):
                    hit[k] = True
    assert sol_censor(case) == ''.join('*' if h else c for h, c in zip(hit, tx))


def censor_case(n, k, maxlen):
    abc = random.choice(['ab', 'abc', 'abcd'])
    return multi_case(n, k, maxlen, abc)


MULTI_IN = ('<p>Line 1: the text (1 ≤ |text| ≤ 10<sup>5</sup>, lowercase letters). Line 2: k (1 ≤ k ≤ 10<sup>4</sup>). '
            'Then k lines, one pattern each (lowercase letters, total length of all patterns ≤ 10<sup>5</sup>). Patterns may repeat.</p>')


def big_multi(sol_kind):
    tx = 'a' * 100000
    ps = ['a' * random.randint(1, 30) for _ in range(3000)]
    return f'{tx}\n{len(ps)}\n' + '\n'.join(ps) + '\n'


add('sal-c-pattern-exists', 'Which patterns appear?', T, 'aho-corasick', 1700, ['strings', 'aho-corasick'],
    '<p>Given a text and k patterns, say for each pattern whether it occurs in the text.</p>'
    '<p>Searching for each pattern separately is too slow: there can be ten thousand patterns.</p>',
    MULTI_IN,
    '<p>k lines: YES or NO for each pattern, in the input order.</p>',
    sol_pat_exists,
    samples=['ushers\n4\nhe\nshe\nhis\nhers\n'],
    edge=['a\n1\na\n', 'a\n2\nb\naa\n', 'abc\n3\nabc\nbc\nabcd\n'],
    rand=lambda: multi_case(random.randint(20, 1500), random.randint(1, 200), 8),
    n_rand=7,
    large=lambda: big_multi('exists'),
    viz='sal-aho-match')

add('sal-c-pattern-count', 'How often does each pattern appear?', T, 'aho-corasick', 2000, ['strings', 'aho-corasick'],
    '<p>Given a text and k patterns, print for each pattern how many times it occurs in the text (occurrences may overlap).</p>',
    MULTI_IN,
    '<p>k lines: the count for each pattern, in the input order.</p>',
    sol_pat_count,
    samples=['ushers\n4\nhe\nshe\nhis\nhers\n', 'aaaa\n2\na\naa\n'],
    edge=['a\n1\na\n', 'ab\n2\nb\nab\n', 'aaaaa\n3\naaa\naaa\nb\n'],
    rand=lambda: multi_case(random.randint(20, 1500), random.randint(1, 200), 8),
    n_rand=7,
    large=lambda: big_multi('count'),
    viz='sal-aho-links')

add('sal-c-pattern-first', 'Where does each pattern first appear?', T, 'aho-corasick', 1900, ['strings', 'aho-corasick'],
    '<p>Given a text and k patterns, print for each pattern the position (0-based) where its first occurrence starts, or -1 if it does not occur.</p>',
    MULTI_IN,
    '<p>k lines: the first starting position of each pattern, or -1.</p>',
    sol_pat_first,
    samples=['ushers\n4\nhe\nshe\nhis\nhers\n'],
    edge=['a\n1\na\n', 'ab\n2\nb\nc\n', 'abab\n3\nab\nba\nbab\n'],
    rand=lambda: multi_case(random.randint(20, 1500), random.randint(1, 200), 8),
    n_rand=7,
    large=lambda: big_multi('first'),
    viz='sal-aho-match')


add('sal-c-censor', 'Hide the banned words', T, 'aho-corasick', 1900, ['strings', 'aho-corasick', 'difference array'],
    '<p>A chat filter has k banned words. Replace every letter of the text that lies inside <b>any</b> occurrence of a banned word with <code>*</code>, and print the result. Occurrences may overlap.</p>'
    '<p>With the words <code>he</code> and <code>she</code>, <code>ushers</code> becomes <code>u***rs</code>.</p>',
    MULTI_IN,
    '<p>One line: the text with the hidden letters replaced.</p>',
    sol_censor,
    samples=['ushers\n2\nhe\nshe\n', 'abcab\n2\nb\nca\n'],
    edge=['a\n1\na\n', 'a\n1\nb\n', 'aaaa\n2\naa\naaa\n', 'abab\n1\nbab\n'],
    rand=lambda: censor_case(random.randint(20, 1500), random.randint(1, 60), 6),
    n_rand=7,
    large=lambda: multi_case(100000, 3000, 10, 'abc'),
    viz='sal-aho-links')
