"""Company rounds: judged problems in the shape of real hiring rounds.

Grouped by the lesson they practise: the short families of service-company
tests (patterns, digits, arrays, strings), product-company assessment problems,
onsite follow-ups, review sets and full mock sets. Statements are written in
our own words; no problem is said to come from a named company.
"""
import random
from collections import Counter, deque
import heapq
from math import gcd, isqrt
from lib import *  # noqa: F401,F403

T = 'companies'
BIG = 30000
MOD = 10**9 + 7


def one(x):
    return f"{x}\n"


def two(a, b):
    return f"{a} {b}\n"


# ─────────────────────────── Service-company tests ───────────────────────────


def sol_pyramid(s):
    n = int(s.split()[0])
    return '\n'.join(' ' * (n - i) + '*' * (2 * i - 1) for i in range(1, n + 1))


add('co-c-pyramid', 'Star pyramid', T, 'service-tests', 800, ['patterns', 'loops'],
    '<p>Print a centred pyramid of stars with n rows. Row i (counting from 1) has n − i spaces, then 2i − 1 stars, and nothing after the last star.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines: the pyramid.</p>', sol_pyramid,
    samples=[one(3), one(1)], edge=[one(2), one(100)], rand=lambda: one(random.randint(1, 60)), n_rand=5,
    viz='co-pattern-grid', viz_input={'n': '5'})


def sol_number_triangle(s):
    n = int(s.split()[0])
    return '\n'.join(' '.join(str(k) for k in range(1, i + 1)) for i in range(1, n + 1))


add('co-c-number-triangle', 'Counting triangle', T, 'service-tests', 800, ['patterns', 'loops'],
    '<p>Print n rows. Row i holds the numbers 1, 2, …, i separated by single spaces.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines.</p>', sol_number_triangle,
    samples=[one(4)], edge=[one(1), one(100)], rand=lambda: one(random.randint(1, 60)), n_rand=5)


def sol_hollow(s):
    n = int(s.split()[0])
    rows = []
    for i in range(n):
        if i in (0, n - 1):
            rows.append('*' * n)
        else:
            rows.append('*' + ' ' * (n - 2) + '*')
    return '\n'.join(rows)


add('co-c-hollow-square', 'Hollow square', T, 'service-tests', 800, ['patterns', 'loops'],
    '<p>Print an n × n square whose border is made of stars and whose inside is spaces.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines of n characters.</p>', sol_hollow,
    samples=[one(4), one(1)], edge=[one(2), one(3), one(100)], rand=lambda: one(random.randint(1, 60)), n_rand=5)


def sol_floyd(s):
    n = int(s.split()[0])
    out, k = [], 1
    for i in range(1, n + 1):
        out.append(' '.join(str(k + j) for j in range(i)))
        k += i
    return '\n'.join(out)


add('co-c-floyd', 'Floyd\'s triangle', T, 'service-tests', 900, ['patterns', 'loops'],
    '<p>Print n rows of consecutive numbers starting from 1: row i holds the next i numbers, separated by single spaces.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines.</p>', sol_floyd,
    samples=[one(4)], edge=[one(1), one(100)], rand=lambda: one(random.randint(1, 60)), n_rand=5)


def sol_digit_sum(s):
    return str(sum(int(d) for d in s.split()[0]))


add('co-c-digit-sum', 'Sum of digits', T, 'service-tests', 800, ['math', 'digits'],
    '<p>Print the sum of the decimal digits of n.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>', '<p>The digit sum.</p>', sol_digit_sum,
    samples=[one(40719), one(0)], edge=[one(7), one(10**18), one(999999999999999999)],
    rand=lambda: one(random.randint(0, 10**random.randint(1, 18))), n_rand=8, viz='co-digits')


def sol_reverse_number(s):
    return str(int(s.split()[0][::-1]))


add('co-c-reverse-number', 'Reverse a number', T, 'service-tests', 800, ['math', 'digits'],
    '<p>Print the digits of n in reverse order, as a number (so leading zeros of the result are dropped: 4730 becomes 374).</p>',
    '<p>One integer n (0 ≤ n &lt; 10<sup>18</sup>).</p>', '<p>The reversed number.</p>', sol_reverse_number,
    samples=[one(12345), one(4730)], edge=[one(0), one(5), one(1000), one(999999999999999999), one(100000000000000001)],
    rand=lambda: one(random.randint(0, 10**random.randint(1, 17))), n_rand=8, viz='co-digits', viz_input={'n': '4730'})


def sol_pal_number(s):
    t = s.split()[0]
    return 'YES' if t == t[::-1] else 'NO'


def gen_pal():
    if random.random() < 0.5:
        h = str(random.randint(1, 10**random.randint(1, 8)))
        return one(int(h + h[::-1][random.randint(0, 1):]))
    return one(random.randint(0, 10**random.randint(1, 17)))


add('co-c-palindrome-number', 'Palindrome number', T, 'service-tests', 800, ['math', 'digits'],
    '<p>A number is a palindrome if it reads the same from both ends. Print <code>YES</code> if n is one, else <code>NO</code>.</p>',
    '<p>One integer n (0 ≤ n &lt; 10<sup>18</sup>).</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_pal_number,
    samples=[one(12321), one(4730)], edge=[one(0), one(7), one(10), one(11), one(1000000000000000001 // 10)],
    rand=gen_pal, n_rand=8, viz='co-digits')


def is_arm(n):
    t = str(n)
    return n == sum(int(d) ** len(t) for d in t)


def sol_armstrong(s):
    return 'YES' if is_arm(int(s.split()[0])) else 'NO'


ARMS = [n for n in range(1, 10**6) if is_arm(n)] + [9926315, 24678050, 24678051, 88593477, 146511208, 472335975, 534494836, 912985153]


add('co-c-armstrong', 'Armstrong number', T, 'service-tests', 900, ['math', 'digits'],
    '<p>A number with k digits is an Armstrong number if the sum of its digits, each raised to the power k, equals the number itself (153 = 1³ + 5³ + 3³). Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>9</sup>).</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_armstrong,
    samples=[one(153), one(154)], edge=[one(1), one(9), one(10), one(9474), one(912985153), one(10**9)],
    rand=lambda: one(random.choice(ARMS) if random.random() < 0.5 else random.randint(1, 10**9)), n_rand=8)


def sol_arm_range(s):
    a, b = ints(s)[:2]
    r = [x for x in ARMS if a <= x <= b]
    return fmt(r) if r else '-1'


add('co-c-armstrong-range', 'Armstrong numbers in a range', T, 'service-tests', 1000, ['math', 'digits', 'brute force'],
    '<p>Print every Armstrong number x with a ≤ x ≤ b, in increasing order, separated by spaces; print <code>-1</code> if there is none.</p>',
    '<p>Two integers a and b (1 ≤ a ≤ b ≤ 10<sup>6</sup>).</p>', '<p>The numbers, or −1.</p>', sol_arm_range,
    samples=[two(100, 1000), two(10, 100)], edge=[two(1, 1), two(1, 10**6), two(9475, 54747), two(10**6, 10**6)],
    rand=lambda: (lambda a: two(a, random.randint(a, min(10**6, a + random.choice([100, 10**4, 10**6])))))(random.randint(1, 10**6)), n_rand=8)


def is_prime(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    i = 3
    while i * i <= n:
        if n % i == 0:
            return False
        i += 2
    return True


def sol_prime(s):
    return 'YES' if is_prime(int(s.split()[0])) else 'NO'


BIGPRIMES = [999999999989, 1000000000039 - 40, 999999000001, 1000000007, 998244353]


add('co-c-prime-check', 'Is it prime?', T, 'service-tests', 900, ['math', 'primes'],
    '<p>Print <code>YES</code> if n is prime, else <code>NO</code>. Checking divisors up to √n is enough.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>12</sup>).</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_prime,
    samples=[one(97), one(91)], edge=[one(1), one(2), one(4), one(999999999989), one(999966000289), one(10**12)],
    rand=lambda: one(random.choice([random.randint(1, 10**6), random.choice(BIGPRIMES), random.randint(1, 10**12)])), n_rand=8)


_SIEVE = bytearray([1]) * (10**6 + 1)
_SIEVE[0] = _SIEVE[1] = 0
for _i in range(2, 1001):
    if _SIEVE[_i]:
        _SIEVE[_i * _i::_i] = bytearray(len(range(_i * _i, 10**6 + 1, _i)))
_PI = [0] * (10**6 + 1)
_c = 0
for _i in range(10**6 + 1):
    _c += _SIEVE[_i]
    _PI[_i] = _c


def sol_primes_range(s):
    v = ints(s)
    q = v[0]
    return '\n'.join(str(_PI[v[2 + 2 * i]] - _PI[v[1 + 2 * i] - 1]) for i in range(q))


def gen_prange(q, hi):
    out = []
    for _ in range(q):
        a = random.randint(1, hi)
        out.append(f"{a} {random.randint(a, hi)}")
    return f"{q}\n" + '\n'.join(out) + '\n'


add('co-c-primes-range', 'Primes between a and b', T, 'service-tests', 1100, ['math', 'sieve', 'prefix sums'],
    '<p>Answer q questions: how many primes x satisfy a ≤ x ≤ b? With up to 10<sup>5</sup> questions, testing each number again is too slow; sieve once.</p>',
    '<p>The first line holds q (1 ≤ q ≤ 10<sup>5</sup>). Then q lines with a and b (1 ≤ a ≤ b ≤ 10<sup>6</sup>).</p>',
    '<p>One count per line.</p>', sol_primes_range,
    samples=['3\n1 10\n10 20\n24 28\n'], edge=['1\n1 1\n', '1\n2 2\n', '1\n1 1000000\n'],
    rand=lambda: gen_prange(random.randint(1, 50), random.choice([100, 10**6])), n_rand=8,
    large=lambda: gen_prange(20000, 10**6))


def sol_gcd_lcm(s):
    a, b = ints(s)[:2]
    g = gcd(a, b)
    return f"{g} {a // g * b}"


add('co-c-gcd-lcm', 'GCD and LCM', T, 'service-tests', 900, ['math', 'gcd'],
    '<p>Print the greatest common divisor and the least common multiple of a and b.</p>',
    '<p>Two integers a and b (1 ≤ a, b ≤ 10<sup>9</sup>).</p>', '<p>The GCD and the LCM, separated by a space.</p>', sol_gcd_lcm,
    samples=[two(12, 18), two(7, 13)], edge=[two(1, 1), two(10**9, 10**9), two(10**9, 999999999), two(1, 10**9)],
    rand=lambda: two(random.randint(1, 10**random.randint(1, 9)), random.randint(1, 10**random.randint(1, 9))), n_rand=8)


def sol_fact_zeros(s):
    n = int(s.split()[0])
    z = 0
    while n:
        n //= 5
        z += n
    return str(z)


add('co-c-factorial-zeros', 'Zeros at the end of n!', T, 'service-tests', 1100, ['math'],
    '<p>Print how many zeros n! ends with. n is far too large to compute n! itself.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>', '<p>The number of trailing zeros.</p>', sol_fact_zeros,
    samples=[one(10), one(25)], edge=[one(0), one(4), one(5), one(10**18)],
    rand=lambda: one(random.randint(0, 10**random.randint(1, 18))), n_rand=8)


def sol_fib(s):
    n = int(s.split()[0])
    a, b = 0, 1
    for _ in range(n):
        a, b = b, (a + b) % MOD
    return str(a)


add('co-c-fibonacci-mod', 'Fibonacci, modulo', T, 'service-tests', 900, ['math', 'dp'],
    '<p>F(0) = 0, F(1) = 1 and F(n) = F(n − 1) + F(n − 2). Print F(n) modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>6</sup>).</p>', '<p>F(n) mod 1000000007.</p>', sol_fib,
    samples=[one(10), one(0)], edge=[one(1), one(2), one(90), one(10**6)],
    rand=lambda: one(random.randint(0, 10**random.randint(1, 6))), n_rand=6)


def sol_perfect(s):
    n = int(s.split()[0])
    if n < 2:
        return 'NO'
    t, i = 1, 2
    while i * i <= n:
        if n % i == 0:
            t += i
            if i != n // i:
                t += n // i
        i += 1
    return 'YES' if t == n else 'NO'


add('co-c-perfect-number', 'Perfect number', T, 'service-tests', 1000, ['math', 'divisors'],
    '<p>A number is perfect if it equals the sum of its divisors other than itself (28 = 1 + 2 + 4 + 7 + 14). Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>12</sup>).</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_perfect,
    samples=[one(28), one(12)], edge=[one(1), one(6), one(8128), one(33550336), one(8589869056), one(10**12)],
    rand=lambda: one(random.choice([6, 28, 496, 8128, random.randint(1, 10**6), random.randint(1, 10**12)])), n_rand=8)


def sol_binary(s):
    return bin(int(s.split()[0]))[2:]


add('co-c-to-binary', 'Decimal to binary', T, 'service-tests', 800, ['math', 'number bases'],
    '<p>Print n in binary, without leading zeros (0 is printed as <code>0</code>).</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>', '<p>The binary digits.</p>', sol_binary,
    samples=[one(13), one(0)], edge=[one(1), one(2), one(1023), one(1024), one(10**18)],
    rand=lambda: one(random.randint(0, 10**random.randint(1, 18))), n_rand=8)


# ─────────────────────────── Arrays and strings, counted ───────────────────────────


def rword(n, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(n))


def sol_first_unique(s):
    t = s.split()[0]
    c = Counter(t)
    for i, ch in enumerate(t):
        if c[ch] == 1:
            return str(i)
    return '-1'


def gen_unique(n, alpha):
    t = list(rword(n, alpha))
    return one(''.join(t))


add('co-c-first-unique', 'First letter that appears once', T, 'service-arrays-strings', 900, ['strings', 'counting'],
    '<p>Print the index (from 0) of the first letter of s that appears exactly once in s, or <code>-1</code> if every letter repeats.</p>',
    '<p>One line: s, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>The index, or −1.</p>', sol_first_unique,
    samples=[one('aabcbdc'), one('aabb')], edge=[one('z'), one('zz'), one('abcabcd'), one('a' * 1000 + 'b')],
    rand=lambda: gen_unique(random.randint(1, SIZE), random.choice(['ab', 'abcdef', 'abcdefghijklmnopqrstuvwxyz'])), n_rand=8,
    large=lambda: one(''.join(random.choice('abcdefghijklmnopqrstuvwxy') for _ in range(BIG * 3)) + 'z'),
    viz='co-first-unique')


def sol_second(s):
    v = ints(s)
    d = sorted(set(v[1:1 + v[0]]), reverse=True)
    return str(d[1]) if len(d) > 1 else '-1'


add('co-c-second-largest', 'Second largest, distinct', T, 'service-arrays-strings', 900, ['arrays', 'one pass'],
    '<p>Print the second largest <b>distinct</b> value of the array, or <code>-1</code> if all values are equal. (For <code>7 7 5</code> it is 5.) Values are positive, so −1 is never a real answer.</p>',
    N_SPEC + '<p>1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>The value, or −1.</p>', sol_second,
    samples=[arr_input([7, 7, 3, 7, 5]), arr_input([4, 4])], edge=[arr_input([1]), arr_input([1, 2]), arr_input([2, 1]), arr_input([10**9, 1, 10**9])],
    rand=lambda: arr_input([random.randint(1, random.choice([3, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**9) for _ in range(BIG)]))


def sol_rotate(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    k %= n
    return fmt(a[n - k:] + a[:n - k])


add('co-c-rotate-array', 'Rotate the queue', T, 'service-arrays-strings', 1000, ['arrays', 'reversal'],
    '<p>Rotate the array to the right by k places: the last value moves to the front, k times over. k can be much larger than n.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 10<sup>18</sup>). The second line holds n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>The rotated array.</p>', sol_rotate,
    samples=['5 2\n1 2 3 4 5\n', '5 7\n1 2 3 4 5\n'], edge=['1 1000000000000000000\n9\n', '3 0\n1 2 3\n', '3 3\n1 2 3\n', '4 1000000000000000000\n1 2 3 4\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(0, random.choice([n, 10**18]))}\n{fmt([random.randint(-9, 9) for _ in range(n)])}\n")(random.randint(1, SIZE)), n_rand=8,
    large=lambda: f"{BIG} 123456789012\n{fmt([random.randint(1, 10**5) for _ in range(BIG)])}\n")


def sol_dedupe(s):
    v = ints(s)
    seen, out = set(), []
    for x in v[1:1 + v[0]]:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return fmt(out)


add('co-c-remove-duplicates', 'Remove repeats, keep the order', T, 'service-arrays-strings', 900, ['hashing', 'arrays'],
    '<p>Print each value once, at its first appearance, keeping the original order.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The values, space-separated.</p>', sol_dedupe,
    samples=[arr_input([4, 2, 4, 1, 2, 5])], edge=[arr_input([1]), arr_input([3, 3, 3]), arr_input([1, 2, 3])],
    rand=lambda: arr_input([random.randint(-random.choice([3, 10**9]), 10**9 if random.random() < 0.3 else 5) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 5000) for _ in range(BIG)]))


def sol_freq(s):
    v = ints(s)
    c = Counter(v[1:1 + v[0]])
    return '\n'.join(f"{x} {k}" for x, k in c.items())


add('co-c-frequency', 'How often does each value appear?', T, 'service-arrays-strings', 900, ['hashing', 'counting'],
    '<p>For every distinct value, in order of its first appearance, print the value and how many times it appears.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>One line per distinct value: the value and its count.</p>', sol_freq,
    samples=[arr_input([4, 2, 4, 1, 2, 4])], edge=[arr_input([1]), arr_input([-5, -5]), arr_input([3, 2, 1])],
    rand=lambda: arr_input([random.randint(-5, random.choice([5, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 3000) for _ in range(BIG)]))


def sol_vowels(s):
    line = s.split('\n')[0]
    v = sum(1 for ch in line if ch.lower() in 'aeiou')
    c = sum(1 for ch in line if ch.isalpha() and ch.lower() not in 'aeiou')
    return f"{v} {c}"


def gen_line(n, alpha):
    t = ''.join(random.choice(alpha) for _ in range(n)).strip()
    return one(t if t else 'a')


TEXT = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ    0123456789,.!?-'

add('co-c-vowel-count', 'Vowels and consonants', T, 'service-arrays-strings', 800, ['strings', 'counting'],
    '<p>Count the vowels (a, e, i, o, u, in either case) and the consonants (all other letters) in a line of text. Digits, spaces and punctuation count as neither.</p>',
    '<p>One line of 1 to 10<sup>5</sup> characters: letters, digits, spaces and <code>,.!?-</code>. It does not start or end with a space.</p>',
    '<p>Two numbers: vowels, then consonants.</p>', sol_vowels,
    samples=[one('Placement Season 2026!'), one('rhythm')], edge=[one('a'), one('7'), one('AEIOU aeiou'), one('xyz XYZ')],
    rand=lambda: gen_line(random.randint(1, SIZE), TEXT), n_rand=8, large=lambda: gen_line(10**5, TEXT))


def sol_anagram(s):
    a, b = s.split()[:2]
    return 'YES' if Counter(a) == Counter(b) else 'NO'


def gen_anagram(n, alpha):
    a = rword(n, alpha)
    b = list(a)
    random.shuffle(b)
    if random.random() < 0.4:
        b[random.randrange(n)] = random.choice(alpha)
    return f"{a}\n{''.join(b)}\n"


add('co-c-anagram-check', 'Same letters?', T, 'service-arrays-strings', 800, ['strings', 'counting'],
    '<p>Two words are anagrams if one is a rearrangement of the other (same letters, same counts). Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>Two lines, each a word of 1 to 10<sup>5</sup> lowercase letters.</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_anagram,
    samples=['listen\nsilent\n', 'apple\npaple\n', 'aab\nabb\n'], edge=['a\na\n', 'a\nb\n', 'ab\nabc\n'],
    rand=lambda: gen_anagram(random.randint(1, SIZE), random.choice(['ab', 'abcde'])), n_rand=8,
    large=lambda: gen_anagram(BIG * 3, 'abcdefghijklmnopqrstuvwxyz'))


def sol_rev_words(s):
    return ' '.join(w[::-1] for w in s.split('\n')[0].split(' '))


def gen_words_line(k, L):
    return one(' '.join(rword(random.randint(1, L)) for _ in range(k)))


add('co-c-reverse-each-word', 'Reverse every word', T, 'service-arrays-strings', 800, ['strings'],
    '<p>Reverse the letters of each word, keeping the words in their places.</p>',
    '<p>One line: 1 to 10<sup>4</sup> words of lowercase letters, separated by single spaces.</p>', '<p>The changed line.</p>', sol_rev_words,
    samples=[one('code every day'), one('a')], edge=[one('ab'), one('a b c'), one('racecar level')],
    rand=lambda: gen_words_line(random.randint(1, 200), random.choice([3, 10])), n_rand=8, large=lambda: gen_words_line(10**4, 8))


def sol_toggle(s):
    return s.split('\n')[0].swapcase()


add('co-c-toggle-case', 'Swap the case', T, 'service-arrays-strings', 800, ['strings'],
    '<p>Change every uppercase letter to lowercase and every lowercase letter to uppercase. Leave all other characters as they are.</p>',
    '<p>One line of 1 to 10<sup>5</sup> characters: letters, digits, spaces and <code>,.!?-</code>. It does not start or end with a space.</p>',
    '<p>The changed line.</p>', sol_toggle,
    samples=[one('Hello World 42!')], edge=[one('a'), one('Z'), one('9'), one('ABC def')],
    rand=lambda: gen_line(random.randint(1, SIZE), TEXT), n_rand=8, large=lambda: gen_line(10**5, TEXT))


def sol_leaders(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    out, best = [], None
    for x in reversed(a):
        if best is None or x > best:
            out.append(x)
            best = x
    return fmt(out[::-1])


add('co-c-leaders', 'Leaders of the line', T, 'service-arrays-strings', 1000, ['arrays', 'suffix maximum'],
    '<p>A value is a leader if it is <b>strictly greater</b> than every value to its right (the last value is always a leader). Print the leaders in their original order.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The leaders, space-separated.</p>', sol_leaders,
    samples=[arr_input([16, 17, 4, 3, 5, 2])], edge=[arr_input([5]), arr_input([3, 3, 3]), arr_input([1, 2, 3]), arr_input([3, 2, 1])],
    rand=lambda: arr_input([random.randint(-random.choice([5, 10**9]), 10**9) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**9) for _ in range(BIG)]))


def sol_miss_rep(s):
    v = ints(s)
    n = v[0]
    c = Counter(v[1:1 + n])
    rep = next(x for x, k in c.items() if k == 2)
    miss = next(x for x in range(1, n + 1) if x not in c)
    return f"{rep} {miss}"


def gen_miss_rep(n):
    a = list(range(1, n + 1))
    i, j = random.sample(range(n), 2)
    a[i] = a[j]
    random.shuffle(a)
    return arr_input(a)


add('co-c-missing-repeating', 'One repeated, one missing', T, 'service-arrays-strings', 1100, ['arrays', 'math', 'counting'],
    '<p>The array should hold each number 1 to n once, but one number appears twice and one is missing. Print the repeated number, then the missing one.</p>',
    '<p>The first line holds n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers between 1 and n.</p>', '<p>Two numbers: repeated, then missing.</p>', sol_miss_rep,
    samples=[arr_input([3, 1, 3]), arr_input([4, 3, 6, 2, 1, 1])], edge=[arr_input([1, 1]), arr_input([2, 2]), arr_input([1, 2, 2])],
    rand=lambda: gen_miss_rep(random.randint(2, SIZE)), n_rand=8, large=lambda: gen_miss_rep(BIG))


def sol_equilibrium(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    total, left = sum(a), 0
    for i, x in enumerate(a):
        if left == total - left - x:
            return str(i)
        left += x
    return '-1'


def gen_equi(n):
    a = [random.randint(-5, 5) for _ in range(n)]
    if random.random() < 0.5 and n >= 3:
        i = random.randint(1, n - 2)
        diff = sum(a[:i]) - sum(a[i + 1:])
        a[n - 1] += diff
    return arr_input(a)


add('co-c-equilibrium', 'The balance point', T, 'service-arrays-strings', 1000, ['prefix sums'],
    '<p>Find the first index i (from 0) where the sum of the values before i equals the sum of the values after i (an empty side sums to 0). Print <code>-1</code> if there is none.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The index, or −1.</p>', sol_equilibrium,
    samples=[arr_input([-7, 1, 5, 2, -4, 3, 0]), arr_input([1, 2, 3])], edge=[arr_input([5]), arr_input([0, 0]), arr_input([1, -1]), arr_input([10**9, 1, 10**9])],
    rand=lambda: gen_equi(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_equi(BIG))


def sol_sort012(s):
    v = ints(s)
    return fmt(sorted(v[1:1 + v[0]]))


add('co-c-sort-012', 'Sort the 0s, 1s and 2s', T, 'service-arrays-strings', 900, ['counting sort', 'two pointers'],
    '<p>The array holds only 0, 1 and 2. Print it sorted. A count of each value, or the three-pointer "Dutch flag" pass, does it in O(n).</p>',
    N_SPEC + '<p>Each a<sub>i</sub> is 0, 1 or 2.</p>', '<p>The sorted array.</p>', sol_sort012,
    samples=[arr_input([2, 0, 2, 1, 1, 0])], edge=[arr_input([1]), arr_input([2, 2]), arr_input([0, 1, 2]), arr_input([2, 1, 0])],
    rand=lambda: arr_input([random.randint(0, 2) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 2) for _ in range(BIG * 3)]))


def sol_ones(s):
    v = ints(s)
    best = cur = 0
    for x in v[1:1 + v[0]]:
        cur = cur + 1 if x == 1 else 0
        best = max(best, cur)
    return str(best)


add('co-c-max-ones', 'Longest run of 1s', T, 'service-arrays-strings', 800, ['arrays', 'one pass'],
    '<p>The array holds only 0s and 1s. Print the length of the longest run of consecutive 1s.</p>',
    N_SPEC + '<p>Each a<sub>i</sub> is 0 or 1.</p>', '<p>The length.</p>', sol_ones,
    samples=[arr_input([1, 1, 0, 1, 1, 1]), arr_input([0, 0])], edge=[arr_input([1]), arr_input([0]), arr_input([1] * 50)],
    rand=lambda: arr_input([1 if random.random() < random.choice([0.5, 0.9]) else 0 for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([1 if random.random() < 0.95 else 0 for _ in range(BIG * 3)]))


def sol_rle(s):
    t = s.split()[0]
    out, i = [], 0
    while i < len(t):
        ch = t[i]
        j = i + 1
        while j < len(t) and t[j].isdigit():
            j += 1
        out.append(ch * int(t[i + 1:j]))
        i = j
    return ''.join(out)


def gen_rle(total):
    parts, used = [], 0
    while used < total:
        k = min(random.choice([1, 2, 3, 9, 12, 100]), total - used)
        parts.append(random.choice('abcxyz') + str(k))
        used += k
    return one(''.join(parts))


add('co-c-rle-decode', 'Unpack the counts', T, 'service-arrays-strings', 900, ['strings', 'parsing'],
    '<p>A string is stored as letters, each followed by how many times it repeats: <code>a3b1c12</code> means <code>aaab</code> followed by twelve <code>c</code>s. Print the unpacked string.</p>',
    '<p>One line: the packed string. Every count is between 1 and 10<sup>5</sup> (it may have several digits), and the unpacked string has 1 to 10<sup>5</sup> letters.</p>',
    '<p>The unpacked string.</p>', sol_rle,
    samples=[one('a3b1c2'), one('x12')], edge=[one('a1'), one('z100000'), one('a1b1a1')],
    rand=lambda: gen_rle(random.randint(1, 3000)), n_rand=8, large=lambda: gen_rle(10**5))


def sol_pangram(s):
    line = s.split('\n')[0].lower()
    return 'YES' if set('abcdefghijklmnopqrstuvwxyz') <= set(line) else 'NO'


def gen_pangram(n):
    t = list(rword(n, 'abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ'))
    if random.random() < 0.5:
        drop = random.choice('abcdefghijklmnopqrstuvwxyz')
        t = [c for c in t if c.lower() != drop]
    line = ''.join(t).strip() or 'a'
    return one(line)


add('co-c-pangram', 'Every letter at least once?', T, 'service-arrays-strings', 800, ['strings', 'counting'],
    '<p>A pangram uses every letter of the English alphabet at least once (case does not matter). Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>One line of 1 to 10<sup>5</sup> characters: letters, digits, spaces and <code>,.!?-</code>. It does not start or end with a space.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_pangram,
    samples=[one('The quick brown fox jumps over the lazy dog'), one('Hello world')], edge=[one('abcdefghijklmnopqrstuvwxy'), one('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), one('a')],
    rand=lambda: gen_pangram(random.randint(20, 400)), n_rand=8, large=lambda: gen_pangram(10**5))


# ─────────────────────────── Product-company online assessments ───────────────────────────

NK_SPEC = '<p>The first line holds n and k. The second line holds n integers.</p>'


def sol_div_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    seen = Counter({0: 1})
    p = ans = 0
    for x in v[2:2 + n]:
        p = (p + x) % k
        ans += seen[p]
        seen[p] += 1
    return str(ans)


add('co-c-div-by-k', 'Sums that divide evenly', T, 'product-oa', 1500, ['prefix sums', 'hashing', 'modular arithmetic'],
    '<p>Count the subarrays (contiguous, non-empty) whose sum is divisible by k.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ 2·10<sup>5</sup>). The second line holds n integers with |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The number of subarrays.</p>', sol_div_k,
    samples=[arr_input([4, 5, 0, -2, -3, 1], 5), arr_input([5], 9)],
    edge=[arr_input([7], 1), arr_input([0, 0, 0], 3), arr_input([-1, -1, -1], 3), arr_input([10**9, -10**9], 200000)],
    rand=lambda: arr_input([random.randint(-random.choice([9, 10**9]), 10**9) for _ in range(random.randint(1, SIZE))], random.randint(1, random.choice([7, 200000]))),
    n_rand=8, large=lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(BIG)], random.randint(2, 50)),
    viz='co-mod-prefix', viz_input={'arr': '4 5 0 -2 -3 1', 'k': '5'})


def sol_balanced01(s):
    v = ints(s)
    first, p, best = {0: -1}, 0, 0
    for i, x in enumerate(v[1:1 + v[0]]):
        p += 1 if x == 1 else -1
        if p in first:
            best = max(best, i - first[p])
        else:
            first[p] = i
    return str(best)


add('co-c-balanced-01', 'Equal 0s and 1s', T, 'product-oa', 1400, ['prefix sums', 'hashing'],
    '<p>The array holds only 0s and 1s. Print the length of the longest subarray with as many 0s as 1s (0 if there is none).</p>',
    N_SPEC + '<p>Each a<sub>i</sub> is 0 or 1.</p>', '<p>The length.</p>', sol_balanced01,
    samples=[arr_input([0, 1, 1, 0, 1, 1, 1, 0]), arr_input([1, 1])], edge=[arr_input([0]), arr_input([0, 1]), arr_input([1, 0, 1, 0])],
    rand=lambda: arr_input([1 if random.random() < random.choice([0.5, 0.7]) else 0 for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 1) for _ in range(BIG * 3)]))


def sol_max_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cur = sum(a[:k])
    best = cur
    for i in range(k, n):
        cur += a[i] - a[i - k]
        best = max(best, cur)
    return str(best)


def gen_max_k(n):
    return arr_input([random.randint(-10**9, 10**9) for _ in range(n)], random.randint(1, n))


add('co-c-max-sum-k', 'Best k in a row', T, 'product-oa', 1100, ['sliding window'],
    '<p>Print the largest sum of k consecutive values.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ n). The second line holds n integers with |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The largest sum.</p>', sol_max_k,
    samples=[arr_input([2, 1, 5, 1, 3, 2], 3)], edge=[arr_input([-5], 1), arr_input([-3, -1, -2], 2), arr_input([10**9] * 4, 4)],
    rand=lambda: gen_max_k(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_max_k(BIG))


def sol_k_distinct(s):
    t, k = s.split()[0], int(s.split()[1])
    cnt, left, best = Counter(), 0, 0
    for r, ch in enumerate(t):
        cnt[ch] += 1
        while len(cnt) > k:
            cnt[t[left]] -= 1
            if cnt[t[left]] == 0:
                del cnt[t[left]]
            left += 1
        best = max(best, r - left + 1)
    return str(best)


def gen_kd(n):
    alpha = 'abcdefghijklmnopqrstuvwxyz'[:random.randint(1, 26)]
    return f"{rword(n, alpha)}\n{random.randint(1, 26)}\n"


add('co-c-longest-k-distinct', 'At most k different letters', T, 'product-oa', 1400, ['sliding window', 'hashing'],
    '<p>Print the length of the longest substring that uses at most k different letters.</p>',
    '<p>The first line holds a string of 1 to 2·10<sup>5</sup> lowercase letters. The second line holds k (1 ≤ k ≤ 26).</p>',
    '<p>The length.</p>', sol_k_distinct,
    samples=['eceba\n2\n', 'aaabbcc\n1\n'], edge=['a\n1\n', 'abc\n26\n', 'abcabc\n2\n'],
    rand=lambda: gen_kd(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_kd(2 * 10**5))


def sol_pairs_diff(s):
    v = ints(s)
    n, d = v[0], v[1]
    c = Counter(v[2:2 + n])
    if d == 0:
        return str(sum(k * (k - 1) // 2 for k in c.values()))
    return str(sum(k * c.get(x + d, 0) for x, k in c.items()))


def nd_input(a, d):
    return f"{len(a)} {d}\n{fmt(a)}\n"


add('co-c-count-pairs-diff', 'Pairs that differ by d', T, 'product-oa', 1300, ['hashing', 'sorting', 'two pointers'],
    '<p>Count the pairs of positions i &lt; j with |a<sub>i</sub> − a<sub>j</sub>| = d.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and d (0 ≤ d ≤ 10<sup>9</sup>). The second line holds n integers between 0 and 10<sup>9</sup>.</p>',
    '<p>The number of pairs.</p>', sol_pairs_diff,
    samples=[nd_input([1, 5, 3, 4, 2], 2), nd_input([1, 1, 1], 0)], edge=[nd_input([7], 0), nd_input([0, 10**9], 10**9), nd_input([2, 2, 4, 4], 2)],
    rand=lambda: nd_input([random.randint(0, random.choice([20, 10**9])) for _ in range(random.randint(1, SIZE))], random.randint(0, 6)), n_rand=8,
    large=lambda: nd_input([random.randint(0, 1000) for _ in range(BIG)], random.choice([0, 3])))


def sol_prod_less(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    prod, left, ans = 1, 0, 0
    for r, x in enumerate(a):
        prod *= x
        while left <= r and prod >= k:
            prod //= a[left]
            left += 1
        ans += r - left + 1
    return str(ans)


add('co-c-subarray-product-less', 'Products under k', T, 'product-oa', 1500, ['sliding window'],
    '<p>All values are positive. Count the subarrays whose product is strictly less than k.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ 10<sup>6</sup>). The second line holds n integers between 1 and 1000.</p>',
    '<p>The number of subarrays.</p>', sol_prod_less,
    samples=[arr_input([10, 5, 2, 6], 100), arr_input([1, 2, 3], 1)], edge=[arr_input([1], 2), arr_input([1000], 1000), arr_input([1, 1, 1, 1], 2)],
    rand=lambda: arr_input([random.randint(1, random.choice([3, 1000])) for _ in range(random.randint(1, SIZE))], random.randint(1, 10**6)), n_rand=8,
    large=lambda: arr_input([random.choice([1, 1, 1, 2, 3]) for _ in range(BIG * 2)], 10**6))


def sol_ship(s):
    v = ints(s)
    n, d = v[0], v[1]
    w = v[2:2 + n]

    def days(cap):
        used, load = 1, 0
        for x in w:
            if load + x > cap:
                used += 1
                load = 0
            load += x
        return used
    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if days(mid) <= d:
            hi = mid
        else:
            lo = mid + 1
    return str(lo)


def gen_ship(n):
    return arr_input([random.randint(1, random.choice([10, 10**4])) for _ in range(n)], random.randint(1, n))


add('co-c-ship-capacity', 'Smallest truck that makes it', T, 'product-oa', 1600, ['binary search on the answer', 'greedy'],
    '<p>Parcels must be sent in the given order. Each day the truck takes the next parcels while their total weight stays within its capacity. Print the smallest capacity that sends everything within d days.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and d (1 ≤ d ≤ n). The second line holds n weights between 1 and 10<sup>4</sup>.</p>',
    '<p>The smallest capacity.</p>', sol_ship,
    samples=[arr_input([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5), arr_input([3, 2, 2, 4, 1, 4], 3)], edge=[arr_input([7], 1), arr_input([5, 5, 5], 3), arr_input([10**4] * 3, 1)],
    rand=lambda: gen_ship(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_ship(BIG * 2))


def sol_ropes(s):
    v = ints(s)
    h = v[1:1 + v[0]]
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        a = heapq.heappop(h)
        b = heapq.heappop(h)
        cost += a + b
        heapq.heappush(h, a + b)
    return str(cost)


add('co-c-min-cost-ropes', 'Join the ropes cheaply', T, 'product-oa', 1400, ['heap', 'greedy'],
    '<p>Joining two ropes of lengths x and y costs x + y and makes one rope of length x + y. Print the smallest total cost to join all ropes into one (0 if there is only one).</p>',
    N_SPEC + '<p>Each length is between 1 and 10<sup>6</sup>.</p>', '<p>The smallest total cost.</p>', sol_ropes,
    samples=[arr_input([4, 3, 2, 6]), arr_input([5])], edge=[arr_input([1, 1]), arr_input([10**6] * 5)],
    rand=lambda: arr_input([random.randint(1, random.choice([10, 10**6])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**6) for _ in range(BIG * 2)]))


def sol_meetings(s):
    v = ints(s)
    n = v[0]
    m = sorted(zip(v[1:2 * n + 1:2], v[2:2 * n + 1:2]), key=lambda p: p[1])
    end, cnt = -1, 0
    for a, b in m:
        if a >= end:
            cnt += 1
            end = b
    return str(cnt)


def gen_meet(n, span):
    rows = []
    for _ in range(n):
        a = random.randint(0, span - 1)
        rows.append(f"{a} {random.randint(a + 1, min(span, a + random.choice([3, 50, span])))}")
    return f"{n}\n" + '\n'.join(rows) + '\n'


add('co-c-meeting-max', 'Most meetings in one room', T, 'product-oa', 1300, ['greedy', 'sorting', 'intervals'],
    '<p>Each meeting has a start and an end (start &lt; end). One room holds one meeting at a time; a meeting may start exactly when the previous one ends. Print the largest number of meetings the room can hold.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines holds a start and an end, between 0 and 10<sup>9</sup>.</p>',
    '<p>The largest number of meetings.</p>', sol_meetings,
    samples=['6\n1 2\n3 4\n0 6\n5 7\n8 9\n5 9\n', '3\n1 5\n2 3\n4 6\n'], edge=['1\n0 1\n', '3\n1 2\n2 3\n3 4\n', '3\n0 10\n0 10\n0 10\n'],
    rand=lambda: gen_meet(random.randint(1, SIZE), random.choice([30, 10**9])), n_rand=8, large=lambda: gen_meet(BIG, 10**9))


def sol_gas(s):
    v = ints(s)
    n = v[0]
    g, c = v[1:1 + n], v[1 + n:1 + 2 * n]
    if sum(g) < sum(c):
        return '-1'
    start, tank = 0, 0
    for i in range(n):
        tank += g[i] - c[i]
        if tank < 0:
            start, tank = i + 1, 0
    return str(start)


def gen_gas(n):
    g = [random.randint(0, 10**4) for _ in range(n)]
    c = [random.randint(0, 10**4) for _ in range(n)]
    if random.random() < 0.6:
        diff = sum(c) - sum(g)
        if diff > 0:
            g[random.randrange(n)] += diff
    return f"{n}\n{fmt(g)}\n{fmt(c)}\n"


add('co-c-gas-station', 'Round trip on a ring road', T, 'product-oa', 1500, ['greedy'],
    '<p>n fuel stops stand on a ring road. Stop i gives g<sub>i</sub> litres, and driving from stop i to stop i + 1 (from the last to stop 0) uses c<sub>i</sub> litres. You start with an empty tank. Print the stop (from 0) from which you can drive once around the ring, or <code>-1</code> if none works. If several stops work, print the smallest.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds g<sub>0</sub> … g<sub>n−1</sub>, the third c<sub>0</sub> … c<sub>n−1</sub>, each between 0 and 10<sup>4</sup>.</p>',
    '<p>The smallest starting stop, or −1.</p>', sol_gas,
    samples=['5\n1 2 3 4 5\n3 4 5 1 2\n', '3\n2 3 4\n3 4 3\n'], edge=['1\n0\n0\n', '1\n1\n2\n', '2\n0 5\n4 1\n'],
    rand=lambda: gen_gas(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_gas(BIG))


def sol_long_pal(s):
    t = s.split()[0]
    n = len(t)
    bs, bl = 0, 1
    for c in range(2 * n - 1):
        lo, hi = c // 2, c // 2 + c % 2
        while lo >= 0 and hi < n and t[lo] == t[hi]:
            lo -= 1
            hi += 1
        ln = hi - lo - 1
        st = lo + 1
        if ln > bl or (ln == bl and st < bs):
            bs, bl = st, ln
    return t[bs:bs + bl]


def gen_pal(n):
    alpha = random.choice(['ab', 'abc', 'abcdefghijklmnopqrstuvwxyz'])
    t = list(rword(n, alpha))
    if n >= 4 and random.random() < 0.5:
        L = random.randint(2, n)
        st = random.randint(0, n - L)
        half = rword((L + 1) // 2, alpha)
        p = half + half[:L // 2][::-1]
        t[st:st + L] = list(p)
    return one(''.join(t))


add('co-c-longest-palindrome', 'Longest mirror inside a word', T, 'product-oa', 1500, ['strings', 'expand around centre', 'dynamic programming'],
    '<p>Print the longest substring that reads the same backwards. If several have that length, print the one that starts first.</p>',
    '<p>One line: a string of 1 to 2000 lowercase letters.</p>', '<p>The substring.</p>', sol_long_pal,
    samples=[one('babad'), one('cbbd')], edge=[one('a'), one('ab'), one('aaaa'), one('abcba' * 3)],
    rand=lambda: gen_pal(random.randint(1, 300)), n_rand=8, large=lambda: gen_pal(2000))


def sol_decode(s):
    t = s.split()[0]
    prev2, prev1 = 1, 1 if t[0] != '0' else 0
    for i in range(1, len(t)):
        cur = 0
        if t[i] != '0':
            cur += prev1
        if t[i - 1] == '1' or (t[i - 1] == '2' and t[i] <= '6'):
            cur += prev2
        prev2, prev1 = prev1, cur % MOD
    return str(prev1)


def gen_dec(n):
    alpha = random.choice(['12', '1226', '0123456789', '1111112'])
    return one(rword(n, alpha))


add('co-c-num-decodings', 'Ways to read a code', T, 'product-oa', 1500, ['dynamic programming', 'strings'],
    '<p>Letters were written as numbers: A = 1, B = 2, …, Z = 26, with no separators. Count the ways to read a digit string back into letters (a part may not start with 0). Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>One line: 1 to 10<sup>5</sup> digits.</p>', '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_decode,
    samples=[one('226'), one('06'), one('11106')], edge=[one('0'), one('10'), one('27'), one('1' * 100000)],
    rand=lambda: gen_dec(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_dec(10**5))


def sol_paths(s):
    ls = s.split()
    r, c = int(ls[0]), int(ls[1])
    g = ls[2:2 + r]
    dp = [0] * c
    dp[0] = 1 if g[0][0] == '.' else 0
    for i in range(r):
        row = g[i]
        for j in range(c):
            if row[j] == '#':
                dp[j] = 0
            elif j:
                dp[j] = (dp[j] + dp[j - 1]) % MOD
    return str(dp[c - 1])


def gen_grid(r, c, p):
    rows = [''.join('#' if random.random() < p else '.' for _ in range(c)) for _ in range(r)]
    return f"{r} {c}\n" + '\n'.join(rows) + '\n'


add('co-c-unique-paths-obstacles', 'Paths around the blocks', T, 'product-oa', 1400, ['dynamic programming', 'grid'],
    '<p>A grid has free cells <code>.</code> and blocked cells <code>#</code>. Moving only right or down, count the paths from the top-left cell to the bottom-right cell that use only free cells. Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 500). Then r lines of c characters.</p>', '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_paths,
    samples=['3 3\n...\n.#.\n...\n', '2 2\n.#\n#.\n'], edge=['1 1\n.\n', '1 1\n#\n', '1 5\n.....\n', '2 2\n..\n.#\n'],
    rand=lambda: gen_grid(random.randint(1, 40), random.randint(1, 40), random.choice([0, 0.1, 0.3])), n_rand=8,
    large=lambda: gen_grid(500, 500, 0.02))


def sol_coin_ways(s):
    v = ints(s)
    n, amt = v[0], v[1]
    dp = [0] * (amt + 1)
    dp[0] = 1
    for c in v[2:2 + n]:
        for x in range(c, amt + 1):
            dp[x] = (dp[x] + dp[x - c]) % MOD
    return str(dp[amt])


def gen_coins(n, amt):
    coins = random.sample(range(1, max(n, min(amt, 500)) + 1), n)
    return f"{n} {amt}\n{fmt(coins)}\n"


add('co-c-coin-ways', 'Ways to pay an amount', T, 'product-oa', 1400, ['dynamic programming', 'knapsack'],
    '<p>You have unlimited coins of n different values. Count the ways to pay exactly the amount, where the order of coins does not matter (1 + 2 and 2 + 1 are the same way). Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 100) and the amount (0 ≤ amount ≤ 2·10<sup>4</sup>). The second line holds n different coin values between 1 and 2·10<sup>4</sup>.</p>',
    '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_coin_ways,
    samples=['3 5\n1 2 5\n', '1 3\n2\n'], edge=['1 0\n7\n', '1 20000\n1\n', '2 7\n5 10\n'],
    rand=lambda: gen_coins(random.randint(1, 10), random.randint(0, 300)), n_rand=8, large=lambda: gen_coins(100, 20000))


def sol_lcs(s):
    a, b = s.split()[:2]
    prev = [0] * (len(b) + 1)
    for ch in a:
        cur = [0]
        for j, d in enumerate(b):
            cur.append(prev[j] + 1 if ch == d else max(prev[j + 1], cur[j]))
        prev = cur
    return str(prev[-1])


def gen_lcs(n, m):
    alpha = random.choice(['ab', 'acgt', 'abcdefghijklmnopqrstuvwxyz'])
    return f"{rword(n, alpha)}\n{rword(m, alpha)}\n"


add('co-c-lcs', 'Longest common subsequence', T, 'product-oa', 1500, ['dynamic programming', 'strings'],
    '<p>Print the length of the longest sequence of letters that appears, in order but not necessarily together, in both strings.</p>',
    '<p>Two lines, each a string of 1 to 1500 lowercase letters.</p>', '<p>The length.</p>', sol_lcs,
    samples=['abcde\nace\n', 'abc\ndef\n'], edge=['a\na\n', 'a\nb\n', 'aaaa\naa\n'],
    rand=lambda: gen_lcs(random.randint(1, 200), random.randint(1, 200)), n_rand=8, large=lambda: gen_lcs(1500, 1500))


def sol_island(s):
    ls = s.split()
    r, c = int(ls[0]), int(ls[1])
    g = [list(row) for row in ls[2:2 + r]]
    best = 0
    for i in range(r):
        for j in range(c):
            if g[i][j] == '1':
                g[i][j] = '0'
                st, size = [(i, j)], 0
                while st:
                    x, y = st.pop()
                    size += 1
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= nx < r and 0 <= ny < c and g[nx][ny] == '1':
                            g[nx][ny] = '0'
                            st.append((nx, ny))
                best = max(best, size)
    return str(best)


def gen_island(r, c, p):
    rows = [''.join('1' if random.random() < p else '0' for _ in range(c)) for _ in range(r)]
    return f"{r} {c}\n" + '\n'.join(rows) + '\n'


add('co-c-max-area-island', 'Biggest island', T, 'product-oa', 1300, ['grid', 'BFS', 'DFS'],
    '<p>A map has land <code>1</code> and water <code>0</code>. Land cells that share a side belong to one island. Print the number of cells in the biggest island (0 if there is no land).</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 500). Then r lines of c characters, each 0 or 1.</p>', '<p>The size of the biggest island.</p>', sol_island,
    samples=['4 5\n11000\n11011\n00010\n10111\n', '2 2\n00\n00\n'], edge=['1 1\n1\n', '1 1\n0\n', '3 3\n101\n010\n101\n'],
    rand=lambda: gen_island(random.randint(1, 40), random.randint(1, 40), random.choice([0.3, 0.5, 0.6])), n_rand=8,
    large=lambda: gen_island(500, 500, 0.62))


# ─────────────────────────── Onsite rounds: follow-ups ───────────────────────────


def sol_pair_sorted(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    pos = {x: i for i, x in enumerate(a)}
    for i, x in enumerate(a):
        j = pos.get(t - x)
        if j is not None and j > i:
            return f"{i} {j}"
    return '-1'


def gen_pair_sorted(n, hit):
    a = sorted(random.sample(range(-10**9, 10**9), n))
    if hit and n >= 2:
        i, j = sorted(random.sample(range(n), 2))
        t = a[i] + a[j]
    else:
        t = random.randint(-2 * 10**9, 2 * 10**9)
    return f"{n} {t}\n{fmt(a)}\n"


add('co-c-pair-sum-sorted', 'Pair with the target sum', T, 'onsite-rounds', 1100, ['two pointers', 'sorted array'],
    '<p>The values are different and sorted in increasing order. Find positions i &lt; j (from 0) with a<sub>i</sub> + a<sub>j</sub> = target. If several pairs exist, print the one with the smallest i. Print <code>-1</code> if there is none. Use O(1) extra memory.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and the target (|target| ≤ 2·10<sup>9</sup>). The second line holds n different integers in increasing order, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>Two positions i j, or −1.</p>', sol_pair_sorted,
    samples=['7 14\n1 3 4 6 8 11 14\n', '3 100\n1 2 3\n'], edge=['1 2\n1\n', '2 3\n1 2\n', '4 0\n-5 -1 1 5\n'],
    rand=lambda: gen_pair_sorted(random.randint(1, SIZE), random.random() < 0.7), n_rand=8, large=lambda: gen_pair_sorted(BIG, True),
    viz='co-two-pointer-sorted', viz_input={'arr': '1 3 4 6 8 11 14', 'target': '14'})


def sol_kth_stream(s):
    v = ints(s)
    n, k = v[0], v[1]
    h, out = [], []
    for x in v[2:2 + n]:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
        out.append(h[0] if len(h) == k else -1)
    return '\n'.join(map(str, out))


add('co-c-kth-largest-stream', 'k-th largest so far', T, 'onsite-rounds', 1400, ['heap', 'streams'],
    '<p>Scores arrive one at a time. After each one, print the k-th largest score seen so far (counting repeats), or <code>-1</code> while fewer than k have arrived.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ n). The second line holds n integers with |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n lines.</p>', sol_kth_stream,
    samples=['6 3\n4 5 8 2 3 9\n'], edge=['1 1\n7\n', '3 3\n1 1 1\n', '4 1\n5 3 9 1\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, n)}\n{fmt([random.randint(-10**9, 10**9) for _ in range(n)])}\n")(random.randint(1, SIZE)), n_rand=8,
    large=lambda: f"{BIG} 50\n{fmt([random.randint(-10**9, 10**9) for _ in range(BIG)])}\n")


def sol_merge_k(s):
    ls = lines_of(s)
    k = int(ls[0])
    out = []
    for i in range(k):
        out.extend(list(map(int, ls[1 + i].split()))[1:])
    return fmt(sorted(out))


def gen_merge_k(k, total):
    sizes = [1] * k
    for _ in range(total - k):
        sizes[random.randrange(k)] += 1
    rows = [f"{m} " + fmt(sorted(random.randint(-10**9, 10**9) for _ in range(m))) for m in sizes]
    return f"{k}\n" + '\n'.join(rows) + '\n'


add('co-c-merge-k-sorted', 'Merge k sorted lists', T, 'onsite-rounds', 1500, ['heap', 'merging'],
    '<p>Merge k sorted lists into one sorted list.</p>',
    '<p>The first line holds k (1 ≤ k ≤ 10<sup>4</sup>). Each of the next k lines starts with m (m ≥ 1), followed by m integers in non-decreasing order. The m values add up to at most 2·10<sup>5</sup>; |values| ≤ 10<sup>9</sup>.</p>',
    '<p>All values in one sorted line.</p>', sol_merge_k,
    samples=['3\n3 1 4 5\n3 1 3 4\n2 2 6\n'], edge=['1\n1 7\n', '2\n2 5 5\n2 5 5\n', '3\n1 3\n1 2\n1 1\n'],
    rand=lambda: (lambda k: gen_merge_k(k, random.randint(k, k + SIZE)))(random.randint(1, 50)), n_rand=8,
    large=lambda: gen_merge_k(2000, BIG))


def sol_dup(s):
    v = ints(s)
    return str(Counter(v[1:]).most_common(1)[0][0])


def gen_dup(n):
    d = random.randint(1, n)
    extra = random.choice([1, 1, random.randint(1, n)])        # extra copies of d beyond the first
    others = random.sample([x for x in range(1, n + 1) if x != d], n - extra)
    a = others + [d] * (extra + 1)
    random.shuffle(a)
    return f"{n}\n{fmt(a)}\n"


add('co-c-find-duplicate', 'The number that repeats', T, 'onsite-rounds', 1600, ['Floyd cycle detection', 'binary search'],
    '<p>An array holds n + 1 integers, each between 1 and n. Exactly one value appears more than once (it may appear many times). Print it. The follow-up asked in onsite rounds: do not change the array and use O(1) extra memory.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n + 1 integers between 1 and n.</p>',
    '<p>The repeated value.</p>', sol_dup,
    samples=['4\n1 3 4 2 2\n', '4\n3 1 3 4 2\n'], edge=['1\n1 1\n', '3\n3 3 3 3\n', '2\n2 1 2\n'],
    rand=lambda: gen_dup(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_dup(BIG * 2))


def sol_squares(s):
    v = ints(s)
    return fmt(sorted(x * x for x in v[1:1 + v[0]]))


add('co-c-squares-sorted', 'Squares of a sorted array', T, 'onsite-rounds', 1100, ['two pointers'],
    '<p>The array is sorted in non-decreasing order and may hold negative values. Print the squares of its values in non-decreasing order, in O(n).</p>',
    N_SPEC + '<p>The values are sorted, with |a<sub>i</sub>| ≤ 10<sup>7</sup>.</p>', '<p>The sorted squares.</p>', sol_squares,
    samples=[arr_input([-4, -1, 0, 3, 10]), arr_input([-7, -3, 2, 3, 11])], edge=[arr_input([0]), arr_input([-5, -3, -1]), arr_input([-10**7, 10**7])],
    rand=lambda: arr_input(sorted(random.randint(-random.choice([10, 10**7]), 10**7) for _ in range(random.randint(1, SIZE)))), n_rand=8,
    large=lambda: arr_input(sorted(random.randint(-10**7, 10**7) for _ in range(BIG))))


def sol_inter(s):
    ls = lines_of(s)
    a = list(map(int, ls[1].split()))
    b = list(map(int, ls[3].split()))
    ca, cb = Counter(a), Counter(b)
    out = []
    for x in sorted(ca):
        out += [x] * min(ca[x], cb.get(x, 0))
    return fmt(out) if out else 'NONE'


def gen_inter(n, m, span):
    a = sorted(random.randint(0, span) for _ in range(n))
    b = sorted(random.randint(0, span) for _ in range(m))
    return f"{n}\n{fmt(a)}\n{m}\n{fmt(b)}\n"


add('co-c-intersection-sorted', 'Common values of two sorted lists', T, 'onsite-rounds', 1100, ['two pointers', 'merging'],
    '<p>Two lists are sorted in non-decreasing order. Print the values they have in common, in order, each as many times as it appears in both (the smaller count). Print <code>NONE</code> if they share nothing.</p>',
    '<p>Line 1: n. Line 2: n sorted integers. Line 3: m. Line 4: m sorted integers. 1 ≤ n, m ≤ 2·10<sup>5</sup>; values between 0 and 10<sup>9</sup>.</p>',
    '<p>The common values, or <code>NONE</code>.</p>', sol_inter,
    samples=['5\n1 2 2 3 5\n4\n2 2 2 5\n', '2\n1 3\n2\n2 4\n'], edge=['1\n7\n1\n7\n', '3\n1 1 1\n2\n1 1\n'],
    rand=lambda: gen_inter(random.randint(1, SIZE), random.randint(1, SIZE), random.choice([20, 2000, 10**9])), n_rand=8,
    large=lambda: gen_inter(BIG, BIG, 50000))


def sol_search_matrix(s):
    v = ints(s)
    r, c = v[0], v[1]
    vals = set(v[2:2 + r * c])
    q = v[2 + r * c]
    return '\n'.join('YES' if x in vals else 'NO' for x in v[3 + r * c:3 + r * c + q])


def gen_matrix(r, c, q):
    m = [[0] * c for _ in range(r)]
    for i in range(r):
        for j in range(c):
            base = max(m[i - 1][j] if i else 0, m[i][j - 1] if j else 0)
            m[i][j] = base + random.randint(0, 3)
    pool = [x for row in m for x in row]
    qs = [random.choice(pool) if random.random() < 0.5 else random.randint(-1, pool[-1] + 2) for _ in range(q)]
    return f"{r} {c}\n" + '\n'.join(fmt(row) for row in m) + f"\n{q}\n" + fmt(qs) + '\n'


add('co-c-search-matrix', 'Search a sorted grid', T, 'onsite-rounds', 1400, ['matrix', 'staircase search'],
    '<p>Every row of the grid is sorted left to right and every column top to bottom (non-decreasing). For each query value print <code>YES</code> if it is in the grid, else <code>NO</code>. Start at the top-right corner: each comparison rules out a row or a column.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 300). Then r lines of c integers. Then q (1 ≤ q ≤ 2000) and a line of q query values. All values are between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>q lines: YES or NO.</p>', sol_search_matrix,
    samples=['3 4\n1 4 7 11\n2 5 8 12\n3 6 9 16\n3\n5 10 16\n'], edge=['1 1\n5\n2\n5 6\n', '2 2\n1 1\n1 1\n2\n1 0\n'],
    rand=lambda: gen_matrix(random.randint(1, 30), random.randint(1, 30), random.randint(1, 50)), n_rand=8,
    large=lambda: gen_matrix(300, 300, 2000))


def sol_major3(s):
    v = ints(s)
    n = v[0]
    c = Counter(v[1:1 + n])
    out = sorted(x for x, k in c.items() if 3 * k > n)
    return fmt(out) if out else '-1'


def gen_major3(n):
    a = [random.randint(1, random.choice([3, 5, 10**9])) for _ in range(n)]
    if random.random() < 0.6:
        x = random.randint(1, 10**9)
        for i in random.sample(range(n), n // 3 + 1):
            a[i] = x
    return arr_input(a)


add('co-c-majority-third', 'Values above a third', T, 'onsite-rounds', 1500, ['Boyer–Moore voting', 'counting'],
    '<p>Print every value that appears more than n/3 times, in increasing order, or <code>-1</code> if there is none. The follow-up: O(1) extra memory (at most two such values can exist).</p>',
    N_SPEC + '<p>1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>The values, or −1.</p>', sol_major3,
    samples=[arr_input([3, 2, 3]), arr_input([1, 2, 3, 4])], edge=[arr_input([5]), arr_input([1, 2]), arr_input([2, 2, 1, 1, 3, 3])],
    rand=lambda: gen_major3(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_major3(BIG * 2))


def sol_zeroes(s):
    v = ints(s)
    r, c = v[0], v[1]
    g = [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]
    rows = {i for i in range(r) if 0 in g[i]}
    cols = {j for j in range(c) if any(g[i][j] == 0 for i in range(r))}
    return '\n'.join(fmt(0 if i in rows or j in cols else g[i][j] for j in range(c)) for i in range(r))


def gen_zero(r, c, p):
    return f"{r} {c}\n" + '\n'.join(fmt(0 if random.random() < p else random.randint(1, 99) for _ in range(c)) for _ in range(r)) + '\n'


add('co-c-set-matrix-zeroes', 'Spread the zeros', T, 'onsite-rounds', 1300, ['matrix', 'in-place'],
    '<p>Wherever the grid has a 0, set that whole row and that whole column to 0. Only zeros that were there at the start spread. Print the new grid. The follow-up: O(1) extra memory, using the first row and column as markers.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 200). Then r lines of c integers between 0 and 99.</p>', '<p>The new grid.</p>', sol_zeroes,
    samples=['3 3\n1 1 1\n1 0 1\n1 1 1\n', '3 4\n0 1 2 0\n3 4 5 2\n1 3 1 5\n'], edge=['1 1\n0\n', '1 3\n5 0 7\n', '2 2\n1 2\n3 4\n'],
    rand=lambda: gen_zero(random.randint(1, 25), random.randint(1, 25), random.choice([0, 0.02, 0.1])), n_rand=8,
    large=lambda: gen_zero(200, 200, 0.002))


def sol_kth_missing(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] - (mid + 1) < k:
            lo = mid + 1
        else:
            hi = mid
    return str(lo + k)


def gen_kmiss(n):
    a = sorted(random.sample(range(1, random.choice([n + 5, 3 * n, 10**9]) + 1), n))
    return f"{n} {random.randint(1, random.choice([5, 10**9]))}\n{fmt(a)}\n"


add('co-c-kth-missing', 'The k-th missing number', T, 'onsite-rounds', 1500, ['binary search'],
    '<p>A strictly increasing list of positive integers is given. Print the k-th positive integer that is <b>not</b> in the list. Aim for O(log n): before position i, a<sub>i</sub> − (i + 1) numbers are missing.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ 10<sup>9</sup>). The second line holds n strictly increasing integers between 1 and 10<sup>9</sup>.</p>',
    '<p>The k-th missing positive integer.</p>', sol_kth_missing,
    samples=['5 5\n2 3 4 7 11\n', '4 2\n1 2 3 4\n'], edge=['1 1\n1\n', '1 1\n2\n', '3 1000000000\n1 2 1000000000\n'],
    rand=lambda: gen_kmiss(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_kmiss(BIG))


def sol_topk(s):
    ls = s.split()
    n, k = int(ls[0]), int(ls[1])
    c = Counter(ls[2:2 + n])
    top = sorted(c.items(), key=lambda p: (-p[1], p[0]))[:k]
    return '\n'.join(f"{w} {m}" for w, m in top)


def gen_topk(n, vocab):
    words = list({rword(random.randint(1, 6), 'abcde') for _ in range(vocab)})
    ws = [random.choice(words[:random.randint(1, len(words))]) for _ in range(n)]
    d = len(set(ws))
    return f"{n} {random.randint(1, d)}\n{' '.join(ws)}\n"


add('co-c-top-k-words', 'Top k frequent words', T, 'onsite-rounds', 1400, ['hashing', 'heap', 'sorting'],
    '<p>Print the k most frequent words with their counts, most frequent first. Words with the same count come in alphabetical order.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (k is at least 1 and at most the number of different words). The second line holds n words of 1 to 10 lowercase letters.</p>',
    '<p>k lines: word and count.</p>', sol_topk,
    samples=['6 2\ni love code i love tea\n', '10 3\nthe day is sunny the the the sunny is is\n'], edge=['1 1\na\n', '3 3\nc b a\n'],
    rand=lambda: gen_topk(random.randint(1, SIZE), random.randint(1, 60)), n_rand=8, large=lambda: gen_topk(BIG, 5000))


def sol_nextperm(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i >= 0:
        j = len(a) - 1
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
    return fmt(a)


add('co-c-next-permutation', 'Next arrangement', T, 'onsite-rounds', 1500, ['arrays', 'permutations'],
    '<p>Print the next arrangement of the values in dictionary order (the smallest arrangement that is larger). If this is already the largest, print the smallest (sorted increasing). Values may repeat.</p>',
    N_SPEC + '<p>0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>The next arrangement.</p>', sol_nextperm,
    samples=[arr_input([1, 2, 3]), arr_input([3, 2, 1]), arr_input([1, 3, 2])], edge=[arr_input([5]), arr_input([1, 1, 5]), arr_input([5, 1, 1]), arr_input([2, 2])],
    rand=lambda: arr_input([random.randint(0, random.choice([3, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10**9) for _ in range(BIG)]))


# ─────────────────────────── Revision plan: one problem per pattern ───────────────────────────


def sol_lower_bound(s):
    from bisect import bisect_left
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    q = v[1 + n]
    return '\n'.join(str(bisect_left(a, x)) for x in v[2 + n:2 + n + q])


def gen_lb(n, q):
    a = sorted(random.randint(-random.choice([20, 10**9]), 10**9) for _ in range(n))
    qs = [random.choice(a) if random.random() < 0.5 else random.randint(-10**9 - 1, 10**9 + 1) for _ in range(q)]
    return f"{n}\n{fmt(a)}\n{q}\n{fmt(qs)}\n"


add('co-c-lower-bound', 'First place for each value', T, 'revision-plan', 1100, ['binary search'],
    '<p>The list is sorted in non-decreasing order. For each query x, print the first position i (from 0) with a<sub>i</sub> ≥ x, or n if every value is smaller.</p>',
    '<p>Line 1: n (1 ≤ n ≤ 2·10<sup>5</sup>). Line 2: n sorted integers. Line 3: q (1 ≤ q ≤ 2·10<sup>5</sup>). Line 4: q query values. All values have |x| ≤ 10<sup>9</sup> + 1.</p>',
    '<p>q lines.</p>', sol_lower_bound,
    samples=['6\n1 2 2 4 7 9\n4\n2 3 10 0\n'], edge=['1\n5\n3\n4 5 6\n', '3\n2 2 2\n2\n2 3\n'],
    rand=lambda: gen_lb(random.randint(1, SIZE), random.randint(1, SIZE)), n_rand=8, large=lambda: gen_lb(20000, 20000))


def sol_brackets(s):
    t = s.split()[0]
    open_, add_ = 0, 0
    for ch in t:
        if ch == '(':
            open_ += 1
        elif open_:
            open_ -= 1
        else:
            add_ += 1
    return str(add_ + open_)


add('co-c-min-add-brackets', 'Fewest brackets to fix', T, 'revision-plan', 1100, ['stack', 'greedy', 'strings'],
    '<p>A string has only <code>(</code> and <code>)</code>. Print the fewest brackets you must insert (anywhere) to make it balanced.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> brackets.</p>', '<p>The fewest insertions.</p>', sol_brackets,
    samples=[one('())'), one('(((')], edge=[one('('), one(')'), one('()'), one(')(')],
    rand=lambda: one(rword(random.randint(1, SIZE), '()')), n_rand=8, large=lambda: one(rword(2 * 10**5, '(()')))


def sol_minstack(s):
    ls = lines_of(s)
    st, mins, out = [], [], []
    for line in ls[1:]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            st.append(x)
            mins.append(x if not mins else min(x, mins[-1]))
        elif p[0] == 'pop':
            st.pop()
            mins.pop()
        else:
            out.append(str(mins[-1]))
    return '\n'.join(out)


def gen_minstack(q):
    ops, size = [], 0
    for _ in range(q):
        r = random.random()
        if size == 0 or r < 0.45:
            ops.append(f"push {random.randint(-10**9, 10**9)}")
            size += 1
        elif r < 0.7:
            ops.append('pop')
            size -= 1
        else:
            ops.append('min')
    if not any(o == 'min' for o in ops):
        if size == 0:
            ops.append('push 1')
        ops.append('min')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('co-c-min-stack', 'Stack that knows its minimum', T, 'revision-plan', 1200, ['stack', 'design'],
    '<p>Run q operations on a stack: <code>push x</code>, <code>pop</code> (remove the top) and <code>min</code> (print the smallest value in the stack). Each operation should take O(1). <code>pop</code> and <code>min</code> are only given when the stack is not empty.</p>',
    '<p>The first line holds q (1 ≤ q ≤ 2·10<sup>5</sup>). Each of the next q lines holds one operation; |x| ≤ 10<sup>9</sup>. At least one <code>min</code> is given.</p>',
    '<p>One line per <code>min</code>.</p>', sol_minstack,
    samples=['7\npush 5\npush 3\nmin\npush 7\nmin\npop\nmin\n', '5\npush 2\npush 2\npop\nmin\nmin\n'], edge=['2\npush -4\nmin\n'],
    rand=lambda: gen_minstack(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_minstack(BIG))


def sol_height(s):
    v = ints(s)
    n = v[0]
    par = v[1:1 + n]
    ch = [[] for _ in range(n)]
    root = 0
    for i, p in enumerate(par):
        if p == -1:
            root = i
        else:
            ch[p].append(i)
    depth, best, q = [0] * n, 0, deque([root])
    while q:
        u = q.popleft()
        best = max(best, depth[u])
        for w in ch[u]:
            depth[w] = depth[u] + 1
            q.append(w)
    return str(best)


def gen_tree(n, shape):
    order = list(range(n))
    random.shuffle(order)
    par = [0] * n
    par[order[0]] = -1
    for k in range(1, n):
        if shape == 'chain':
            j = k - 1
        elif shape == 'star':
            j = 0
        else:
            j = random.randint(max(0, k - 5), k - 1) if random.random() < 0.5 else random.randint(0, k - 1)
        par[order[k]] = order[j]
    return arr_input(par)


add('co-c-tree-height', 'Height from a parent list', T, 'revision-plan', 1200, ['trees', 'BFS'],
    '<p>A rooted tree has nodes 0 to n − 1. You are given each node\'s parent (−1 for the root). Print the height: the number of edges on the longest path from the root down to a leaf.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n parents.</p>', '<p>The height.</p>', sol_height,
    samples=[arr_input([-1, 0, 0, 1, 1, 3]), arr_input([1, -1, 1])], edge=[arr_input([-1]), arr_input([-1, 0, 1, 2, 3])],
    rand=lambda: gen_tree(random.randint(1, SIZE), random.choice(['chain', 'star', 'random', 'random'])), n_rand=8,
    large=lambda: gen_tree(BIG * 2, 'chain'))


def sol_grid_path(s):
    ls = s.split()
    r, c = int(ls[0]), int(ls[1])
    g = ls[2:2 + r]
    for i in range(r):
        for j in range(c):
            if g[i][j] == 'S':
                si, sj = i, j
    dist = [[-1] * c for _ in range(r)]
    dist[si][sj] = 0
    q = deque([(si, sj)])
    while q:
        x, y = q.popleft()
        if g[x][y] == 'T':
            return str(dist[x][y])
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < r and 0 <= ny < c and g[nx][ny] != '#' and dist[nx][ny] < 0:
                dist[nx][ny] = dist[x][y] + 1
                q.append((nx, ny))
    return '-1'


def gen_maze(r, c, p):
    g = [['#' if random.random() < p else '.' for _ in range(c)] for _ in range(r)]
    cells = random.sample([(i, j) for i in range(r) for j in range(c)], 2)
    g[cells[0][0]][cells[0][1]] = 'S'
    g[cells[1][0]][cells[1][1]] = 'T'
    return f"{r} {c}\n" + '\n'.join(''.join(row) for row in g) + '\n'


add('co-c-grid-shortest-path', 'Fewest steps through the maze', T, 'revision-plan', 1300, ['BFS', 'grid'],
    '<p>A maze has free cells <code>.</code>, walls <code>#</code>, one start <code>S</code> and one target <code>T</code>. Each step moves up, down, left or right to a cell that is not a wall. Print the fewest steps from S to T, or <code>-1</code> if T cannot be reached.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 500, r·c ≥ 2). Then r lines of c characters.</p>', '<p>The fewest steps, or −1.</p>', sol_grid_path,
    samples=['3 4\nS..#\n.#..\n...T\n', '2 2\nS#\n#T\n'], edge=['1 2\nST\n', '1 3\nS#T\n'],
    rand=lambda: gen_maze(random.randint(1, 40), random.randint(2, 40), random.choice([0, 0.2, 0.35])), n_rand=8,
    large=lambda: gen_maze(500, 500, 0.25))


def sol_climb(s):
    n, k = map(int, s.split()[:2])
    ways = [0] * (n + 1)
    ways[0] = 1
    window = 1
    for i in range(1, n + 1):
        ways[i] = window % MOD
        window += ways[i]
        if i - k >= 0:
            window -= ways[i - k]
        window %= MOD
    return str(ways[n])


add('co-c-climb-k', 'Stairs with up to k steps', T, 'revision-plan', 1300, ['dynamic programming', 'sliding window'],
    '<p>You climb n stairs, taking 1, 2, …, or k stairs at a time. Count the different orders of moves that reach the top exactly, modulo 10<sup>9</sup> + 7.</p>',
    '<p>One line: n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>).</p>', '<p>The count modulo 10<sup>9</sup> + 7.</p>', sol_climb,
    samples=[two(4, 2), two(4, 3)], edge=[two(1, 1), two(5, 1), two(200000, 200000), two(200000, 2)],
    rand=lambda: (lambda n: two(n, random.randint(1, min(n, random.choice([3, n])))))(random.randint(1, SIZE)), n_rand=8,
    large=lambda: two(200000, 777))


def sol_queens(s):
    n = int(s.split()[0])
    full = (1 << n) - 1

    def go(cols, d1, d2):
        if cols == full:
            return 1
        cnt, free = 0, full & ~(cols | d1 | d2)
        while free:
            bit = free & -free
            free ^= bit
            cnt += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1)
        return cnt
    return str(go(0, 0, 0))


add('co-c-n-queens', 'Count the queen layouts', T, 'revision-plan', 1500, ['backtracking', 'bitmasks'],
    '<p>Count the ways to place n queens on an n × n board so that no two share a row, a column or a diagonal.</p>',
    '<p>One integer n (1 ≤ n ≤ 11).</p>', '<p>The number of layouts.</p>', sol_queens,
    samples=[one(4), one(1)], edge=[one(2), one(3), one(8), one(11)],
    rand=lambda: one(random.randint(1, 10)), n_rand=6)


def sol_jumps(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    if n == 1:
        return '0'
    jumps, end, far = 0, 0, 0
    for i in range(n - 1):
        if i > far:
            return '-1'
        far = max(far, i + a[i])
        if i == end:
            if far <= i:
                return '-1'
            jumps += 1
            end = far
            if end >= n - 1:
                return str(jumps)
    return str(jumps) if end >= n - 1 else '-1'


def gen_jumps(n):
    a = [random.randint(0, random.choice([2, 3, 10])) for _ in range(n)]
    if random.random() < 0.6:
        a = [max(1, x) for x in a]
    return arr_input(a)


add('co-c-min-jumps', 'Fewest jumps to the end', T, 'revision-plan', 1500, ['greedy', 'BFS'],
    '<p>Standing at position 0, from position i you may jump forward by any distance from 1 to a<sub>i</sub>. Print the fewest jumps to reach position n − 1, or <code>-1</code> if it cannot be reached.</p>',
    N_SPEC + '<p>0 ≤ a<sub>i</sub> ≤ 10<sup>5</sup>.</p>', '<p>The fewest jumps, or −1.</p>', sol_jumps,
    samples=[arr_input([2, 3, 1, 1, 4]), arr_input([3, 2, 1, 0, 4])], edge=[arr_input([0]), arr_input([0, 1]), arr_input([1, 1, 1]), arr_input([10, 0, 0])],
    rand=lambda: gen_jumps(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_jumps(BIG * 2))


# ─────────────────────────── Full mock sets ───────────────────────────


def sol_anagram_pos(s):
    t, p = s.split()[:2]
    m = len(p)
    if m > len(t):
        return '-1'
    need, win = Counter(p), Counter(t[:m])
    out = [0] if win == need else []
    for i in range(m, len(t)):
        win[t[i]] += 1
        win[t[i - m]] -= 1
        if win[t[i - m]] == 0:
            del win[t[i - m]]
        if win == need:
            out.append(i - m + 1)
    return fmt(out) if out else '-1'


def gen_anapos(n, m, alpha):
    return f"{rword(n, alpha)}\n{rword(m, alpha)}\n"


add('co-c-anagram-positions', 'Where the anagrams start', T, 'full-mocks', 1400, ['sliding window', 'counting'],
    '<p>Print every position (from 0) in s where a substring starts that is an anagram of p (the same letters, any order), in increasing order. Print <code>-1</code> if there is none.</p>',
    '<p>Line 1: s. Line 2: p. Both are 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>The positions, or −1.</p>', sol_anagram_pos,
    samples=['cbaebabacd\nabc\n', 'abab\nab\n'], edge=['a\na\n', 'a\nab\n', 'aaaa\naa\n', 'abc\nd\n'],
    rand=lambda: gen_anapos(random.randint(1, SIZE), random.randint(1, 6), random.choice(['ab', 'abc', 'abcdefghijklmnopqrstuvwxyz'])), n_rand=8,
    large=lambda: gen_anapos(2 * 10**5, 3, 'abc'),
    viz='co-anagram-window', viz_input={'s': 'cbaebabacd', 'p': 'abc'})


def sol_long_sum_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    first, p, best = {0: -1}, 0, 0
    for i, x in enumerate(v[2:2 + n]):
        p += x
        if p - k in first:
            best = max(best, i - first[p - k])
        if p not in first:
            first[p] = i
    return str(best)


def nk_input(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


add('co-c-longest-sum-k', 'Longest stretch that sums to k', T, 'full-mocks', 1500, ['prefix sums', 'hashing'],
    '<p>Values may be negative. Print the length of the longest subarray whose sum is exactly k, or 0 if there is none.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (|k| ≤ 10<sup>9</sup>). The second line holds n integers with |a<sub>i</sub>| ≤ 10<sup>4</sup>.</p>',
    '<p>The length.</p>', sol_long_sum_k,
    samples=[nk_input([1, -1, 5, -2, 3], 3), nk_input([-2, -1, 2, 1], 1)], edge=[nk_input([0], 0), nk_input([5], 3), nk_input([0, 0, 0], 0), nk_input([1, 2, 3], 6)],
    rand=lambda: nk_input([random.randint(-random.choice([3, 10**4]), 10**4) for _ in range(random.randint(1, SIZE))], random.randint(-10, 10)), n_rand=8,
    large=lambda: nk_input([random.randint(-3, 3) for _ in range(BIG * 3)], 7))


def sol_regions(s):
    ls = s.split()
    r, c = int(ls[0]), int(ls[1])
    g = ls[2:2 + r]
    seen = [[False] * c for _ in range(r)]
    cnt = 0
    for i in range(r):
        for j in range(c):
            if seen[i][j]:
                continue
            cnt += 1
            seen[i][j] = True
            st = [(i, j)]
            while st:
                x, y = st.pop()
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < r and 0 <= ny < c and not seen[nx][ny] and g[nx][ny] == g[x][y]:
                        seen[nx][ny] = True
                        st.append((nx, ny))
    return str(cnt)


def gen_regions(r, c, alpha):
    return f"{r} {c}\n" + '\n'.join(rword(c, alpha) for _ in range(r)) + '\n'


add('co-c-count-regions', 'Count the coloured regions', T, 'full-mocks', 1300, ['grid', 'DFS', 'flood fill'],
    '<p>Each cell of a grid holds a lowercase letter (its colour). Cells of the same letter that share a side belong to one region. Print the number of regions.</p>',
    '<p>The first line holds r and c (1 ≤ r, c ≤ 500). Then r lines of c lowercase letters.</p>', '<p>The number of regions.</p>', sol_regions,
    samples=['3 4\naabb\nabbb\nccbb\n', '2 2\nab\nba\n'], edge=['1 1\nz\n', '2 3\naaa\naaa\n'],
    rand=lambda: gen_regions(random.randint(1, 40), random.randint(1, 40), random.choice(['ab', 'abc', 'a'])), n_rand=8,
    large=lambda: gen_regions(500, 500, 'aab'))


def sol_kth_matrix(s):
    v = ints(s)
    n, k = v[0], v[1]
    return str(sorted(v[2:2 + n * n])[k - 1])


def gen_kmat(n):
    m = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            base = max(m[i - 1][j] if i else -10**6, m[i][j - 1] if j else -10**6)
            m[i][j] = base + random.randint(0, random.choice([2, 5000]))
    return f"{n} {random.randint(1, n * n)}\n" + '\n'.join(fmt(row) for row in m) + '\n'


add('co-c-kth-smallest-matrix', 'k-th smallest in a sorted grid', T, 'full-mocks', 1700, ['binary search on the answer', 'matrix'],
    '<p>Every row and every column of an n × n grid is sorted in non-decreasing order. Print the k-th smallest value (counting repeats). Copying all n² values and sorting works; the expected answer binary searches on the value and counts with a staircase walk.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 300) and k (1 ≤ k ≤ n²). Then n lines of n integers, each with |value| ≤ 10<sup>9</sup>.</p>',
    '<p>The k-th smallest value.</p>', sol_kth_matrix,
    samples=['3 8\n1 5 9\n10 11 13\n12 13 15\n', '2 2\n-5 -4\n-5 -4\n'], edge=['1 1\n7\n', '2 4\n1 2\n3 4\n'],
    rand=lambda: gen_kmat(random.randint(1, 40)), n_rand=8, large=lambda: gen_kmat(300))


def sol_consec(s):
    v = ints(s)
    st = set(v[1:1 + v[0]])
    best = 0
    for x in st:
        if x - 1 not in st:
            y = x
            while y + 1 in st:
                y += 1
            best = max(best, y - x + 1)
    return str(best)


add('co-c-longest-consecutive', 'Longest run of consecutive numbers', T, 'full-mocks', 1500, ['hashing', 'sorting'],
    '<p>Print the length of the longest set of values that form consecutive integers x, x + 1, …, x + L − 1 (they may sit anywhere in the array; repeats count once). Aim for O(n).</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The length.</p>', sol_consec,
    samples=[arr_input([100, 4, 200, 1, 3, 2]), arr_input([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])], edge=[arr_input([5]), arr_input([2, 2, 2]), arr_input([-1, 0, 1])],
    rand=lambda: arr_input([random.randint(-random.choice([30, 10**9]), random.choice([30, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input(random.sample(range(-10**5, 10**5), BIG)))


def sol_exact_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]

    def at_most(m):
        cnt, left, distinct, tot = Counter(), 0, 0, 0
        for r, x in enumerate(a):
            if cnt[x] == 0:
                distinct += 1
            cnt[x] += 1
            while distinct > m:
                cnt[a[left]] -= 1
                if cnt[a[left]] == 0:
                    distinct -= 1
                left += 1
            tot += r - left + 1
        return tot
    return str(at_most(k) - at_most(k - 1))


def gen_exk(n):
    vals = random.choice([2, 3, 10, n])
    return nk_input([random.randint(1, min(vals, n)) for _ in range(n)], random.randint(1, min(n, random.choice([2, 3, 5]))))


add('co-c-exactly-k-distinct', 'Subarrays with exactly k different values', T, 'full-mocks', 1800, ['sliding window', 'counting'],
    '<p>Count the subarrays that contain exactly k different values. Hint: (at most k) − (at most k − 1).</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>) and k (1 ≤ k ≤ n). The second line holds n integers between 1 and n.</p>',
    '<p>The number of subarrays.</p>', sol_exact_k,
    samples=[nk_input([1, 2, 1, 2, 3], 2), nk_input([1, 2, 1, 3, 4], 3)], edge=[nk_input([1], 1), nk_input([1, 1, 1], 2), nk_input([1, 1, 1], 1)],
    rand=lambda: gen_exk(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_exk(BIG * 2))


def edges_input(n, edges, weighted=False):
    rows = [f"{u} {v} {w}" if weighted else f"{u} {v}" for (u, v, *rest) in edges for w in (rest[0] if rest else 0,)]
    return f"{n} {len(edges)}\n" + ('\n'.join(rows) + '\n' if rows else '')


def sol_bipartite(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b = v[2 + 2 * i], v[3 + 2 * i]
        adj[a].append(b)
        adj[b].append(a)
    col = [-1] * (n + 1)
    for s0 in range(1, n + 1):
        if col[s0] >= 0:
            continue
        col[s0] = 0
        q = deque([s0])
        while q:
            u = q.popleft()
            for w in adj[u]:
                if col[w] < 0:
                    col[w] = col[u] ^ 1
                    q.append(w)
                elif col[w] == col[u]:
                    return 'NO'
    return 'YES'


def gen_bip(n, m, bip):
    side = [random.randint(0, 1) for _ in range(n + 1)]
    edges = []
    while len(edges) < m:
        a, b = random.randint(1, n), random.randint(1, n)
        if a == b or (bip and side[a] == side[b]):
            if n < 2 or (bip and len(set(side[1:])) < 2):
                break
            continue
        edges.append((a, b))
    return edges_input(n, edges)


add('co-c-bipartite', 'Split into two teams', T, 'full-mocks', 1400, ['graphs', 'BFS', 'bipartite'],
    '<p>An undirected graph has n people and m "must be on different teams" pairs. Print <code>YES</code> if everyone can be put into two teams so that every pair is split, else <code>NO</code>.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>) and m (0 ≤ m ≤ 10<sup>5</sup>). Each of the next m lines holds two different people u v (1-based). Pairs may repeat.</p>',
    '<p>YES or NO.</p>', sol_bipartite,
    samples=['4 4\n1 2\n2 3\n3 4\n4 1\n', '3 3\n1 2\n2 3\n3 1\n'], edge=['1 0\n', '2 1\n1 2\n', '5 2\n1 2\n4 5\n'],
    rand=lambda: (lambda n: gen_bip(n, random.randint(0, 2 * n), random.random() < 0.5))(random.randint(2, 300)), n_rand=8,
    large=lambda: gen_bip(BIG, BIG, True))


def sol_dcycle(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for i in range(m):
        a, b = v[2 + 2 * i], v[3 + 2 * i]
        adj[a].append(b)
        indeg[b] += 1
    q = deque(u for u in range(1, n + 1) if indeg[u] == 0)
    seen = 0
    while q:
        u = q.popleft()
        seen += 1
        for w in adj[u]:
            indeg[w] -= 1
            if indeg[w] == 0:
                q.append(w)
    return 'YES' if seen < n else 'NO'


def gen_dag(n, m, cyc):
    order = list(range(1, n + 1))
    random.shuffle(order)
    rank = {u: i for i, u in enumerate(order)}
    edges = []
    for _ in range(m):
        a, b = random.sample(range(1, n + 1), 2)
        if rank[a] > rank[b]:
            a, b = b, a
        edges.append((a, b))
    if cyc and n >= 2:
        i = random.randint(1, n - 1)
        j = random.randint(0, i - 1)
        edges.append((order[i], order[j]))
        for t in range(j, i):
            edges.append((order[t], order[t + 1]))
    random.shuffle(edges)
    return edges_input(n, edges)


add('co-c-directed-cycle', 'Can the tasks be ordered?', T, 'full-mocks', 1400, ['graphs', 'topological sort'],
    '<p>n tasks have m rules "u must come before v". Print <code>YES</code> if the rules contain a cycle (so no valid order exists), else <code>NO</code>.</p>',
    '<p>The first line holds n (2 ≤ n ≤ 10<sup>5</sup>) and m (0 ≤ m ≤ 1.2·10<sup>5</sup>). Each of the next m lines holds u v (1-based, u ≠ v).</p>',
    '<p>YES if there is a cycle, else NO.</p>', sol_dcycle,
    samples=['4 4\n1 2\n2 3\n3 4\n4 2\n', '3 2\n1 2\n1 3\n'], edge=['2 0\n', '2 2\n1 2\n2 1\n'],
    rand=lambda: (lambda n: gen_dag(n, random.randint(0, 2 * n), random.random() < 0.5))(random.randint(2, 300)), n_rand=8,
    large=lambda: gen_dag(BIG, BIG, True))


def sol_dijkstra(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b, w = v[2 + 3 * i], v[3 + 3 * i], v[4 + 3 * i]
        adj[a].append((b, w))
        adj[b].append((a, w))
    dist = [None] * (n + 1)
    dist[1] = 0
    h = [(0, 1)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist[u]:
            continue
        for w, c in adj[u]:
            nd = d + c
            if dist[w] is None or nd < dist[w]:
                dist[w] = nd
                heapq.heappush(h, (nd, w))
    return str(dist[n] if dist[n] is not None else -1)


def gen_wgraph(n, m, wmax):
    edges = []
    for _ in range(m):
        a, b = random.randint(1, n), random.randint(1, n)
        if a != b:
            edges.append((a, b, random.randint(1, wmax)))
    return edges_input(n, edges, True)


add('co-c-dijkstra', 'Cheapest route across the city', T, 'full-mocks', 1600, ['graphs', 'Dijkstra', 'heap'],
    '<p>A city has n junctions and m two-way roads, each with a travel time. Print the least total time from junction 1 to junction n, or <code>-1</code> if n cannot be reached.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>) and m (0 ≤ m ≤ 10<sup>5</sup>). Each of the next m lines holds u v w: a road between u and v (u ≠ v) taking w (1 ≤ w ≤ 10<sup>9</sup>).</p>',
    '<p>The least time, or −1.</p>', sol_dijkstra,
    samples=['4 5\n1 2 4\n1 3 1\n3 2 2\n2 4 5\n3 4 9\n', '3 1\n1 2 5\n'], edge=['1 0\n', '2 1\n1 2 1000000000\n', '3 3\n1 2 1\n2 3 1\n1 3 3\n'],
    rand=lambda: (lambda n: gen_wgraph(n, random.randint(0, 3 * n), random.choice([10, 10**9])))(random.randint(1, 300)), n_rand=8,
    large=lambda: gen_wgraph(BIG, BIG, 10**9))


def sol_knap(s):
    v = ints(s)
    n, W = v[0], v[1]
    best = [0] * (W + 1)
    for i in range(n):
        w, val = v[2 + 2 * i], v[3 + 2 * i]
        for c in range(W, w - 1, -1):
            if best[c - w] + val > best[c]:
                best[c] = best[c - w] + val
    return str(best[W])


def gen_knap(n, W):
    rows = [f"{random.randint(1, max(1, W // random.choice([1, 3, 10])))} {random.randint(1, 10**9)}" for _ in range(n)]
    return f"{n} {W}\n" + '\n'.join(rows) + '\n'


add('co-c-knapsack', 'Fill the bag (0/1 knapsack)', T, 'full-mocks', 1500, ['dynamic programming', 'knapsack'],
    '<p>Each of n items has a weight and a value and can be taken at most once. Print the largest total value whose total weight is at most W.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 100) and W (1 ≤ W ≤ 2·10<sup>4</sup>). Each of the next n lines holds a weight (1 to 2·10<sup>4</sup>) and a value (1 to 10<sup>9</sup>).</p>',
    '<p>The largest total value.</p>', sol_knap,
    samples=['3 4\n1 15\n3 20\n4 30\n', '2 1\n2 5\n3 9\n'], edge=['1 5\n5 7\n', '2 10\n5 3\n5 4\n'],
    rand=lambda: gen_knap(random.randint(1, 20), random.randint(1, 300)), n_rand=8, large=lambda: gen_knap(100, 20000))


def sol_partition(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    tot = sum(a)
    if tot % 2:
        return 'NO'
    bits = 1
    for x in a:
        bits |= bits << x
    return 'YES' if (bits >> (tot // 2)) & 1 else 'NO'


add('co-c-partition-equal', 'Two bags of equal weight', T, 'full-mocks', 1500, ['dynamic programming', 'subset sum'],
    '<p>Can the values be split into two groups with equal sums? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 200). The second line holds n integers between 1 and 100.</p>', '<p>YES or NO.</p>', sol_partition,
    samples=[arr_input([1, 5, 11, 5]), arr_input([1, 2, 3, 5])], edge=[arr_input([7]), arr_input([4, 4]), arr_input([100] * 199 + [2])],
    rand=lambda: arr_input([random.randint(1, random.choice([5, 100])) for _ in range(random.randint(1, 200))]), n_rand=8)


def sol_cooldown(s):
    v = ints(s)
    p = v[1:1 + v[0]]
    hold, sold, rest = -10**18, 0, 0
    for x in p:
        hold, sold, rest = max(hold, rest - x), hold + x, max(rest, sold)
    return str(max(sold, rest))


add('co-c-stock-cooldown', 'Trade with a rest day', T, 'full-mocks', 1700, ['dynamic programming', 'state machine'],
    '<p>Prices of one share are given for n days. You may buy and sell many times, holding at most one share; after selling you must rest one day before buying again. Print the largest profit.</p>',
    N_SPEC + '<p>1 ≤ price ≤ 10<sup>9</sup>.</p>', '<p>The largest profit.</p>', sol_cooldown,
    samples=[arr_input([1, 2, 3, 0, 2]), arr_input([5, 4, 3])], edge=[arr_input([7]), arr_input([1, 10**9]), arr_input([1, 3, 1, 3, 1, 3])],
    rand=lambda: arr_input([random.randint(1, random.choice([10, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**9) for _ in range(BIG)]))
