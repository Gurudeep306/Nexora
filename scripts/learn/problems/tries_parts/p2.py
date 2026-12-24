# Tries judged problems, part 2: autocomplete and prefix problems.

import bisect as _bis
from collections import Counter as _Counter2


def _suggest(s):
    t = toks(s)
    n = int(t[0])
    ps = sorted(t[1:1 + n])
    word = t[1 + n]
    out = []
    for i in range(1, len(word) + 1):
        p = word[:i]
        j = _bis.bisect_left(ps, p)
        got = [w for w in ps[j:j + 3] if w.startswith(p)]
        out.append(' '.join(got) if got else '-')
    return '\n'.join(out)


def _suggest_text(ps, w):
    return words_text(ps) + w + '\n'


def _suggest_rand():
    ps = rwords(random.randint(1, 30), 1, 7, 'abc', distinct=True)
    return _suggest_text(ps, rword(1, 6, 'abc'))


add('trie-c-suggest', 'Search suggestions', T_TRIE, 'autocomplete', 1300, ['trie', 'dfs', 'strings'],
    '<p>A shop has n distinct product names. A customer types the word w one letter at a time. After each letter, '
    'show up to three product names that start with what has been typed so far: the three smallest in dictionary '
    'order (fewer if fewer match).</p>',
    '<p>The first line holds n. The next n lines hold the product names, then one line holds w.</p>'
    '<p>1 ≤ n ≤ 10<sup>4</sup>; names have 1 to 30 letters, with total length at most 2·10<sup>5</sup>; '
    '1 ≤ |w| ≤ 1000.</p>',
    '<p>|w| lines. Line i lists the suggestions after the first i letters, separated by spaces, or <code>-</code> if '
    'there are none.</p>',
    _suggest,
    samples=[_suggest_text(['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], 'mouse'),
             _suggest_text(['havana'], 'tatiana')],
    edge=[_suggest_text(['a'], 'a'), _suggest_text(['a', 'ab', 'abc', 'abcd'], 'abcde'),
          _suggest_text(['b', 'c'], 'a'), _suggest_text([chr(97 + i) for i in range(26)], 'zz' * 500)],
    rand=_suggest_rand, n_rand=8,
    large=lambda: _suggest_text(rwords(BIG, 3, 12, 'abc', distinct=True), rword(30, 30, 'abc')),
    viz='trie-autocomplete')


def _lcp(s):
    ws = toks(s)[1:]
    a, b = min(ws), max(ws)
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    return a[:i] or '-'


def _lcp_rand():
    base = rword(0, 5, 'ab')
    return words_text([(base + rword(0, 4, 'ab')) or 'a' for _ in range(random.randint(1, 10))])


add('trie-c-lcp', 'Longest common prefix', T_TRIE, 'autocomplete', 800, ['trie', 'strings'],
    '<p>Find the longest string that is a prefix of every one of the n words.</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 10<sup>5</sup>; each word has 1 to 200 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>The longest common prefix, or <code>-</code> if it is empty.</p>',
    _lcp,
    samples=[words_text(['flower', 'flow', 'flight']), words_text(['dog', 'racecar', 'car'])],
    edge=[words_text(['a']), words_text(['abc', 'abc']), words_text(['ab', 'a']), words_text(['a' * 200] * 3),
          words_text(['ba', 'ab'])],
    rand=_lcp_rand, n_rand=8,
    large=lambda: words_text(['prefix' + rword(1, 12, 'ab') for _ in range(BIG)]),
    viz='trie-lcp')


def _replace(s):
    t = toks(s)
    n, m = int(t[0]), int(t[1])
    roots = set(t[2:2 + n])
    out = []
    for w in t[2 + n:2 + n + m]:
        for k in range(1, len(w) + 1):
            if w[:k] in roots:
                w = w[:k]
                break
        out.append(w)
    return ' '.join(out)


def _replace_text(roots, words):
    return f'{len(roots)} {len(words)}\n' + ' '.join(roots) + '\n' + ' '.join(words) + '\n'


add('trie-c-replace', 'Replace words by roots', T_TRIE, 'autocomplete', 1100, ['trie', 'strings'],
    '<p>A <b>root</b> can be followed by more letters to form a longer word: "cat" is a root of "cattle". Given a list '
    'of roots and a sentence, replace every word of the sentence that has a root by its <b>shortest</b> root. Words '
    'without a root stay as they are.</p>',
    '<p>The first line holds n (the number of roots) and m (the number of words in the sentence). The second line holds '
    'the n roots and the third line the m words.</p>'
    '<p>1 ≤ n, m ≤ 10<sup>5</sup>; roots have 1 to 100 letters and words 1 to 1000; each line has total length at most '
    '2·10<sup>5</sup>.</p>',
    '<p>The new sentence on one line, words separated by single spaces.</p>',
    _replace,
    samples=[_replace_text(['cat', 'bat', 'rat'], 'the cattle was rattled by the battery'.split()),
             _replace_text(['a', 'b', 'c'], 'aadsfasf absbs bbab cadsfafs'.split())],
    edge=[_replace_text(['a'], ['b']), _replace_text(['a', 'aa', 'aaa'], ['aaaa', 'a', 'aa']),
          _replace_text(['abc'], ['ab', 'abc', 'abcd']), _replace_text(['xyz'], ['x' * 1000])],
    rand=lambda: _replace_text(rwords(random.randint(1, 8), 1, 3, 'abc'), rwords(random.randint(1, 15), 1, 7, 'abc')),
    n_rand=8,
    large=lambda: _replace_text(rwords(2000, 2, 6, 'abc'), rwords(BIG, 1, 10, 'abc')),
    viz='trie-replace')


def _topk(s):
    t = toks(s)
    n = int(t[0])
    items = sorted((t[1 + 2 * i], int(t[2 + 2 * i])) for i in range(n))
    names = [w for w, _ in items]
    q = int(t[1 + 2 * n])
    out = []
    for p in t[2 + 2 * n:2 + 2 * n + q]:
        lo = _bis.bisect_left(names, p)
        hi = _bis.bisect_left(names, p + '{')
        best = sorted(items[lo:hi], key=lambda x: (-x[1], x[0]))[:3]
        out.append(' '.join(w for w, _ in best) if best else '-')
    return '\n'.join(out)


def _topk_text(pairs, ps):
    return f'{len(pairs)}\n' + '\n'.join(f'{w} {c}' for w, c in pairs) + f'\n{len(ps)}\n' + '\n'.join(ps) + '\n'


def _topk_rand(n=None, q=None, hi=6, alpha='abc', wmax=20):
    n = n or random.randint(1, 25)
    ws = rwords(n, 1, hi, alpha, distinct=True)
    return _topk_text([(w, random.randint(1, wmax)) for w in ws], rwords(q or random.randint(1, 12), 1, 3, alpha))


add('trie-c-top-searches', 'Most popular completions', T_TRIE, 'autocomplete', 1600, ['trie', 'dfs', 'sorting'],
    '<p>A search box knows n distinct past searches, each with how many times it was searched. For each typed prefix, '
    'show the three most searched completions: the searches that start with the prefix, most searched first; when two '
    'have the same count, the smaller in dictionary order comes first.</p>',
    '<p>The first line holds n. Each of the next n lines holds a search and its count. Then a line holds q, and q '
    'lines hold the prefixes.</p>'
    '<p>1 ≤ n, q ≤ 10<sup>4</sup>; searches have 1 to 20 letters; prefixes have 1 to 20 letters; '
    '1 ≤ count ≤ 10<sup>9</sup>.</p>',
    '<p>q lines, each with up to three searches separated by spaces, or <code>-</code> if none starts with the prefix.</p>',
    _topk,
    samples=[_topk_text([('car', 5), ('card', 9), ('care', 5), ('cat', 2), ('dog', 7)], ['ca', 'car', 'd', 'x'])],
    edge=[_topk_text([('a', 1)], ['a', 'aa']), _topk_text([('ab', 3), ('aa', 3), ('ac', 3), ('ad', 3)], ['a']),
          _topk_text([('z', 10 ** 9), ('zz', 10 ** 9), ('zzz', 1)], ['z', 'zz', 'zzz'])],
    rand=_topk_rand, n_rand=8,
    large=lambda: _topk_rand(BIG // 2, BIG // 2, 10, 'abcde', 10 ** 9),
    viz='trie-autocomplete', viz_input={'words': 'car card care cat dog', 'prefix': 'ca', 'k': '3'})


def _kth(s):
    t = toks(s)
    n = int(t[0])
    ws = sorted(t[1:1 + n])
    q = int(t[1 + n])
    out = []
    for i in range(q):
        p, k = t[2 + n + 2 * i], int(t[3 + n + 2 * i])
        lo = _bis.bisect_left(ws, p)
        hi = _bis.bisect_left(ws, p + '{')
        out.append(ws[lo + k - 1] if k <= hi - lo else '-1')
    return '\n'.join(out)


def _kth_text(ws, qs):
    return words_text(ws) + f'{len(qs)}\n' + '\n'.join(f'{p} {k}' for p, k in qs) + '\n'


def _kth_rand(n=None, q=None, hi=6, alpha='abc'):
    n = n or random.randint(1, 25)
    ws = rwords(n, 1, hi, alpha, distinct=True)
    return _kth_text(ws, [(rword(1, 2, alpha), random.randint(1, max(1, n // 3))) for _ in range(q or random.randint(1, 10))])


add('trie-c-kth-word', 'K-th word with a prefix', T_TRIE, 'autocomplete', 1700, ['trie', 'counting'],
    '<p>You are given n distinct words. Each query gives a prefix p and a number k: print the k-th smallest word, in '
    'dictionary order, among the words that start with p, or −1 if fewer than k words start with p. Hint: store at '
    'every node how many words end below it, and skip whole subtrees.</p>',
    '<p>The first line holds n, then n lines hold the words. Then a line holds q, and q lines hold p and k.</p>'
    '<p>1 ≤ n, q ≤ 10<sup>5</sup>; words and prefixes have 1 to 20 letters, total word length at most 2·10<sup>5</sup>; '
    '1 ≤ k ≤ 10<sup>5</sup>.</p>',
    '<p>q lines, one word (or −1) each.</p>',
    _kth,
    samples=[_kth_text(['car', 'cat', 'cart', 'care', 'dog', 'ca'], [('ca', 1), ('ca', 3), ('car', 3), ('d', 2), ('x', 1)])],
    edge=[_kth_text(['a'], [('a', 1), ('a', 2)]), _kth_text(['b', 'a', 'c'], [('a', 1), ('b', 1), ('c', 1)]),
          _kth_text(['ab', 'abc', 'abd', 'abe'], [('ab', 4), ('abc', 1), ('ab', 5)])],
    rand=_kth_rand, n_rand=8,
    large=lambda: _kth_rand(BIG // 2, BIG // 2, 10, 'abcd'),
    viz='trie-count', viz_input={'words': 'car cat cart care dog', 'prefix': 'car'})


def _uniq(s):
    ws = toks(s)[1:]
    c = _Counter2(w[:i] for w in ws for i in range(1, len(w) + 1))
    out = []
    for w in ws:
        k = 1
        while c[w[:k]] > 1:
            k += 1
        out.append(w[:k])
    return '\n'.join(out)


def _uniq_words(n, lo, hi, alpha):
    ws = sorted(rwords(n, lo, hi, alpha, distinct=True))
    keep = [w for i, w in enumerate(ws) if not (i + 1 < len(ws) and ws[i + 1].startswith(w))]
    random.shuffle(keep)
    return keep


add('trie-c-unique-prefix', 'Shortest unique prefixes', T_TRIE, 'autocomplete', 1300, ['trie', 'counting'],
    '<p>For every word, print its shortest prefix that no other word in the list starts with. No word is a prefix of '
    'another (so such a prefix always exists).</p>',
    WORDS_IN + '<p>1 ≤ n ≤ 10<sup>5</sup>; each word has 1 to 50 letters; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>n lines: the shortest unique prefix of each word, in input order.</p>',
    _uniq,
    samples=[words_text(['zebra', 'dog', 'duck', 'dove'])],
    edge=[words_text(['a']), words_text(['ab', 'ac']), words_text(['abcde', 'abcdf']), words_text(['b', 'ab'])],
    rand=lambda: words_text(_uniq_words(random.randint(1, 20), 2, 6, 'abc')), n_rand=8,
    large=lambda: words_text(_uniq_words(BIG, 8, 12, 'abcd')),
    viz='trie-count', viz_input={'words': 'zebra dog duck dove', 'prefix': 'du'})
