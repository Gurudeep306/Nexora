"""Chapter 3's own library: NFAs run as sets of states, ε-closure, the subset construction,
products, minimisation by rounds, and machines that write output.

An NFA is NFA(start, finals, moves, alphabet) with moves {(state, symbol): set}; "" is ε.
A DFA is DFA(start, finals, moves, alphabet) with moves {(state, symbol): state}; a missing move is
the dead state. Everything a figure or an answer in chapter 3 shows comes from here.
"""
import itertools
import json
import pathlib
from collections import namedtuple

NFA = namedtuple("NFA", "start finals moves alphabet")
DFA = namedtuple("DFA", "start finals moves alphabet")
BANK = {q["id"]: q for q in json.loads((pathlib.Path.cwd() / "src" / "gate" / "questions.json").read_text())["questions"]}


def words(alphabet, upto, start=0):
    return ("".join(w) for n in range(start, upto + 1) for w in itertools.product(alphabet, repeat=n))


def nfa(alphabet, start, finals, arrows):
    """arrows: "q0 a,b q0; q0 a q1; q1 eps q2"."""
    moves = {}
    for part in filter(None, (p.strip() for p in arrows.split(";"))):
        s, syms, t = part.split()
        for c in syms.split(","):
            moves.setdefault((s, "" if c == "eps" else c), set()).add(t)
    return NFA(start, set(finals.split()), moves, alphabet)


def dfa(alphabet, start, finals, rows):
    """rows: "q0 q1 q0; q1 q1 q2": a state, then where it goes on each symbol ("-" for no move)."""
    moves = {}
    for part in filter(None, (p.strip() for p in rows.split(";"))):
        s, *to = part.split()
        assert len(to) == len(alphabet), part
        moves.update({(s, c): t for c, t in zip(alphabet, to) if t != "-"})
    return DFA(start, set(finals.split()), moves, alphabet)


def states_of(m):
    seen = [m.start]
    for (s, _), t in m.moves.items():
        for x in (s, *(sorted(t) if isinstance(t, (set, frozenset)) else [t])):
            if x not in seen:
                seen.append(x)
    return seen


# ── NFAs ──────────────────────────────────────────────────────────────

def closure(m, group):
    out, todo = set(group), list(group)
    while todo:
        for t in m.moves.get((todo.pop(), ""), ()):
            if t not in out:
                out.add(t)
                todo.append(t)
    return frozenset(out)


def step(m, group, c):
    return closure(m, {t for s in group for t in m.moves.get((s, c), ())})


def live_sets(m, w, start=None):
    sets = [closure(m, {start or m.start})]
    for c in w:
        sets.append(step(m, sets[-1], c))
    return sets


def nfa_accepts(m, w):
    return bool(live_sets(m, w)[-1] & m.finals)


def subset(m):
    """(order, dfa): the reachable subsets in the order they are met, and the DFA on them."""
    first = closure(m, {m.start})
    order, moves = [first], {}
    for s in order:
        for c in m.alphabet:
            t = step(m, s, c)
            moves[s, c] = t
            if t not in order:
                order.append(t)
    return order, DFA(first, {s for s in order if s & m.finals}, moves, m.alphabet)


# ── DFAs ──────────────────────────────────────────────────────────────

DEAD = "dead"


def total(d):
    moves = dict(d.moves)
    names = states_of(d)
    if any((s, c) not in moves for s in names for c in d.alphabet):
        for s in (*names, DEAD):
            for c in d.alphabet:
                moves.setdefault((s, c), DEAD)
    return DFA(d.start, d.finals, moves, d.alphabet)


def dfa_accepts(d, w):
    s = d.start
    for c in w:
        s = d.moves.get((s, c))
        if s is None:
            return False
    return s in d.finals


def reachable(d):
    d = total(d)
    order = [d.start]
    for s in order:
        for c in d.alphabet:
            if d.moves[s, c] not in order:
                order.append(d.moves[s, c])
    return order


def rounds(d, output=None):
    """Partition refinement on the reachable states: the list of partitions, first split first."""
    d = total(d)
    names = reachable(d)
    first = output or (lambda s: s in d.finals)
    group = {s: first(s) for s in names}
    out = []
    while True:
        buckets = {}
        for s in names:
            buckets.setdefault(group[s], []).append(s)
        if out and len(buckets) == len(out[-1]):
            return out
        out.append([tuple(b) for b in buckets.values()])
        idx = {s: i for i, b in enumerate(out[-1]) for s in b}
        group = {s: (idx[s], *(idx[d.moves[s, c]] for c in d.alphabet)) for s in names}


def size(d):
    return len(rounds(d)[-1])


def nfa_size(m):
    return size(subset(m)[1])


def swap(d):
    d = total(d)
    return DFA(d.start, set(states_of(d)) - d.finals, d.moves, d.alphabet)


def product(a, b, keep):
    a, b = total(a), total(b)
    order, moves = [(a.start, b.start)], {}
    for p, q in order:
        for c in a.alphabet:
            t = (a.moves[p, c], b.moves[q, c])
            moves[(p, q), c] = t
            if t not in order:
                order.append(t)
    return order, DFA(order[0], {(p, q) for p, q in order if keep(p in a.finals, q in b.finals)}, moves, a.alphabet)


def separate(d, p, q):
    """Shortest string that exactly one of p, q accepts, or None."""
    d = total(d)
    seen, todo = {(p, q)}, [((p, q), "")]
    for (x, y), w in todo:
        if (x in d.finals) != (y in d.finals):
            return w
        for c in d.alphabet:
            t = (d.moves[x, c], d.moves[y, c])
            if t not in seen:
                seen.add(t)
                todo.append((t, w + c))
    return None


def same_words(alphabet, f, g, upto=9):
    """The first string on which f and g disagree, or None."""
    return next((w for w in words(alphabet, upto) if bool(f(w)) != bool(g(w))), None)


# ── Machines with output ──────────────────────────────────────────────

def mealy_run(m, s, w):
    """m: {(state, symbol): (next, output)}"""
    out = ""
    for c in w:
        s, o = m[s, c]
        out += o
    return s, out


def moore_run(m, lamp, s, w):
    out = lamp[s]
    for c in w:
        s = m[s, c]
        out += lamp[s]
    return s, out
