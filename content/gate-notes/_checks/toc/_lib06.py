"""Context-free grammars: the reference code behind chapter 6 (every figure, example and key).

A grammar is written the way it is printed:

    G = grammar("S -> aSb | SS | ε")

Capital letters are variables, everything else is a terminal, ε is the empty string and the first
rule's left side is the start symbol. A rule's right side is a tuple of symbols. Tokens longer than
one letter (``id``) are given in `tokens`.

Two independent ways of deciding membership are kept on purpose, so that one can check the other:
`language` closes the set of short strings under the rules (a fixed point, bottom up), and
`count_trees` counts parse trees span by span.
"""
from __future__ import annotations

import itertools
import re
from collections import deque
from dataclasses import dataclass
from functools import lru_cache

EPS = "ε"


@dataclass(frozen=True)
class Grammar:
    start: str
    rules: tuple  # ((lhs, (sym, ...)), ...) in printed order

    @property
    def variables(self):
        seen = []
        for a, _ in self.rules:
            if a not in seen:
                seen.append(a)
        return seen

    def alts(self, a):
        return [r for x, r in self.rules if x == a]

    def is_var(self, s):
        return s in self.variables

    @property
    def terminals(self):
        return sorted({s for _, r in self.rules for s in r if not self.is_var(s)})

    def show(self):
        return "; ".join(f"{a} → " + " | ".join("".join(r) or EPS for r in self.alts(a)) for a in self.variables)


def grammar(text, start=None, tokens=()):
    """Parse "S -> aSb | ε; A -> a" (rules separated by ; or newlines)."""
    rules = []
    for line in text.replace("→", "->").replace("\n", ";").split(";"):
        if not line.strip():
            continue
        lhs, rhs = line.split("->")
        for alt in rhs.split("|"):
            alt = alt.replace(" ", "").replace(EPS, "")
            out = []
            while alt:
                tok = next((t for t in tokens if alt.startswith(t)), alt[0])
                out.append(tok)
                alt = alt[len(tok):]
            rules.append((lhs.strip(), tuple(out)))
    return Grammar(start or rules[0][0], tuple(rules))


# ── what it generates ────────────────────────────────────────────────────────

def languages(g, n):
    """{variable: every terminal string of length ≤ n it generates}, by a fixed point."""
    lang = {a: set() for a in g.variables}
    changed = True
    while changed:
        changed = False
        for a, rhs in g.rules:
            part = {()}
            for s in rhs:
                opts = lang[s] if g.is_var(s) else {(s,)}
                part = {x + y for x in part for y in opts if len(x) + len(y) <= n}
                if not part:
                    break
            new = part - lang[a]
            if new:
                lang[a] |= new
                changed = True
    return lang


def language(g, n):
    return {"".join(w) for w in languages(g, n)[g.start]}


def words(alphabet, n, least=0):
    for k in range(least, n + 1):
        for t in itertools.product(alphabet, repeat=k):
            yield "".join(t)


def same_as(g, pred, alphabet, n=8):
    """The first string (shortest first) on which the grammar and the description differ, or None."""
    got = language(g, n)
    for w in words(alphabet, n):
        if (w in got) != bool(pred(w)):
            return w
    return None


def equivalent(g, h, n=8):
    """The shortest string (length ≤ n) in exactly one of the two languages, or None."""
    d = language(g, n) ^ language(h, n)
    return min(d, key=lambda w: (len(w), w)) if d else None


# ── parse trees ──────────────────────────────────────────────────────────────

INF = float("inf")


def trees(g, w, limit=1000):
    """Every parse tree of w that repeats no variable on the same span along one path.

    A tree is (variable, children); a child is a tree, a terminal, or EPS for an empty right side.
    The bar on repeats cuts only grammars with a cycle A ⇒+ A, which have infinitely many trees.
    """
    w = tuple(w)

    def derive(a, i, j, open_):
        if (a, i, j) in open_:
            return
        for rhs in g.alts(a):
            for kids in seq(rhs, i, j, open_ | {(a, i, j)}):
                yield (a, kids if rhs else (EPS,))

    def least(s):
        return 1 if not g.is_var(s) else MIN[s]

    def seq(rhs, i, j, open_):
        if not rhs:
            if i == j:
                yield ()
            return
        s, rest = rhs[0], rhs[1:]
        tail = sum(least(x) for x in rest)
        if tail == INF or least(s) == INF:
            return  # a variable here can never finish
        if not g.is_var(s):
            if i < j and w[i] == s:
                for r in seq(rest, i + 1, j, open_):
                    yield (s,) + r
            return
        hi = j - tail
        lo = i + MIN[s] if rest else j
        for k in range(lo, hi + 1):
            # a proper sub-span starts a fresh path
            o = open_ if (i, k) == span(open_) else frozenset()
            firsts = None
            for r in seq(rest, k, j, open_ if (k, j) == span(open_) else frozenset()):
                if firsts is None:
                    firsts = list(derive(s, i, k, o))
                for f in firsts:
                    yield (f,) + r

    def span(open_):
        return next(((i, j) for _, i, j in open_), None)

    MIN = shortest(g)
    out = []
    for t in derive(g.start, 0, len(w), frozenset()):
        out.append(t)
        if len(out) >= limit:
            break
    return out


def shortest(g):
    """{variable: length of the shortest string it generates} (INF when it generates none)."""
    m = {a: INF for a in g.variables}
    for _ in range(len(m) + 1):
        for a, rhs in g.rules:
            m[a] = min(m[a], sum(m[s] if g.is_var(s) else 1 for s in rhs))
    return m


def leaves(t):
    if isinstance(t, str):
        return "" if t == EPS else t
    return "".join(leaves(c) for c in t[1])


def steps_of(t):
    """Rule applications in a derivation with this tree = number of inner nodes."""
    return 0 if isinstance(t, str) else 1 + sum(steps_of(c) for c in t[1])


def leftmost(g, t, right=False):
    """The leftmost (or rightmost) derivation of a tree: [(sentential form, rule used, position), …].

    The first entry is the start symbol with no rule."""
    form = [t]
    out = [([t[0]], None, None)]
    while True:
        idx = [i for i, x in enumerate(form) if not isinstance(x, str)]
        if not idx:
            return out
        i = idx[-1] if right else idx[0]
        node = form[i]
        kids = [] if node[1] == (EPS,) else list(node[1])
        form[i:i + 1] = kids
        rhs = tuple(k if isinstance(k, str) else k[0] for k in kids)
        out.append(([x if isinstance(x, str) else x[0] for x in form], (node[0], rhs), i))


def derivations_within(g, w, max_steps):
    """Shortest number of steps from the start symbol to w, by breadth-first search on leftmost forms."""
    w = tuple(w)
    MIN = shortest(g)
    start = (g.start,)
    dist = {start: 0}
    q = deque([start])
    while q:
        f = q.popleft()
        if f == w:
            return dist[f]
        if dist[f] == max_steps:
            continue
        i = next((i for i, s in enumerate(f) if g.is_var(s)), None)
        if i is None:
            continue
        for rhs in g.alts(f[i]):
            h = f[:i] + rhs + f[i + 1:]
            if h in dist or sum(MIN[s] if g.is_var(s) else 1 for s in h) > len(w):
                continue
            k = next((k for k, s in enumerate(h) if g.is_var(s)), len(h))
            if h[:k] != w[:k]:
                continue
            dist[h] = dist[f] + 1
            q.append(h)
    return None


def ambiguous_within(g, n):
    """The shortest string (length ≤ n, then alphabetical) with two parse trees, or None.

    `trees` leaves out trees that repeat a variable on the same span, so this never reports a string
    whose only extra trees come from a cycle such as S ⇒ SS ⇒ S."""
    for w in sorted(language(g, n), key=lambda s: (len(s), s)):
        if len(trees(g, w, limit=2)) > 1:
            return w
    return None


# ── simplification and normal forms ──────────────────────────────────────────

def nullable(g):
    """[set found in round 1, set after round 2, …]; the last one is the answer."""
    rounds, cur = [], set()
    while True:
        new = cur | {a for a, r in g.rules if all(s in cur for s in r)}
        if new == cur:
            return rounds or [set()]
        cur = new
        rounds.append(set(cur))


def _uniq(rules):
    out = []
    for r in rules:
        if r not in out:
            out.append(r)
    return tuple(out)


def remove_epsilon(g):
    """No ε-rules (the language loses ε if it had it)."""
    N = nullable(g)[-1]
    out = []
    for a, rhs in g.rules:
        spots = [i for i, s in enumerate(rhs) if s in N]
        for k in range(len(spots) + 1):
            for drop in itertools.combinations(spots, k):
                new = tuple(s for i, s in enumerate(rhs) if i not in drop)
                if new and new != (a,):
                    out.append((a, new))
    return Grammar(g.start, _uniq(out))


def unit_pairs(g):
    reach = {a: [a] for a in g.variables}
    for a in g.variables:
        for b in reach[a]:
            for rhs in g.alts(b):
                if len(rhs) == 1 and g.is_var(rhs[0]) and rhs[0] not in reach[a]:
                    reach[a].append(rhs[0])
    return reach


def remove_unit(g):
    out = []
    for a in g.variables:
        for b in unit_pairs(g)[a]:
            out += [(a, r) for r in g.alts(b) if not (len(r) == 1 and g.is_var(r[0]))]
    return Grammar(g.start, _uniq(out))


def generating(g):
    rounds, cur = [], set()
    while True:
        new = cur | {a for a, r in g.rules if all(s in cur or not g.is_var(s) for s in r)}
        if new == cur:
            return rounds or [set()]
        cur = new
        rounds.append(set(cur))


def reachable(g):
    seen = [g.start]
    for a in seen:
        for r in g.alts(a):
            seen += [s for s in r if g.is_var(s) and s not in seen]
    return seen


def keep(g, vs):
    return Grammar(g.start, tuple((a, r) for a, r in g.rules
                                  if a in vs and all(not g.is_var(s) or s in vs for s in r)))


def remove_useless(g):
    g = keep(g, generating(g)[-1])
    return keep(g, set(reachable(g)))


def to_cnf(g):
    """ε-rules, unit rules, useless symbols, then terminals and long rules. New names: T_a, X1, X2…"""
    g = remove_useless(remove_unit(remove_epsilon(g)))
    rules, term, n = [], {}, 0
    extra = []
    for a, rhs in g.rules:
        if len(rhs) >= 2:
            r = []
            for s in rhs:
                if g.is_var(s):
                    r.append(s)
                else:
                    if s not in term:
                        term[s] = f"T_{s}"
                        extra.append((term[s], (s,)))
                    r.append(term[s])
            lhs = a
            while len(r) > 2:
                n += 1
                rules.append((lhs, (r[0], f"X{n}")))
                lhs, r = f"X{n}", r[1:]
            rules.append((lhs, tuple(r)))
        else:
            rules.append((a, rhs))
    return Grammar(g.start, _uniq(rules + extra))


def is_cnf(g):
    return all((len(r) == 2 and all(g.is_var(s) for s in r)) or (len(r) == 1 and not g.is_var(r[0]))
               for _, r in g.rules)


def cyk(g, w):
    """{(i, j): (variables, [(split, left variable, right variable, head), …])}, i..j inclusive from 0."""
    assert is_cnf(g)
    n = len(w)
    T = {}
    for i in range(n):
        T[i, i] = ([a for a in g.variables if (w[i],) in g.alts(a)], [])
    for ln in range(2, n + 1):
        for i in range(n - ln + 1):
            j = i + ln - 1
            why = [(k, r[0], r[1], a) for k in range(i, j) for a, r in g.rules
                   if len(r) == 2 and r[0] in T[i, k][0] and r[1] in T[k + 1, j][0]]
            heads = {h for *_, h in why}
            T[i, j] = ([a for a in g.variables if a in heads], why)
    return T


# ── size, height and operators ───────────────────────────────────────────────

def is_infinite(g):
    """Infinite exactly when a cleaned grammar has a variable that comes back to itself."""
    h = remove_useless(remove_unit(remove_epsilon(g)))
    calls = {a: {s for r in h.alts(a) for s in r if h.is_var(s)} for a in h.variables}
    for _ in calls:
        calls = {a: c.union(*(calls[b] for b in c)) for a, c in calls.items()}
    return any(a in c for a, c in calls.items())


def height(t):
    """Steps down on the longest path."""
    return 0 if isinstance(t, str) else 1 + max(map(height, t[1]))


def value(g, text, apply=None):
    """The value of an expression under a grammar that writes every digit as d. One tree is required."""
    ts = trees(g, re.sub(r"\d", "d", text), 2)
    assert len(ts) == 1, (text, len(ts))
    digits = iter(re.findall(r"\d", text))
    do = apply or {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b, "/": lambda a, b: a / b}

    def go(t):
        if isinstance(t, str):
            return int(next(digits))
        kids = t[1]
        if len(kids) == 1:
            return go(kids[0])
        left = go(kids[0])
        return do[kids[1]](left, go(kids[2]))
    return go(ts[0])


def report(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + (f"  ({detail})" if detail else ""))
    if not ok:
        raise SystemExit(1)
