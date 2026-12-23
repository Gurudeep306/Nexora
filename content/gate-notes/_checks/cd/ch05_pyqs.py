"""The keys of the chapter's 15 past questions, each worked out from the words of the question."""
import itertools
import json
import os

from _lib05 import (ROOT, Grammar, bad_rule, bad_sets, handles, is_operator, kinds, lines, on, printed, size, stacks, strings, the_tree, viable)

KEYS = {}
with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
    BANK = {q["id"]: q for q in json.load(f)["questions"]}


def key(qid, value):
    """The bank's key is the value found here."""
    got = str(BANK[qid]["answer"])
    if BANK[qid]["type"] == "NAT":
        low, high = (got.split(" to ") * 2)[:2]
        assert float(low) <= value <= float(high), (qid, got, value)
    else:
        assert got == value, (qid, got, value)
    KEYS[qid] = value


# ------------------------------------------------------------------------------ handles
g = Grammar("E -> E + n | E x n | n")
assert [" ".join(h[0]) for h in handles(the_tree(g, "n + n x n"))] == ["n", "E + n", "E x n"]
key("cse-2005-cs-59", "D")

# A handle: the rule of the next reduction, and its place. Only (D) names both for the next step.
opts = {o["l"]: o["t"] for o in BANK["cse-2008-cs-11"]["options"]}
assert [k for k, t in opts.items() if "is the production" in t and "next step" in t and "position" in t] == ["D"]
key("cse-2008-cs-11", "D")

# ---------------------------------------------------------------------------- reductions
g = Grammar("S -> a S B | d", "B -> b")
key("cse-2020-cs-24", size(the_tree(g, "aaadbbb")))

# No ε, no right side of one symbol: the largest tree over n leaves, over all shapes with 2, 3 or 4 children.
most = {1: 0}
for n in range(2, 13):
    best = 0
    for k in range(2, 5):
        for cut in itertools.combinations(range(1, n), k - 1):
            parts = [b - a for a, b in zip((0, *cut), (*cut, n))]
            best = max(best, 1 + sum(most[p] for p in parts))
    most[n] = best
    assert best == n - 1
key("cse-2013-cs-9", "B")

# ------------------------------------------------------------------ derivation and parsers
for rules, word in [(("S -> A B", "A -> a", "B -> b c"), "abc"), (("E -> E + T | T", "T -> T * n | n"), "n + n * n")]:
    g = Grammar(*rules)
    t = the_tree(g, word)
    run = [s + r for s, r, _ in g.lr_parse(lines(t)[-1])]
    run = [tuple(x for x in r if x != "$") for r in run]
    seen = [r for i, r in enumerate(run) if not i or r != run[i - 1]]
    assert seen == lines(t)[::-1] != lines(t, last=False)[::-1]
key("cse-2019-cs-3", "D")
key("cse-2024-1-cs-16", "A;D")  # by the same run: these two start from the tokens, the other two from S

# ---------------------------------------------------------------------- viable prefixes
g = Grammar("S -> a S b | c")
seen = {s for word in strings(g, 7) for t in g.trees(word) for s in stacks(t)}
assert all(s[:k] in seen for s in seen for k in range(len(s) + 1))  # the whole stack, and each start of it
assert seen == viable(g, 7)
key("cse-2015-1-cs-13", "C")

# ---------------------------------------------------------------------- items of a goto
g = Grammar("S -> < L > | id", "L -> L , S | S")
key("cse-2019-cs-43", len(g.goto(g.states()[0], "<")))
g = Grammar("S -> S # c S | S S | S @ | < S > | a | b | c")
key("cse-2021-2-cs-51", len(g.goto(g.goto(g.states()[0], "<"), "<")))
g = Grammar("S -> S + R | R", "R -> R * P | P", "P -> ( S ) | id")
given = g.closure([g.item("S' -> S ."), g.item("S -> S . + R")])
key("cse-2022-cs-19", len(g.goto(given, "+")))
g = Grammar("S -> S S | A a | b A c | B c | b B a", "A -> d #", "B -> @")
key("cse-2024-2-cs-55", len(g.goto(g.states()[0], "S")))

g = Grammar("S -> S * E | E", "E -> F + E | F", "F -> id")
three = [g.item("S -> S * . E"), g.item("E -> F . + E"), g.item("E -> F + . E")]
assert not [p for p in itertools.combinations(three, 2) for s in g.states() if set(p) <= s]
assert all(any(i in s for s in g.states()) for i in three)
key("cse-2006-cs-7", "D")

# --------------------------------------------------------------------------- conflicts
two = printed("S -> L . > R", "Q -> R .")
assert len(on(two, "<")) == 1
assert kinds(two, "<>") == {"SR"}  # on the other token, which is not asked
key("cse-2014-1-cs-34", "D")

g = Grammar("S -> A C B", "A -> a A | ε", "C -> c C | ε", "B -> b B | b")
assert bad_sets(g) == (5, 5) and bad_sets(g, "RR") == (0, 0)  # as sets and as cells
key("cse-2026-2-cs-31", "D")

# ------------------------------------------------------------------- operator grammar
g = Grammar("P -> Q R | Q s R | ε | Q t R r", "Q -> s", "R -> r")
assert [bad_rule(g, r) for r in g.rules if r[0] == "P"] == [True, False, True, False] and not is_operator(g)
key("cse-2004-cs-8", "B")

if __name__ == "__main__":
    assert len(KEYS) == 15
    print("15 past questions agree with their keys")
