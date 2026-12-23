# Tries judged problems, part 3: word search with a trie.

import sys as _sys

_sys.setrecursionlimit(10000)
MOD = 10 ** 9 + 7


def _new():
    return {}


def _ins(root, w):
    cur = root
    for ch in w:
        cur = cur.setdefault(ch, {})
    cur['$'] = w


# ═══════════════ word-search ═══════════════

def _wild(s):
    t = toks(s)
    root, out = {}, []

    def match(node, p, i):
        if i == len(p):
            return '$' in node
        if p[i] == '.':
            return any(k != '$' and match(c, p, i + 1) for k, c in node.items())
        c = node.get(p[i])
        return c is not None and match(c, p, i + 1)

    for i in range(1, 1 + 2 * int(t[0]), 2):
        op, w = t[i], t[i + 1]
        if op == 'add':
            _ins(root, w)
        else:
            out.append('YES' if match(root, w, 0) else 'NO')
    return '\n'.join(out)


def _wild_ops(m, hi=5, alpha='abc'):
    ops = []
    for _ in range(m):
        if random.random() < 0.5:
            ops.append(('add', rword(1, hi, alpha)))
        else:
            w = list(rword(1, hi, alpha))
            for _ in range(random.randint(0, min(2, len(w)))):
                w[random.randrange(len(w))] = '.'
            ops.append(('find', ''.join(w)))
    return _ops_text(ops)


add('trie-c-wildcard', 'Search with wildcards', T_TRIE, 'word-search', 1300, ['trie', 'dfs', 'design'],
    '<p>Start with an empty dictionary and process q operations:</p><ul>'
    '<li><code>add w</code>: add the word w;</li>'
    '<li><code>find p</code>: print <code>YES</code> if some added word matches the pattern p, else <code>NO</code>. '
    'In a pattern, a dot <code>.</code> matches any one letter; a letter matches only itself; the lengths must be '
    'equal.</li></ul>',
    '<p>The first line holds q. Each of the next q lines holds one operation.</p>'
    '<p>1 ≤ q ≤ 10<sup>4</sup>; words and patterns have 1 to 25 characters; a pattern has at most 2 dots.</p>',
    '<p>One line for every <code>find</code>.</p>',
    _wild,
    samples=[_ops_text([('add', 'bad'), ('add', 'dad'), ('add', 'mad'), ('find', 'pad'), ('find', 'bad'), ('find', '.ad'),
                        ('find', 'b..')])],
    edge=[_ops_text([('find', '.')]), _ops_text([('add', 'a'), ('find', '.'), ('find', '..'), ('find', 'a')]),
          _ops_text([('add', 'abc'), ('find', 'ab'), ('find', 'abc.'), ('find', '.b.')])],
    rand=lambda: _wild_ops(random.randint(1, 40)), n_rand=8,
    large=lambda: _wild_ops(BIG, 12, 'abcd'),
    viz='trie-wildcard')


def _break_count(s):
    t = toks(s)
    text, n = t[0], int(t[1])
    ws = set(t[2:2 + n])
    L = max(map(len, ws))
    m = len(text)
    ways = [0] * (m + 1)
    ways[0] = 1
    for i in range(m):
        if not ways[i]:
            continue
        for j in range(i + 1, min(m, i + L) + 1):
            if text[i:j] in ws:
                ways[j] = (ways[j] + ways[i]) % MOD
    return ways, m


def _break_yes(s):
    ways, m = _break_count(s)
    # ways mod p can be 0 although a split exists; recompute reachability separately
    t = toks(s)
    text, n = t[0], int(t[1])
    ws = set(t[2:2 + n])
    L = max(map(len, ws))
    ok = [False] * (m + 1)
    ok[0] = True
    for i in range(m):
        if ok[i]:
            for j in range(i + 1, min(m, i + L) + 1):
                if text[i:j] in ws:
                    ok[j] = True
    return 'YES' if ok[m] else 'NO'


def _break_ways(s):
    ways, m = _break_count(s)
    return str(ways[m])


def _break_text(text, ws):
    return text + '\n' + words_text(ws)


def _break_rand():
    ws = rwords(random.randint(1, 8), 1, 4, 'ab', distinct=True)
    if random.random() < 0.6:
        text = ''.join(random.choice(ws) for _ in range(random.randint(1, 8)))
    else:
        text = rword(1, 20, 'ab')
    return _break_text(text, ws)


def _break_large(ok=True):
    ws = rwords(300, 1, 12, 'ab', distinct=True)
    text = ''
    while len(text) < BIG - 20:
        text += random.choice(ws)
    if not ok:
        text += 'c'
    return _break_text(text, ws)


add('trie-c-word-break', 'Word break', T_TRIE, 'word-search', 1200, ['trie', 'dp', 'strings'],
    '<p>Can the text s be split into a sequence of one or more dictionary words? A word may be used any number of '
    'times.</p>',
    '<p>The first line holds s. The second holds n, and the next n lines hold the distinct dictionary words.</p>'
    '<p>1 ≤ |s| ≤ 10<sup>4</sup>; 1 ≤ n ≤ 1000; words have 1 to 20 letters.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _break_yes,
    samples=[_break_text('applepenapple', ['apple', 'pen']), _break_text('catsandog', ['cats', 'dog', 'sand', 'and', 'cat'])],
    edge=[_break_text('a', ['a']), _break_text('a', ['b']), _break_text('aaaaaaa', ['aaaa', 'aaa']),
          _break_text('a' * 9999 + 'b', ['a', 'aa', 'aaa'])],
    rand=_break_rand, n_rand=8,
    large=_break_large,
    viz='trie-wordbreak')


add('trie-c-word-break-ways', 'Count the ways to split', T_TRIE, 'word-search', 1500, ['trie', 'dp', 'strings'],
    '<p>In how many ways can the text s be split into a sequence of dictionary words? Two ways differ if the cut '
    'positions differ. Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line holds s. The second holds n, and the next n lines hold the distinct dictionary words.</p>'
    '<p>1 ≤ |s| ≤ 10<sup>4</sup>; 1 ≤ n ≤ 1000; words have 1 to 20 letters.</p>',
    '<p>The number of splits modulo 10<sup>9</sup> + 7 (0 if there is none).</p>',
    _break_ways,
    samples=[_break_text('catsanddog', ['cat', 'cats', 'and', 'sand', 'dog']), _break_text('aaaa', ['a', 'aa'])],
    edge=[_break_text('a', ['a']), _break_text('ab', ['b']), _break_text('a' * 10000, ['a', 'aa', 'aaa', 'aaaa']),
          _break_text('abab', ['ab', 'a', 'b', 'aba', 'bab'])],
    rand=_break_rand, n_rand=8,
    large=_break_large,
    viz='trie-wordbreak', viz_input={'s': 'catsanddog', 'words': 'cat cats and sand dog'})


def _grid(s):
    t = toks(s)
    R, C = int(t[0]), int(t[1])
    g = [list(r) for r in t[2:2 + R]]
    n = int(t[2 + R])
    root = {}
    for w in t[3 + R:3 + R + n]:
        _ins(root, w)
    found = []

    def dfs(r, c, node):
        ch = g[r][c]
        nxt = node.get(ch)
        if nxt is None:
            return
        if '$' in nxt:
            found.append(nxt.pop('$'))
        g[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            rr, cc = r + dr, c + dc
            if 0 <= rr < R and 0 <= cc < C and g[rr][cc] != '#':
                dfs(rr, cc, nxt)
        g[r][c] = ch
        if not nxt:
            del node[ch]

    for r in range(R):
        for c in range(C):
            dfs(r, c, root)
    return '\n'.join(sorted(found)) or '-'


def _grid_text(rows, ws):
    return f'{len(rows)} {len(rows[0])}\n' + '\n'.join(rows) + '\n' + words_text(ws)


def _grid_rand(R=None, C=None, n=None, alpha='abc'):
    R, C = R or random.randint(1, 4), C or random.randint(1, 4)
    rows = [rword(C, C, alpha) for _ in range(R)]
    ws = set()
    for _ in range(n or random.randint(1, 12)):
        if random.random() < 0.5:
            r, c = random.randrange(R), random.randrange(C)
            path, seen = rows[r][c], {(r, c)}
            for _ in range(random.randint(0, 5)):
                opts = [(r + a, c + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))
                        if 0 <= r + a < R and 0 <= c + b < C and (r + a, c + b) not in seen]
                if not opts:
                    break
                r, c = random.choice(opts)
                seen.add((r, c))
                path += rows[r][c]
            ws.add(path)
        else:
            ws.add(rword(1, 6, alpha))
    return _grid_text(rows, sorted(ws))


add('trie-c-grid-words', 'Find the words in a grid', T_TRIE, 'word-search', 1900, ['trie', 'dfs', 'backtracking'],
    '<p>A grid of letters and a list of distinct words are given. A word is in the grid if it can be spelled along a '
    'path of cells, each next to the previous one (up, down, left or right), using each cell at most once. Print every '
    'word of the list that is in the grid.</p>',
    '<p>The first line holds R and C, then R lines of C letters. Then a line holds n, and n lines hold the words.</p>'
    '<p>1 ≤ R, C ≤ 10; 1 ≤ n ≤ 3·10<sup>4</sup>; words have 1 to 10 letters.</p>',
    '<p>The words found, in dictionary order, one per line, or <code>-</code> if there are none.</p>',
    _grid,
    samples=[_grid_text(['oaan', 'etae', 'ihkr', 'iflv'], ['oath', 'pea', 'eat', 'rain']), _grid_text(['ab', 'cd'], ['abcb'])],
    edge=[_grid_text(['a'], ['a', 'aa']), _grid_text(['ab'], ['ba', 'ab', 'aba']),
          _grid_text(['a' * 8] * 8, ['a' * 9 + 'b', 'a' * 10, 'a' * 8 + 'b']),
          _grid_text(['abc', 'def', 'ghi'], ['adgheb', 'abcfihgde', 'aei', 'cfi'])],
    rand=_grid_rand, n_rand=8,
    large=lambda: _grid_rand(10, 10, 6000, 'abcde'),
    viz='trie-grid')


def _concat(s):
    ws = toks(s)[1:]
    st = set(ws)
    out = []
    for w in ws:
        m = len(w)
        # ok[i]: w[:i] splits into list words; parts[i]: fewest parts
        best = [10 ** 9] * (m + 1)
        best[0] = 0
        for i in range(m):
            if best[i] == 10 ** 9:
                continue
            for j in range(i + 1, m + 1):
                if w[i:j] in st and best[i] + 1 < best[j] and not (i == 0 and j == m):
                    best[j] = best[i] + 1
        if best[m] < 10 ** 9:
            out.append(w)
    return '\n'.join(sorted(out)) or '-'


def _concat_words(n, alpha='ab', hi=4):
    base = rwords(max(1, min(n // 2, 200)), 1, hi, alpha, distinct=True)
    more = {''.join(random.choice(base) for _ in range(random.randint(2, 3))) for _ in range(n - len(base))}
    more |= {rword(2, 2 * hi, alpha) for _ in range(n // 4)}
    ws = list(set(base) | more)
    random.shuffle(ws)
    return ws


add('trie-c-concat-words', 'Words made of words', T_TRIE, 'word-search', 1700, ['trie', 'dp', 'strings'],
    '<p>From a list of distinct words, print every word that can be written as two or more other words of the list '
    'joined together (the same word may be used more than once).</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 10<sup>4</sup>; each word has 1 to 30 letters; the total length is at most 10<sup>5</sup>.</p>',
    '<p>Those words in dictionary order, one per line, or <code>-</code> if there are none.</p>',
    _concat,
    samples=[words_text(['cat', 'cats', 'catsdogcats', 'dog', 'dogcatsdog', 'hippopotamuses', 'rat', 'ratcatdogcat'])],
    edge=[words_text(['a']), words_text(['a', 'aa', 'aaa']), words_text(['ab', 'abab', 'ba', 'aba']),
          words_text(['abc', 'def', 'abcdef', 'abcde'])],
    rand=lambda: words_text(_concat_words(random.randint(1, 20))), n_rand=8,
    large=lambda: words_text(_concat_words(BIG // 2, 'abc', 5)),
    viz='trie-wordbreak', viz_input={'s': 'catsdogcats', 'words': 'cat cats dog'})


def _stream(s):
    t = toks(s)
    n = int(t[0])
    ws = set(t[1:1 + n])
    L = max(map(len, ws))
    text = t[1 + n]
    out = []
    for i in range(len(text)):
        hit = '0'
        for k in range(1, min(L, i + 1) + 1):
            if text[i - k + 1:i + 1] in ws:
                hit = '1'
                break
        out.append(hit)
    return ''.join(out)


def _stream_text(ws, text):
    return words_text(ws) + text + '\n'


add('trie-c-stream', 'Watch a stream of letters', T_TRIE, 'word-search', 1800, ['trie', 'strings', 'design'],
    '<p>Letters arrive one at a time. After each letter, report whether some dictionary word is a suffix of the letters '
    'received so far (it ends exactly at the newest letter). Hint: store the words reversed, and walk back from the '
    'newest letter.</p>',
    '<p>The first line holds n, the next n lines hold the words, and the last line holds the stream s.</p>'
    '<p>1 ≤ n ≤ 2000; words have 1 to 50 letters; 1 ≤ |s| ≤ 2·10<sup>4</sup>.</p>',
    '<p>One line of |s| characters: the i-th is <code>1</code> if a word ends at the i-th letter, otherwise '
    '<code>0</code>.</p>',
    _stream,
    samples=[_stream_text(['cd', 'f', 'kl'], 'abcdefghijkl')],
    edge=[_stream_text(['a'], 'a'), _stream_text(['a'], 'b'), _stream_text(['ab', 'b'], 'abab'),
          _stream_text(['a' * 50], 'a' * 20000)],
    rand=lambda: _stream_text(rwords(random.randint(1, 6), 1, 3, 'ab', distinct=True), rword(1, 30, 'ab')), n_rand=8,
    large=lambda: _stream_text(rwords(1000, 5, 30, 'ab', distinct=True), rword(20000, 20000, 'ab')),
    viz='trie-search', viz_input={'words': 'dc f lk', 'queries': 'dc fe lk'})
