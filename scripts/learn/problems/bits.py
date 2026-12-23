"""Bit manipulation — judged problems.

Values are 64-bit unless a problem says otherwise; the 32-bit problems say so
in the statement and keep every value inside an unsigned or signed 32-bit word.
"""
import random
from lib import *  # noqa: F401,F403

T = 'bits'
M32 = (1 << 32) - 1


def rint(a, b):
    return random.randint(a, b)


def one(x):
    return f'{x}\n'


def qlines(vals):
    out = [str(len(vals))]
    for v in vals:
        out.append(' '.join(map(str, v)) if isinstance(v, (tuple, list)) else str(v))
    return '\n'.join(out) + '\n'


def qread(s):
    ls = s.strip().split('\n')
    return [l.split() for l in ls[1:1 + int(ls[0])]]


def yn(b):
    return 'YES' if b else 'NO'


def rbig(bits=60):
    return rint(0, (1 << rint(1, bits)) - 1)


def answers(f, s):
    return '\n'.join(str(f(*map(int, q))) for q in qread(s))


# ───────────────────────── 1. Binary and two's complement ─────────────────────────

add('bit-c-twos-complement', 'The 32 bits of an int', T, 'binary', 900, ['bits', 'twos-complement'],
    '<p>For each signed 32-bit integer x, print the 32 bits that store it in two’s complement, most significant bit first.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 1000). Each of the next T lines holds x (−2<sup>31</sup> ≤ x ≤ 2<sup>31</sup> − 1).</p>',
    '<p>One line of 32 characters per number.</p>',
    lambda s: '\n'.join(format(int(q[0]) & M32, '032b') for q in qread(s)),
    [qlines([5, -1, 0])], [qlines([2**31 - 1, -2**31, -2, 1])],
    lambda: qlines([rint(-2**31, 2**31 - 1) for _ in range(rint(1, 200))]), n_rand=6, viz='bit-twos')


def s_frombin(s):
    return '\n'.join(str(int(q[0], 2)) for q in qread(s))


def _bin(n):
    return format(n, 'b')


add('bit-c-from-binary', 'Binary to decimal', T, 'binary', 800, ['bits'],
    '<p>Each line is a number written in binary, without leading zeros (or just <code>0</code>). Print its value in decimal.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 1000). Each of the next T lines holds a binary string of at most 62 digits.</p>',
    '<p>One line per number.</p>', s_frombin,
    [qlines(['1011', '0', '1'])], [qlines(['1' * 62, '1' + '0' * 61, '10'])],
    lambda: qlines([_bin(rbig(62)) for _ in range(rint(1, 200))]), n_rand=6, viz='bit-place-value')


def s_signed8(s):
    out = []
    for q in qread(s):
        v = int(q[0], 2)
        out.append(str(v - 256 if v >= 128 else v))
    return '\n'.join(out)


add('bit-c-signed-byte', 'Read a signed byte', T, 'binary', 900, ['bits', 'twos-complement'],
    '<p>Each line holds 8 bits of a signed byte in two’s complement. Print the value it stores. The top bit is worth −128 instead of +128.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 256). Each of the next T lines holds exactly 8 characters, each 0 or 1.</p>',
    '<p>One line per byte, between −128 and 127.</p>', s_signed8,
    [qlines(['00000101', '11111111', '10000000'])], [qlines([format(v, '08b') for v in range(256)])],
    lambda: qlines([format(rint(0, 255), '08b') for _ in range(rint(1, 100))]), n_rand=5, viz='bit-twos')


add('bit-c-bit-length', 'How many bits?', T, 'binary', 800, ['bits'],
    '<p>For each n, print how many binary digits it has: the position of its highest 1 bit plus one. For n = 0 print 0.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(lambda n: n.bit_length(), s),
    [qlines([5, 0, 8])], [qlines([1, 10**18, 2**59, 2**59 - 1])],
    lambda: qlines([rbig(59) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-place-value')


# ───────────────────────── 2. AND, OR, XOR, NOT ─────────────────────────

add('bit-c-and-or-xor', 'AND, OR and XOR', T, 'operators', 800, ['bits'],
    '<p>For each pair a, b print a AND b, a OR b and a XOR b.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds a and b (0 ≤ a, b ≤ 10<sup>18</sup>).</p>',
    '<p>For each pair, the three numbers on one line.</p>',
    lambda s: '\n'.join(f'{int(a) & int(b)} {int(a) | int(b)} {int(a) ^ int(b)}' for a, b in qread(s)),
    [qlines([(12, 10), (0, 7)])], [qlines([(10**18, 10**18), (2**59, 2**59 - 1), (0, 0)])],
    lambda: qlines([(rbig(59), rbig(59)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-ops')


def xor_to(n):
    return [n, 1, n + 1, 0][n % 4]


add('bit-c-xor-l-to-r', 'XOR of l to r', T, 'operators', 1100, ['bits', 'xor', 'math'],
    '<p>Print l XOR (l + 1) XOR … XOR r. The XOR of 0 to n repeats with period 4 (n, 1, n + 1, 0), and a range is two of those XORed together.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds l and r (1 ≤ l ≤ r ≤ 10<sup>18</sup>).</p>',
    '<p>One line per query.</p>', lambda s: answers(lambda l, r: xor_to(r) ^ xor_to(l - 1), s),
    [qlines([(1, 4), (3, 5), (7, 7)])], [qlines([(1, 10**18), (10**18, 10**18), (1, 1), (2, 3)])],
    lambda: qlines([tuple(sorted((rint(1, 10**18), rint(1, 10**18)))) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-xor-prefix')


def range_and(l, r):
    shift = 0
    while l != r:
        l >>= 1
        r >>= 1
        shift += 1
    return l << shift


def _range_case():
    l = rbig(59)
    return (l, l + rint(0, 1 << rint(0, 20)))


add('bit-c-range-and', 'AND of a range', T, 'operators', 1300, ['bits'],
    '<p>Print l AND (l + 1) AND … AND r. Looping over the range is too slow: think about which bits survive.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds l and r (0 ≤ l ≤ r ≤ 2·10<sup>18</sup>).</p>',
    '<p>One line per query.</p>', lambda s: answers(range_and, s),
    [qlines([(5, 7), (12, 15), (1, 2)])], [qlines([(0, 0), (2**60, 2**60), (2**60 - 1, 2**60), (0, 2 * 10**18)])],
    lambda: qlines([_range_case() for _ in range(rint(1, 500))]), n_rand=6, viz='bit-range-and')


def complement(n):
    return 1 if n == 0 else n ^ ((1 << n.bit_length()) - 1)


add('bit-c-complement', 'Flip the bits that matter', T, 'operators', 900, ['bits'],
    '<p>Flip every bit of n from its highest 1 bit down (the leading zeros stay zeros). 5 = 101 becomes 010 = 2. For n = 0 the answer is 1.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(complement, s),
    [qlines([5, 1, 0])], [qlines([10**18, 2**59, 2**59 - 1, 7])],
    lambda: qlines([rbig(59) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-ops')


# ───────────────────────── 3. Shifts ─────────────────────────

add('bit-c-shift-ops', 'Multiply and divide by shifting', T, 'shifts', 800, ['bits', 'shifts'],
    '<p>For each x and k print x · 2<sup>k</sup> and ⌊x / 2<sup>k</sup>⌋, using shifts.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds x and k (0 ≤ x ≤ 10<sup>9</sup>, 0 ≤ k ≤ 30).</p>',
    '<p>For each query, the two numbers on one line.</p>',
    lambda s: '\n'.join(f'{int(x) << int(k)} {int(x) >> int(k)}' for x, k in qread(s)),
    [qlines([(5, 3), (100, 2)])], [qlines([(10**9, 30), (0, 30), (1, 0), (7, 30)])],
    lambda: qlines([(rint(0, 10**9), rint(0, 30)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-shift')


def rev32(x):
    return int(format(x, '032b')[::-1], 2)


add('bit-c-reverse-bits', 'Reverse 32 bits', T, 'shifts', 1100, ['bits', 'shifts'],
    '<p>Treat x as an unsigned 32-bit number and reverse the order of its 32 bits: bit 0 becomes bit 31 and so on. Print the new number.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds x (0 ≤ x &lt; 2<sup>32</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(rev32, s),
    [qlines([1, 6, 0])], [qlines([M32, 2**31, 43261596, 1 << 16])],
    lambda: qlines([rint(0, M32) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-shift')


def rotl(x, k):
    k %= 32
    return ((x << k) | (x >> (32 - k))) & M32 if k else x


add('bit-c-rotate', 'Rotate 32 bits', T, 'shifts', 1100, ['bits', 'shifts'],
    '<p>Rotate the unsigned 32-bit number x left by k places: bits pushed out on the left come back in on the right.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds x and k (0 ≤ x &lt; 2<sup>32</sup>, 0 ≤ k ≤ 10<sup>9</sup>).</p>',
    '<p>One line per query.</p>', lambda s: answers(rotl, s),
    [qlines([(1, 1), (2**31, 1), (6, 32)])], [qlines([(M32, 7), (0, 5), (1, 31), (1, 10**9)])],
    lambda: qlines([(rint(0, M32), rint(0, 64 if random.random() < 0.7 else 10**9)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-shift')


add('bit-c-gray-code', 'Gray code', T, 'shifts', 1200, ['bits', 'shifts', 'xor'],
    '<p>Print the n-bit Gray code: the numbers i XOR (i &gt;&gt; 1) for i = 0, 1, …, 2<sup>n</sup> − 1, each as n binary digits. Neighbours differ in exactly one bit.</p>',
    '<p>One integer n (1 ≤ n ≤ 12).</p>',
    '<p>2<sup>n</sup> lines of n digits.</p>',
    lambda s: '\n'.join(format(i ^ (i >> 1), f'0{int(s)}b') for i in range(1 << int(s))),
    [one(2), one(1)], [one(3), one(12), one(11)],
    lambda: one(rint(1, 12)), n_rand=3, viz='bit-shift')


# ───────────────────────── 4. Masks ─────────────────────────

def s_bitops(s):
    ls = s.strip().split('\n')
    x = int(ls[0].split()[0])
    out = []
    for l in ls[1:]:
        op, i = l.split()
        i = int(i)
        if op == 'set':
            x |= 1 << i
        elif op == 'clear':
            x &= ~(1 << i)
        elif op == 'toggle':
            x ^= 1 << i
        else:
            out.append('1' if x >> i & 1 else '0')
            continue
        out.append(str(x))
    return '\n'.join(out)


def _ops(x, q):
    ops = [f'{random.choice(["set", "clear", "toggle", "test"])} {rint(0, 59)}' for _ in range(q)]
    return f'{x} {q}\n' + '\n'.join(ops) + '\n'


add('bit-c-bit-ops', 'Set, clear, toggle, test', T, 'masks', 900, ['bits', 'masks'],
    '<p>Start with x. Each operation names a bit i: <code>set</code> makes it 1, <code>clear</code> makes it 0, <code>toggle</code> flips it, <code>test</code> asks for it. After set, clear or toggle print the new x; after test print the bit (0 or 1).</p>',
    '<p>The first line holds x and q (0 ≤ x &lt; 2<sup>60</sup>, 1 ≤ q ≤ 10<sup>4</sup>). Each of the next q lines holds an operation and i (0 ≤ i ≤ 59).</p>',
    '<p>One line per operation.</p>', s_bitops,
    ['5 4\ntest 0\nset 1\nclear 0\ntoggle 3\n'], ['0 3\ntest 59\nset 59\ntest 59\n', _ops(2**60 - 1, 50)],
    lambda: _ops(rbig(60), rint(1, 2000)), n_rand=6, viz='bit-masks')


add('bit-c-power-of-two', 'Power of two?', T, 'masks', 800, ['bits', 'masks'],
    '<p>For each n, print YES if n is a power of two (1, 2, 4, 8, …) and NO otherwise. One AND is enough: n &gt; 0 and n &amp; (n − 1) = 0.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', lambda s: '\n'.join(yn(int(q[0]) > 0 and int(q[0]) & (int(q[0]) - 1) == 0) for q in qread(s)),
    [qlines([8, 6, 1])], [qlines([0, 2**59, 2**59 + 1, 10**18])],
    lambda: qlines([(1 << rint(0, 59)) if random.random() < 0.4 else rbig(59) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-pow2')


add('bit-c-lowest-bit', 'The lowest set bit', T, 'masks', 1000, ['bits', 'masks'],
    '<p>For each n ≥ 1, print the value of its lowest 1 bit: 12 = 1100 gives 4. The trick is n AND (−n).</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (1 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(lambda n: n & -n, s),
    [qlines([12, 7, 8])], [qlines([1, 2**59, 10**18, 2**59 + 2**30])],
    lambda: qlines([rint(1, 10**18) >> rint(0, 50) or 1 for _ in range(rint(1, 500))]), n_rand=6, viz='bit-pow2')


def insert_bits(n, m, i, j):
    mask = ((1 << (j - i + 1)) - 1) << i
    return (n & ~mask) | (m << i)


def _ins_case():
    i = rint(0, 59)
    j = rint(i, 59)
    return (rbig(60), rint(0, (1 << (j - i + 1)) - 1), i, j)


add('bit-c-insert-bits', 'Insert bits into a number', T, 'masks', 1200, ['bits', 'masks'],
    '<p>Replace bits i to j of n (inclusive, bit 0 is the lowest) with the bits of m. m fits in j − i + 1 bits. Clear that block with a mask, then OR in m shifted to position i.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n, m, i and j (0 ≤ n &lt; 2<sup>60</sup>, 0 ≤ i ≤ j ≤ 59).</p>',
    '<p>One line per query.</p>', lambda s: answers(insert_bits, s),
    [qlines([(1024, 19, 2, 6), (15, 0, 1, 2)])], [qlines([(2**60 - 1, 0, 0, 59), (0, 2**60 - 1, 0, 59), (0, 1, 59, 59)])],
    lambda: qlines([_ins_case() for _ in range(rint(1, 500))]), n_rand=6, viz='bit-masks')


def extract(n, i, j):
    return (n >> i) & ((1 << (j - i + 1)) - 1)


def _ext_case():
    i = rint(0, 59)
    return (rbig(60), i, rint(i, 59))


add('bit-c-extract-bits', 'Read a block of bits', T, 'masks', 1000, ['bits', 'masks'],
    '<p>Print the number formed by bits i to j of n (inclusive): shift right by i, then keep the low j − i + 1 bits with a mask.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n, i and j (0 ≤ n &lt; 2<sup>60</sup>, 0 ≤ i ≤ j ≤ 59).</p>',
    '<p>One line per query.</p>', lambda s: answers(extract, s),
    [qlines([(108, 2, 4), (255, 0, 3)])], [qlines([(2**60 - 1, 0, 59), (2**59, 59, 59), (0, 3, 9)])],
    lambda: qlines([_ext_case() for _ in range(rint(1, 500))]), n_rand=6, viz='bit-masks')


# ───────────────────────── 5. XOR tricks ─────────────────────────

def _pairs_plus(singles, n_pairs, times=2):
    vals = random.sample(range(1, 10**9), n_pairs + len(singles))
    a = list(singles)
    for v in vals[:n_pairs]:
        if v in singles:
            continue
        a += [v] * times
    random.shuffle(a)
    return arr_input(a)


def s_single(s):
    a = ints(s)[1:]
    x = 0
    for v in a:
        x ^= v
    return str(x)


add('bit-c-single-number', 'The one without a pair', T, 'xor-tricks', 900, ['bits', 'xor'],
    '<p>Every number appears exactly twice except one, which appears once. Find it in O(n) time and O(1) memory.</p>',
    '<p>The first line holds n (odd, 1 ≤ n ≤ 2·10<sup>5</sup>). The second holds the n numbers (1 ≤ value ≤ 10<sup>9</sup>).</p>',
    '<p>The number that appears once.</p>', s_single,
    [arr_input([4, 1, 2, 1, 2]), arr_input([7])], [_pairs_plus([10**9 - 1], 1000)],
    lambda: _pairs_plus([rint(1, 10**9)], rint(0, 1500)), n_rand=6, large=lambda: _pairs_plus([rint(1, 10**9)], 25000), viz='bit-xor-cancel')


def s_missing(s):
    v = ints(s)
    n, a = v[0], v[1:]
    x = 0
    for i in range(n + 1):
        x ^= i
    for t in a:
        x ^= t
    return str(x)


def _missing(n):
    miss = rint(0, n)
    a = [i for i in range(n + 1) if i != miss]
    random.shuffle(a)
    return f'{n}\n{fmt(a)}\n'


add('bit-c-missing-number', 'The missing number', T, 'xor-tricks', 900, ['bits', 'xor'],
    '<p>The numbers 0, 1, …, n with exactly one of them missing are given in any order. Find the missing one.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second holds the n remaining numbers.</p>',
    '<p>The missing number.</p>', s_missing,
    ['3\n3 0 1\n', '1\n1\n'], ['1\n0\n', _missing(1000)],
    lambda: _missing(rint(1, 3000)), n_rand=6, large=lambda: _missing(60000), viz='bit-xor-cancel')


def s_two_singles(s):
    a = ints(s)[1:]
    x = 0
    for v in a:
        x ^= v
    low = x & -x
    p = q = 0
    for v in a:
        if v & low:
            p ^= v
        else:
            q ^= v
    return f'{min(p, q)} {max(p, q)}'


def _two(n_pairs):
    p, q = random.sample(range(1, 10**9), 2)
    return _pairs_plus([p, q], n_pairs)


add('bit-c-two-singles', 'Two without a pair', T, 'xor-tricks', 1400, ['bits', 'xor'],
    '<p>Every number appears exactly twice except two different numbers, which appear once each. Find both in O(n) time and O(1) memory.</p>'
    '<p>XOR everything to get p XOR q. Any 1 bit of it is a bit where p and q differ: split the numbers by that bit and XOR each group.</p>',
    '<p>The first line holds n (even, 2 ≤ n ≤ 2·10<sup>5</sup>). The second holds the n numbers (1 ≤ value ≤ 10<sup>9</sup>).</p>',
    '<p>The two numbers, smaller first.</p>', s_two_singles,
    [arr_input([1, 2, 1, 3, 2, 5]), arr_input([4, 9])], [arr_input([1, 2]), _two(1000)],
    lambda: _two(rint(0, 1500)), n_rand=6, large=lambda: _two(25000), viz='bit-two-singles')


def s_thrice(s):
    a = ints(s)[1:]
    out = 0
    for b in range(31):
        if sum(v >> b & 1 for v in a) % 3:
            out |= 1 << b
    return str(out)


add('bit-c-single-thrice', 'One among triples', T, 'xor-tricks', 1500, ['bits', 'xor', 'counting'],
    '<p>Every number appears exactly three times except one, which appears once. Find it in O(n) time and O(1) memory. XOR alone fails here: count each bit position modulo 3.</p>',
    '<p>The first line holds n (n mod 3 = 1, 1 ≤ n ≤ 10<sup>5</sup>). The second holds the n numbers (1 ≤ value ≤ 10<sup>9</sup>).</p>',
    '<p>The number that appears once.</p>', s_thrice,
    [arr_input([2, 2, 3, 2]), arr_input([5])], [_pairs_plus([1], 1000, 3)],
    lambda: _pairs_plus([rint(1, 10**9)], rint(0, 1000), 3), n_rand=6, large=lambda: _pairs_plus([rint(1, 10**9)], 15000, 3), viz='bit-columns')


def s_range_xor(s):
    ls = s.strip().split('\n')
    a = ints(ls[1])
    p = [0]
    for v in a:
        p.append(p[-1] ^ v)
    out = []
    for l in ls[3:3 + int(ls[2])]:
        x, y = map(int, l.split())
        out.append(str(p[y] ^ p[x - 1]))
    return '\n'.join(out)


def _rx(n, q):
    a = [rint(0, 10**9) for _ in range(n)]
    qs = []
    for _ in range(q):
        l = rint(1, n)
        qs.append(f'{l} {rint(l, n)}')
    return f'{n}\n{fmt(a)}\n{q}\n' + '\n'.join(qs) + '\n'


add('bit-c-range-xor', 'XOR of a range', T, 'xor-tricks', 1100, ['bits', 'xor', 'prefix-sums'],
    '<p>Answer q questions: what is a<sub>l</sub> XOR … XOR a<sub>r</sub>? Keep prefix XORs: XOR undoes itself, so the range is p[r] XOR p[l − 1].</p>',
    '<p>The first line holds n, the second n integers (0 ≤ value ≤ 10<sup>9</sup>), the third q, then q lines with l and r (1 ≤ l ≤ r ≤ n ≤ 10<sup>5</sup>, q ≤ 10<sup>5</sup>).</p>',
    '<p>One line per question.</p>', s_range_xor,
    ['4\n1 3 4 8\n3\n1 2\n2 4\n3 3\n'], ['1\n0\n1\n1 1\n'],
    lambda: _rx(rint(1, 1000), rint(1, 1000)), n_rand=6, large=lambda: _rx(20000, 20000), viz='bit-xor-prefix')


# ───────────────────────── 6. Counting bits ─────────────────────────

add('bit-c-popcount', 'Count the 1 bits', T, 'counting-bits', 800, ['bits', 'popcount'],
    '<p>For each n, print how many of its bits are 1. Kernighan’s loop clears the lowest 1 bit each step: n = n AND (n − 1).</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(lambda n: bin(n).count('1'), s),
    [qlines([11, 0, 128])], [qlines([2**59 - 1, 10**18, 1])],
    lambda: qlines([rbig(59) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-kernighan')


def s_table(s):
    n = int(s)
    return ' '.join(str(bin(i).count('1')) for i in range(n + 1))


add('bit-c-bits-table', 'Bit counts from 0 to n', T, 'counting-bits', 1000, ['bits', 'popcount', 'dp'],
    '<p>Print the number of 1 bits of every number from 0 to n. Use what you already know: bits(i) = bits(i &gt;&gt; 1) + (i AND 1).</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>5</sup>).</p>',
    '<p>n + 1 numbers on one line.</p>', s_table,
    [one(5), one(0)], [one(1), one(100000), one(65535)],
    lambda: one(rint(0, 20000)), n_rand=5, viz='bit-count-table')


add('bit-c-hamming', 'Hamming distance', T, 'counting-bits', 800, ['bits', 'popcount', 'xor'],
    '<p>For each pair, print the number of bit positions where a and b differ: the 1 bits of a XOR b.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds a and b (0 ≤ a, b ≤ 10<sup>18</sup>).</p>',
    '<p>One line per pair.</p>', lambda s: answers(lambda a, b: bin(a ^ b).count('1'), s),
    [qlines([(1, 4), (3, 1)])], [qlines([(0, 2**59 - 1), (10**18, 10**18), (0, 0)])],
    lambda: qlines([(rbig(59), rbig(59)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-kernighan')


def s_total_hamming(s):
    a = ints(s)[1:]
    n = len(a)
    tot = 0
    for b in range(31):
        c = sum(v >> b & 1 for v in a)
        tot += c * (n - c)
    return str(tot)


add('bit-c-total-hamming', 'Total Hamming distance', T, 'counting-bits', 1400, ['bits', 'counting'],
    '<p>Add up the Hamming distance of every pair of the n numbers. Checking all pairs is O(n²); instead, for each bit position, a pair differs there when one has a 1 and the other a 0.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds n integers (0 ≤ value ≤ 10<sup>9</sup>).</p>',
    '<p>The total. It can exceed 2<sup>32</sup>.</p>', s_total_hamming,
    [arr_input([4, 14, 2]), arr_input([7])], [arr_input([0, 2**30 - 1] * 500), arr_input([5, 5, 5])],
    lambda: arr_input([rint(0, 10**9) for _ in range(rint(1, 2000))]), n_rand=6, large=lambda: arr_input([rint(0, 10**9) for _ in range(30000)]), viz='bit-columns')


def ones_upto(n):
    tot = 0
    b = 0
    while (1 << b) <= n:
        cycle = 1 << (b + 1)
        full = (n + 1) // cycle
        tot += full * (1 << b) + max(0, (n + 1) % cycle - (1 << b))
        b += 1
    return tot


add('bit-c-ones-up-to-n', 'All the 1 bits up to n', T, 'counting-bits', 1600, ['bits', 'counting', 'math'],
    '<p>For each n, print the total number of 1 bits in all of 1, 2, …, n. Bit b repeats a pattern of 2<sup>b</sup> zeros then 2<sup>b</sup> ones, so count each bit position in O(1).</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (1 ≤ n ≤ 10<sup>15</sup>).</p>',
    '<p>One line per number.</p>', lambda s: answers(ones_upto, s),
    [qlines([3, 7, 1])], [qlines([10**15, 2**49, 2**49 - 1, 2])],
    lambda: qlines([rint(1, 10**rint(1, 15)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-count-table')


# ───────────────────────── 7. Subsets as bitmasks ─────────────────────────

def s_mask_subsets(s):
    n = int(s)
    out = []
    for m in range(1, 1 << n):
        out.append(' '.join(str(i + 1) for i in range(n) if m >> i & 1))
    return '\n'.join(out)


add('bit-c-mask-subsets', 'Subsets by counting', T, 'subsets', 900, ['bits', 'bitmasks', 'subsets'],
    '<p>Print every non-empty subset of {1, …, n} in the order of its bitmask: for mask = 1, 2, …, 2<sup>n</sup> − 1, list the numbers i + 1 whose bit i is set, in increasing order.</p>',
    '<p>One integer n (1 ≤ n ≤ 12).</p>',
    '<p>2<sup>n</sup> − 1 lines.</p>', s_mask_subsets,
    [one(3), one(1)], [one(2), one(12), one(10)],
    lambda: one(rint(1, 12)), n_rand=3, viz='bit-subsets')


def s_subset_target(s):
    v = ints(s)
    n, target, a = v[0], v[1], v[2:2 + v[0]]
    sums = [0] * (1 << n)
    cnt = 1 if target == 0 else 0
    for m in range(1, 1 << n):
        low = (m & -m).bit_length() - 1
        sums[m] = sums[m & (m - 1)] + a[low]
        cnt += sums[m] == target
    return str(cnt)


def _st(n):
    a = [rint(1, 50) for _ in range(n)]
    t = sum(random.sample(a, rint(0, n)))
    return f'{n} {t}\n{fmt(a)}\n'


add('bit-c-subset-target', 'Subsets with a given sum', T, 'subsets', 1200, ['bits', 'bitmasks', 'subsets'],
    '<p>How many subsets of the n numbers (chosen by position, the empty one included) add up to exactly S? Try every bitmask; a sum for mask m is the sum for m without its lowest bit plus that one number.</p>',
    '<p>The first line holds n and S (1 ≤ n ≤ 20, 0 ≤ S ≤ 10<sup>9</sup>). The second holds n integers (1 ≤ value ≤ 10<sup>7</sup>).</p>',
    '<p>The number of subsets.</p>', s_subset_target,
    ['4 5\n1 2 3 4\n', '3 0\n5 6 7\n'], ['20 10\n' + fmt([1] * 20) + '\n', '1 7\n7\n', '20 1000000000\n' + fmt([10**7] * 20) + '\n'],
    lambda: _st(rint(1, 18)), n_rand=6, large=lambda: _st(20), viz='bit-subsets')


def s_submasks(s):
    m = int(s)
    out = []
    sub = m
    while True:
        out.append(str(sub))
        if sub == 0:
            break
        sub = (sub - 1) & m
    return '\n'.join(out)


def _mask_k(k):
    pos = random.sample(range(30), k)
    return sum(1 << p for p in pos)


add('bit-c-submasks', 'Every submask', T, 'subsets', 1300, ['bits', 'bitmasks', 'subsets'],
    '<p>Print every submask of m (every number whose 1 bits are all 1 bits of m), from m itself down to 0, in decreasing order. The step <code>sub = (sub − 1) AND m</code> jumps straight to the next one.</p>',
    '<p>One integer m (0 ≤ m &lt; 2<sup>30</sup>) with at most 14 bits set.</p>',
    '<p>The submasks, one per line.</p>', s_submasks,
    [one(5), one(0)], [one(1), one(_mask_k(14)), one(2**14 - 1)],
    lambda: one(_mask_k(rint(0, 12))), n_rand=5, viz='bit-submasks')


def s_subset_xor(s):
    a = ints(s)[1:]
    xs = [0]
    for v in a:
        xs += [x ^ v for x in xs]
    return str(max(xs))


add('bit-c-subset-xor', 'Largest XOR of a subset', T, 'subsets', 1300, ['bits', 'bitmasks', 'xor'],
    '<p>Choose any subset of the n numbers (possibly empty) and XOR them together. What is the largest result? With n ≤ 20 you can try all 2<sup>n</sup> subsets, building each XOR from a smaller one.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 20). The second holds n integers (0 ≤ value &lt; 2<sup>30</sup>).</p>',
    '<p>The largest XOR.</p>', s_subset_xor,
    [arr_input([1, 2, 4]), arr_input([3, 3])], [arr_input([0]), arr_input([2**30 - 1] * 20), arr_input([1 << i for i in range(20)])],
    lambda: arr_input([rint(0, 2**30 - 1) for _ in range(rint(1, 18))]), n_rand=6, large=lambda: arr_input([rint(0, 2**30 - 1) for _ in range(20)]), viz='bit-subsets')


# ───────────────────────── 8. Bit tricks interviewers love ─────────────────────────

def gosper(x):
    c = x & -x
    r = x + c
    return (((r ^ x) >> 2) // c) | r


def _gos():
    x = rbig(50)
    return x or 1


add('bit-c-next-same-bits', 'Next number with as many 1 bits', T, 'tricks', 1600, ['bits', 'tricks'],
    '<p>For each x ≥ 1, print the smallest number greater than x with the same number of 1 bits. (Gosper’s hack does it in a handful of operations.)</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds x (1 ≤ x &lt; 2<sup>50</sup>).</p>',
    '<p>One line per number. The answers fit in 64 bits.</p>', lambda s: answers(gosper, s),
    [qlines([6, 7, 1])], [qlines([2**50 - 1, 2**49, 3, 12])],
    lambda: qlines([_gos() for _ in range(rint(1, 500))]), n_rand=6, viz='bit-gosper')


add('bit-c-power-of-four', 'Power of four?', T, 'tricks', 1000, ['bits', 'tricks'],
    '<p>Is n a power of four (1, 4, 16, …)? It must be a power of two whose single 1 bit sits at an even position: test it against the mask 0x5555…5.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>YES or NO per number.</p>',
    lambda s: '\n'.join(yn(int(q[0]) > 0 and int(q[0]) & (int(q[0]) - 1) == 0 and (int(q[0]).bit_length() - 1) % 2 == 0) for q in qread(s)),
    [qlines([16, 8, 1])], [qlines([0, 4**29, 2**59, 10**18])],
    lambda: qlines([(1 << rint(0, 59)) if random.random() < 0.6 else rbig(59) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-pow2')


def s_add(s):
    return '\n'.join(str(int(a) + int(b)) for a, b in qread(s))


add('bit-c-add-without-plus', 'Add without +', T, 'tricks', 1300, ['bits', 'tricks'],
    '<p>Add two signed 32-bit integers without using + or −. XOR adds without carries; AND shifted left by one gives the carries. Repeat until there is no carry. The sum fits in a signed 32-bit integer.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds a and b (|a|, |b| ≤ 10<sup>9</sup>).</p>',
    '<p>One line per pair.</p>', s_add,
    [qlines([(2, 3), (-5, 2)])], [qlines([(10**9, 10**9 // 2), (-10**9, -10**9 // 2), (0, 0), (-1, 1)])],
    lambda: qlines([(rint(-10**9, 10**9), rint(-10**9, 10**9)) for _ in range(rint(1, 500))]), n_rand=6, viz='bit-add')


def s_max_xor(s):
    a = ints(s)[1:]
    best = 0
    mask = 0
    for b in range(29, -1, -1):
        mask |= 1 << b
        pre = {v & mask for v in a}
        cand = best | (1 << b)
        if any((cand ^ p) in pre for p in pre):
            best = cand
    return str(best)


add('bit-c-max-xor-pair', 'Largest XOR of two', T, 'tricks', 1700, ['bits', 'tricks', 'greedy'],
    '<p>Pick two of the n numbers (the same position twice is allowed, giving 0) to make their XOR as large as possible. Decide the answer bit by bit from the top: can the next bit be 1, given the prefixes of the numbers?</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second holds n integers (0 ≤ value &lt; 2<sup>30</sup>).</p>',
    '<p>The largest XOR.</p>', s_max_xor,
    [arr_input([3, 10, 5, 25, 2, 8]), arr_input([7])], [arr_input([0, 2**30 - 1]), arr_input([5, 5, 5])],
    lambda: arr_input([rint(0, 2**30 - 1) for _ in range(rint(1, 2000))]), n_rand=6, large=lambda: arr_input([rint(0, 2**30 - 1) for _ in range(30000)]), viz='bit-trie')
