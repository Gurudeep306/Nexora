"""Recursion — judged problems.

Every problem is solved most naturally by a recursive function. Limits keep
the recursion depth small (at most a few thousand) unless the problem is about
replacing recursion with a loop or a stack of your own.
"""
import random
import sys
from lib import *  # noqa: F401,F403

T = 'recursion'
MOD = 10**9 + 7
sys.setrecursionlimit(20000)
sys.set_int_max_str_digits(0)
LOW = 'abcdefghijklmnopqrstuvwxyz'


def rint(a, b):
    return random.randint(a, b)


def rs(n, alpha=LOW):
    return ''.join(random.choice(alpha) for _ in range(n))


def one(x):
    return f'{x}\n'


def qlines(vals):
    """T, then one query per line (a query may be a tuple)."""
    out = [str(len(vals))]
    for v in vals:
        out.append(' '.join(map(str, v)) if isinstance(v, (tuple, list)) else str(v))
    return '\n'.join(out) + '\n'


def qread(s):
    ls = s.strip().split('\n')
    return [l.split() for l in ls[1:1 + int(ls[0])]]


def yn(b):
    return 'YES' if b else 'NO'


def first(s):
    return s.split('\n')[0].rstrip('\r')


# ───────────────────────── 1. The call stack ─────────────────────────

def s_factorial(s):
    n = int(s)
    r = 1
    for i in range(2, n + 1):
        r *= i
    return str(r)


add('rec-c-factorial', 'Factorial', T, 'call-stack', 800, ['recursion', 'math'],
    '<p>Print n! = 1 · 2 · … · n. By definition 0! = 1.</p>',
    '<p>One integer n (0 ≤ n ≤ 20).</p>',
    '<p>Print n!. It fits in a signed 64-bit integer.</p>', s_factorial,
    [one(4), one(0)], [one(1), one(20), one(19), one(2)],
    lambda: one(rint(0, 20)), n_rand=5, viz='rec-fact-stack')


def s_down_up(s):
    n = int(s)
    return ' '.join(map(str, list(range(n, 0, -1)) + list(range(1, n + 1))))


add('rec-c-down-up', 'Down and back up', T, 'call-stack', 800, ['recursion'],
    '<p>Print n, n − 1, …, 1 and then 1, 2, …, n, all on one line. Try it with one recursive function that prints once before its call and once after it.</p>',
    '<p>One integer n (1 ≤ n ≤ 1000).</p>',
    '<p>The 2n numbers, separated by spaces.</p>', s_down_up,
    [one(3), one(1)], [one(2), one(1000), one(999)],
    lambda: one(rint(1, 1000)), n_rand=5, viz='rec-up-down')


def s_binary(s):
    return '\n'.join(bin(int(x[0]))[2:] for x in qread(s))


add('rec-c-print-binary', 'Print in binary', T, 'call-stack', 900, ['recursion', 'bits'],
    '<p>Print each number in binary, without leading zeros. Hint: print the binary of n / 2 first, then the last bit n mod 2. The printing happens as the calls return.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 1000). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', s_binary,
    [qlines([5, 0, 8])], [qlines([1, 2, 10**18, 2**59, 2**59 - 1])],
    lambda: qlines([rint(0, 10**rint(1, 18)) for _ in range(rint(1, 200))]), n_rand=6, viz='rec-up-down')


def s_digit_sum(s):
    return '\n'.join(str(sum(map(int, x[0]))) for x in qread(s))


add('rec-c-digit-sum', 'Sum of digits', T, 'call-stack', 800, ['recursion', 'math'],
    '<p>For each n, print the sum of its decimal digits. Recursively: the sum for n is (n mod 10) plus the sum for n / 10, and the sum for 0 is 0.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 1000). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', s_digit_sum,
    [qlines([1234, 0, 909])], [qlines([10**18, 999999999999999999, 7])],
    lambda: qlines([rint(0, 10**rint(1, 18)) for _ in range(rint(1, 200))]), n_rand=6, viz='rec-sum-trust')


# ───────────────────────── 2. Base case and trust ─────────────────────────

def s_sum_array(s):
    v = ints(s)
    return str(sum(v[1:1 + v[0]]))


add('rec-c-sum-array', 'Sum of an array', T, 'base-case', 800, ['recursion', 'arrays'],
    '<p>Add up n integers with a recursive function: the sum of a[i…n−1] is a[i] plus the sum of a[i+1…n−1], and the sum of nothing is 0.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 1000). The second holds n integers between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>The sum.</p>', s_sum_array,
    [arr_input([3, 1, 4, 1, 5]), arr_input([-7])], [arr_input([10**9] * 1000), arr_input([-10**9] * 1000), arr_input([0])],
    lambda: arr_input([rint(-10**9, 10**9) for _ in range(rint(1, 1000))]), n_rand=5, viz='rec-sum-trust')


def hanoi(n, a, b, c, out):
    if n == 0:
        return
    hanoi(n - 1, a, c, b, out)
    out.append(f'{a} {c}')
    hanoi(n - 1, b, a, c, out)


def s_hanoi(s):
    n = int(s)
    out = [str(2**n - 1)]
    hanoi(n, 'A', 'B', 'C', out)
    return '\n'.join(out)


add('rec-c-hanoi', 'Tower of Hanoi', T, 'base-case', 1000, ['recursion'],
    '<p>n disks of different sizes sit on peg A, largest at the bottom. Move them all to peg C, one disk at a time, never putting a disk on a smaller one. Peg B may be used.</p>'
    '<p>Print the number of moves, then the moves, one per line as "from to". Use the shortest solution: move n − 1 disks to B, the largest to C, then the n − 1 disks onto it.</p>',
    '<p>One integer n (1 ≤ n ≤ 12).</p>',
    '<p>2<sup>n</sup> − 1, then that many lines.</p>', s_hanoi,
    [one(2), one(1)], [one(3), one(12), one(11)],
    lambda: one(rint(1, 12)), n_rand=4, viz='rec-hanoi')


def hanoi_kth(n, k, a, b, c):
    # k-th move (1-based) of moving n disks a -> c
    while True:
        half = 1 << (n - 1)
        if k == half:
            return f'{a} {c}'
        if k < half:
            n, b, c = n - 1, c, b
        else:
            k -= half
            n, a, b = n - 1, b, a


def s_hanoi_kth(s):
    return '\n'.join(hanoi_kth(int(n), int(k), 'A', 'B', 'C') for n, k in qread(s))


def _kth_case():
    n = rint(1, 60)
    return (n, rint(1, 2**n - 1))


add('rec-c-hanoi-kth', 'The k-th Hanoi move', T, 'base-case', 1600, ['recursion', 'divide-and-conquer'],
    '<p>The shortest solution moves n disks from A to C as in the previous problem: n − 1 disks A → B, the largest A → C, then n − 1 disks B → C. Which move does it make at step k?</p>'
    '<p>Listing 2<sup>60</sup> moves is impossible. Decide which of the three parts step k falls in, and recurse into that part only.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n and k (1 ≤ n ≤ 60, 1 ≤ k ≤ 2<sup>n</sup> − 1).</p>',
    '<p>For each query, the move as "from to".</p>', s_hanoi_kth,
    [qlines([(2, 1), (2, 2), (2, 3)]), qlines([(3, 4)])],
    [qlines([(1, 1), (60, 1), (60, 2**60 - 1), (60, 2**59), (59, 12345678901234)])],
    lambda: qlines([_kth_case() for _ in range(rint(1, 300))]), n_rand=7, viz='rec-hanoi')


def s_gcd(s):
    import math
    return '\n'.join(str(math.gcd(int(a), int(b))) for a, b in qread(s))


add('rec-c-gcd', 'GCD by recursion', T, 'base-case', 800, ['recursion', 'math'],
    '<p>For each pair, print gcd(a, b). Base case: gcd(a, 0) = a. Otherwise gcd(a, b) = gcd(b, a mod b).</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds a and b (0 ≤ a, b ≤ 10<sup>18</sup>, not both 0).</p>',
    '<p>One line per pair.</p>', s_gcd,
    [qlines([(12, 18), (7, 0), (0, 5)])],
    [qlines([(10**18, 10**18), (10**18, 999999999999999989), (1, 1), (2**60, 2**40), (12200160415121876738, 7540113804746346429)][:4])],
    lambda: qlines([(rint(0, 10**rint(1, 18)), rint(1, 10**rint(1, 18))) for _ in range(rint(1, 300))]), n_rand=6, viz='rec-sum-trust')


# ───────────────────────── 3. The recursion tree ─────────────────────────

def s_fib_calls(s):
    n = int(s)
    f = [0, 1]
    c = [1, 1]
    for i in range(2, n + 1):
        f.append(f[-1] + f[-2])
        c.append(1 + c[-1] + c[-2])
    return f'{f[n]} {c[n]}'


add('rec-c-fib-calls', 'How many calls?', T, 'recursion-tree', 1100, ['recursion', 'recursion-tree'],
    '<p>The plain recursive Fibonacci is <code>fib(0) = 0</code>, <code>fib(1) = 1</code>, <code>fib(n) = fib(n−1) + fib(n−2)</code>. Print fib(n) and the total number of calls it makes, the first call included.</p>'
    '<p>Running it for n = 89 would never finish. Count the calls with a recurrence instead.</p>',
    '<p>One integer n (0 ≤ n ≤ 89).</p>',
    '<p>fib(n) and the number of calls. Both fit in a signed 64-bit integer.</p>', s_fib_calls,
    [one(4), one(1)], [one(0), one(2), one(89), one(88)],
    lambda: one(rint(0, 89)), n_rand=5, viz='rec-fib-tree')


def s_subsets(s):
    w = first(s)
    out = []

    def go(start, cur):
        for i in range(start, len(w)):
            out.append(cur + w[i])
            go(i + 1, cur + w[i])
    go(0, '')
    return '\n'.join(out)


def _sorted_letters(n):
    return ''.join(sorted(random.sample(LOW, n)))


add('rec-c-subsets', 'All subsets', T, 'recursion-tree', 1100, ['recursion', 'backtracking'],
    '<p>Given n different letters in alphabetical order, print every non-empty subset as a word, in dictionary order.</p>'
    '<p>Recursively: for each letter after the last one taken, print the word with it added, then extend that word further.</p>',
    '<p>One line with n different lowercase letters in alphabetical order (1 ≤ n ≤ 12).</p>',
    '<p>2<sup>n</sup> − 1 lines.</p>', s_subsets,
    [one('abc'), one('z')], [one('ab'), one(LOW[:12]), one('acegikmoqsuw')],
    lambda: one(_sorted_letters(rint(1, 12))), n_rand=5, viz='rec-subsets')


def s_no11(s):
    n = int(s)
    out = []

    def go(cur):
        if len(cur) == n:
            out.append(cur)
            return
        go(cur + '0')
        if not cur or cur[-1] == '0':
            go(cur + '1')
    go('')
    return '\n'.join(out)


add('rec-c-no-11', 'No two ones together', T, 'recursion-tree', 1100, ['recursion', 'backtracking'],
    '<p>Print every binary string of length n that has no two 1s next to each other, in increasing order.</p>',
    '<p>One integer n (1 ≤ n ≤ 16).</p>',
    '<p>The strings, one per line.</p>', s_no11,
    [one(3), one(1)], [one(2), one(16), one(15)],
    lambda: one(rint(1, 16)), n_rand=4, viz='rec-subsets')


def s_perms(s):
    w = first(s)
    out = []
    used = [False] * len(w)

    def go(cur):
        if len(cur) == len(w):
            out.append(cur)
            return
        for i in range(len(w)):
            if not used[i]:
                used[i] = True
                go(cur + w[i])
                used[i] = False
    go('')
    return '\n'.join(out)


add('rec-c-permutations', 'All orderings', T, 'recursion-tree', 1200, ['recursion', 'backtracking'],
    '<p>Given n different letters in alphabetical order, print every ordering of them, in dictionary order.</p>'
    '<p>Recursively: choose each unused letter for the next place, in alphabetical order, and fill the rest the same way.</p>',
    '<p>One line with n different lowercase letters in alphabetical order (1 ≤ n ≤ 7).</p>',
    '<p>n! lines.</p>', s_perms,
    [one('abc'), one('q')], [one('ab'), one('abcdefg'), one('bdfhjln')],
    lambda: one(_sorted_letters(rint(1, 7))), n_rand=4, viz='rec-permutations')


def s_comb(s):
    n, k = ints(s)
    out = []

    def go(start, cur):
        if len(cur) == k:
            out.append(' '.join(map(str, cur)))
            return
        for x in range(start, n + 1):
            if n - x + 1 < k - len(cur):
                break
            cur.append(x)
            go(x + 1, cur)
            cur.pop()
    go(1, [])
    return '\n'.join(out)


def _comb_case():
    n = rint(1, 15)
    return f'{n} {rint(1, n)}\n'


add('rec-c-combinations', 'Choose k of n', T, 'recursion-tree', 1200, ['recursion', 'backtracking', 'combinatorics'],
    '<p>Print every way to choose k different numbers from 1…n. Write each choice in increasing order, and list the choices in dictionary order.</p>',
    '<p>One line with n and k (1 ≤ k ≤ n ≤ 15).</p>',
    '<p>One choice per line, numbers separated by spaces.</p>', s_comb,
    ['4 2\n', '3 3\n'], ['1 1\n', '15 7\n', '15 1\n', '15 15\n'],
    _comb_case, n_rand=5, viz='rec-subsets')


def s_parens(s):
    n = int(s)
    out = []

    def go(cur, opened, closed):
        if len(cur) == 2 * n:
            out.append(cur)
            return
        if opened < n:
            go(cur + '(', opened + 1, closed)
        if closed < opened:
            go(cur + ')', opened, closed + 1)
    go('', 0, 0)
    return '\n'.join(out)


add('rec-c-parentheses', 'Balanced brackets', T, 'recursion-tree', 1300, ['recursion', 'backtracking'],
    '<p>Print every balanced string of n pairs of round brackets, in dictionary order, where <code>(</code> comes before <code>)</code>.</p>'
    '<p>Build it left to right: you may open while fewer than n are open, and close while more are open than closed.</p>',
    '<p>One integer n (1 ≤ n ≤ 9).</p>',
    '<p>The strings, one per line.</p>', s_parens,
    [one(3), one(1)], [one(2), one(9), one(8)],
    lambda: one(rint(1, 9)), n_rand=3, viz='rec-subsets')


# ───────────────────────── 4. Arrays and strings ─────────────────────────

add('rec-c-reverse', 'Reverse a string', T, 'arrays-strings', 800, ['recursion', 'strings', 'two-pointers'],
    '<p>Reverse the word. Recursively: swap the two ends, then reverse what is between them.</p>',
    '<p>One line with a word of lowercase letters (1 ≤ length ≤ 2000).</p>',
    '<p>The word reversed.</p>', lambda s: first(s)[::-1],
    [one('recursion'), one('a')], [one('ab'), one('aba'), one(rs(2000))],
    lambda: one(rs(rint(1, 2000))), n_rand=5, viz='rec-reverse')


def _pal(n):
    half = rs((n + 1) // 2, 'ab')
    w = half + half[::-1][n % 2:]
    if random.random() < 0.5:
        i = random.randrange(n)
        w = w[:i] + random.choice('ab') + w[i + 1:]
    return w


add('rec-c-palindrome', 'Palindrome by recursion', T, 'arrays-strings', 800, ['recursion', 'strings'],
    '<p>Is the word a palindrome? It is when its two ends match and the part between them is a palindrome. A word of length 0 or 1 is one.</p>',
    '<p>One line with a word of lowercase letters (1 ≤ length ≤ 2000).</p>',
    '<p>YES or NO.</p>', lambda s: yn(first(s) == first(s)[::-1]),
    [one('level'), one('ab')], [one('a'), one('aa'), one('ab' * 1000), one('a' * 1999 + 'b'), one('b' + 'a' * 1999)],
    lambda: one(_pal(rint(1, 2000))), n_rand=7, viz='rec-palindrome')


def s_sorted(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    return yn(all(a[i] <= a[i + 1] for i in range(len(a) - 1)))


def _maybe_sorted():
    a = sorted(rint(-1000, 1000) for _ in range(rint(1, 1000)))
    if random.random() < 0.6 and len(a) > 1:
        i = random.randrange(len(a) - 1)
        a[i], a[i + 1] = a[i + 1], a[i]
    return arr_input(a)


add('rec-c-is-sorted', 'Is it sorted?', T, 'arrays-strings', 800, ['recursion', 'arrays'],
    '<p>Is the array in non-decreasing order? Recursively: the array from index i on is sorted when a[i] ≤ a[i+1] and the array from i + 1 on is sorted.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 1000). The second holds n integers between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>YES or NO.</p>', s_sorted,
    [arr_input([1, 2, 2, 5]), arr_input([3, 1, 2])], [arr_input([7]), arr_input([5, 5, 5]), arr_input(list(range(1000))), arr_input(list(range(999)) + [-1])],
    _maybe_sorted, n_rand=7, viz='rec-sum-trust')


def s_bsearch(s):
    ls = s.strip().split('\n')
    a = ints(ls[1])
    pos = {x: i for i, x in enumerate(a)}
    qs = ints(ls[3])
    return ' '.join(str(pos.get(x, -1)) for x in qs)


def _bs_case(n, q):
    a = sorted(random.sample(range(-10**9, 10**9), n))
    qs = [random.choice(a) if random.random() < 0.5 else rint(-10**9, 10**9) for _ in range(q)]
    return f'{n}\n{fmt(a)}\n{q}\n{fmt(qs)}\n'


add('rec-c-binary-search', 'Binary search by recursion', T, 'arrays-strings', 1000, ['recursion', 'binary-search'],
    '<p>The array is sorted and its values are all different. For each query x, print its index (from 0), or −1 when x is not there.</p>'
    '<p>Recursively: compare x with the middle of the range [lo, hi], then search only the half that can hold it.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second the n sorted values (|value| ≤ 10<sup>9</sup>), the third q (1 ≤ q ≤ 10<sup>5</sup>), the fourth the q queries.</p>',
    '<p>The q answers on one line, separated by spaces.</p>', s_bsearch,
    ['5\n1 3 5 7 9\n3\n7 1 4\n'], ['1\n5\n2\n5 6\n', _bs_case(2, 4)],
    lambda: _bs_case(rint(1, 1000), rint(1, 1000)), n_rand=6, large=lambda: _bs_case(15000, 15000), viz='rec-binary-search')


add('rec-c-replace-pi', 'Replace pi', T, 'arrays-strings', 900, ['recursion', 'strings'],
    '<p>Replace every “pi” in the word with “3.14”, reading from left to right. Recursively: if the word starts with “pi”, output 3.14 and handle the rest after it; otherwise output its first letter and handle the rest.</p>',
    '<p>One line with a word of lowercase letters (1 ≤ length ≤ 2000).</p>',
    '<p>The new word.</p>', lambda s: first(s).replace('pi', '3.14'),
    [one('pippi'), one('xpix')], [one('p'), one('pi'), one('ppii'), one('pi' * 1000), one('i' * 2000)],
    lambda: one(rs(rint(1, 2000), 'pix')), n_rand=6, viz='rec-reverse')


def s_dedup(s):
    w = first(s)
    return ''.join(c for i, c in enumerate(w) if i == 0 or w[i - 1] != c)


add('rec-c-squash-repeats', 'Squash repeated letters', T, 'arrays-strings', 900, ['recursion', 'strings'],
    '<p>Replace every run of the same letter by one copy of it: <code>aaabccddd</code> becomes <code>abcd</code>.</p>',
    '<p>One line with a word of lowercase letters (1 ≤ length ≤ 2000).</p>',
    '<p>The squashed word.</p>', s_dedup,
    [one('aaabccddd'), one('abc')], [one('a'), one('a' * 2000), one('ab' * 1000)],
    lambda: one(rs(rint(1, 2000), 'ab' if random.random() < 0.5 else 'abc')), n_rand=6, viz='rec-reverse')


# ───────────────────────── 5. Divide and conquer ─────────────────────────

def _arr(n, lo=-10**9, hi=10**9):
    return arr_input([rint(lo, hi) for _ in range(n)])


add('rec-c-merge-sort', 'Merge sort', T, 'divide-conquer', 1100, ['recursion', 'divide-and-conquer', 'sorting'],
    '<p>Sort the array in non-decreasing order with merge sort: sort each half recursively, then merge the two sorted halves.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds n integers between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>The sorted array on one line.</p>', lambda s: fmt(sorted(ints(s)[1:])),
    [arr_input([5, 2, 4, 6, 1, 3])], [arr_input([1]), arr_input([2, 1]), arr_input([7] * 50), arr_input(list(range(100, 0, -1)))],
    lambda: _arr(rint(1, 1000)), n_rand=5, large=lambda: _arr(30000), viz='rec-merge-sort')


def s_inv(s):
    a = ints(s)[1:]

    def go(v):
        if len(v) <= 1:
            return v, 0
        m = len(v) // 2
        l, x = go(v[:m])
        r, y = go(v[m:])
        out, i, j, c = [], 0, 0, x + y
        while i < len(l) and j < len(r):
            if l[i] <= r[j]:
                out.append(l[i])
                i += 1
            else:
                out.append(r[j])
                c += len(l) - i
                j += 1
        return out + l[i:] + r[j:], c
    return str(go(a)[1])


add('rec-c-inversions', 'Count inversions', T, 'divide-conquer', 1500, ['recursion', 'divide-and-conquer', 'sorting'],
    '<p>An inversion is a pair i &lt; j with a[i] &gt; a[j]. Count them in O(n log n): while merge sort merges two halves, each element taken from the right half jumps over every element still waiting in the left half.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds n integers between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>The number of inversions. It can exceed 2<sup>31</sup>.</p>', s_inv,
    [arr_input([2, 4, 1, 3, 5]), arr_input([1, 2, 3])], [arr_input([1]), arr_input([3, 3, 3]), arr_input(list(range(3000, 0, -1)))],
    lambda: _arr(rint(1, 1000), 1, rint(2, 50)), n_rand=6, large=lambda: _arr(30000), viz='rec-merge-sort')


def s_powmod(s):
    return '\n'.join(str(pow(int(x), int(n), MOD)) for x, n in qread(s))


add('rec-c-power-mod', 'Power by halving', T, 'divide-conquer', 1100, ['recursion', 'divide-and-conquer', 'math'],
    '<p>For each query, print x<sup>n</sup> mod (10<sup>9</sup> + 7). Recursively: x<sup>n</sup> = (x<sup>n/2</sup>)<sup>2</sup> when n is even, and x · x<sup>n−1</sup> when it is odd. Each call halves n or makes it even, so the depth is O(log n).</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds x and n (0 ≤ x ≤ 10<sup>9</sup>, 0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per query. 0<sup>0</sup> counts as 1.</p>', s_powmod,
    [qlines([(2, 10), (3, 0), (5, 3)])], [qlines([(0, 0), (0, 5), (10**9, 10**18), (MOD - 1, 10**18 - 1), (10**9 + 7, 3)][:4])],
    lambda: qlines([(rint(0, 10**9), rint(0, 10**18)) for _ in range(rint(1, 500))]), n_rand=6, viz='rec-power')


def s_maxsub(s):
    a = ints(s)[1:]
    best = cur = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return str(best)


add('rec-c-max-subarray', 'Best run, divided', T, 'divide-conquer', 1500, ['recursion', 'divide-and-conquer', 'arrays'],
    '<p>Find the largest sum of a non-empty run of consecutive elements. Solve it by divide and conquer: the best run lies in the left half, in the right half, or crosses the middle. A crossing run is the best suffix of the left half plus the best prefix of the right half.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds n integers between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>The largest sum.</p>', s_maxsub,
    [arr_input([-2, 1, -3, 4, -1, 2, 1, -5, 4]), arr_input([-3, -1, -2])], [arr_input([5]), arr_input([10**9] * 1000), arr_input([-10**9] * 1000)],
    lambda: _arr(rint(1, 1000), -100, 100), n_rand=6, large=lambda: _arr(30000), viz='rec-merge-sort')


# ───────────────────────── 6. Tail calls ─────────────────────────

def collatz(n):
    c = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        c += 1
    return c


add('rec-c-collatz', 'Collatz steps', T, 'tail-calls', 900, ['recursion', 'tail-recursion'],
    '<p>From n, repeat: halve it if it is even, otherwise replace it by 3n + 1. Print how many steps it takes to reach 1.</p>'
    '<p>Written as <code>steps(n, count)</code> that calls itself last, this is a tail call: it turns straight into a loop.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>One line per number.</p>', lambda s: '\n'.join(str(collatz(int(x[0]))) for x in qread(s)),
    [qlines([6, 1, 27])], [qlines([837799, 2, 3, 10**6])],
    lambda: qlines([rint(1, 10**6) for _ in range(rint(1, 2000))]), n_rand=6, viz='rec-tail-fact')


def s_droot(s):
    w = first(s)
    d = sum(map(int, w))
    while d >= 10:
        d = sum(map(int, str(d)))
    return str(d)


def _bignum(n):
    return str(rint(1, 9)) + rs(n - 1, '0123456789') if n > 1 else str(rint(0, 9))


add('rec-c-digital-root', 'Digital root', T, 'tail-calls', 1000, ['recursion', 'tail-recursion', 'math'],
    '<p>Add up the digits of n. While the result has more than one digit, add up its digits again. Print the final digit.</p>',
    '<p>One line with n, a number of up to 10<sup>5</sup> digits with no leading zeros.</p>',
    '<p>The digital root.</p>', s_droot,
    [one('9875'), one('0')], [one('9'), one('9' * 100000), one('1' + '0' * 99999), one('19')],
    lambda: one(_bignum(rint(1, 20000))), n_rand=5, viz='rec-tail-fact')


def s_revnum(s):
    return '\n'.join(str(int(x[0][::-1])) for x in qread(s))


add('rec-c-reverse-number', 'Reverse a number', T, 'tail-calls', 900, ['recursion', 'tail-recursion', 'math'],
    '<p>Reverse the digits of each n, dropping leading zeros of the result (1200 becomes 21). Use an accumulator: <code>rev(n, acc) = rev(n / 10, acc · 10 + n mod 10)</code>, and <code>rev(0, acc) = acc</code>.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup> − 1).</p>',
    '<p>One line per number. The answers fit in a signed 64-bit integer.</p>', s_revnum,
    [qlines([1234, 1200, 0])], [qlines([10**18 - 1, 7, 100000000000000000, 123456789012345678])],
    lambda: qlines([rint(0, 10**rint(1, 18) - 1) for _ in range(rint(1, 500))]), n_rand=6, viz='rec-tail-fact')


# ───────────────────────── 7. First memoisation ─────────────────────────

def s_fib(s):
    a, b = 0, 1
    for _ in range(int(s)):
        a, b = b, a + b
    return str(a)


add('rec-c-fib-memo', 'Fibonacci with a memo', T, 'memoisation', 900, ['recursion', 'memoisation', 'dp'],
    '<p>Print fib(n), where fib(0) = 0, fib(1) = 1 and fib(n) = fib(n−1) + fib(n−2). The plain recursion makes billions of calls for n = 90; remember each answer the first time you compute it.</p>',
    '<p>One integer n (0 ≤ n ≤ 90).</p>',
    '<p>fib(n). It fits in a signed 64-bit integer.</p>', s_fib,
    [one(10), one(0)], [one(1), one(2), one(90), one(50)],
    lambda: one(rint(0, 90)), n_rand=5, viz='rec-fib-memo')


def s_stairs(s):
    n = int(s)
    w = [1, 1, 2]
    for i in range(3, n + 1):
        w.append((w[-1] + w[-2] + w[-3]) % MOD)
    return str(w[n] % MOD)


add('rec-c-stairs', 'Climbing stairs', T, 'memoisation', 1000, ['recursion', 'memoisation', 'dp'],
    '<p>You climb a staircase of n steps, taking 1, 2 or 3 steps at a time. In how many different ways can you reach the top? Print the answer mod 10<sup>9</sup> + 7.</p>'
    '<p>ways(n) = ways(n−1) + ways(n−2) + ways(n−3), with ways(0) = 1 and nothing below 0.</p>',
    '<p>One integer n (1 ≤ n ≤ 1000).</p>',
    '<p>The number of ways mod 10<sup>9</sup> + 7.</p>', s_stairs,
    [one(4), one(1)], [one(2), one(3), one(1000), one(999)],
    lambda: one(rint(1, 1000)), n_rand=5, viz='rec-fib-memo')


def s_grid(s):
    ls = s.strip().split('\n')
    r, c = map(int, ls[0].split())
    g = [l.strip() for l in ls[1:1 + r]]
    w = [[0] * c for _ in range(r)]
    for i in range(r):
        for j in range(c):
            if g[i][j] == '#':
                continue
            if i == 0 and j == 0:
                w[i][j] = 1
                continue
            w[i][j] = ((w[i - 1][j] if i else 0) + (w[i][j - 1] if j else 0)) % MOD
    return str(w[r - 1][c - 1])


def _grid(r, c, p):
    g = [''.join('#' if random.random() < p else '.' for _ in range(c)) for _ in range(r)]
    g[0] = '.' + g[0][1:]
    g[-1] = g[-1][:-1] + '.'
    return f'{r} {c}\n' + '\n'.join(g) + '\n'


add('rec-c-grid-paths', 'Paths around walls', T, 'memoisation', 1200, ['recursion', 'memoisation', 'dp', 'grids'],
    '<p>A grid has open cells <code>.</code> and walls <code>#</code>. Starting at the top-left cell, you may move only right or down, never into a wall. How many paths reach the bottom-right cell? Print the count mod 10<sup>9</sup> + 7.</p>'
    '<p>paths(i, j) = paths(i−1, j) + paths(i, j−1), and a wall has 0. Remember each cell’s answer.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 100). Then r lines of c characters. The two corners are open.</p>',
    '<p>The number of paths mod 10<sup>9</sup> + 7.</p>', s_grid,
    ['3 3\n...\n.#.\n...\n', '2 2\n.#\n#.\n'], ['1 1\n.\n', _grid(100, 100, 0), _grid(1, 100, 0), _grid(100, 100, 0.05)],
    lambda: _grid(rint(1, 100), rint(1, 100), random.choice([0.0, 0.1, 0.25])), n_rand=6, viz='rec-fib-memo')


def s_decode(s):
    w = first(s)
    n = len(w)
    f = [0] * (n + 1)
    f[n] = 1
    for i in range(n - 1, -1, -1):
        if w[i] == '0':
            continue
        f[i] = f[i + 1]
        if i + 1 < n and 10 <= int(w[i:i + 2]) <= 26:
            f[i] = (f[i] + f[i + 2]) % MOD
    return str(f[0] % MOD)


add('rec-c-decode-ways', 'Ways to decode', T, 'memoisation', 1400, ['recursion', 'memoisation', 'dp', 'strings'],
    '<p>Letters are written as numbers: A = 1, B = 2, …, Z = 26, with nothing between them. How many messages could a digit string be? <code>226</code> could be BZ, VF or BBF: 3. Print the count mod 10<sup>9</sup> + 7.</p>'
    '<p>From position i, read one digit (not 0) or two digits (10 to 26), and remember the count for each i.</p>',
    '<p>One line of digits (1 ≤ length ≤ 2000).</p>',
    '<p>The count mod 10<sup>9</sup> + 7 (0 if there is no way).</p>', s_decode,
    [one('226'), one('06')], [one('0'), one('10'), one('1' * 2000), one('2' * 2000), one('101'), one('100')],
    lambda: one(rs(rint(1, 2000), '1122' + '0123456789' * (1 if random.random() < 0.5 else 0))), n_rand=6, viz='rec-fib-memo')


def s_binom(s):
    out = []
    C = [[1]]
    for n in range(1, 1001):
        row = [1] * (n + 1)
        prev = C[-1]
        for k in range(1, n):
            row[k] = (prev[k - 1] + prev[k]) % MOD
        C.append(row)
    for n, k in qread(s):
        out.append(str(C[int(n)][int(k)]))
    return '\n'.join(out)


def _bin_case():
    n = rint(0, 1000)
    return (n, rint(0, n))


add('rec-c-binomial-memo', 'Choose with a memo', T, 'memoisation', 1100, ['recursion', 'memoisation', 'combinatorics'],
    '<p>Answer T questions: what is C(n, k) mod 10<sup>9</sup> + 7? Use C(n, k) = C(n−1, k−1) + C(n−1, k) with C(n, 0) = C(n, n) = 1, and remember every value you compute, so all the questions share the work.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n and k (0 ≤ k ≤ n ≤ 1000).</p>',
    '<p>One line per question.</p>', s_binom,
    [qlines([(5, 2), (4, 0), (10, 5)])], [qlines([(0, 0), (1000, 500), (1000, 1), (1000, 1000)])],
    lambda: qlines([_bin_case() for _ in range(rint(1, 2000))]), n_rand=6, viz='rec-fib-memo')


# ───────────────────────── 8. Recursion to iteration ─────────────────────────

def s_josephus(s):
    n, k = ints(s)
    j = 0
    for m in range(2, n + 1):
        j = (j + k) % m
    return str(j + 1)


add('rec-c-josephus', 'The last one standing', T, 'to-iteration', 1300, ['recursion', 'math', 'iteration'],
    '<p>n people stand in a circle, numbered 1 to n. Starting from person 1, count k people around the circle; the k-th leaves. Counting starts again from the next person. Who is left at the end?</p>'
    '<p>The recurrence J(1) = 0, J(m) = (J(m−1) + k) mod m (positions from 0) is recursive, but n can be 10<sup>6</sup>: that many nested calls overflows the stack. Run it as a loop.</p>',
    '<p>One line with n and k (1 ≤ n ≤ 10<sup>6</sup>, 1 ≤ k ≤ 10<sup>9</sup>).</p>',
    '<p>The number of the last person.</p>', s_josephus,
    ['5 2\n', '7 3\n'], ['1 1\n', '1000000 1\n', '1000000 2\n', '1000000 1000000000\n', '2 1000000000\n'],
    lambda: f'{rint(1, 10**6)} {rint(1, 10**9)}\n', n_rand=6, viz='rec-explicit-stack')


def s_nested(s):
    w = first(s)
    depth = 0
    total = 0
    i = 0
    while i < len(w):
        ch = w[i]
        if ch == '[':
            depth += 1
            i += 1
        elif ch == ']':
            depth -= 1
            i += 1
        elif ch == ',':
            i += 1
        else:
            j = i + 1
            while j < len(w) and w[j].isdigit():
                j += 1
            total += int(w[i:j]) * depth
            i = j
    return str(total)


def _nested(budget, max_depth):
    parts = []

    def build(d, room):
        items = []
        while room > 0 and (not items or random.random() < 0.7):
            if d < max_depth and random.random() < 0.35:
                inner, used = build(d + 1, room - 2)
                items.append(inner)
                room -= used
            else:
                x = str(rint(-1000, 1000))
                items.append(x)
                room -= len(x) + 1
        s = '[' + ','.join(items) + ']'
        return s, len(s)
    parts.append(build(1, budget)[0])
    return one(parts[0])


def _deep(d):
    return one('[' * d + '5' + ']' * d)


def _deep_mixed(d):
    s = ''.join(f'[{rint(-9, 9)},' for _ in range(d)) + '7' + ']' * d
    return one(s)


add('rec-c-nested-sum', 'Weighted nested sum', T, 'to-iteration', 1400, ['recursion', 'stack', 'iteration', 'parsing'],
    '<p>A nested list is written with brackets, like <code>[1,[2,[3]],4]</code>. Each number counts times its depth: the outer list has depth 1. Here the sum is 1·1 + 2·2 + 3·3 + 4·1 = 18.</p>'
    '<p>A recursive parser is natural, but the nesting can be 10<sup>5</sup> deep. Keep the depth in a counter (or a stack of your own) instead of in the call stack.</p>',
    '<p>One line with the list, at most 2·10<sup>5</sup> characters. Numbers are integers between −1000 and 1000; there are no spaces. Lists may be empty: <code>[]</code>.</p>',
    '<p>The weighted sum.</p>', s_nested,
    [one('[1,[2,[3]],4]'), one('[[],[-5]]')], [one('[]'), one('[7]'), _deep(99995), _deep_mixed(30000), one('[' + ','.join(['1000'] * 39000) + ']')],
    lambda: _nested(rint(10, 5000), rint(1, 30)), n_rand=6, viz='rec-explicit-stack')


def s_prefix(s):
    toks = first(s).split()
    st = []
    for tkn in reversed(toks):
        if tkn in '+-*':
            a = st.pop()
            b = st.pop()
            st.append((a + b) % MOD if tkn == '+' else (a - b) % MOD if tkn == '-' else a * b % MOD)
        else:
            st.append(int(tkn) % MOD)
    return str(st[0])


def _prefix(n_ops, chain=False):
    # build a random expression tree with n_ops operators, emitted in prefix order
    import itertools  # noqa: F401
    out = []
    if chain:
        for _ in range(n_ops):
            out.append(random.choice('+-*'))
            out.append(str(rint(0, 99)))
        out.append(str(rint(0, 99)))
        return one(' '.join(out))
    # random tree: pick sizes recursively without recursion depth issues (small n)
    def gen(k):
        if k == 0:
            return [str(rint(0, 10**9))]
        left = rint(0, k - 1)
        return [random.choice('+-*')] + gen(left) + gen(k - 1 - left)
    return one(' '.join(gen(n_ops)))


add('rec-c-prefix-eval', 'Evaluate prefix notation', T, 'to-iteration', 1500, ['recursion', 'stack', 'iteration', 'parsing'],
    '<p>An expression in prefix notation puts each operator before its two operands: <code>* + 2 3 4</code> means (2 + 3) · 4 = 20. Evaluate it mod 10<sup>9</sup> + 7, printing a result in [0, 10<sup>9</sup> + 7).</p>'
    '<p>The recursive evaluator reads an operator, evaluates two operands, combines them. The nesting can be 10<sup>5</sup> deep, so use a stack of your own: scan from the right, push numbers, and let each operator pop two.</p>',
    '<p>One line of tokens separated by single spaces: operators <code>+</code>, <code>-</code>, <code>*</code> and integers from 0 to 10<sup>9</sup>. There are at most 2·10<sup>5</sup> + 1 tokens and the expression is valid.</p>',
    '<p>The value mod 10<sup>9</sup> + 7.</p>', s_prefix,
    [one('* + 2 3 4'), one('- 3 10')], [one('42'), _prefix(60000, chain=True), one('- 0 1000000000')],
    lambda: _prefix(rint(1, 300)), n_rand=6, viz='rec-explicit-stack')
