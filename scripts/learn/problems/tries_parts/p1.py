# Tries judged problems, part 1: the prefix tree; insert, search and delete.

from collections import Counter as _Counter


# ═══════════════ prefix-tree ═══════════════

def _nodes(s):
    ws = toks(s)[1:]
    return str(len({w[:i] for w in ws for i in range(1, len(w) + 1)}))


add('trie-c-count-nodes', 'How many nodes?', T_TRIE, 'prefix-tree', 800, ['trie', 'strings'],
    '<p>Insert the n words into an empty trie. How many nodes does the trie have, <b>not counting the root</b>? '
    'Each node stands for one distinct non-empty prefix of the words.</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 10<sup>5</sup>; each word has 1 to 50 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>One integer: the number of nodes below the root.</p>',
    _nodes,
    samples=[words_text(['car', 'cat', 'cart', 'dog', 'do']), words_text(['tea', 'ten', 'to'])],
    edge=[words_text(['a']), words_text(['abc', 'abc']), words_text(['a', 'ab', 'abc', 'abcd']),
          words_text([chr(97 + i) for i in range(26)]), words_text(['z' * 50, 'z' * 49 + 'y'])],
    rand=lambda: words_text(rwords(random.randint(1, 60), 1, 8, random.choice(['ab', 'abc', 'abcdef']))), n_rand=8,
    large=lambda: words_text(rwords(BIG, 1, 10, 'abcd')),
    viz='trie-insert')


def _pcount(s):
    t = toks(s)
    n, q = int(t[0]), int(t[1])
    c = _Counter(w[:i] for w in t[2:2 + n] for i in range(1, len(w) + 1))
    return '\n'.join(str(c.get(p, 0)) for p in t[2 + n:2 + n + q])


def _pcount_text(ws, ps):
    return f'{len(ws)} {len(ps)}\n' + '\n'.join(ws) + '\n' + '\n'.join(ps) + '\n'


add('trie-c-prefix-count', 'Count words with a prefix', T_TRIE, 'prefix-tree', 1000, ['trie', 'strings'],
    '<p>You are given n words (the same word may appear more than once; every copy counts) and q prefixes. For each '
    'prefix, print how many of the words start with it. A word starts with itself.</p>',
    '<p>The first line holds n and q. The next n lines hold the words, then q lines hold the prefixes.</p>'
    '<p>1 ≤ n, q ≤ 10<sup>5</sup>; words and prefixes have 1 to 30 letters; the total length of the words is at most '
    '2·10<sup>5</sup>, and so is that of the prefixes.</p>',
    '<p>q lines, one count per prefix.</p>',
    _pcount,
    samples=[_pcount_text(['car', 'cat', 'cart', 'care', 'dog'], ['ca', 'car', 'd', 'cow', 'cart'])],
    edge=[_pcount_text(['a'], ['a', 'b', 'aa']), _pcount_text(['ab'] * 5, ['a', 'ab', 'abc']),
          _pcount_text(['abc', 'abd', 'ab'], ['ab', 'abc', 'abcd'])],
    rand=lambda: _pcount_text(rwords(random.randint(1, 40), 1, 6, 'abc'), rwords(random.randint(1, 20), 1, 4, 'abc')),
    n_rand=8,
    large=lambda: _pcount_text(rwords(BIG // 2, 1, 10, 'abcd'), rwords(BIG // 2, 1, 4, 'abcd')),
    viz='trie-count')


def _distinct(s):
    s = s.split()[0]
    n = len(s)
    sa = sorted(range(n), key=lambda i: s[i:])
    total, prev = 0, None
    for i in sa:
        l = 0
        if prev is not None:
            while i + l < n and prev + l < n and s[i + l] == s[prev + l]:
                l += 1
        total += (n - i) - l
        prev = i
    return str(total)


add('trie-c-distinct-substrings', 'Distinct substrings', T_TRIE, 'prefix-tree', 1500, ['trie', 'strings'],
    '<p>Count the distinct non-empty substrings of the string s. Hint: every substring is a prefix of some suffix of '
    's, so insert all the suffixes into one trie.</p>',
    '<p>One line holds s.</p><p>1 ≤ |s| ≤ 1000; s uses the letters a to z.</p>',
    '<p>One integer: the number of distinct non-empty substrings.</p>',
    _distinct,
    samples=['abab\n', 'aaa\n'],
    edge=['a\n', 'ab\n', 'z' * 1000 + '\n', ''.join(chr(97 + i % 26) for i in range(1000)) + '\n', 'ab' * 500 + '\n'],
    rand=lambda: rword(1, 60, random.choice(['ab', 'abc', 'abcdefghij'])) + '\n', n_rand=8,
    large=lambda: rword(1000, 1000, 'abc') + '\n',
    viz='trie-insert', viz_input={'words': 'abab bab ab b'})


def _score(s):
    ws = toks(s)[1:]
    c = _Counter(w[:i] for w in ws for i in range(1, len(w) + 1))
    return '\n'.join(str(sum(c[w[:i]] for i in range(1, len(w) + 1))) for w in ws)


add('trie-c-prefix-score', 'Sum of prefix scores', T_TRIE, 'prefix-tree', 1400, ['trie', 'strings'],
    '<p>The <b>score</b> of a string p is the number of words (from the list, every copy counted) that start with p. '
    'For every word, print the sum of the scores of all its non-empty prefixes.</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 10<sup>5</sup>; each word has 1 to 100 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>n lines: the total for each word, in input order.</p>',
    _score,
    samples=[words_text(['abc', 'ab', 'bc', 'b'])],
    edge=[words_text(['a']), words_text(['abcd']), words_text(['aa'] * 6), words_text(['a', 'b', 'c']),
          words_text(['a' * 100] * 50)],
    rand=lambda: words_text(rwords(random.randint(1, 40), 1, 6, 'abc')), n_rand=8,
    large=lambda: words_text(rwords(BIG, 1, 12, 'ab')),
    viz='trie-count')


# ═══════════════ insert-search ═══════════════

def _impl(s):
    t = toks(s)
    words, out = set(), []
    pre = set()
    for i in range(1, 1 + 2 * int(t[0]), 2):
        op, w = t[i], t[i + 1]
        if op == 'insert':
            words.add(w)
            pre.update(w[:k] for k in range(1, len(w) + 1))
        elif op == 'search':
            out.append('YES' if w in words else 'NO')
        else:
            out.append('YES' if w in pre else 'NO')
    return '\n'.join(out)


def _ops_text(ops):
    return f'{len(ops)}\n' + '\n'.join(f'{a} {b}' for a, b in ops) + '\n'


def _impl_rand(m=None, hi=6):
    m = m or random.randint(1, 40)
    ops = []
    for _ in range(m):
        op = random.choice(['insert', 'insert', 'search', 'prefix'])
        ops.append((op, rword(1, hi if op != 'prefix' else 3, 'abc')))
    return _ops_text(ops)


add('trie-c-implement', 'Build a trie', T_TRIE, 'insert-search', 900, ['trie', 'design'],
    '<p>Write a trie from scratch. Start empty and process q operations:</p><ul>'
    '<li><code>insert w</code>: add the word w;</li>'
    '<li><code>search w</code>: print <code>YES</code> if w was inserted, else <code>NO</code>;</li>'
    '<li><code>prefix p</code>: print <code>YES</code> if some inserted word starts with p, else <code>NO</code>.</li></ul>',
    '<p>The first line holds q. Each of the next q lines holds one operation.</p>'
    '<p>1 ≤ q ≤ 10<sup>5</sup>; every word has 1 to 30 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>One line for every <code>search</code> and <code>prefix</code>.</p>',
    _impl,
    samples=[_ops_text([('insert', 'apple'), ('search', 'apple'), ('search', 'app'), ('prefix', 'app'),
                        ('insert', 'app'), ('search', 'app')])],
    edge=[_ops_text([('search', 'a'), ('prefix', 'a')]), _ops_text([('insert', 'abc'), ('prefix', 'abc'), ('search', 'ab'),
                                                                   ('prefix', 'abcd')]),
          _ops_text([('insert', 'a')] * 3 + [('search', 'a')])],
    rand=_impl_rand, n_rand=8,
    large=lambda: _impl_rand(BIG, 10),
    viz='trie-search')


def _multi(s):
    t = toks(s)
    cnt, pre, out = _Counter(), _Counter(), []
    for i in range(1, 1 + 2 * int(t[0]), 2):
        op, w = t[i], t[i + 1]
        if op == 'add':
            cnt[w] += 1
            for k in range(1, len(w) + 1):
                pre[w[:k]] += 1
        elif op == 'del':
            if cnt[w]:
                cnt[w] -= 1
                for k in range(1, len(w) + 1):
                    pre[w[:k]] -= 1
        elif op == 'has':
            out.append(str(cnt[w]))
        else:
            out.append(str(pre[w]))
    return '\n'.join(out)


def _multi_rand(m=None, hi=5):
    m = m or random.randint(1, 50)
    return _ops_text([(random.choice(['add', 'add', 'del', 'has', 'pre']), rword(1, hi, 'ab')) for _ in range(m)])


add('trie-c-multiset', 'A trie that forgets', T_TRIE, 'insert-search', 1200, ['trie', 'design'],
    '<p>Keep a multiset of words (a word can be stored several times) and process q operations:</p><ul>'
    '<li><code>add w</code>: store one more copy of w;</li>'
    '<li><code>del w</code>: remove one copy of w; do nothing if there is none;</li>'
    '<li><code>has w</code>: print how many copies of w are stored;</li>'
    '<li><code>pre p</code>: print how many stored words (every copy counted) start with p.</li></ul>',
    '<p>The first line holds q. Each of the next q lines holds one operation.</p>'
    '<p>1 ≤ q ≤ 10<sup>5</sup>; every word has 1 to 30 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>One line for every <code>has</code> and <code>pre</code>.</p>',
    _multi,
    samples=[_ops_text([('add', 'car'), ('add', 'cart'), ('add', 'car'), ('pre', 'car'), ('del', 'car'), ('has', 'car'),
                        ('del', 'cart'), ('pre', 'ca'), ('del', 'cat'), ('has', 'cat')])],
    edge=[_ops_text([('del', 'a'), ('has', 'a'), ('pre', 'a')]),
          _ops_text([('add', 'ab'), ('del', 'a'), ('pre', 'a'), ('has', 'ab')]),
          _ops_text([('add', 'abc'), ('del', 'abc'), ('pre', 'a'), ('add', 'ab'), ('pre', 'abc'), ('pre', 'ab')])],
    rand=_multi_rand, n_rand=8,
    large=lambda: _multi_rand(BIG, 8),
    viz='trie-delete')


def _phone(s):
    ws = sorted(toks(s)[1:])
    for a, b in zip(ws, ws[1:]):
        if b.startswith(a):
            return 'NO'
    return 'YES'


def _phone_rand():
    n = random.randint(1, 30)
    ws = rwords(n, 2, 6, '0123', distinct=True)
    if random.random() < 0.5 and n > 1:
        w = random.choice(ws)
        ws[random.randrange(n)] = w + rword(0, 3, '0123') if random.random() < 0.7 else w[:random.randint(1, len(w))]
    return words_text(ws)


add('trie-c-phone', 'Consistent phone list', T_TRIE, 'insert-search', 1000, ['trie', 'strings'],
    '<p>A phone list is <b>consistent</b> if no number is a prefix of another: otherwise, dialling the shorter number '
    'would call it before the longer one could be finished. Two equal numbers also make the list inconsistent. Is the '
    'list consistent?</p>',
    '<p>The first line holds n. Each of the next n lines holds one number, a string of digits 0 to 9.</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; each number has 1 to 10 digits.</p>',
    '<p><code>YES</code> if the list is consistent, otherwise <code>NO</code>.</p>',
    _phone,
    samples=[words_text(['911', '97625999', '91125426']), words_text(['113', '12340', '123440', '12345', '98346'])],
    edge=[words_text(['5']), words_text(['12', '12']), words_text(['1', '2', '3']), words_text(['123', '1']),
          words_text(['0' * 10, '0' * 9 + '1'])],
    rand=_phone_rand, n_rand=8,
    large=lambda: words_text(rwords(BIG, 6, 10, '0123456789', distinct=True)),
    viz='trie-search', viz_input={'words': 'ccdf ccd ac', 'queries': 'ccd ccdf'})


def _longest(s):
    ws = sorted(set(toks(s)[1:]), key=lambda w: (len(w), w))
    built, best = set(), ''
    for w in ws:
        if len(w) == 1 or w[:-1] in built:
            built.add(w)
            if len(w) > len(best):
                best = w
    return best


def _longest_rand():
    ws = [random.choice('abc')]
    for _ in range(random.randint(1, 30)):
        base = random.choice(ws)
        ws.append(base + random.choice('abc') if random.random() < 0.7 else rword(1, 5, 'abc'))
    random.shuffle(ws)
    return words_text(ws)


def _longest_large():
    ws = ['a', 'b']
    while len(ws) < BIG:
        base = random.choice(ws[-200:])
        ws.append(base + random.choice('abcd') if len(base) < 30 else random.choice('ab'))
    ws += [rword(5, 12, 'abcd') for _ in range(500)]
    random.shuffle(ws)
    return words_text(ws)


add('trie-c-longest-word', 'Longest word built letter by letter', T_TRIE, 'insert-search', 1200, ['trie', 'dfs'],
    '<p>Find the longest word in the list that can be built one letter at a time from other words in the list: every '
    'prefix of it (its first 1 letter, first 2 letters, …) must also be in the list. If several are equally long, print '
    'the smallest in dictionary order. At least one word has a single letter, so the answer exists.</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 2·10<sup>4</sup>; each word has 1 to 30 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>The word.</p>',
    _longest,
    samples=[words_text(['w', 'wo', 'wor', 'worl', 'world']), words_text(['a', 'banana', 'app', 'appl', 'ap', 'apply', 'apple'])],
    edge=[words_text(['z']), words_text(['b', 'a']), words_text(['a', 'abc', 'abcd']), words_text(['a', 'ab', 'b', 'ba', 'bab', 'aba'])],
    rand=_longest_rand, n_rand=8,
    large=_longest_large,
    viz='trie-insert', viz_input={'words': 'w wo wor worl world'})
