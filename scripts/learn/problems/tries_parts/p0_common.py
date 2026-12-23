# Tries judged problems: shared helpers.

T_TRIE = 'tries'
BIG = 10000          # the size of a performance test (kept small: tests are sent to the browser)


def rword(lo=1, hi=8, alpha='abc'):
    return ''.join(random.choice(alpha) for _ in range(random.randint(lo, hi)))


def rwords(n, lo=1, hi=8, alpha='abc', distinct=False):
    if not distinct:
        return [rword(lo, hi, alpha) for _ in range(n)]
    out = set()
    while len(out) < n:
        out.add(rword(lo, hi, alpha))
    out = list(out)
    random.shuffle(out)
    return out


def words_text(ws, head=None):
    """n (or a custom first line), then one word per line."""
    first = str(len(ws)) if head is None else head
    return first + '\n' + '\n'.join(ws) + '\n'


def toks(s):
    return s.split()


WORDS_IN = '<p>The first line holds <code>n</code>. Each of the next n lines holds one word.</p>'
