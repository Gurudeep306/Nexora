"""Chapter 4 reference code: regular expressions in exam notation, compared exactly.

Notation: + or | is union, juxtaposition or . is concatenation, * is star, ^+ is one or more,
ε is the empty string and ∅ the empty language. Every other visible character is a symbol.
Two expressions are equal when their minimal DFAs are: no length limit is involved.
"""
import itertools


# ── Expressions ────────────────────────────────────────────────────────────
def parse(text):
    """Text → tree: ('sym', a) ('eps',) ('empty',) ('cat', l, r) ('alt', l, r) ('star', x)."""
    s = text.replace(" ", "").replace("^+", "⁺").replace(".", "")
    pos = 0

    def peek():
        return s[pos] if pos < len(s) else ""

    def alt():
        nonlocal pos
        t = cat()
        while peek() and peek() in "+|":
            pos += 1
            t = ("alt", t, cat())
        return t

    def cat():
        t = post()
        while peek() and peek() not in "+|)":
            t = ("cat", t, post())
        return t

    def post():
        nonlocal pos
        t = atom()
        while peek() and peek() in "*⁺":
            t = ("star", t) if peek() == "*" else ("cat", t, ("star", t))
            pos += 1
        return t

    def atom():
        nonlocal pos
        c = peek()
        assert c and c not in "+|)*⁺", f"bad expression {text!r} at {pos}"
        pos += 1
        if c == "(":
            t = alt()
            assert peek() == ")", f"missing ) in {text!r}"
            pos += 1
            return t
        return ("eps",) if c in "ελ" else ("empty",) if c in "∅φ" else ("sym", c)

    tree = alt()
    assert pos == len(s), f"unread text in {text!r}"
    return tree


def symbols(tree):
    return {tree[1]} if tree[0] == "sym" else set().union(*(symbols(t) for t in tree[1:]), set())


# ── Thompson's construction: one start, one accepting state, ε written "" ──
def thompson(tree):
    """Returns (states, start, accept, [(p, label, q)]). States are numbered in the order they are made."""
    edges, count = [], itertools.count()

    def build(t):
        if t[0] == "cat":  # joined by an ε-arrow, as drawn in the lesson
            (s1, f1), (s2, f2) = build(t[1]), build(t[2])
            edges.append((f1, "", s2))
            return s1, f2
        if t[0] in ("sym", "eps", "empty"):
            s, f = next(count), next(count)
            if t[0] != "empty":
                edges.append((s, t[1] if t[0] == "sym" else "", f))
            return s, f
        if t[0] == "alt":
            s = next(count)
            (s1, f1), (s2, f2) = build(t[1]), build(t[2])
            f = next(count)
            edges.extend([(s, "", s1), (s, "", s2), (f1, "", f), (f2, "", f)])
            return s, f
        s = next(count)
        s1, f1 = build(t[1])
        f = next(count)
        edges.extend([(s, "", s1), (f1, "", f), (s, "", f), (f1, "", s1)])
        return s, f

    s, f = build(tree)
    return next(count), s, f, edges


# ── Automata: an NFA is (start set, accept set, [(p, label, q)]) ───────────
def closure(states, edges):
    seen, todo = set(states), list(states)
    while todo:
        p = todo.pop()
        for a, x, b in edges:
            if a == p and x == "" and b not in seen:
                seen.add(b)
                todo.append(b)
    return frozenset(seen)


def run_sets(nfa, word):
    """The set of live states before each symbol and after the last."""
    start, _, edges = nfa
    sets = [closure(start, edges)]
    for c in word:
        sets.append(closure({q for p, x, q in edges if x == c and p in sets[-1]}, edges))
    return sets


def accepts(nfa, word):
    return bool(run_sets(nfa, word)[-1] & set(nfa[1]))


def to_nfa(x):
    if isinstance(x, tuple) and isinstance(x[0], (set, frozenset)):
        return x
    _, s, f, edges = thompson(parse(x) if isinstance(x, str) else x)
    return frozenset({s}), frozenset({f}), edges


def min_dfa(x, alphabet):
    """Minimal complete DFA in a standard form: (rows of next states, accepting flags), start = 0."""
    start, accept, edges = to_nfa(x)
    by = {}
    for p, a, q in edges:
        by.setdefault((p, a), set()).add(q)
    order = [closure(start, edges)]
    index, table = {order[0]: 0}, []
    for s in order:
        row = []
        for a in alphabet:
            n = closure(set().union(*(by.get((p, a), ()) for p in s), set()), edges)
            if n not in index:
                index[n] = len(order)
                order.append(n)
            row.append(index[n])
        table.append(row)
    part = [int(bool(s & set(accept))) for s in order]
    while True:
        names = {}
        new = [names.setdefault((part[i], *(part[j] for j in table[i])), len(names)) for i in range(len(order))]
        if len(set(new)) == len(set(part)):
            break
        part = new
    # Renumber the classes in breadth-first order from the start, so equal languages give equal tables.
    rep = {}
    for i, c in enumerate(new):
        rep.setdefault(c, i)
    seq, num = [new[0]], {new[0]: 0}
    rows = []
    for c in seq:
        row = []
        for j in table[rep[c]]:
            if new[j] not in num:
                num[new[j]] = len(seq)
                seq.append(new[j])
            row.append(num[new[j]])
        rows.append(tuple(row))
    return tuple(rows), tuple(bool(order[rep[c]] & set(accept)) for c in seq)


def equal(x, y, alphabet):
    return min_dfa(x, alphabet) == min_dfa(y, alphabet)


def words(alphabet, upto, start=0):
    return ("".join(w) for n in range(start, upto + 1) for w in itertools.product(alphabet, repeat=n))


def language(x, alphabet, upto):
    nfa = to_nfa(x)
    return {w for w in words(alphabet, upto) if accepts(nfa, w)}


def separator(x, y, alphabet, upto=10):
    """Shortest string (then first in order) in exactly one of the two, with the side that has it; None if none."""
    x, y = to_nfa(x), to_nfa(y)
    for w in words(alphabet, upto):
        if accepts(x, w) != accepts(y, w):
            return w, accepts(x, w)
    return None


def subset(x, y, alphabet):
    """L(x) ⊆ L(y), exactly: walk both minimal DFAs together."""
    (t1, a1), (t2, a2) = min_dfa(x, alphabet), min_dfa(y, alphabet)
    seen, todo = {(0, 0)}, [(0, 0)]
    while todo:
        p, q = todo.pop()
        if a1[p] and not a2[q]:
            return False
        for i in range(len(alphabet)):
            n = (t1[p][i], t2[q][i])
            if n not in seen:
                seen.add(n)
                todo.append(n)
    return True


def agrees(x, rule, alphabet, upto=10):
    """The expression matches exactly the strings the rule describes, on every string up to a length."""
    nfa = to_nfa(x)
    for w in words(alphabet, upto):
        assert accepts(nfa, w) == bool(rule(w)), f"{x}: differs from its description on {w or 'ε'}"
    return True


# ── State elimination ──────────────────────────────────────────────────────
def wrap(r, op):
    """Brackets only where the notation needs them."""
    if r == "ε" or len(r) == 1:
        return r
    depth, top_alt, closed = 0, False, True
    for i, c in enumerate(r):
        depth += (c == "(") - (c == ")")
        top_alt |= depth == 0 and c == "+"
        closed &= depth > 0 or i == len(r) - 1
    if closed and r[0] == "(":
        return r
    return f"({r})" if top_alt or op == "star" else r


def cat(*parts):
    return "".join(wrap(p, "cat") for p in parts if p != "ε") or "ε"


def star(r):
    return "ε" if r in ("", "ε") else wrap(r, "star") + "*"


def alt(a, b):
    return b if not a else a if not b or a == b else f"{a}+{b}"


def eliminate(arrows, order):
    """arrows: {(p, q): expression}. Removes each state of order; returns [(state, new paths, arrows after)]."""
    arrows, history = dict(arrows), []
    for k in order:
        loop = arrows.get((k, k), "")
        ins = [(p, r) for (p, q), r in arrows.items() if q == k and p != k]
        outs = [(q, r) for (p, q), r in arrows.items() if p == k and q != k]
        paths = [(p, q, r, loop, t, cat(r, star(loop), t)) for p, r in ins for q, t in outs]
        arrows = {e: r for e, r in arrows.items() if k not in e}
        for p, q, *_, new in paths:
            arrows[p, q] = alt(arrows.get((p, q), ""), new)
        history.append((k, paths, dict(arrows)))
    return history


# ── Linear grammars: {"S": ["aA", "b", ""]}, variables are capital letters ─
def grammar_words(rules, start, upto):
    """Every terminal string up to a length, by breadth-first derivation (linear rules; any context-free rules
    whose sentential forms never shrink except by ε-rules)."""
    out, seen, todo = set(), {start}, [start]
    for form in todo:
        i = next((i for i, c in enumerate(form) if c in rules), None)
        if i is None:
            out.add(form)
            continue
        for r in rules[form[i]]:
            n = form[:i] + r + form[i + 1:]
            if n not in seen and sum(c not in rules for c in n) <= upto and len(n) <= upto + 3:
                seen.add(n)
                todo.append(n)
    return {w for w in out if len(w) <= upto}


def right_linear_nfa(rules, start):
    """One state per variable, one extra accepting state ■, and a chain for a rule that writes several symbols."""
    edges, accept = [], {"■"}
    for v, rs in rules.items():
        for i, r in enumerate(rs):
            w, end = (r[:-1], r[-1]) if r[-1:].isupper() else (r, "■")
            assert not any(c.isupper() for c in w), r
            stops = [v, *(f"{v}{i}.{k}" for k in range(1, len(w))), end]
            edges += zip(stops, w or [""], stops[1:])
    return frozenset([start]), frozenset(accept), edges


def reverse_nfa(nfa):
    s, f, e = nfa
    return frozenset(f), frozenset(s), [(q, a, p) for p, a, q in e]


def left_linear_nfa(rules, start):
    """Reverse every rule, build the right-linear machine, reverse its arrows."""
    return reverse_nfa(right_linear_nfa({v: [r[::-1] for r in rs] for v, rs in rules.items()}, start))
