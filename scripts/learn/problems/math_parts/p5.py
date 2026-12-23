# Math judged problems, part 5 (exec'd by ../math.py)
# Page: pigeonhole.
import random as _q5_rnd


def _q5_subarray(s):
    v = list(map(int, s.split()))
    n, a = v[0], v[1:1 + v[0]]
    seen = [-1] * n
    seen[0] = 0
    total = 0
    for i in range(1, n + 1):
        total += a[i - 1]
        r = total % n
        if seen[r] != -1:
            return f'{seen[r] + 1} {i}'
        seen[r] = i
    return '-1'


def _q5_arr(a):
    return f'{len(a)}\n' + ' '.join(map(str, a)) + '\n'


add('math-c-pigeon-subarray', 'A run divisible by n', 'math', 'pigeonhole', 1300, ['math', 'pigeonhole', 'prefix-sums'],
    '<p>You are given n positive integers. The pigeonhole principle promises that some run of consecutive numbers has a sum divisible by n.</p>'
    '<p>Find the run that <b>ends earliest</b>: the smallest r for which some l ≤ r gives a<sub>l</sub> + … + a<sub>r</sub> divisible by n. For that r there is exactly one such l. Print l and r (positions start at 1).</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers between 1 and 10<sup>9</sup>.</p>',
    '<p>Print l and r.</p>', _q5_subarray,
    [_q5_arr([3, 1, 4, 1, 5]), _q5_arr([2, 2, 2])],
    [_q5_arr([7]), _q5_arr([1, 1]), _q5_arr([5, 5, 5, 5, 5]), _q5_arr([10**9] * 6), _q5_arr([1] * 1000)],
    lambda: _q5_arr([_q5_rnd.randint(1, 10**9) for _ in range(_q5_rnd.randint(2, 1200))]),
    large=lambda: _q5_arr([_q5_rnd.randint(1, 10**9) for _ in range(8000)]), viz='math-pigeon')


def _q5_min_items(s):
    v = list(map(int, s.split()))
    out = []
    for i in range(v[0]):
        n, k = v[1 + 2 * i], v[2 + 2 * i]
        out.append(str(n * (k - 1) + 1))
    return '\n'.join(out)


def _q5_queries(pairs):
    return f'{len(pairs)}\n' + ''.join(f'{n} {k}\n' for n, k in pairs)


add('math-c-pigeon-guarantee', 'How many to be sure?', 'math', 'pigeonhole', 1000, ['math', 'pigeonhole'],
    '<p>Items are put into n boxes in any way at all. What is the smallest number of items that <b>guarantees</b> some box holds at least k items? Answer T such questions.</p>',
    '<p>The first line holds T (1 ≤ T ≤ 10<sup>4</sup>). Each of the next T lines holds n and k (1 ≤ n, k ≤ 10<sup>9</sup>).</p>',
    '<p>For each question, print the number of items. It fits in a 64-bit integer.</p>', _q5_min_items,
    [_q5_queries([(12, 2), (3, 4)])],
    [_q5_queries([(1, 1), (1, 10**9), (10**9, 1), (10**9, 10**9)]), _q5_queries([(365, 2), (26, 3)])],
    lambda: _q5_queries([(_q5_rnd.randint(1, 10**9), _q5_rnd.randint(1, 10**9)) for _ in range(_q5_rnd.randint(1, 200))]),
    viz='math-pigeon')
