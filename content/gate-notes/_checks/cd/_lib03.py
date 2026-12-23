"""Tools of chapter 3: languages listed quickly, meanings of trees, tables of operators, left recursion and its repair.

The figures do the same in TypeScript (client/src/motion/compiler/repair); tests/compiler-repair.test.js compares the two."""
import json
import os
from fractions import Fraction

from cdlib import ROOT, Grammar

DIR = "03-grammars-for-parsing"
with open(os.path.join(ROOT, "content/gate-notes/cd", DIR, "practice.json"), encoding="utf-8") as _f:
    PRACTICE = {q["id"][-6:]: q for q in json.load(_f)}


def G(*lines):
    return Grammar(*lines)


def figure(name, k=0):
    """The grammar that the figure cd-03-<name> draws (its k-th)."""
    with open(os.path.join(ROOT, f"content/gate-notes/cd/machines/cd-03-{name}.json"), encoding="utf-8") as f:
        d = json.load(f)["data"]
    if "grammars" in d:
        return Grammar(*d["grammars"][k]["rules"])
    if "stages" in d:
        rules = {}
        for stage in d["stages"]:
            rules.update({line.split("→")[0].strip(): line for line in stage["rules"]})
        return Grammar(*rules.values())
    return Grammar(*d[("left", "right")[k]]["rules"])


def tables(name):
    with open(os.path.join(ROOT, f"content/gate-notes/cd/machines/cd-03-{name}.json"), encoding="utf-8") as f:
        d = json.load(f)["data"]
    return [t["table"] for t in d["tables"]], d["tries"] if "tries" in d else []


# ------------------------------------------------------------ strings

def L(g, n=7):
    """Every string of at most n tokens (joined by spaces), by growing the sets of all variables together."""
    least = {v: n + 1 for v in g.vars}
    for _ in g.vars:
        for v, right in g.rules:
            least[v] = min(least[v], sum(least.get(s, 1) for s in right))
    has = {v: set() for v in g.vars}
    while True:
        before = sum(map(len, has.values()))
        for v, right in g.rules:
            part, rest = {()}, sum(least.get(s, 1) for s in right)
            for s in right:
                rest -= least.get(s, 1)
                room = n - rest
                part = {p + w for p in part for w in (has[s] if s in has else ((s,),)) if len(p) + len(w) <= room}
            has[v] |= part
        if sum(map(len, has.values())) == before:
            return {" ".join(w) for w in has[g.start]}


def trees(g, w, most=50):
    """At most `most` parse trees of a string. Remembers every piece, so long expressions stay quick; a grammar with a loop goes to cdlib."""
    word, memo = tuple(w.split()), {}

    class Loop(Exception):
        pass

    def of(s, i, j):
        if s not in g._first:
            return [s] if j == i + 1 and word[i] == s else []
        key = (s, i, j)
        if key not in memo:
            memo[key] = None
            memo[key] = [(s, *kids) for a, right in g.rules if a == s for kids in split(right, i, j)][:most]
        if memo[key] is None:
            raise Loop
        return memo[key]

    def split(right, i, j):
        if not right:
            return [()] if i == j else []
        if len(right) > 1 and right[-1] not in g._first and (i == j or word[j - 1] != right[-1]):
            return []
        if right[0] not in g._first:
            return [(right[0], *t) for t in split(right[1:], i + 1, j)] if i < j and word[i] == right[0] else []
        out = []
        for k in range(i, j + 1) if len(right) > 1 else [j]:
            rest = split(right[1:], k, j)
            if rest:
                out += [(h, *t) for h in of(right[0], i, k) for t in rest]
        return out[:most]

    try:
        return of(g.start, 0, len(word))
    except Loop:
        return g.trees(word, most)


size = lambda w: len(w.split())
T = lambda g, w, most=50: len(trees(g, w, most))
same = lambda a, b, n=7: L(a, n) == L(b, n)
one_tree = lambda g, n=7: all(T(g, w, 2) == 1 for w in L(g, n))


def witness(g, n=7):
    """The shortest strings with two parse trees, as a set (empty when there is none up to n tokens)."""
    two = [w for w in L(g, n) if T(g, w, 2) > 1]
    return {w for w in two if size(w) == min(map(size, two))}


# ------------------------------------------------------------ meanings

def meaning(t):
    """A parse tree of an expression as nested tuples, brackets and single steps left out."""
    if isinstance(t, str):
        return t
    kids = t[1:]
    if len(kids) == 1:
        return meaning(kids[0])
    if kids[0] == "(" and kids[-1] == ")":
        return meaning((t[0], *kids[1:-1]))
    return tuple(meaning(k) for k in kids)


def means(g, w):
    """The meanings of all trees of a string."""
    return {meaning(t) for t in trees(g, w)}


def written(e):
    return e if isinstance(e, str) else "(" + " ".join(map(written, e)) + ")"


def value(e):
    if isinstance(e, str):
        return Fraction(e)
    a, op, b = e
    a, b = value(a), value(b)
    return {"+": lambda: a + b, "-": lambda: a - b, "*": lambda: a * b, "/": lambda: a / b, "^": lambda: a ** int(b)}[op]()


def table(*levels):
    """('* / left', '+ - left'), strongest first, as operator -> (strength, side)."""
    out = {}
    for k, line in enumerate(levels):
        *ops, side = line.split()
        assert side in ("left", "right")
        out.update({op: (len(levels) - k, side) for op in ops})
    return out


def top_down(text, *levels):
    """Method 1: find the operator that is done last, and split there."""
    t, toks = table(*levels), text.split() if isinstance(text, str) else text
    if len(toks) == 1:
        return toks[0]
    depth, seen = 0, []
    for i, s in enumerate(toks):
        depth += (s == "(") - (s == ")")
        if not depth and s in t:
            seen.append((t[s][0], i))
    if not seen:
        assert toks[0] == "(" and toks[-1] == ")"
        return top_down(toks[1:-1], *levels)
    weak = min(p for p, _ in seen)
    at = [i for p, i in seen if p == weak]
    k = at[-1] if t[toks[at[0]]][1] == "left" else at[0]
    return (top_down(toks[:k], *levels), toks[k], top_down(toks[k + 1:], *levels))


def by_levels(text, *levels):
    """Method 2: rewrite the line level by level, strongest first, brackets before everything."""
    toks = text.split() if isinstance(text, str) else list(text)
    while "(" in toks:
        b = toks.index(")")
        a = max(i for i in range(b) if toks[i] == "(")
        toks[a:b + 1] = [by_levels(toks[a + 1:b], *levels)]
    for line in levels:
        *ops, side = line.split()
        while True:
            at = [i for i, s in enumerate(toks) if isinstance(s, str) and s in ops]
            if not at:
                break
            k = at[0] if side == "left" else at[-1]
            toks[k - 1:k + 2] = [(toks[k - 1], toks[k], toks[k + 1])]
    assert len(toks) == 1
    return toks[0]


def expr(text, *levels):
    a, b = top_down(text, *levels), by_levels(text, *levels)
    assert a == b, (text, levels, a, b)
    return a


def redundant(text, *levels):
    """The pairs that can be taken away one after the other without changing the tree, as positions of '('."""
    toks, out, k = text.split(), [], 0
    pairs, stack = [], []
    for i, s in enumerate(toks):
        if s == "(":
            stack.append(i)
        if s == ")":
            pairs.append((stack.pop(), i))
    goal, gone = expr(text, *levels), set()
    for a, b in pairs:
        left = [s for i, s in enumerate(toks) if i not in gone | {a, b}]
        if expr(" ".join(left), *levels) == goal:
            gone |= {a, b}
            out.append(a)
    return sorted(out), " ".join(s for i, s in enumerate(toks) if i not in gone)


# ------------------------------------------------------------ left recursion

def arrows(g):
    """variable -> variables that can stand first in one step, looking behind what can vanish."""
    out = {v: set() for v in g.vars}
    for v, right in g.rules:
        for s in right:
            if s in out:
                out[v].add(s)
            if s not in g.nullable:
                break
    return out


def left_recursive(g):
    """All variables that can stand first in themselves."""
    step = arrows(g)
    found = set()
    for v in g.vars:
        seen, todo = set(), list(step[v])
        while todo:
            x = todo.pop()
            if x not in seen:
                seen.add(x)
                todo += step[x]
        if v in seen:
            found.add(v)
    return found


def common_start(g):
    """Variables with two rules that begin with the same symbol."""
    firsts = [(v, r[0]) for v, r in g.rules if r]
    return {v for v, s in firsts if firsts.count((v, s)) > 1}


def show(g):
    return ", ".join(f"{v} → " + " | ".join(" ".join(r) or "ε" for a, r in g.rules if a == v) for v in g.vars)


def options(q):
    """The grammars of the options of a practice question."""
    import re
    return {o["l"]: Grammar(*re.findall(r"`([^`]*→[^`]*)`", o["t"])) for o in PRACTICE[q]["options"]}


def given(q):
    import re
    return Grammar(*re.search(r"```\n(.*?)\n```", PRACTICE[q]["text"], re.S)[1].split("\n"))
