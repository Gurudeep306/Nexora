"""Shared by the chapter 6 checks (SLR, LALR, CLR): the named grammars, readers of the tables, small random grammars, and Yacc."""
import itertools
import json
import os
import random

from cdlib import END, ROOT
from cdlib import Grammar as Plain

ALL = ("ll1", "lr0", "slr", "lalr", "lr1")
base = {"slr": "lr0"}


class Grammar(Plain):
    """Remembers its tables: the checks ask for the same ones many times."""

    def _kept(self, name, *args):
        kept = self.__dict__.setdefault("_memory", {})
        if (name, args) not in kept:
            kept[name, args] = getattr(super(), name)(*args)
        return kept[name, args]

    def states(self, method="lr0"):
        return self._kept("states", method)

    def conflicts(self, method):
        return self._kept("conflicts", method)

    def two_trees(self, longest):
        return self._kept("two_trees", longest)


# The grammars of the lessons, by the name used in the checks.
BRACKETS = Grammar("S -> ( S ) | a")
SUMR = Grammar("E -> T + E | T", "T -> id")
SUML = Grammar("E -> E + T | T", "T -> id")
LVAL = Grammar("S -> L = R | R", "L -> * R | id", "R -> L")
EPS = Grammar("S -> A a A b | B b B a", "A -> ε", "B -> ε")
PAIRS0 = Grammar("S -> a S b | ε")
PAIRS = Grammar("S -> a S b | c")
CC = Grammar("S -> C C", "C -> c C | d")
CROSS = Grammar("S -> a A d | b B d | a B e | b A e", "A -> c", "B -> c")
ELSE = Grammar("S -> i S e S | i S | a")
EXPR = Grammar("E -> E + T | T", "T -> T * F | F", "F -> ( E ) | id")
AMB = Grammar("E -> E + E | E * E | id")
LISTL, LISTR = Grammar("S -> S a | b"), Grammar("S -> a S | b")
LL_ONLY = Grammar("S -> ( X | E ] | F )", "X -> E ) | F ]", "E -> A", "F -> A", "A -> ε")


def place(g):
    """The set of methods that accept the grammar."""
    return {m for m in ALL if g.is_a(m)}


def sizes(g):
    """States of SLR(1), LALR(1) and CLR(1)."""
    return tuple(len(g.states(m)) for m in ("lr0", "lalr", "lr1"))


def core(state):
    return frozenset((n, d) for n, d, *_ in state)


def after(g, stack, method="lr0"):
    """The state with these symbols on the stack."""
    s = g.states("lr1" if method == "lalr" else base.get(method, method))[0]
    for x in stack.split():
        s = g.goto(s, x)
    if method == "lalr":
        s = next(t for t in g.states("lalr") if core(t) == core(s))
    return s


def looks(g, state, item):
    """The lookaheads of one item in a state of LR(1) items."""
    n, d = g.item(item)
    return {t for k, e, t in state if (k, e) == (n, d)}


def finished(g, state):
    return {n for n, d, *_ in state if n and d == len(g.rules[n - 1][1])}


def reduces(g, method):
    """All reduce entries: (core of the state, token, rule)."""
    return {(core(s), t, a) for s in g.states(base.get(method, method)) for t, acts in g.actions(s, method).items() for a in acts if isinstance(a, int)}


def shifts(g, method):
    return {(core(s), t) for s in g.states(base.get(method, method)) for t, acts in g.actions(s, method).items() if "shift" in acts}


def kinds(g, method):
    return {k for *_, k, _ in g.conflicts(method)}


def run(g, word, method):
    """The list of actions for a word given as 'a b c'."""
    return [a for *_, a in g.lr_parse(word.split(), method)]


def yacc(word, rank=None, right=(), prefer="shift"):
    """Value of 'n op n op …' under E → E + E | E * E | number, run on the stack like the parser. rank: {'+': 1, '*': 2} or None."""
    stack, rest = [], word.split() + [END]
    while True:
        t = rest[0]
        ready = len(stack) >= 3
        if stack and stack[-1] not in ("+", "*"):
            if t == END:
                if not ready:
                    return stack[0]
                go = "reduce"
            elif not ready:
                go = "shift"
            elif rank is None or rank.get(t) is None:
                go = prefer
            else:
                a, b = rank[stack[-2]], rank[t]
                go = "reduce" if a > b or (a == b and t not in right) else "shift"
        else:
            go = "shift"
        if go == "shift":
            rest.pop(0)
            stack.append(int(t) if t.isdigit() else t)
        else:
            b, op, a = stack.pop(), stack.pop(), stack.pop()
            stack.append(a + b if op == "+" else a * b)


def useful(g):
    """Every variable makes a string and is reachable, and no variable makes itself."""
    makes, changed = set(), True
    while changed:
        new = {a for a, r in g.rules if all(s in makes or s not in g.vars for s in r)}
        changed, makes = new != makes, new
    seen, todo = {g.start}, [g.start]
    while todo:
        a = todo.pop()
        for b in {s for l, r in g.rules if l == a for s in r if s in g.vars} - seen:
            seen.add(b)
            todo.append(b)
    unit = {(a, s) for a, r in g.rules for i, s in enumerate(r) if s in g.vars and all(t in g.nullable for t in r[:i] + r[i + 1:])}
    for _ in g.vars:
        unit |= {(a, d) for a, b in unit for c, d in unit if b == c}
    return makes == seen == set(g.vars) and not any(a == b for a, b in unit)


def random_grammars(count, seed=6):
    """Small useful grammars with at most three variables, always the same ones."""
    r, out = random.Random(seed), []
    while len(out) < count:
        vs = "SAB"[: r.randint(1, 3)]
        g = Grammar(*(f"{v} -> " + " | ".join(" ".join(r.choice(vs + "abcab") for _ in range(r.choice((0, 1, 1, 2, 2, 3)))) or "ε" for _ in range(r.randint(1, 3))) for v in vs))
        if g.terminals and useful(g):
            out.append(g)
    return out


def practice():
    with open(os.path.join(ROOT, "content/gate-notes/cd/06-lr-parsers/practice.json"), encoding="utf-8") as f:
        d = json.load(f)
    return {q["id"][-6:]: q for q in (d if isinstance(d, list) else d["questions"])}


def bank():
    with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
        return {q["id"]: q for q in json.load(f)["questions"]}


def strings(g, longest):
    return (w for n in range(longest + 1) for w in itertools.product(g.terminals, repeat=n))
