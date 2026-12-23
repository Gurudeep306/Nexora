"""Two pointers — judged problems."""
import random
import string
from collections import Counter
from itertools import combinations
from lib import *  # noqa: F401,F403

T = 'two-pointers'


def read_arr(s):
    v = ints(s)
    return v[0], v[1:1 + v[0]]


def read_nk(s):
    v = ints(s)
    return v[0], v[1], v[2:2 + v[0]]


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def text(n, alpha):
    return ''.join(random.choice(alpha) for _ in range(n))


def yn(b):
    return 'YES' if b else 'NO'


# ─────────────────────────── Opposite ends ───────────────────────────

def sol_reverse(s):
    n, a = read_arr(s)
    return fmt(a[::-1])


add('tp-c-reverse', 'Reverse the array', T, 'opposite-ends', 800, ['two pointers'],
    '<p>Reverse the array in place with two pointers and print it.</p>', N_SPEC, '<p>The reversed array.</p>', sol_reverse,
    [arr_input([1, 2, 3, 4, 5]), arr_input([9, 8])], [arr_input([7]), arr_input([1, 1, 2])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -10**6, 10**6)),
    viz='tp-reverse')


def clean(w):
    return [c.lower() for c in w if c.isalnum()]


def sol_pal(s):
    w = s.rstrip('\n')
    lo, hi = 0, len(w) - 1
    while lo < hi:
        if not w[lo].isalnum():
            lo += 1
        elif not w[hi].isalnum():
            hi -= 1
        elif w[lo].lower() != w[hi].lower():
            return 'NO'
        else:
            lo, hi = lo + 1, hi - 1
    return 'YES'


def brute_pal(s):
    c = clean(s.rstrip('\n'))
    return yn(c == c[::-1])


def gen_pal(n):
    half = text(n // 2, 'abcAB1 ,.')
    mid = random.choice(['', 'x', ' '])
    w = half + mid + half[::-1] or 'a'
    if random.random() < 0.4:
        w = list(w)
        w[random.randrange(len(w))] = random.choice('abz9')
        w = ''.join(w)
    w = w.strip() or 'a'
    return w + '\n'


check(sol_pal, brute_pal, lambda: gen_pal(random.randint(1, 12)))
add('tp-c-palindrome', 'Valid palindrome', T, 'opposite-ends', 1000, ['two pointers', 'strings'],
    '<p>A line of text is a palindrome if, after removing everything except letters and digits and ignoring case, it reads the same forwards and backwards. Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>One line of 1 to 2·10<sup>5</sup> printable ASCII characters (it does not start or end with a space).</p>', '<p>YES or NO.</p>', sol_pal,
    ['No lemon, no melon\n', 'race a car\n', 'Was it a car or a cat I saw?\n'],
    ['a\n', '.,\n', 'ab\n', '0P\n', 'Aa\n'],
    lambda: gen_pal(random.randint(1, SIZE)), large=lambda: gen_pal(60000),
    viz='tp-palindrome')


def is_pal(w, i, j):
    while i < j:
        if w[i] != w[j]:
            return False
        i, j = i + 1, j - 1
    return True


def sol_almost(s):
    w = s.strip()
    lo, hi = 0, len(w) - 1
    while lo < hi:
        if w[lo] != w[hi]:
            return yn(is_pal(w, lo + 1, hi) or is_pal(w, lo, hi - 1))
        lo, hi = lo + 1, hi - 1
    return 'YES'


def brute_almost(s):
    w = s.strip()
    return yn(w == w[::-1] or any((w[:i] + w[i + 1:]) == (w[:i] + w[i + 1:])[::-1] for i in range(len(w))))


def gen_almost(n):
    half = text(n // 2, 'abc')
    w = list(half + random.choice(['', 'a']) + half[::-1])
    for _ in range(random.choice([0, 1, 1, 2])):
        w.insert(random.randint(0, len(w)), random.choice('abcd'))
    return ''.join(w or ['a']) + '\n'


check(sol_almost, brute_almost, lambda: gen_almost(random.randint(1, 10)))
add('tp-c-almost-palindrome', 'Palindrome after one deletion', T, 'opposite-ends', 1300, ['two pointers', 'strings'],
    '<p>Can the word become a palindrome by deleting <b>at most one</b> letter? Print <code>YES</code> or <code>NO</code>.</p><p>Walk inwards; at the first mismatch, try skipping the left letter or the right letter.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>YES or NO.</p>', sol_almost,
    ['abca\n', 'abc\n', 'racecar\n'],
    ['a\n', 'ab\n', 'aab\n', 'eeccccbebaeeabebccceea\n'],
    lambda: gen_almost(random.randint(1, SIZE)), large=lambda: gen_almost(60000))


def sol_rwords(s):
    return ' '.join(s.split()[::-1])


def gen_words(k):
    return ' '.join(text(random.randint(1, 8), 'abcdefgh') for _ in range(k)) + '\n'


add('tp-c-reverse-words', 'Reverse the words', T, 'opposite-ends', 1100, ['two pointers', 'strings'],
    '<p>Print the words of the line in reverse order. Words are separated by single spaces.</p><p>In place: reverse the whole line, then reverse each word back.</p>',
    '<p>One line of 1 to 10<sup>5</sup> lowercase words separated by single spaces.</p>', '<p>The words in reverse order, separated by single spaces.</p>', sol_rwords,
    ['the sky is blue\n', 'hello world\n'], ['a\n', 'ab cd\n'],
    lambda: gen_words(random.randint(1, 600)), large=lambda: gen_words(12000))


def sol_rotate(s):
    n, k, a = read_nk(s)
    k %= n
    return fmt(a[n - k:] + a[:n - k])


add('tp-c-rotate', 'Rotate right by k', T, 'opposite-ends', 1100, ['two pointers', 'arrays'],
    '<p>Rotate the array k steps to the right (the last k values move to the front) and print it.</p><p>With O(1) extra memory: reverse the whole array, then the first k mod n values, then the rest.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers.</p>', '<p>The rotated array.</p>', sol_rotate,
    [in_nk([1, 2, 3, 4, 5, 6, 7], 3), in_nk([-1, -100, 3, 99], 2)],
    [in_nk([5], 7), in_nk([1, 2], 0), in_nk([1, 2, 3], 3), in_nk([1, 2, 3], 10**9)],
    lambda: (lambda n: in_nk(rand_arr(n, -10**6, 10**6), random.randint(0, 10**9 if random.random() < 0.3 else 2 * n)))(random.randint(1, SIZE)))


VOW = set('aeiouAEIOU')


def sol_rvowels(s):
    w = list(s.strip())
    lo, hi = 0, len(w) - 1
    while lo < hi:
        if w[lo] not in VOW:
            lo += 1
        elif w[hi] not in VOW:
            hi -= 1
        else:
            w[lo], w[hi] = w[hi], w[lo]
            lo, hi = lo + 1, hi - 1
    return ''.join(w)


def brute_rvowels(s):
    w = list(s.strip())
    vs = [c for c in w if c in VOW][::-1]
    it = iter(vs)
    return ''.join(next(it) if c in VOW else c for c in w)


check(sol_rvowels, brute_rvowels, lambda: text(random.randint(1, 12), 'aeEbcuo') + '\n')
add('tp-c-reverse-vowels', 'Reverse only the vowels', T, 'opposite-ends', 1000, ['two pointers', 'strings'],
    '<p>Reverse the order of the vowels (a, e, i, o, u in either case) in the word, leaving every other letter in place. Print the result.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> English letters.</p>', '<p>The new word.</p>', sol_rvowels,
    ['hello\n', 'leetcode\n', 'Algorithm\n'], ['a\n', 'bcd\n', 'aA\n'],
    lambda: text(random.randint(1, SIZE), string.ascii_letters + 'aeiouAEIOU' * 3) + '\n',
    large=lambda: text(60000, string.ascii_letters) + '\n')


# ─────────────────────────── Same direction ───────────────────────────

def sol_dedupe(s):
    n, a = read_arr(s)
    out = [a[0]]
    for x in a[1:]:
        if x != out[-1]:
            out.append(x)
    return f"{len(out)}\n{fmt(out)}"


add('tp-c-dedupe', 'Remove duplicates from a sorted array', T, 'same-direction', 900, ['two pointers'],
    '<p>The array is sorted. Remove duplicates in place so each value appears once. Print the number of unique values, then the unique values in order.</p>',
    N_SPEC + '<p>The values are sorted in non-decreasing order.</p>', '<p>Line 1: k. Line 2: the k values.</p>', sol_dedupe,
    [arr_input([1, 1, 2, 3, 3, 3, 5]), arr_input([4, 4, 4])], [arr_input([9]), arr_input([1, 2, 3])],
    lambda: arr_input(sorted(random.randint(0, random.choice([5, 50, 10**6])) for _ in range(random.randint(1, SIZE)))),
    viz='tp-dedupe')


def sol_zeroes(s):
    n, a = read_arr(s)
    nz = [x for x in a if x != 0]
    return fmt(nz + [0] * (len(a) - len(nz)))


add('tp-c-move-zeroes', 'Move zeroes to the end', T, 'same-direction', 900, ['two pointers'],
    '<p>Move every 0 to the end of the array while keeping the relative order of the non-zero values. Print the result.</p>',
    N_SPEC, '<p>The rearranged array.</p>', sol_zeroes,
    [arr_input([0, 1, 0, 3, 12]), arr_input([0, 0, 1])], [arr_input([0]), arr_input([4, 5]), arr_input([0, 0, 0])],
    lambda: arr_input([0 if random.random() < 0.4 else random.randint(-100, 100) for _ in range(random.randint(1, SIZE))]),
    viz='tp-move-zeroes')


def sol_remove(s):
    n, v, a = read_nk(s)
    out = [x for x in a if x != v]
    return f"{len(out)}\n{fmt(out)}" if out else '0'


add('tp-c-remove-value', 'Remove every copy of a value', T, 'same-direction', 800, ['two pointers'],
    '<p>Remove every occurrence of v from the array in place, keeping the order of the rest. Print how many values remain, then (if any remain) the remaining values.</p>',
    '<p>The first line contains n and v (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers. All values are between −10<sup>6</sup> and 10<sup>6</sup>.</p>',
    '<p>Line 1: k, the number of values left. Line 2 (only if k &gt; 0): those values.</p>', sol_remove,
    [in_nk([3, 2, 2, 3], 3), in_nk([0, 1, 2, 2, 3, 0, 4, 2], 2)],
    [in_nk([1], 1), in_nk([1], 2), in_nk([5, 5, 5], 5)],
    lambda: (lambda n: in_nk(rand_arr(n, 0, 5), random.randint(0, 5)))(random.randint(1, SIZE)))


def sol_two_copies(s):
    n, a = read_arr(s)
    w = 0
    for x in a:
        if w < 2 or x != a[w - 2]:
            a[w] = x
            w += 1
    return f"{w}\n{fmt(a[:w])}"


def brute_two_copies(s):
    n, a = read_arr(s)
    c = Counter()
    out = []
    for x in a:
        if c[x] < 2:
            out.append(x)
            c[x] += 1
    return f"{len(out)}\n{fmt(out)}"


check(sol_two_copies, brute_two_copies, lambda: arr_input(sorted(rand_arr(random.randint(1, 10), 0, 4))))
add('tp-c-dedupe-two', 'At most two copies', T, 'same-direction', 1200, ['two pointers'],
    '<p>The array is sorted. Remove values in place so that each value appears <b>at most twice</b>, keeping the order. Print the new length, then the values.</p><p>Compare each value with the one two places back in the kept part, not in the input.</p>',
    N_SPEC + '<p>The values are sorted in non-decreasing order.</p>', '<p>Line 1: k. Line 2: the k values.</p>', sol_two_copies,
    [arr_input([1, 1, 1, 2, 2, 3]), arr_input([0, 0, 1, 1, 1, 1, 2, 3, 3])],
    [arr_input([7]), arr_input([7, 7]), arr_input([7, 7, 7])],
    lambda: arr_input(sorted(rand_arr(random.randint(1, SIZE), 0, random.choice([5, 100, 10**6])))))


def sol_subseq(s):
    a, b = lines_of(s)[:2]
    a, b = a.strip(), b.strip()
    i = 0
    for ch in b:
        if i < len(a) and a[i] == ch:
            i += 1
    return yn(i == len(a))


def brute_subseq(s):
    a, b = lines_of(s)[:2]
    a, b = a.strip(), b.strip()
    it = iter(b)
    return yn(all(c in it for c in a))


def gen_subseq(n, m):
    b = text(m, 'abc')
    if random.random() < 0.5:
        idx = sorted(random.sample(range(m), min(n, m)))
        a = ''.join(b[i] for i in idx) or 'a'
    else:
        a = text(n, 'abc')
    return f"{a}\n{b}\n"


check(sol_subseq, brute_subseq, lambda: gen_subseq(random.randint(1, 5), random.randint(1, 9)))
add('tp-c-subsequence', 'Is it a subsequence?', T, 'same-direction', 900, ['two pointers', 'strings'],
    '<p>Is s a subsequence of t, that is, can s be obtained by deleting zero or more letters of t without changing the order of the rest? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>Line 1: s. Line 2: t. Both are 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>YES or NO.</p>', sol_subseq,
    ['abc\nahbgdc\n', 'axc\nahbgdc\n'], ['a\na\n', 'aa\na\n', 'b\nabc\n', 'abcd\nabc\n'],
    lambda: gen_subseq(random.randint(1, 500), random.randint(1, SIZE)), large=lambda: gen_subseq(20000, 60000),
    viz='tp-subsequence')


def typed(w):
    out = []
    for c in w:
        if c == '#':
            if out:
                out.pop()
        else:
            out.append(c)
    return out


def sol_backspace(s):
    a, b = [x.strip() for x in lines_of(s)[:2]]
    i, j = len(a) - 1, len(b) - 1
    while True:
        skip = 0
        while i >= 0 and (a[i] == '#' or skip):
            skip += 1 if a[i] == '#' else -1
            i -= 1
        skip = 0
        while j >= 0 and (b[j] == '#' or skip):
            skip += 1 if b[j] == '#' else -1
            j -= 1
        if i < 0 or j < 0:
            return yn(i < 0 and j < 0)
        if a[i] != b[j]:
            return 'NO'
        i, j = i - 1, j - 1


def brute_backspace(s):
    a, b = [x.strip() for x in lines_of(s)[:2]]
    return yn(typed(a) == typed(b))


def gen_bs(n):
    a = text(n, 'ab##')
    b = a if random.random() < 0.3 else text(n, 'ab##')
    if random.random() < 0.3:
        b = ''.join(typed(a)) + 'c#'
    return f"{a}\n{b or 'a'}\n"


check(sol_backspace, brute_backspace, lambda: gen_bs(random.randint(1, 8)), 600)
add('tp-c-backspace', 'Compare with backspaces', T, 'same-direction', 1300, ['two pointers', 'strings'],
    '<p>Each line is what someone typed, where <code>#</code> is a backspace (a backspace on empty text does nothing). Do both lines produce the same text? Print <code>YES</code> or <code>NO</code>.</p><p>For O(1) memory, walk both lines from the <b>back</b>, counting backspaces to skip.</p>',
    '<p>Two lines, each of 1 to 2·10<sup>5</sup> characters, each a lowercase letter or <code>#</code>.</p>', '<p>YES or NO.</p>', sol_backspace,
    ['ab#c\nad#c\n', 'ab##\nc#d#\n', 'a#c\nb\n'], ['#\n#\n', 'a\n#a\n', 'a##b\nb\n', 'xy#z\nxzz#\n'],
    lambda: gen_bs(random.randint(1, SIZE)), large=lambda: gen_bs(60000))


def sol_long(s):
    name, typ = [x.strip() for x in lines_of(s)[:2]]
    i = 0
    for j, c in enumerate(typ):
        if i < len(name) and name[i] == c:
            i += 1
        elif j == 0 or c != typ[j - 1]:
            return 'NO'
    return yn(i == len(name))


def groups(w):
    out = []
    for c in w:
        if out and out[-1][0] == c:
            out[-1][1] += 1
        else:
            out.append([c, 1])
    return out


def brute_long(s):
    name, typ = [x.strip() for x in lines_of(s)[:2]]
    g, h = groups(name), groups(typ)
    return yn(len(g) == len(h) and all(x[0] == y[0] and x[1] <= y[1] for x, y in zip(g, h)))


def gen_long(n):
    name = text(n, 'abc')
    typ = ''.join(c * random.choice([1, 1, 2, 3]) for c in name)
    if random.random() < 0.4:
        t = list(typ)
        t[random.randrange(len(t))] = random.choice('abc')
        typ = ''.join(t)
    return f"{name}\n{typ}\n"


check(sol_long, brute_long, lambda: gen_long(random.randint(1, 6)), 600)
add('tp-c-long-pressed', 'Long-pressed keys', T, 'same-direction', 1200, ['two pointers', 'strings'],
    '<p>A friend typed their name, but some keys may have been held down, so a letter can appear several times in a row instead of once. Could <code>typed</code> come from <code>name</code> this way? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>Line 1: name. Line 2: typed. Each is 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>YES or NO.</p>', sol_long,
    ['alex\naaleex\n', 'saeed\nssaaedd\n'], ['a\na\n', 'a\nb\n', 'ab\naab\n', 'aab\nab\n', 'abc\nabcc\n', 'abc\nabcd\n'],
    lambda: gen_long(random.randint(1, 50000)), large=lambda: gen_long(30000))


# ─────────────────────────── Pair sum ───────────────────────────

def sol_pair(s):
    n, t, a = read_nk(s)
    lo, hi = 0, n - 1
    while lo < hi:
        x = a[lo] + a[hi]
        if x == t:
            return 'YES'
        if x < t:
            lo += 1
        else:
            hi -= 1
    return 'NO'


def gen_pair():
    n = random.randint(1, SIZE)
    a = sorted(random.randint(-10**6, 10**6) for _ in range(n))
    t = a[random.randint(0, n - 1)] + a[random.randint(0, n - 1)] if random.random() < 0.5 else random.randint(-2 * 10**6, 2 * 10**6)
    return f"{n} {t}\n{fmt(a)}\n"


add('tp-c-pair-sum', 'Pair with sum in a sorted array', T, 'pair-sum', 900, ['two pointers'],
    '<p>The array is sorted in non-decreasing order. Is there a pair of <b>different positions</b> i &lt; j with a<sub>i</sub> + a<sub>j</sub> = T? Print YES or NO.</p>',
    '<p>First line n and T. Second line n sorted integers (|a<sub>i</sub>| ≤ 10<sup>6</sup>).</p>', '<p>YES or NO.</p>', sol_pair,
    ["7 17\n1 3 4 6 8 11 14\n", "4 100\n1 2 3 4\n"], ["1 10\n5\n", "2 10\n5 5\n", "3 10\n5 6 7\n"], gen_pair,
    viz='tp-pair-sum')


def sol_count_eq(s):
    n, t, a = read_nk(s)
    lo, hi, cnt = 0, n - 1, 0
    while lo < hi:
        x = a[lo] + a[hi]
        if x < t:
            lo += 1
        elif x > t:
            hi -= 1
        elif a[lo] == a[hi]:
            k = hi - lo + 1
            cnt += k * (k - 1) // 2
            break
        else:
            l2 = lo
            while a[l2] == a[lo]:
                l2 += 1
            h2 = hi
            while a[h2] == a[hi]:
                h2 -= 1
            cnt += (l2 - lo) * (hi - h2)
            lo, hi = l2, h2
    return str(cnt)


def brute_count_eq(s):
    n, t, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] == t))


def gen_ceq(n, span):
    a = sorted(rand_arr(n, -span, span))
    return in_nk(a, a[random.randrange(n)] + a[random.randrange(n)] if random.random() < 0.8 else random.randint(-2 * span, 2 * span))


check(sol_count_eq, brute_count_eq, lambda: gen_ceq(random.randint(1, 12), 4), 600)
add('tp-c-count-equal', 'Count pairs with the exact sum', T, 'pair-sum', 1400, ['two pointers', 'counting'],
    '<p>The array is sorted. Count the pairs of positions i &lt; j with a<sub>i</sub> + a<sub>j</sub> = T. Values repeat, and the answer can exceed 2<sup>31</sup>.</p><p>When the ends match, count the run of equal values at each end and multiply; if both ends hold the same value, every pair inside the run counts.</p>',
    '<p>First line n and T (1 ≤ n ≤ 2·10<sup>5</sup>, |T| ≤ 2·10<sup>9</sup>). Second line n sorted integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_count_eq,
    [in_nk([1, 1, 2, 3, 3, 3, 4], 4), in_nk([2, 2, 2, 2], 4)],
    [in_nk([5], 10), in_nk([1, 9], 10), in_nk([1, 2, 3], 100), in_nk([5] * 3000, 10)],
    lambda: gen_ceq(random.randint(1, SIZE), random.choice([5, 1000, 10**9])), large=lambda: gen_ceq(20000, 50))


def sol_count_less(s):
    n, t, a = read_nk(s)
    a = sorted(a)
    lo, hi, cnt = 0, n - 1, 0
    while lo < hi:
        if a[lo] + a[hi] < t:
            cnt += hi - lo
            lo += 1
        else:
            hi -= 1
    return str(cnt)


def brute_count_less(s):
    n, t, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] < t))


check(sol_count_less, brute_count_less, lambda: in_nk(rand_arr(random.randint(1, 10), -5, 5), random.randint(-8, 8)))
add('tp-c-count-less', 'Count pairs with a small sum', T, 'pair-sum', 1200, ['two pointers', 'sorting'],
    '<p>Count the pairs of positions i &lt; j with a<sub>i</sub> + a<sub>j</sub> &lt; T. The array is <b>not</b> sorted; sorting does not change the answer.</p>',
    '<p>First line n and T (1 ≤ n ≤ 2·10<sup>5</sup>, |T| ≤ 2·10<sup>9</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_count_less,
    [in_nk([3, 1, 4, 5, 7, 9], 10), in_nk([-1, 1, 2, 3, 1], 2)],
    [in_nk([4], 100), in_nk([5, 5], 10), in_nk([5, 5], 11), in_nk([1] * 3000, 3)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), -10**9, 10**9), random.randint(-2 * 10**9, 2 * 10**9)),
    viz='tp-count-pairs')


def sol_closest_pair(s):
    n, t, a = read_nk(s)
    lo, hi, best = 0, n - 1, None
    while lo < hi:
        x = a[lo] + a[hi]
        if best is None or abs(x - t) < abs(best - t) or (abs(x - t) == abs(best - t) and x < best):
            best = x
        if x < t:
            lo += 1
        elif x > t:
            hi -= 1
        else:
            break
    return str(best)


def brute_closest_pair(s):
    n, t, a = read_nk(s)
    return str(min((a[i] + a[j] for i in range(n) for j in range(i + 1, n)), key=lambda x: (abs(x - t), x)))


check(sol_closest_pair, brute_closest_pair, lambda: in_nk(sorted(rand_arr(random.randint(2, 10), -9, 9)), random.randint(-20, 20)), 600)
add('tp-c-pair-closest', 'Pair sum closest to a target', T, 'pair-sum', 1200, ['two pointers'],
    '<p>The array is sorted. Choose two different positions whose values add up to a sum as close as possible to T. Print that sum; if two sums are equally close, print the smaller.</p>',
    '<p>First line n and T (2 ≤ n ≤ 2·10<sup>5</sup>, |T| ≤ 2·10<sup>9</sup>). Second line n sorted integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_closest_pair,
    [in_nk([1, 3, 4, 7, 10], 15), in_nk([-4, -1, 2, 5], 2)],
    [in_nk([1, 2], 100), in_nk([1, 3], 3), in_nk([1, 4, 6], 7)],
    lambda: in_nk(sorted(rand_arr(random.randint(2, SIZE), -10**9, 10**9)), random.randint(-2 * 10**9, 2 * 10**9)))


def sol_diff_k(s):
    n, k, a = read_nk(s)
    i, j = 0, 1
    while j < n:
        d = a[j] - a[i]
        if i != j and d == k:
            return 'YES'
        if d < k or i == j:
            j += 1
        else:
            i += 1
    return 'NO'


def brute_diff_k(s):
    n, k, a = read_nk(s)
    return yn(any(a[j] - a[i] == k for i in range(n) for j in range(i + 1, n)))


check(sol_diff_k, brute_diff_k, lambda: in_nk(sorted(rand_arr(random.randint(1, 9), 0, 9)), random.randint(0, 6)), 800)
add('tp-c-diff-k', 'Pair with difference k', T, 'pair-sum', 1300, ['two pointers'],
    '<p>The array is sorted. Are there positions i &lt; j with a<sub>j</sub> − a<sub>i</sub> = k? Print <code>YES</code> or <code>NO</code>.</p><p>Here both pointers move right: a small difference moves j, a large one moves i.</p>',
    '<p>First line n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 2·10<sup>9</sup>). Second line n sorted integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>YES or NO.</p>', sol_diff_k,
    [in_nk([1, 4, 6, 9, 12], 5), in_nk([1, 2, 4, 8], 5), in_nk([3, 3], 0)],
    [in_nk([7], 0), in_nk([1, 2, 3], 0), in_nk([-10**9, 10**9], 2 * 10**9)],
    lambda: in_nk(sorted(rand_arr(random.randint(1, SIZE), -10**6, 10**6)), random.choice([0, 1, random.randint(0, 2 * 10**6)])))


def sol_squares(s):
    n, a = read_arr(s)
    out = [0] * n
    lo, hi = 0, n - 1
    for w in range(n - 1, -1, -1):
        if abs(a[lo]) > abs(a[hi]):
            out[w] = a[lo] * a[lo]
            lo += 1
        else:
            out[w] = a[hi] * a[hi]
            hi -= 1
    return fmt(out)


check(sol_squares, lambda s: fmt(sorted(x * x for x in read_arr(s)[1])), lambda: arr_input(sorted(rand_arr(random.randint(1, 9), -9, 9))))
add('tp-c-sorted-squares', 'Squares of a sorted array', T, 'pair-sum', 1000, ['two pointers'],
    '<p>The array is sorted and may contain negative values. Print the squares of all values in non-decreasing order, in O(n).</p><p>The largest square is always at one of the two ends: fill the answer from the back.</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n sorted integers (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>', '<p>n integers.</p>', sol_squares,
    [arr_input([-4, -1, 0, 3, 10]), arr_input([-7, -3, 2, 3, 11])],
    [arr_input([0]), arr_input([-5, -3]), arr_input([1, 2, 3])],
    lambda: arr_input(sorted(rand_arr(random.randint(1, SIZE), -10**4, 10**4))))


def sol_boats(s):
    n, lim, a = read_nk(s)
    a = sorted(a)
    lo, hi, boats = 0, n - 1, 0
    while lo <= hi:
        if a[lo] + a[hi] <= lim:
            lo += 1
        hi -= 1
        boats += 1
    return str(boats)


def brute_boats(s):
    n, lim, a = read_nk(s)
    best = [0] * (1 << n)
    for m in range(1, 1 << n):
        idx = [i for i in range(n) if m >> i & 1]
        first = idx[0]
        r = m & ~(1 << first)
        b = best[r] + 1
        for j in idx[1:]:
            if a[first] + a[j] <= lim:
                b = min(b, best[r & ~(1 << j)] + 1)
        best[m] = b
    return str(best[(1 << n) - 1])


check(sol_boats, brute_boats, lambda: (lambda a: in_nk(a, random.randint(max(a), 2 * max(a))))(rand_arr(random.randint(1, 8), 1, 9)), 200)
add('tp-c-boats', 'Boats to save people', T, 'pair-sum', 1300, ['two pointers', 'greedy', 'sorting'],
    '<p>Each boat carries at most two people whose total weight is at most L. Every person weighs at most L. What is the smallest number of boats that carries everyone?</p><p>Sort. The heaviest person must go in some boat: pair them with the lightest if possible, otherwise alone.</p>',
    '<p>First line n and L (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ L ≤ 10<sup>9</sup>). Second line n weights (1 ≤ w<sub>i</sub> ≤ L).</p>', '<p>One integer.</p>', sol_boats,
    [in_nk([3, 2, 2, 1], 3), in_nk([3, 5, 3, 4], 5)],
    [in_nk([5], 5), in_nk([1, 2], 3), in_nk([2, 2], 3), in_nk([1] * 5, 2)],
    lambda: (lambda n, L: in_nk(rand_arr(n, 1, L), L))(random.randint(1, SIZE), random.choice([10, 1000, 10**9])))


# ─────────────────────────── 3-sum and k-sum ───────────────────────────

def sol_three_sum(s):
    n, a = read_arr(s)
    a = sorted(a)
    cnt = 0
    for i in range(n):
        if i and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, n - 1
        while lo < hi:
            t = a[i] + a[lo] + a[hi]
            if t < 0:
                lo += 1
            elif t > 0:
                hi -= 1
            else:
                cnt += 1
                lo += 1
                while lo < hi and a[lo] == a[lo - 1]:
                    lo += 1
                hi -= 1
    return str(cnt)


def brute_three_sum(s):
    n, a = read_arr(s)
    return str(len({tuple(sorted(c)) for c in combinations(a, 3) if sum(c) == 0}))


def gen_three(n=None):
    n = n or random.randint(1, 3000)
    span = max(6, n // 3)
    return arr_input([random.randint(-span, span) for _ in range(n)])


check(sol_three_sum, brute_three_sum, lambda: arr_input(rand_arr(random.randint(1, 12), -6, 6)))
add('tp-c-three-sum', '3-sum: count the triplets', T, 'k-sum', 1500, ['two pointers', 'sorting'],
    '<p>Count the <b>distinct</b> triplets of values {x, y, z} (taken from three different positions) with x + y + z = 0. Two triplets are the same if they contain the same values, e.g. (−1, 0, 1) and (0, 1, −1).</p><p>Sort, fix the first element, and run two pointers on the rest, skipping duplicates, for O(n²).</p>',
    '<p>First line n (1 ≤ n ≤ 3000). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>5</sup>).</p>', '<p>One integer.</p>', sol_three_sum,
    [arr_input([-1, 0, 1, 2, -1, -4]), arr_input([0, 0, 0, 0])],
    [arr_input([0]), arr_input([1, -1]), arr_input([0, 0, 0]), arr_input([1, 2, 3]), arr_input([-2, 1, 1, 1, -2, 4])],
    gen_three, n_rand=6, large=lambda: arr_input([random.randint(-1500, 1500) for _ in range(3000)]),
    viz='tp-three-sum')


def sol_three_closest(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    best = None
    for i in range(n):
        lo, hi = i + 1, n - 1
        while lo < hi:
            x = a[i] + a[lo] + a[hi]
            if best is None or abs(x - t) < abs(best - t) or (abs(x - t) == abs(best - t) and x < best):
                best = x
            if x < t:
                lo += 1
            elif x > t:
                hi -= 1
            else:
                return str(x)
    return str(best)


def brute_three_closest(s):
    v = ints(s)
    n, t = v[0], v[1]
    return str(min((sum(c) for c in combinations(v[2:2 + n], 3)), key=lambda x: (abs(x - t), x)))


check(sol_three_closest, brute_three_closest, lambda: arr_input(rand_arr(random.randint(3, 9), -9, 9), extra_before=str(random.randint(-30, 30))))
add('tp-c-three-closest', '3-sum closest', T, 'k-sum', 1500, ['two pointers', 'sorting'],
    '<p>Choose three elements at different positions whose sum is as close as possible to T. Print that sum. If two sums are equally close, print the smaller one.</p>',
    '<p>First line n and T (3 ≤ n ≤ 3000, |T| ≤ 3·10<sup>4</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_three_closest,
    [arr_input([-1, 2, 1, -4], extra_before='1'), arr_input([0, 0, 0], extra_before='1')],
    [arr_input([1, 1, 1], extra_before='100'), arr_input([1, 2, 4, 8], extra_before='10'), arr_input([-3, 0, 3, 5], extra_before='1')],
    lambda: arr_input(rand_arr(random.randint(3, 3000), -10**4, 10**4), extra_before=str(random.randint(-3 * 10**4, 3 * 10**4))), n_rand=6,
    viz='tp-three-closest')


def sol_three_smaller(s):
    n, t, a = read_nk(s)
    a = sorted(a)
    cnt = 0
    for i in range(n - 2):
        lo, hi = i + 1, n - 1
        while lo < hi:
            if a[i] + a[lo] + a[hi] < t:
                cnt += hi - lo
                lo += 1
            else:
                hi -= 1
    return str(cnt)


def brute_three_smaller(s):
    n, t, a = read_nk(s)
    return str(sum(1 for c in combinations(a, 3) if sum(c) < t))


check(sol_three_smaller, brute_three_smaller, lambda: in_nk(rand_arr(random.randint(1, 9), -5, 5), random.randint(-8, 8)))
add('tp-c-three-smaller', 'Triples with a small sum', T, 'k-sum', 1500, ['two pointers', 'sorting', 'counting'],
    '<p>Count the triples of positions i &lt; j &lt; k with a<sub>i</sub> + a<sub>j</sub> + a<sub>k</sub> &lt; T.</p><p>Sort, fix the smallest value, and count pairs below T − a<sub>i</sub> many at a time, as in lesson 3.</p>',
    '<p>First line n and T (1 ≤ n ≤ 3000, |T| ≤ 10<sup>9</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>8</sup>).</p>', '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_three_smaller,
    [in_nk([-2, 0, 1, 3], 2), in_nk([3, 1, 0, -2], 4)],
    [in_nk([1], 5), in_nk([1, 2, 3], 6), in_nk([1, 2, 3], 7), in_nk([0] * 3000, 1)],
    lambda: in_nk(rand_arr(random.randint(1, 3000), -10**8, 10**8), random.randint(-10**9, 10**9)), n_rand=6)


def sol_four_sum(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    cnt = 0
    for i in range(n):
        if i and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, n):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            lo, hi = j + 1, n - 1
            while lo < hi:
                x = a[i] + a[j] + a[lo] + a[hi]
                if x < t:
                    lo += 1
                elif x > t:
                    hi -= 1
                else:
                    cnt += 1
                    lo += 1
                    while lo < hi and a[lo] == a[lo - 1]:
                        lo += 1
                    hi -= 1
    return str(cnt)


def brute_four_sum(s):
    v = ints(s)
    n, t = v[0], v[1]
    return str(len({tuple(sorted(c)) for c in combinations(v[2:2 + n], 4) if sum(c) == t}))


check(sol_four_sum, brute_four_sum, lambda: arr_input(rand_arr(random.randint(1, 9), -4, 4), extra_before=str(random.randint(-4, 4))))
add('tp-c-four-sum', '4-sum: count the quadruplets', T, 'k-sum', 1700, ['two pointers', 'sorting'],
    '<p>Count the distinct quadruplets of values (from four different positions) whose sum is T. Quadruplets with the same multiset of values count once.</p><p>Two loops for the first two values (skipping repeats in both), then two pointers: O(n³). Sums reach 4·10<sup>9</sup>: use 64-bit arithmetic.</p>',
    '<p>First line n and T (1 ≤ n ≤ 200, |T| ≤ 4·10<sup>9</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_four_sum,
    [arr_input([1, 0, -1, 0, -2, 2], extra_before='0'), arr_input([2, 2, 2, 2, 2], extra_before='8')],
    [arr_input([1, 2, 3], extra_before='6'), arr_input([10**9] * 4, extra_before=str(4 * 10**9)), arr_input([0, 0, 0, 0], extra_before='0')],
    lambda: arr_input(rand_arr(random.randint(1, 200), -60, 60), extra_before=str(random.randint(-20, 20))), n_rand=6,
    large=lambda: arr_input([random.randint(-60, 60) for _ in range(200)], extra_before='3'))


def sol_triangles(s):
    n, a = read_arr(s)
    a = sorted(a)
    cnt = 0
    for k in range(n - 1, 1, -1):
        lo, hi = 0, k - 1
        while lo < hi:
            if a[lo] + a[hi] > a[k]:
                cnt += hi - lo
                hi -= 1
            else:
                lo += 1
    return str(cnt)


def brute_triangles(s):
    n, a = read_arr(s)
    return str(sum(1 for x, y, z in combinations(sorted(a), 3) if x + y > z))


check(sol_triangles, brute_triangles, lambda: arr_input(rand_arr(random.randint(1, 9), 1, 9)))
add('tp-c-triangles', 'Count the triangles', T, 'k-sum', 1500, ['two pointers', 'sorting', 'counting'],
    '<p>Count the triples of positions i &lt; j &lt; k whose three lengths can form a triangle with positive area (the two shorter lengths add up to more than the longest).</p><p>Sort and fix the longest side a<sub>k</sub>. If a<sub>lo</sub> + a<sub>hi</sub> &gt; a<sub>k</sub>, every index between lo and hi also works with hi.</p>',
    '<p>First line n (1 ≤ n ≤ 3000). Second line n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>6</sup>).</p>', '<p>One integer.</p>', sol_triangles,
    [arr_input([2, 2, 3, 4]), arr_input([4, 2, 3, 4])],
    [arr_input([1]), arr_input([1, 1, 2]), arr_input([1, 1, 1]), arr_input([5] * 3000)],
    lambda: arr_input(rand_arr(random.randint(1, 3000), 1, random.choice([20, 10**6]))), n_rand=6)


# ─────────────────────────── Partitioning ───────────────────────────

def sol_dutch(s):
    n, a = read_arr(s)
    return fmt(sorted(a))


add('tp-c-dutch', 'Sort 0s, 1s and 2s', T, 'partitioning', 1100, ['two pointers', 'dutch flag'],
    '<p>The array contains only 0, 1 and 2. Sort it in one pass with O(1) extra memory (the Dutch national flag) and print it.</p>',
    N_SPEC + '<p>Each a<sub>i</sub> is 0, 1 or 2.</p>', '<p>The sorted array.</p>', sol_dutch,
    [arr_input([2, 0, 2, 1, 1, 0]), arr_input([2, 0, 1])],
    [arr_input([0]), arr_input([2, 2, 2]), arr_input([1, 0]), arr_input([2, 1, 0, 0, 1, 2])],
    lambda: arr_input([random.randint(0, 2) for _ in range(random.randint(1, SIZE))]),
    viz='tp-dutch')


def sol_min_swaps(s):
    n, a = read_arr(s)
    lo, hi, swaps = 0, n - 1, 0
    while lo < hi:
        while lo < hi and a[lo] % 2 == 0:
            lo += 1
        while lo < hi and a[hi] % 2 != 0:
            hi -= 1
        if lo < hi:
            a[lo], a[hi] = a[hi], a[lo]
            swaps += 1
    return str(swaps)


def brute_min_swaps(s):
    n, a = read_arr(s)
    e = sum(1 for x in a if x % 2 == 0)
    return str(sum(1 for x in a[:e] if x % 2 != 0))


check(sol_min_swaps, brute_min_swaps, lambda: arr_input(rand_arr(random.randint(1, 10), 1, 9)))
add('tp-c-min-swaps-parity', 'Fewest swaps: evens first', T, 'partitioning', 1200, ['two pointers', 'partition'],
    '<p>A swap exchanges any two values. What is the smallest number of swaps that puts every even value before every odd value?</p><p>The two-ends partition swaps only values that are on the wrong side, and each swap fixes two of them.</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_min_swaps,
    [arr_input([3, 8, 5, 2, 7, 6, 1, 4]), arr_input([2, 4, 1, 3])],
    [arr_input([1]), arr_input([1, 2]), arr_input([2, 1]), arr_input([1, 3, 5, 2, 4, 6])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 1, 10**9)),
    viz='tp-partition')


def sol_lomuto(s):
    n, a = read_arr(s)
    pivot = a[-1]
    i = 0
    for j in range(n - 1):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[-1] = a[-1], a[i]
    return f"{i}\n{fmt(a)}"


add('tp-c-lomuto', 'Lomuto partition step', T, 'partitioning', 1200, ['two pointers', 'partition', 'quick sort'],
    '<p>Run exactly this partition (quick sort\'s Lomuto scheme) and print the pivot\'s final index, then the array:</p><pre>pivot = a[n − 1]; i = 0\nfor j = 0 .. n − 2:\n    if a[j] &lt; pivot: swap a[i], a[j]; i = i + 1\nswap a[i], a[n − 1]</pre><p>This is the reader/writer pattern: j reads, i marks the end of the "smaller than pivot" part.</p>',
    N_SPEC + '<p>Values are between −10<sup>9</sup> and 10<sup>9</sup>.</p>', '<p>Line 1: the pivot\'s final index. Line 2: the array after the partition.</p>', sol_lomuto,
    [arr_input([3, 8, 2, 5, 1, 4, 7, 6]), arr_input([9, 1, 8, 2, 5])],
    [arr_input([4]), arr_input([1, 2]), arr_input([2, 1]), arr_input([5, 5, 5, 5])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -10**9 if random.random() < 0.5 else 0, 10**9 if random.random() < 0.5 else 10)))


def sol_three_way(s):
    n, p, a = read_nk(s)
    lo, mid, hi = 0, 0, n - 1
    while mid <= hi:
        if a[mid] < p:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == p:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    return f"{lo} {mid}\n{fmt(a)}"


add('tp-c-three-way', 'Three-way partition around a pivot', T, 'partitioning', 1300, ['two pointers', 'dutch flag', 'partition'],
    '<p>Run exactly this Dutch-flag partition around the value p, then print lo and mid, and then the array:</p><pre>lo = mid = 0; hi = n − 1\nwhile mid ≤ hi:\n    if a[mid] &lt; p: swap a[lo], a[mid]; lo++; mid++\n    elif a[mid] = p: mid++\n    else: swap a[mid], a[hi]; hi−−</pre><p>Afterwards a[0..lo − 1] &lt; p, a[lo..mid − 1] = p and a[mid..] &gt; p: three-way quick sort\'s partition.</p>',
    '<p>The first line contains n and p (1 ≤ n ≤ 2·10<sup>5</sup>, |p| ≤ 10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>Line 1: lo and mid. Line 2: the array.</p>', sol_three_way,
    [in_nk([4, 9, 4, 1, 7, 4, 2], 4), in_nk([5, 1, 9], 3)],
    [in_nk([3], 3), in_nk([1], 3), in_nk([9], 3), in_nk([2, 2, 2], 2)],
    lambda: (lambda n: in_nk(rand_arr(n, 0, 9), random.randint(0, 9)))(random.randint(1, SIZE)))


# ─────────────────────────── Merging ───────────────────────────

def sol_merge(s):
    L = lines_of(s)
    n, m = ints(L[0])
    return fmt(sorted(ints(L[1]) + ints(L[2])))


def two_sorted(n, m, span):
    return sorted(rand_arr(n, -span, span)), sorted(rand_arr(m, -span, span))


def in_two(A, B):
    return f"{len(A)} {len(B)}\n{fmt(A)}\n{fmt(B)}\n"


add('tp-c-merge', 'Merge two sorted arrays', T, 'merging', 900, ['two pointers', 'merge'],
    '<p>A and B are sorted in non-decreasing order. Print all n + m values in sorted order, in O(n + m) time.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. (|values| ≤ 10<sup>6</sup>.)</p>', '<p>n + m integers.</p>', sol_merge,
    ["4 5\n1 4 7 9\n2 3 8 10 12\n", "3 3\n1 2 3\n4 5 6\n"],
    ["1 1\n5\n5\n", "2 3\n-5 -1\n-9 0 0\n", "3 1\n1 1 1\n1\n"],
    lambda: in_two(*two_sorted(random.randint(1, SIZE), random.randint(1, SIZE), 10**6)),
    viz='tp-merge')


def sol_intersect(s):
    L = lines_of(s)
    A, B = ints(L[1]), ints(L[2])
    out = sorted(set(A) & set(B))
    return f"{len(out)}\n{fmt(out)}" if out else '0'


add('tp-c-intersect', 'Common values', T, 'merging', 1000, ['two pointers', 'merge'],
    '<p>A and B are sorted. Print how many <b>distinct</b> values appear in both, then those values in increasing order.</p><p>Advance the pointer with the smaller value; on equal values record it once and skip its repeats.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. Values are sorted, |values| ≤ 10<sup>9</sup>.</p>', '<p>Line 1: k. Line 2 (only if k &gt; 0): the k values.</p>', sol_intersect,
    ["5 5\n1 2 4 5 8\n2 3 5 7 8\n", "4 3\n1 1 2 2\n2 2 3\n"],
    ["1 1\n5\n6\n", "1 1\n5\n5\n", "3 3\n1 1 1\n1 1 1\n"],
    lambda: in_two(*two_sorted(random.randint(1, SIZE), random.randint(1, SIZE), random.choice([30, 10**9]))))


def sol_intersect_multi(s):
    L = lines_of(s)
    A, B = ints(L[1]), ints(L[2])
    c = Counter(A) & Counter(B)
    out = sorted(c.elements())
    return f"{len(out)}\n{fmt(out)}" if out else '0'


add('tp-c-intersect-multi', 'Common values with repeats', T, 'merging', 1100, ['two pointers', 'merge'],
    '<p>A and B are sorted. A value that appears x times in A and y times in B appears min(x, y) times in the answer. Print the answer\'s length, then its values in order.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. Values are sorted, |values| ≤ 10<sup>9</sup>.</p>', '<p>Line 1: k. Line 2 (only if k &gt; 0): the k values.</p>', sol_intersect_multi,
    ["4 3\n1 2 2 3\n2 2 2\n", "5 4\n1 1 2 5 9\n1 1 1 9\n"],
    ["1 1\n4\n9\n", "2 2\n7 7\n7 7\n"],
    lambda: in_two(*two_sorted(random.randint(1, SIZE), random.randint(1, SIZE), random.choice([10, 10**9]))))


def sol_union(s):
    L = lines_of(s)
    out = sorted(set(ints(L[1])) | set(ints(L[2])))
    return f"{len(out)}\n{fmt(out)}"


add('tp-c-union', 'Union of two sorted arrays', T, 'merging', 1000, ['two pointers', 'merge'],
    '<p>A and B are sorted. Print how many distinct values appear in A or B (or both), then those values in increasing order.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. Values are sorted, |values| ≤ 10<sup>9</sup>.</p>', '<p>Line 1: k. Line 2: the k values.</p>', sol_union,
    ["5 5\n1 2 4 5 8\n2 3 5 7 8\n", "3 2\n1 1 1\n1 2\n"],
    ["1 1\n5\n5\n", "1 1\n9\n-9\n"],
    lambda: in_two(*two_sorted(random.randint(1, SIZE), random.randint(1, SIZE), random.choice([30, 10**9]))))


def sol_lower_median(s):
    L = lines_of(s)
    A, B = ints(L[1]), ints(L[2])
    allv = sorted(A + B)
    return str(allv[(len(allv) - 1) // 2])


add('tp-c-lower-median', 'Lower median of two sorted arrays', T, 'merging', 1200, ['two pointers', 'merge'],
    '<p>A and B are sorted. Merged together, their n + m values have a lower median: the value at position ⌈(n + m) / 2⌉ when counting from 1. Print it.</p><p>Merge with two pointers but stop as soon as you reach that position: no output array is needed.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. Values are sorted, |values| ≤ 10<sup>9</sup>.</p>', '<p>One integer.</p>', sol_lower_median,
    ["3 2\n1 3 8\n2 7\n", "2 2\n1 2\n3 4\n"],
    ["1 1\n5\n1\n", "1 1\n2\n2\n", "1 3\n10\n1 2 3\n"],
    lambda: in_two(*two_sorted(random.randint(1, SIZE), random.randint(1, SIZE), 10**9)))


def sol_common3(s):
    L = lines_of(s)
    A, B, C = ints(L[1]), ints(L[2]), ints(L[3])
    out = sorted(set(A) & set(B) & set(C))
    return f"{len(out)}\n{fmt(out)}" if out else '0'


def gen3(n, span):
    return [sorted(rand_arr(random.randint(1, n), -span, span)) for _ in range(3)]


def in_three(A, B, C):
    return f"{len(A)} {len(B)} {len(C)}\n{fmt(A)}\n{fmt(B)}\n{fmt(C)}\n"


add('tp-c-common-three', 'Common to three sorted arrays', T, 'merging', 1200, ['two pointers', 'merge'],
    '<p>Three arrays are sorted. Print how many distinct values appear in all three, then those values in increasing order.</p><p>Three pointers: if all three values are equal, record it; otherwise advance the pointer with the smallest value.</p>',
    '<p>First line n, m, p (1 ≤ each ≤ 10<sup>5</sup>). Then three lines, one sorted array each (|values| ≤ 10<sup>9</sup>).</p>', '<p>Line 1: k. Line 2 (only if k &gt; 0): the k values.</p>', sol_common3,
    ["5 4 5\n1 5 10 20 40\n6 7 20 80\n3 4 15 20 30\n", "3 3 3\n1 2 3\n2 3 4\n3 4 5\n"],
    ["1 1 1\n7\n7\n7\n", "1 1 1\n1\n2\n3\n"],
    lambda: in_three(*gen3(SIZE, random.choice([20, 10**9]))))


def sol_min_diff(s):
    L = lines_of(s)
    A, B = sorted(ints(L[1])), sorted(ints(L[2]))
    i = j = 0
    best = None
    while i < len(A) and j < len(B):
        d = abs(A[i] - B[j])
        best = d if best is None else min(best, d)
        if A[i] < B[j]:
            i += 1
        else:
            j += 1
    return str(best)


def brute_min_diff(s):
    L = lines_of(s)
    return str(min(abs(x - y) for x in ints(L[1]) for y in ints(L[2])))


check(sol_min_diff, brute_min_diff, lambda: in_two(rand_arr(random.randint(1, 7), -20, 20), rand_arr(random.randint(1, 7), -20, 20)))
add('tp-c-min-diff', 'Smallest difference between two arrays', T, 'merging', 1200, ['two pointers', 'sorting'],
    '<p>Pick one value from A and one from B so that |a − b| is as small as possible. Print that smallest difference. The arrays are <b>not</b> sorted.</p><p>Sort both, then walk them like a merge, always advancing the smaller value.</p>',
    '<p>First line n and m (1 ≤ n, m ≤ 2·10<sup>5</sup>). Line 2: A. Line 3: B. (|values| ≤ 10<sup>9</sup>.)</p>', '<p>One integer.</p>', sol_min_diff,
    ["5 5\n1 3 15 11 2\n23 127 235 19 8\n", "2 2\n10 5\n40 26\n"],
    ["1 1\n5\n5\n", "1 1\n-1000000000\n1000000000\n"],
    lambda: in_two(rand_arr(random.randint(1, SIZE), -10**9, 10**9), rand_arr(random.randint(1, SIZE), -10**9, 10**9)))


# ─────────────────────────── Water ───────────────────────────

def sol_container(s):
    n, h = read_arr(s)
    i, j, best = 0, n - 1, 0
    while i < j:
        best = max(best, (j - i) * min(h[i], h[j]))
        if h[i] < h[j]:
            i += 1
        else:
            j -= 1
    return str(best)


def brute_container(s):
    n, h = read_arr(s)
    return str(max((j - i) * min(h[i], h[j]) for i in range(n) for j in range(i + 1, n)))


def gen_heights(n=None, hi=10**4):
    n = n or random.randint(2, SIZE)
    return arr_input([random.randint(0, hi) for _ in range(n)])


check(sol_container, brute_container, lambda: gen_heights(random.randint(2, 12), 9))
add('tp-c-container', 'Container with most water', T, 'water', 1300, ['two pointers', 'greedy'],
    '<p>Vertical lines stand at x = 0, 1, …, n − 1 with heights h<sub>i</sub>. Two lines and the x-axis form a container holding (j − i) · min(h<sub>i</sub>, h<sub>j</sub>) water. Print the maximum.</p><p>O(n): start with the widest pair and always move the shorter line inwards.</p>',
    '<p>First line n (2 ≤ n ≤ 2·10<sup>5</sup>). Second line n integers (0 ≤ h<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_container,
    [arr_input([1, 8, 6, 2, 5, 4, 8, 3, 7]), arr_input([1, 1])],
    [arr_input([0, 0]), arr_input([5, 0, 0, 5]), arr_input([1, 2, 3, 4, 5]), arr_input([10000] * 7)],
    gen_heights, large=lambda: gen_heights(20000),
    viz='tp-container')


def water_each(h):
    n = len(h)
    lm, rm = [0] * n, [0] * n
    m = 0
    for i in range(n):
        m = max(m, h[i])
        lm[i] = m
    m = 0
    for i in range(n - 1, -1, -1):
        m = max(m, h[i])
        rm[i] = m
    return [min(lm[i], rm[i]) - h[i] for i in range(n)]


def sol_trap(s):
    n, h = read_arr(s)
    i, j, lmax, rmax, water = 0, n - 1, 0, 0, 0
    while i < j:
        if h[i] < h[j]:
            lmax = max(lmax, h[i])
            water += lmax - h[i]
            i += 1
        else:
            rmax = max(rmax, h[j])
            water += rmax - h[j]
            j -= 1
    return str(water)


check(sol_trap, lambda s: str(sum(water_each(read_arr(s)[1]))), lambda: gen_heights(random.randint(1, 12), 6))
add('tp-c-trap', 'Trapping rain water', T, 'water', 1500, ['two pointers', 'prefix max'],
    '<p>Bars of width 1 have heights h<sub>0</sub> … h<sub>n−1</sub>. After it rains, how many units of water are trapped between them?</p><p>The water above bar i is min(highest bar to its left, highest bar to its right) − h<sub>i</sub>. Two pointers settle one bar per step with O(1) memory.</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n integers (0 ≤ h<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_trap,
    [arr_input([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), arr_input([4, 2, 0, 3, 2, 5])],
    [arr_input([5]), arr_input([1, 2, 3, 4]), arr_input([4, 3, 2, 1]), arr_input([3, 0, 3]), arr_input([0, 0, 0])],
    lambda: gen_heights(random.randint(1, SIZE)), large=lambda: gen_heights(20000),
    viz='tp-trap')


def sol_water_each(s):
    n, h = read_arr(s)
    out = [0] * n
    i, j, lmax, rmax = 0, n - 1, 0, 0
    while i < j:
        if h[i] < h[j]:
            lmax = max(lmax, h[i])
            out[i] = lmax - h[i]
            i += 1
        else:
            rmax = max(rmax, h[j])
            out[j] = rmax - h[j]
            j -= 1
    return fmt(out)


check(sol_water_each, lambda s: fmt(water_each(read_arr(s)[1])), lambda: gen_heights(random.randint(1, 12), 6))
add('tp-c-water-each', 'Water above every bar', T, 'water', 1400, ['two pointers', 'prefix max'],
    '<p>Bars of width 1 have heights h<sub>0</sub> … h<sub>n−1</sub>. After rain, print the depth of water standing above <b>each</b> bar.</p><p>The two-pointer walk settles one bar per step; record each bar\'s water instead of only adding it up.</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n integers (0 ≤ h<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>n integers.</p>', sol_water_each,
    [arr_input([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), arr_input([3, 0, 2, 0, 4])],
    [arr_input([5]), arr_input([2, 0, 2]), arr_input([1, 2, 3])],
    lambda: gen_heights(random.randint(1, SIZE)), large=lambda: gen_heights(20000))
