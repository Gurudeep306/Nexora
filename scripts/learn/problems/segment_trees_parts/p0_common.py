# Range queries judged problems: shared helpers.

T_RQ = 'segment-trees'
BIG = 10000          # n and q of a performance test (kept small: tests are sent to the browser)
BIG_U = 4000         # the same for range-update problems, whose reference answer is a plain loop


def nq_text(a, qs, head=None):
    """'n q', the array, then one query per line (each query a list of values)."""
    first = head if head is not None else f'{len(a)} {len(qs)}'
    return first + '\n' + ' '.join(map(str, a)) + '\n' + ''.join(' '.join(map(str, q)) + '\n' for q in qs)


def read_nq(s):
    """n, q, the array and the remaining tokens, from an nq_text input."""
    t = s.split()
    n, q = int(t[0]), int(t[1])
    a = list(map(int, t[2:2 + n]))
    return n, q, a, t[2 + n:]


def rlr(n):
    l = random.randint(1, n)
    return l, random.randint(l, n)


def rvals(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def lines(xs):
    return '\n'.join(map(str, xs)) + '\n'


NQ_IN = '<p>The first line holds n and q. The second line holds a<sub>1</sub> … a<sub>n</sub>. Each of the next q lines holds one query.</p>'
