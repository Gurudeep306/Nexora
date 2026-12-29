"""Second engine for the live logic figures (docs/ui/logic-figures.md). Reads cases as JSON on stdin and answers
them with logiclib.py and predlib.py, which share no code with the figures. Run by tests/logic-figures.test.js."""
import itertools
import json
import sys

import logiclib as L
import predlib as P

SIGNS = {"not": "¬", "and": "∧", "or": "∨", "imp": "→", "iff": "↔", "xor": "⊕"}


def world(case):
    """A board: the meaning of every word is read off the pieces again, straight from the figure's short text."""
    men = []
    for t in case["pieces"]:
        name, size, colour, shape, at = t.split()
        men.append((name, size, colour, shape, *map(int, at.split(","))))
    dom = [m[0] for m in men]
    one = {}
    for word, i in (("big", 1), ("small", 1), ("red", 2), ("blue", 2), ("white", 2), ("cube", 3), ("ball", 3), ("cone", 3)):
        one[word.capitalize()] = {(m[0],) for m in men if m[i] == word}
    pairs = list(itertools.product(men, men))
    two = {
        "LeftOf": {(a[0], b[0]) for a, b in pairs if a[4] < b[4]}, "RightOf": {(a[0], b[0]) for a, b in pairs if a[4] > b[4]},
        "Behind": {(a[0], b[0]) for a, b in pairs if a[5] > b[5]}, "InFront": {(a[0], b[0]) for a, b in pairs if a[5] < b[5]},
        "Bigger": {(a[0], b[0]) for a, b in pairs if (a[1], b[1]) == ("big", "small")},
        "R": {tuple(l.split(">")) for l in case.get("links", [])},
    }
    return [P.holds(s, dom, {**one, **two}) for s in case["says"]]


def reach(kit):
    """How many of the 16 functions of p and q a kit reaches: a plain closure over truth tables."""
    pq = list(itertools.product((True, False), repeat=2))
    have = {tuple(p for p, _ in pq), tuple(q for _, q in pq)}
    fns = {
        "and": lambda a, b: a and b, "or": lambda a, b: a or b, "imp": lambda a, b: b or not a, "iff": lambda a, b: a == b,
        "xor": lambda a, b: a != b, "nand": lambda a, b: not (a and b), "nor": lambda a, b: not (a or b),
    }
    while True:
        new = set(have)
        for k in kit:
            if k in "TF":
                new.add((k == "T",) * 4)
            elif k == "not":
                new |= {tuple(not x for x in a) for a in have}
            else:
                new |= {tuple(fns[k](x, y) for x, y in zip(a, b)) for a in have for b in have}
        if new == have:
            return len(have)
        have = new


def answer(case):
    kind = case["kind"]
    if kind == "table":
        return [bool(x) for x in L.table(case["text"], case["vars"])]
    if kind == "argue":
        return L.valid_argument(case["premises"], case["then"])[0]
    if kind == "clauses":
        return not L.is_sat(" ∧ ".join(f"({c})" for c in case["clauses"]))
    if kind == "kit":
        return reach(case["kit"])
    if kind == "world":
        return world(case)
    raise ValueError(kind)


print(json.dumps([answer(c) for c in json.load(sys.stdin)]))
