"""Start here — judged problems (docs/dsa/PLAN.md, level 0).

Warm-ups that teach the judge itself: reading input, output exactly as asked,
64-bit integers, many test cases, patterns, and a first taste of "brute force,
then improve". Every expected output comes from the reference solve().
"""
import random
from collections import Counter
from lib import *  # noqa: F401,F403

T = 'start'
BIG = 10**18


def one(*vals):
    return ' '.join(map(str, vals)) + '\n'


# ─────────────────────────── How this course works ───────────────────────────

def sol_hello(s):
    return f"Hello, {s.split()[0]}!"


NAMES = ['Asha', 'Ravi', 'Meera', 'Kabir', 'Zoya', 'Arjun', 'Ishaan', 'Priya', 'Tenzin', 'Lakshmi', 'Joseph', 'Farah']
add('st-c-hello', 'Say hello', T, 'how-this-course-works', 800, ['implementation', 'strings'],
    '<p>Read one name and greet it.</p><p>For the name <code>Asha</code> print exactly <code>Hello, Asha!</code>: a capital H, a comma, one space and an exclamation mark.</p>',
    '<p>One line with a name: 1 to 20 English letters.</p>', '<p>Print <code>Hello, NAME!</code>.</p>', sol_hello,
    ['Asha\n'], ['A\n', 'abcdefghijklmnopqrst\n', 'NexoraGuru\n'],
    lambda: random.choice(NAMES) + '\n', n_rand=5)


def sol_sum3(s):
    return str(sum(ints(s)[:3]))


add('st-c-sum-three', 'Add three numbers', T, 'how-this-course-works', 800, ['implementation', 'overflow'],
    '<p>Read three integers and print their sum.</p><p>Each can be as large as 10<sup>9</sup>, so the sum can reach 3·10<sup>9</sup>.</p>',
    '<p>One line with three integers a, b, c (|a|, |b|, |c| ≤ 10<sup>9</sup>).</p>', '<p>Print a + b + c.</p>', sol_sum3,
    [one(4, 9, 2), one(-5, 10, 0)],
    [one(10**9, 10**9, 10**9), one(-10**9, -10**9, -10**9), one(0, 0, 0), one(2147483647, 1, 0)],
    lambda: one(*[random.randint(-10**9, 10**9) for _ in range(3)]))


# ─────────────────────────── What an algorithm is ───────────────────────────

def sol_max(s):
    v = ints(s)
    return str(max(v[1:1 + v[0]]))


add('st-c-max-array', 'The tallest card', T, 'what-is-an-algorithm', 800, ['arrays', 'implementation'],
    '<p>n cards have heights a<sub>1</sub>, …, a<sub>n</sub>. Print the height of the tallest card.</p><p>Heights can be negative (think of them as temperatures).</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the largest value.</p>', sol_max,
    [arr_input([5, 3, 8, 2, 9, 4, 7])],
    [arr_input([-5]), arr_input([-5, -3, -8, -1, -6]), arr_input([7, 7, 7]), arr_input([-10**9, 10**9])],
    lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(random.randint(1, SIZE))]),
    viz='st-tallest')


def sol_first_max(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    return str(a.index(max(a)) + 1)


add('st-c-first-max-pos', 'Where is the tallest?', T, 'what-is-an-algorithm', 900, ['arrays', 'implementation'],
    '<p>Print the position (counting from 1) of the tallest card. If several cards share the greatest height, print the <b>first</b> such position.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print one integer: the 1-based position of the first maximum.</p>', sol_first_max,
    [arr_input([5, 3, 9, 2, 9, 4]), arr_input([-2, -7])],
    [arr_input([1]), arr_input([4, 4, 4, 4]), arr_input([1, 2, 3, 4, 5]), arr_input([5, 4, 3, 2, 1]), arr_input([-3, -1, -1, -2])],
    lambda: arr_input([random.randint(-20, 20) for _ in range(random.randint(1, SIZE))]),
    viz='st-tallest')


# ─────────────────────────── Dry runs ───────────────────────────

def sol_digit_sum(s):
    return str(sum(int(c) for c in s.split()[0]))


add('st-c-digit-sum', 'Sum of the digits', T, 'dry-runs', 800, ['math', 'implementation'],
    '<p>Print the sum of the decimal digits of n.</p><p>For n = 4721 the answer is 4 + 7 + 2 + 1 = 14.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>', '<p>Print the sum of its digits.</p>', sol_digit_sum,
    ['4721\n', '0\n'],
    ['9\n', '1000000000000000000\n', '999999999999999999\n', '10\n'],
    lambda: str(random.randint(0, BIG)) + '\n',
    viz='st-digit-sum', viz_input={'n': '4721'})


def sol_reverse_number(s):
    return str(int(s.split()[0][::-1]))


add('st-c-reverse-number', 'Reverse a number', T, 'dry-runs', 900, ['math', 'implementation'],
    '<p>Write the digits of n in reverse order and print the number they make. Leading zeros disappear: 1200 reversed is 0021, which is the number 21.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>9</sup>).</p>', '<p>Print the reversed number, without leading zeros.</p>', sol_reverse_number,
    ['1234\n', '1200\n'],
    ['0\n', '7\n', '1000000000\n', '999999999\n', '1000000009\n'],
    lambda: str(random.choice([random.randint(0, 10**9), random.randint(1, 10**5) * 10**random.randint(1, 4)])) + '\n')


def sol_count_digits(s):
    return str(len(s.split()[0].lstrip('-')))


add('st-c-count-digits', 'How many digits?', T, 'dry-runs', 800, ['math', 'implementation'],
    '<p>Print how many digits n has. The minus sign is not a digit, and 0 has one digit.</p>',
    '<p>One integer n (|n| ≤ 10<sup>18</sup>), written without leading zeros.</p>', '<p>Print the number of digits.</p>', sol_count_digits,
    ['4721\n', '-90\n'],
    ['0\n', '9\n', '10\n', '1000000000000000000\n', '-1000000000000000000\n', '-1\n'],
    lambda: str(random.choice([-1, 1]) * random.randint(0, 10**random.randint(1, 18))) + '\n')


def sol_pal_number(s):
    t = s.split()[0]
    return 'YES' if t == t[::-1] else 'NO'


def pal_case():
    half = str(random.randint(1, 10**8))
    return random.choice([half + half[::-1], half + str(random.randint(0, 9)) + half[::-1], str(random.randint(0, BIG))]) + '\n'


add('st-c-palindrome-number', 'Palindrome number', T, 'dry-runs', 900, ['math', 'implementation'],
    '<p>A number is a palindrome if it reads the same forwards and backwards, like 12321. Is n a palindrome?</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>', '<p>Print <code>YES</code> or <code>NO</code>.</p>', sol_pal_number,
    ['12321\n', '120\n'],
    ['0\n', '7\n', '10\n', '11\n', '1000000000000000000\n', '999999999999999999\n', '1000000000000000001\n'],
    pal_case)


# ─────────────────────────── Pseudocode ───────────────────────────

def sol_grade(s):
    m = ints(s)[0]
    return 'A' if m >= 90 else 'B' if m >= 75 else 'C' if m >= 60 else 'D' if m >= 40 else 'F'


add('st-c-grade', 'Marks to grade', T, 'pseudocode', 800, ['implementation', 'conditions'],
    '<p>Convert marks to a grade: A for 90 and above, B for 75 to 89, C for 60 to 74, D for 40 to 59, and F below 40.</p>',
    '<p>One integer: the marks (0 ≤ marks ≤ 100).</p>', '<p>Print the grade letter.</p>', sol_grade,
    ['68\n', '95\n'],
    [f'{m}\n' for m in [0, 39, 40, 59, 60, 74, 75, 89, 90, 100]],
    lambda: f'{random.randint(0, 100)}\n', n_rand=5,
    viz='st-grade', viz_input={'marks': '68'})


def sol_leap(s):
    y = ints(s)[0]
    return 'YES' if (y % 4 == 0 and y % 100 != 0) or y % 400 == 0 else 'NO'


add('st-c-leap-year', 'Leap year', T, 'pseudocode', 800, ['implementation', 'conditions'],
    '<p>A year is a leap year if it divides by 4, except years that divide by 100, which are leap years only if they also divide by 400. So 2024 and 2000 are leap years; 2023 and 1900 are not.</p>',
    '<p>One integer: the year y (1 ≤ y ≤ 10<sup>9</sup>).</p>', '<p>Print <code>YES</code> if y is a leap year, otherwise <code>NO</code>.</p>', sol_leap,
    ['2024\n', '1900\n'],
    [f'{y}\n' for y in [2000, 2023, 4, 1, 100, 400, 1000000000, 999999996]],
    lambda: f'{random.choice([random.randint(1, 10**9), random.randint(1, 2500000) * 400, random.randint(1, 10**7) * 100])}\n')


def sol_fizz(s):
    n = ints(s)[0]
    out = []
    for i in range(1, n + 1):
        out.append('FizzBuzz' if i % 15 == 0 else 'Fizz' if i % 3 == 0 else 'Buzz' if i % 5 == 0 else str(i))
    return '\n'.join(out)


add('st-c-fizzbuzz', 'FizzBuzz', T, 'pseudocode', 800, ['implementation', 'loops'],
    '<p>Print the numbers from 1 to n, one per line, but print <code>Fizz</code> instead of multiples of 3, <code>Buzz</code> instead of multiples of 5, and <code>FizzBuzz</code> instead of multiples of both.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>4</sup>).</p>', '<p>n lines as described.</p>', sol_fizz,
    ['15\n'], ['1\n', '3\n', '5\n', '10000\n'],
    lambda: f'{random.randint(1, 3000)}\n', n_rand=4)


def sol_triangle(s):
    a, b, c = sorted(ints(s)[:3])
    if a + b <= c:
        return 'Invalid'
    if a == c:
        return 'Equilateral'
    if a == b or b == c:
        return 'Isosceles'
    return 'Scalene'


def tri_case():
    k = random.randint(0, 4)
    if k == 0:
        x = random.randint(1, 10**9)
        return one(x, x, x)
    if k == 1:
        x, y = random.randint(1, 10**9), random.randint(1, 10**9)
        return one(*random.sample([x, x, y], 3))
    return one(*[random.randint(1, 10**9) for _ in range(3)])


add('st-c-triangle-type', 'What kind of triangle?', T, 'pseudocode', 1000, ['implementation', 'conditions', 'overflow'],
    '<p>Three sticks have lengths a, b and c. If they cannot form a triangle with positive area (the two shorter ones together are not longer than the longest), print <code>Invalid</code>. Otherwise print <code>Equilateral</code> if all three are equal, <code>Isosceles</code> if exactly two are equal, and <code>Scalene</code> if all differ.</p>',
    '<p>One line with three integers a, b, c (1 ≤ a, b, c ≤ 10<sup>9</sup>).</p>', '<p>One word, as described.</p>', sol_triangle,
    [one(3, 4, 5), one(2, 2, 3), one(1, 2, 3)],
    [one(1, 1, 1), one(10**9, 10**9, 10**9), one(10**9, 10**9, 1), one(1, 1, 2), one(5, 1, 1), one(1, 10**9, 10**9 - 1), one(1, 1, 10**9)],
    tri_case)


# ─────────────────────────── Reading a problem ───────────────────────────

def sol_sum_arr(s):
    v = ints(s)
    return str(sum(v[1:1 + v[0]]))


add('st-c-sum-array', 'Sum of n numbers', T, 'reading-a-problem', 800, ['implementation', 'overflow', 'fast input'],
    '<p>Print the sum of n integers. The sum can be far larger than a 32-bit integer.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the sum.</p>', sol_sum_arr,
    [arr_input([3, 1, 4, 1, 5])],
    [arr_input([7]), arr_input([10**9] * 50), arr_input([-10**9] * 50), arr_input([1, -1] * 20)],
    lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(random.randint(1, SIZE))]),
    viz='st-read-input')


def sol_evens(s):
    v = ints(s)
    return str(sum(1 for x in v[1:1 + v[0]] if x % 2 == 0))


add('st-c-count-evens', 'Count the even numbers', T, 'reading-a-problem', 800, ['implementation', 'loops'],
    '<p>How many of the n integers are even? Remember that negative numbers and 0 can be even too.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the count.</p>', sol_evens,
    [arr_input([3, 8, 6, 1, 4, 7, 10])],
    [arr_input([0]), arr_input([-3]), arr_input([-4, -3, -2, -1, 0, 1, 2, 3, 4]), arr_input([1, 3, 5])],
    lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(random.randint(1, SIZE))]),
    viz='st-count-evens')


def sol_cases(s):
    v = ints(s)
    t = v[0]
    return '\n'.join(str(v[1 + 2 * i] * v[2 + 2 * i]) for i in range(t))


def cases_input(pairs):
    return f'{len(pairs)}\n' + ''.join(one(a, b) for a, b in pairs)


add('st-c-test-cases', 'Many test cases: multiply', T, 'reading-a-problem', 900, ['implementation', 'overflow', 'multiple test cases'],
    '<p>The input holds T test cases. Each is two integers a and b. For each test case print a × b on its own line.</p><p>The product can reach 10<sup>18</sup>.</p>',
    '<p>The first line has T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines has a and b (|a|, |b| ≤ 10<sup>9</sup>).</p>', '<p>T lines, the products in order.</p>', sol_cases,
    [cases_input([(2, 3), (-4, 5), (100000, 100000)])],
    [cases_input([(0, 0)]), cases_input([(10**9, 10**9), (-10**9, 10**9), (-10**9, -10**9)]), cases_input([(1, 1)] * 10)],
    lambda: cases_input([(random.randint(-10**9, 10**9), random.randint(-10**9, 10**9)) for _ in range(random.randint(1, 600))]))


def sol_rows(s):
    v = ints(s)
    n, m = v[0], v[1]
    return '\n'.join(str(sum(v[2 + i * m: 2 + (i + 1) * m])) for i in range(n))


def matrix_input(n, m, lo, hi):
    return one(n, m) + ''.join(one(*[random.randint(lo, hi) for _ in range(m)]) for _ in range(n))


add('st-c-row-sums', 'Row sums of a grid', T, 'reading-a-problem', 900, ['implementation', '2D arrays'],
    '<p>A grid has n rows and m columns of integers. Print the sum of each row.</p>',
    '<p>The first line has n and m (1 ≤ n, m ≤ 300). Each of the next n lines has m integers, each with absolute value at most 10<sup>9</sup>.</p>', '<p>n lines: the sum of row 1, row 2, …, row n.</p>', sol_rows,
    [one(2, 3) + one(1, 2, 3) + one(4, 5, 6)],
    [one(1, 1) + one(-7) + '', one(3, 1) + '5\n-5\n0\n', one(1, 300) + one(*([10**9] * 300))],
    lambda: matrix_input(random.randint(1, 40), random.randint(1, 40), -10**9, 10**9), n_rand=6)


# ─────────────────────────── Your first judged problem ───────────────────────────

def sol_ab(s):
    a, b = ints(s)[:2]
    return str(a + b)


add('st-c-a-plus-b', 'a + b, the big version', T, 'first-judged-problem', 800, ['implementation', 'overflow'],
    '<p>Print a + b.</p><p>The numbers are up to 10<sup>18</sup> in size, so a 32-bit integer is far too small, and so is a plain JavaScript number.</p>',
    '<p>One line with a and b (|a|, |b| ≤ 10<sup>18</sup>).</p>', '<p>Print a + b.</p>', sol_ab,
    [one(2, 3), one(2000000000, 2000000000)],
    [one(BIG, BIG), one(-BIG, -BIG), one(BIG, -BIG), one(0, 0), one(9007199254740993, 1)],
    lambda: one(random.randint(-BIG, BIG), random.randint(-BIG, BIG)),
    viz='st-judge', viz_input={'type': 'int'})


def sol_even_odd(s):
    return 'Even' if int(s.split()[0]) % 2 == 0 else 'Odd'


add('st-c-even-odd', 'Even or odd', T, 'first-judged-problem', 800, ['implementation', 'math'],
    '<p>Print <code>Even</code> if n is even and <code>Odd</code> otherwise. n can be negative and very large.</p>',
    '<p>One integer n (|n| ≤ 10<sup>18</sup>).</p>', '<p>One word: <code>Even</code> or <code>Odd</code>.</p>', sol_even_odd,
    ['7\n', '-4\n'],
    ['0\n', '-1\n', '-3\n', f'{BIG}\n', f'{BIG - 1}\n', f'{-BIG + 1}\n', '9007199254740993\n'],
    lambda: f'{random.randint(-BIG, BIG)}\n')


def sol_max3(s):
    return str(max(ints(s)[:3]))


add('st-c-max-of-three', 'Largest of three', T, 'first-judged-problem', 800, ['implementation', 'conditions'],
    '<p>Print the largest of three integers.</p>',
    '<p>One line with a, b, c (|a|, |b|, |c| ≤ 10<sup>18</sup>).</p>', '<p>Print the largest.</p>', sol_max3,
    [one(4, 9, 2), one(-5, -3, -8)],
    [one(1, 1, 1), one(-BIG, -BIG, -BIG), one(BIG, BIG - 1, -BIG), one(9007199254740993, 9007199254740992, 0), one(3, 3, 2)],
    lambda: one(*[random.randint(-BIG, BIG) for _ in range(3)]))


# ─────────────────────────── The toolkit ───────────────────────────

def sol_sort(s):
    v = ints(s)
    return fmt(sorted(v[1:1 + v[0]]))


add('st-c-sort-numbers', 'Sort the numbers', T, 'toolkit', 900, ['sorting', 'library'],
    '<p>Print the n integers in increasing order. Use your language\'s sort.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The numbers in increasing order, separated by spaces.</p>', sol_sort,
    [arr_input([42, 7, 19, 3, 25, 11]), arr_input([10, 9, 1])],
    [arr_input([1]), arr_input([5, 5, 5]), arr_input([3, -1, -10, 2]), arr_input([100, 20, 3])],
    lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(random.randint(1, SIZE))]),
    large=lambda: arr_input([random.randint(-10**6, 10**6) for _ in range(20000)]),
    viz='st-push-sort')


def sol_distinct(s):
    v = ints(s)
    return str(len(set(v[1:1 + v[0]])))


add('st-c-distinct-count', 'How many different values?', T, 'toolkit', 900, ['hashing', 'sorting', 'library'],
    '<p>Print how many different values appear among the n integers.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the number of distinct values.</p>', sol_distinct,
    [arr_input([3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5])],
    [arr_input([7]), arr_input([2] * 30), arr_input(list(range(1, 50))), arr_input([-1, 1, -1, 1])],
    lambda: arr_input([random.randint(1, random.choice([10, 1000, 10**9])) for _ in range(random.randint(1, SIZE))]),
    large=lambda: arr_input([random.randint(1, 10**4) for _ in range(30000)]))


def sol_words(s):
    parts = s.split()
    n = int(parts[0])
    c = Counter(parts[1:1 + n])
    return '\n'.join(f'{w} {c[w]}' for w in sorted(c))


def words_input(ws):
    return f'{len(ws)}\n' + ' '.join(ws) + '\n'


def rand_word():
    return ''.join(random.choice('abcde') for _ in range(random.randint(1, 3)))


add('st-c-word-frequency', 'Count the words', T, 'toolkit', 1000, ['hashing', 'strings', 'sorting'],
    '<p>Given n words, print each different word once, with how many times it appears, in dictionary order.</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has n words of 1 to 10 lowercase English letters, separated by spaces.</p>',
    '<p>One line per different word: the word, a space, its count. Words in dictionary (lexicographic) order.</p>', sol_words,
    [words_input('to be or not to be'.split())],
    [words_input(['a']), words_input(['b', 'a', 'ab', 'ba', 'a']), words_input(['zz'] * 5)],
    lambda: words_input([rand_word() for _ in range(random.randint(1, 800))]),
    viz='st-word-count')


# ─────────────────────────── Loops and patterns ───────────────────────────

def sol_star_tri(s):
    n = ints(s)[0]
    return '\n'.join('*' * i for i in range(1, n + 1))


PAT_EDGE = ['1\n', '2\n', '100\n']
PAT_RAND = lambda: f'{random.randint(3, 60)}\n'  # noqa: E731

add('st-c-star-triangle', 'Star triangle', T, 'loops-and-patterns', 800, ['patterns', 'loops'],
    '<p>Print a triangle of n rows: row i has i stars (<code>*</code>).</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines; line i has i stars.</p>', sol_star_tri,
    ['4\n'], PAT_EDGE, PAT_RAND, n_rand=4, viz='st-triangle')


def sol_pyramid(s):
    n = ints(s)[0]
    return '\n'.join(' ' * (n - i) + '*' * (2 * i - 1) for i in range(1, n + 1))


add('st-c-pyramid', 'Star pyramid', T, 'loops-and-patterns', 900, ['patterns', 'loops'],
    '<p>Print a centred pyramid of n rows. Row i has n − i spaces and then 2i − 1 stars. Do not print spaces after the stars.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>The pyramid, n lines.</p>', sol_pyramid,
    ['4\n'], PAT_EDGE, PAT_RAND, n_rand=4, viz='st-pyramid')


def sol_num_tri(s):
    n = ints(s)[0]
    return '\n'.join(fmt(range(1, i + 1)) for i in range(1, n + 1))


add('st-c-number-triangle', 'Number triangle', T, 'loops-and-patterns', 800, ['patterns', 'loops'],
    '<p>Print n rows. Row i lists the numbers 1, 2, …, i separated by single spaces.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines as described.</p>', sol_num_tri,
    ['4\n'], PAT_EDGE, PAT_RAND, n_rand=4)


def sol_floyd(s):
    n = ints(s)[0]
    out, k = [], 1
    for i in range(1, n + 1):
        out.append(fmt(range(k, k + i)))
        k += i
    return '\n'.join(out)


add('st-c-floyd', "Floyd's triangle", T, 'loops-and-patterns', 900, ['patterns', 'loops'],
    '<p>Print n rows of consecutive numbers starting from 1: row 1 has one number, row 2 has the next two, row 3 the next three, and so on.</p><pre>1\n2 3\n4 5 6</pre>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>n lines, numbers separated by single spaces.</p>', sol_floyd,
    ['3\n'], PAT_EDGE, PAT_RAND, n_rand=4)


def sol_diamond(s):
    n = ints(s)[0]
    rows = [' ' * (n - i) + '*' * (2 * i - 1) for i in range(1, n + 1)]
    return '\n'.join(rows + rows[-2::-1])


add('st-c-diamond', 'Diamond', T, 'loops-and-patterns', 1000, ['patterns', 'loops'],
    '<p>Print a diamond: the pyramid of n rows (row i has n − i spaces and 2i − 1 stars), followed by the same rows n − 1 down to 1. No spaces after the stars.</p>',
    '<p>One integer n (1 ≤ n ≤ 100).</p>', '<p>2n − 1 lines.</p>', sol_diamond,
    ['3\n'], PAT_EDGE, PAT_RAND, n_rand=4)


def sol_table(s):
    n = ints(s)[0]
    return '\n'.join(f'{n} * {i} = {n * i}' for i in range(1, 11))


add('st-c-multiplication-table', 'Multiplication table', T, 'loops-and-patterns', 800, ['loops', 'overflow'],
    '<p>Print the multiplication table of n from 1 to 10, one line each, in the form <code>n * i = product</code>.</p>',
    '<p>One integer n (|n| ≤ 10<sup>9</sup>).</p>', '<p>10 lines.</p>', sol_table,
    ['7\n'], ['0\n', '-3\n', '1000000000\n', '-1000000000\n'],
    lambda: f'{random.randint(-10**9, 10**9)}\n', n_rand=4)


# ─────────────────────────── How to practise ───────────────────────────

def sol_tri_queries(s):
    v = ints(s)
    q = v[0]
    return '\n'.join(str(n * (n + 1) // 2) for n in v[1:1 + q])


add('st-c-sum-1-to-n', '1 + 2 + … + n, fast', T, 'how-to-practise', 1000, ['math', 'formula'],
    '<p>Answer q questions. Each gives a number n; answer with 1 + 2 + … + n.</p><p>A loop for each question would take up to 10<sup>14</sup> steps in total. Find the formula.</p>',
    '<p>The first line has q (1 ≤ q ≤ 10<sup>5</sup>). Each of the next q lines has n (1 ≤ n ≤ 10<sup>9</sup>).</p>', '<p>q lines: the sums. They can reach 5·10<sup>17</sup>: past a 32-bit int, and past 2<sup>53</sup>, so JavaScript needs BigInt.</p>', sol_tri_queries,
    [gen_queries([3, 10, 100])],
    [gen_queries([1]), gen_queries([10**9, 10**9 - 1]), gen_queries([2, 65535, 65536, 4294967])],
    lambda: gen_queries([random.randint(1, 10**9) for _ in range(random.randint(1, 500))]),
    large=lambda: gen_queries([random.randint(10**9 - 1000, 10**9) for _ in range(8000)]),
    viz='st-loop-total')


def sol_pairs(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    seen = Counter()
    count = 0
    for x in a:
        count += seen[k - x]
        seen[x] += 1
    return str(count)


def pairs_brute(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] == k))


def pairs_input(a, k):
    return one(len(a), k) + fmt(a) + '\n'


for _ in range(300):  # cross-check the counting against the brute force
    _a = [random.randint(-6, 6) for _ in range(random.randint(1, 12))]
    _s = pairs_input(_a, random.randint(-8, 8))
    assert sol_pairs(_s) == pairs_brute(_s), _s

add('st-c-pair-count', 'Pairs with a given sum', T, 'how-to-practise', 1300, ['two pointers', 'sorting', 'hashing'],
    '<p>Count the pairs of positions i &lt; j with a<sub>i</sub> + a<sub>j</sub> = k.</p><p>n can be 2·10<sup>5</sup>, so trying every pair is too slow.</p>',
    '<p>The first line has n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 2·10<sup>9</sup>). The second line has n integers, each with absolute value at most 10<sup>9</sup>.</p>',
    '<p>Print the number of pairs. It can be larger than 2<sup>31</sup>.</p>', sol_pairs,
    [pairs_input([1, 5, 7, 3, 4, 6, 2], 10), pairs_input([2, 2, 2, 2], 4)],
    [pairs_input([5], 10), pairs_input([5, 5], 10), pairs_input([1, 2, 3], 100), pairs_input([-10**9, 10**9, 0, 0], 0), pairs_input([3] * 200, 6)],
    lambda: pairs_input([random.randint(-20, 20) for _ in range(random.randint(1, SIZE))], random.randint(-20, 20)),
    large=lambda: pairs_input([random.randint(1, 300) for _ in range(60000)], 300),
    viz='st-pairs-fast')


def sol_divisors(s):
    n = ints(s)[0]
    c, i = 0, 1
    while i * i <= n:
        if n % i == 0:
            c += 1 if i * i == n else 2
        i += 1
    return str(c)


add('st-c-count-divisors', 'Count the divisors', T, 'how-to-practise', 1100, ['math', 'brute force', 'optimisation'],
    '<p>How many positive integers divide n exactly?</p><p>Trying every number from 1 to n is too slow for n = 10<sup>12</sup>. Divisors come in pairs d and n / d; one of the two is at most √n.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>12</sup>).</p>', '<p>Print the number of divisors.</p>', sol_divisors,
    ['12\n', '49\n'],
    ['1\n', '2\n', '1000000000000\n', '999999999989\n', '963761198400\n', '999966000289\n'],
    lambda: f'{random.randint(1, 10**12)}\n', n_rand=6)
