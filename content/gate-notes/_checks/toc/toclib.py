"""Shared tools for the Theory of Computation checks. Import with:

    import os, sys
    sys.path.insert(0, os.path.dirname(__file__))
    from toclib import words, Fsm, dfa, smallest

Nothing here trusts a drawing or a typed number. `smallest` builds the minimal DFA
of a language from its plain-words test alone (Myhill-Nerode), so a state count in a
lesson is always worked out, never copied.
"""
from collections import deque
from itertools import product
import json
import os

EPS = ""


def words(alphabet, up_to, at_least=0):
    """Every string over the alphabet with at_least <= length <= up_to, shortest first."""
    for n in range(at_least, up_to + 1):
        for t in product(alphabet, repeat=n):
            yield "".join(t)


class Fsm:
    """A finite automaton: DFA, NFA or NFA with moves on EPS. delta[state][symbol] = set of states."""

    def __init__(self, alphabet, start, accept, delta):
        self.alphabet = list(alphabet)
        self.start = start
        self.accept = set(accept)
        self.delta = {q: {c: set(t) for c, t in row.items()} for q, row in delta.items()}

    def states(self):
        out = {self.start} | self.accept | set(self.delta)
        for row in self.delta.values():
            for t in row.values():
                out |= t
        return out

    def closure(self, qs):
        seen, todo = set(qs), list(qs)
        while todo:
            for t in self.delta.get(todo.pop(), {}).get(EPS, ()):
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        return frozenset(seen)

    def step(self, qs, c):
        return self.closure({t for q in qs for t in self.delta.get(q, {}).get(c, ())})

    def run(self, w):
        qs = self.closure({self.start})
        for c in w:
            qs = self.step(qs, c)
        return qs

    def accepts(self, w):
        return bool(self.run(w) & self.accept)

    def is_dfa(self):
        """Complete and deterministic: exactly one arrow per state and symbol, and no EPS move."""
        return all(not self.delta.get(q, {}).get(EPS) and all(len(self.delta.get(q, {}).get(c, ())) == 1 for c in self.alphabet) for q in self.states())

    def determinised(self):
        """Subset construction, reachable subsets only (the empty set is the dead state)."""
        start = self.closure({self.start})
        delta, todo = {}, [start]
        while todo:
            s = todo.pop()
            if s in delta:
                continue
            delta[s] = {c: {self.step(s, c)} for c in self.alphabet}
            todo += [t for row in delta[s].values() for t in row]
        return Fsm(self.alphabet, start, {s for s in delta if s & self.accept}, delta)

    def minimal(self):
        """The minimal DFA: determinise, then split groups until nothing changes."""
        d = self.determinised()
        group = {q: int(q in d.accept) for q in d.delta}
        while True:
            sig = {q: (group[q], *(group[next(iter(d.delta[q][c]))] for c in d.alphabet)) for q in d.delta}
            ids = {s: i for i, s in enumerate(sorted(set(sig.values())))}
            new = {q: ids[sig[q]] for q in sig}
            if len(ids) == len(set(group.values())):
                break
            group = new
        delta = {new[q]: {c: {new[next(iter(d.delta[q][c]))]} for c in d.alphabet} for q in d.delta}
        return Fsm(d.alphabet, new[d.start], {new[q] for q in d.accept}, delta)

    def size(self):
        return len(self.minimal().delta)

    def complement(self):
        d = self.determinised()
        return Fsm(d.alphabet, d.start, set(d.delta) - d.accept, d.delta)

    def count(self, n):
        """How many strings of length n are accepted."""
        d = self.determinised()
        at = {d.start: 1}
        for _ in range(n):
            nxt = {}
            for q, k in at.items():
                for c in d.alphabet:
                    t = next(iter(d.delta[q][c]))
                    nxt[t] = nxt.get(t, 0) + k
            at = nxt
        return sum(k for q, k in at.items() if q in d.accept)


def dfa(alphabet, start, accept, rows):
    """A DFA from a table: rows = {"q0": "q1 q0", ...}, targets in the alphabet's order."""
    return Fsm(alphabet, start, accept, {q: {c: {t} for c, t in zip(alphabet, row.split())} for q, row in rows.items()})


def product_of(a, b, keep):
    """The product DFA; keep(x, y) says when a pair of verdicts accepts (and, or, minus, ...)."""
    a, b = a.determinised(), b.determinised()
    start = (a.start, b.start)
    delta, todo = {}, [start]
    while todo:
        p, q = s = todo.pop()
        if s in delta:
            continue
        delta[s] = {c: {(next(iter(a.delta[p][c])), next(iter(b.delta[q][c])))} for c in a.alphabet}
        todo += [t for row in delta[s].values() for t in row]
    return Fsm(a.alphabet, start, {s for s in delta if keep(s[0] in a.accept, s[1] in b.accept)}, delta)


def witness(a, b, differ=lambda x, y: x != y):
    """The shortest string whose two verdicts satisfy `differ`, or None if there is no such string."""
    a, b = a.determinised(), b.determinised()
    seen, todo = {(a.start, b.start)}, deque([(a.start, b.start, "")])
    while todo:
        p, q, w = todo.popleft()
        if differ(p in a.accept, q in b.accept):
            return w
        for c in a.alphabet:
            nxt = (next(iter(a.delta[p][c])), next(iter(b.delta[q][c])))
            if nxt not in seen:
                seen.add(nxt)
                todo.append((*nxt, w + c))
    return None


def equal(a, b):
    return witness(a, b) is None


def smallest(alphabet, rule, look=5, verify=9):
    """The minimal DFA of {w : rule(w)}, found from the rule alone.

    Two prefixes share a state when every ending up to length `look` treats them alike. The
    result is checked against the rule on all strings up to length `verify`; when `look` is too
    short to tell two states apart, that check fails loudly instead of returning a wrong count.
    """
    ends = list(words(alphabet, look))
    sig = lambda w: tuple(bool(rule(w + e)) for e in ends)
    names, delta, todo = {sig(""): ""}, {}, [""]
    while todo:
        w = todo.pop(0)
        delta[w] = {}
        for c in alphabet:
            s = sig(w + c)
            if s not in names:
                names[s] = w + c
                todo.append(w + c)
            delta[w][c] = {names[s]}
        assert len(names) < 400, "no finite answer in sight: is this language regular?"
    m = Fsm(alphabet, "", {w for w in delta if rule(w)}, delta)
    agree(m, rule, verify)
    return m


def agree(m, rule, up_to=9):
    """Assert that a machine and a plain-words rule give the same verdict on every string up to a length."""
    for w in words(m.alphabet, up_to):
        assert m.accepts(w) == bool(rule(w)), f"disagree on {w!r}: machine {m.accepts(w)}, rule {bool(rule(w))}"


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))


def figure(name):
    """A machine written out in toc/machines/<name>.json as an Fsm (families are tested in tests/automata.test.js)."""
    with open(os.path.join(ROOT, "content/gate-notes/toc/machines", f"{name}.json"), encoding="utf-8") as f:
        m = json.load(f)["machine"]
    return Fsm(m["alphabet"], m["start"], m["accept"], {q: {("" if c == "ε" else c): set(t if isinstance(t, list) else [t]) for c, t in row.items()} for q, row in m["delta"].items()})


def bank(ids):
    """The questions with these ids, from the question bank."""
    with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
        data = json.load(f)
    rows = {q["id"]: q for q in (data if isinstance(data, list) else data["questions"])}
    return {i: rows[i] for i in ids}


def practice(folder):
    """A chapter's practice questions by id."""
    with open(os.path.join(ROOT, "content/gate-notes/toc", folder, "practice.json"), encoding="utf-8") as f:
        return {q["id"]: q for q in json.load(f)}
