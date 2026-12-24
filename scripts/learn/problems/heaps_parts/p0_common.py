# Heaps judged problems: shared helpers.

T_HEAP = 'heaps'

ARR_IN = ('<p>The first line holds <code>n</code>. The second line holds n integers '
          'a<sub>0</sub> … a<sub>n−1</sub>.</p>')

TIE_RULE = ('<p>Use the standard rules exactly, so the array comes out the same: when sifting down, step to the '
            '<b>right</b> child only if it is strictly better than the left one, and move a value only past a strictly '
            'worse parent or child (equal values stay where they are).</p>')


def lim(n='2·10<sup>5</sup>', v='10<sup>9</sup>', extra=''):
    return f'<p>1 ≤ n ≤ {n}; |a<sub>i</sub>| ≤ {v}.' + (' ' + extra if extra else '') + '</p>'


def rarr(n, lo=-10**9, hi=10**9):
    return [random.randint(lo, hi) for _ in range(n)]


def sift_down(a, i, n, better):
    """Sift a[i] down inside a[0:n]; better(x, y) is True when x must sit above y. Returns swaps."""
    swaps = 0
    while True:
        c = 2 * i + 1
        if c >= n:
            return swaps
        if c + 1 < n and better(a[c + 1], a[c]):
            c += 1
        if not better(a[c], a[i]):
            return swaps
        a[i], a[c] = a[c], a[i]
        i = c
        swaps += 1


def sift_up(a, i, better):
    swaps = 0
    while i > 0:
        p = (i - 1) // 2
        if not better(a[i], a[p]):
            break
        a[i], a[p] = a[p], a[i]
        i = p
        swaps += 1
    return swaps


def LT(x, y):
    return x < y


def GT(x, y):
    return x > y


def heapify(a, better=LT):
    swaps = 0
    for i in range(len(a) // 2 - 1, -1, -1):
        swaps += sift_down(a, i, len(a), better)
    return swaps


def a_text(a, extra=''):
    return arr_input(a, extra)

BIG = 10000          # the size of a performance test (kept small: tests are sent to the browser)
