"""Chapter 3: every practice answer worked out from the question, with its machine read from the printed table."""
from itertools import combinations, product
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toclib import EPS, Fsm, agree, equal, practice, product_of, smallest, witness, words

B, AB = "01", "ab"
P = {k[-6:]: v for k, v in practice("03-nfa-and-minimisation").items()}
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
opts = lambda k: {o["l"]: o["t"] for o in P[k]["options"]}
code = lambda k: {l: t.strip("`") for l, t in opts(k).items()}
got = {}


def table(k):
    """The table printed in a question: ({state: {column: [targets]}}, start, accepting states)."""
    lines = [l for l in P[k]["text"].split("\n") if l.startswith("|")]
    cells = [[c.strip().strip("$") for c in l.strip("|").split("|")] for l in lines]
    rows, start, accept = {}, None, set()
    for first, *rest in cells[2:]:
        q = re.sub(r"→|\*\*|\(accepts\)|\$", "", first).strip()
        start = q if start is None or "→" in first else start
        accept |= {q} if "**" in first else set()  # accepting states are printed in bold
        rows[q] = {c: [] if t == "–" else [x.strip().strip("$") for x in t.split(",")] for c, t in zip(cells[0][1:], rest)}
    return rows, start, accept


def machine(k, accept=None):
    rows, start, acc = table(k)
    return Fsm([c for c in next(iter(rows.values())) if c != "ε"], start, accept or acc, {q: {(EPS if c == "ε" else c): t for c, t in r.items()} for q, r in rows.items()})


only = lambda k, value: next(l for l, t in opts(k).items() if t == value)
as_set = lambda qs: "$\\{" + ", ".join(sorted(qs)) + "\\}$"


def needs(pairs, rule):
    """A fooling set: x + y is in the language for every pair, and mixing two pairs leaves it. Any NFA then has at least that many states."""
    assert all(rule(x + y) for x, y in pairs)
    assert all(not (rule(x + v) and rule(u + y)) for (x, y), (u, v) in combinations(pairs, 2))
    return len(pairs)


# ── Lesson 1 ──
got["01-q01"] = only("01-q01", as_set(machine("01-q01", {"r"}).run("abab")))
fourth = lambda w: len(w) >= 4 and w[-4] == "1"
guess = Fsm(B, 0, {4}, {0: {"0": [0], "1": [0, 1]}, **{i: {c: [i + 1] for c in B} for i in (1, 2, 3)}})
agree(guess, fourth)
got["01-q02"] = needs([("1000"[:i], "1000"[i:]) for i in range(5)], fourth) if len(guess.states()) == 5 else None
m = machine("01-q03")
says = {"A": lambda w: w[:1] == "a" and w[-1:] == "b", "B": lambda w: "ab" in w, "C": lambda w: w[-1:] == "b", "D": lambda w: w.startswith("ab")}
got["01-q03"] = "".join(l for l, rule in says.items() if equal(m, smallest(AB, rule)))
got["01-q04"] = len(witness(smallest(AB, says["A"]), machine("01-q04")))


def swapped(m):
    return Fsm(m.alphabet, m.start, m.states() - m.accept, m.delta)


random.seed(3)
true = dict.fromkeys("ABCD", True)
for _ in range(400):
    n = random.randint(1, 3)
    m = Fsm(AB, 0, {q for q in range(n) if random.random() < 0.5}, {q: {c: [t for t in range(n) if random.random() < 0.5] for c in AB} for q in range(n)})
    d = m.determinised()
    s, everything = swapped(m), Fsm(AB, 0, {0}, {0: {c: [0] for c in AB}})
    true["A"] &= equal(swapped(d), m.complement())
    true["B"] &= witness(m, s, lambda x, y: not x and not y) is None
    true["C"] &= witness(m, s, lambda x, y: x and y) is None
    if all(m.delta[q][c] for q in range(n) for c in AB):
        true["D"] &= equal(Fsm(AB, 0, range(n), m.delta), everything)
got["01-q05"] = [l for l, v in true.items() if v]
m = machine("01-q06")
assert len(m.accept) == 2
got["01-q06"] = 8 - m.count(3)
w = re.search(r"`([01]+)`", P["01-q07"]["text"]).group(1)
subs = {w[i:j] for i in range(len(w) + 1) for j in range(i, len(w) + 1)}
path = Fsm(B, 0, range(len(w) + 1), {0: {c: [i + 1 for i, x in enumerate(w) if x == c] for c in B}, **{i: {w[i]: [i + 1]} for i in range(1, len(w))}})
agree(path, lambda s: s in subs)
got["01-q07"] = needs([(w[:i], w[i:]) for i in range(len(w) + 1)], lambda s: s in subs)
assert got["01-q07"] == len(path.states())

# ── Lesson 2 ──
free = Fsm("a", "t", set(), {"p": {EPS: ["q"]}, "q": {EPS: ["r", "s"]}, "t": {EPS: ["q"]}})
got["02-q01"] = len(free.closure({"t"}))
got["02-q02"] = next(l for l, t in opts("02-q02").items() if set(re.findall(r"q_\d", t)) == set(machine("02-q02", {"q_0"}).run("ab")))
rings = Fsm("a", "s", {"x", "u"}, {"s": {EPS: ["x", "u"]}, "x": {"a": ["y"]}, "y": {"a": ["x"]}, "u": {"a": ["v"]}, "v": {"a": ["w"]}, "w": {"a": ["u"]}})
got["02-q03"] = sum(not rings.accepts("a" * n) for n in range(13))
m = Fsm(AB, "p", {"q"}, {"p": {"b": ["p"], EPS: ["q"]}, "q": {"a": ["q"]}})
says = {"A": lambda w: "ba" in w, "B": lambda w: "ab" in w, "C": lambda w: w[-1:] == "b", "D": lambda w: "b" in w}
got["02-q04"] = "".join(l for l, rule in says.items() if equal(m.complement(), smallest(AB, rule)))
quick = Fsm(AB, "p", {"p", "q"}, {"p": {"b": ["p"], "a": ["q"]}, "q": {EPS: ["p"]}})
star = Fsm(AB, "S", {"S", "q"}, {"S": {EPS: ["p"]}, **quick.delta})
agree(star, lambda w: re.fullmatch(r"(b*a)*", w) is not None)
got["02-q05"] = "".join(l for l, w in code("02-q05").items() if quick.accepts(w) and not star.accepts(w))
got["02-q06"] = 3 * 1  # one arrow for each accepting state of the first machine, checked on machines in ch03_lessons.py
m = Fsm(AB, "p", {"r"}, {"p": {EPS: ["q"]}, "q": {"a": ["r"]}, "r": {EPS: ["p"]}})
got["02-q07"] = only("02-q07", as_set(m.step(m.closure({"p"}), "a")))
m = Fsm(AB, 1, {3}, {1: {EPS: [2]}, 2: {EPS: [3]}, 4: {EPS: [2]}})
got["02-q08"] = sum(3 in m.closure({q}) for q in range(1, 6))

# ── Lesson 3 ──
got["03-q01"] = len(machine("03-q01").determinised().delta)
m = Fsm(AB, "p", {"r"}, {"p": {EPS: ["q"]}, "q": {EPS: ["r"]}})
got["03-q02"] = only("03-q02", as_set(m.determinised().start) + (", and it accepts" if m.accepts("") else ", and it does not accept"))
got["03-q03"] = size(B, lambda w: len(w) >= 4 and w[-4] == "0")
got["03-q04"] = size(B, lambda w: len(w) >= 2 and w[-1] == w[-2])
sizes = set()
while not {1, 9, 16} <= sizes:
    d = {q: {c: [t for t in range(4) if random.random() < 0.4] for c in "abc"} for q in range(4)}
    sizes.add(Fsm("abc", 0, {q for q in range(4) if random.random() < 0.5}, d).size())
assert max(sizes) <= 16
got["03-q05"] = [l for l, t in opts("03-q05").items() if int(t) in sizes]
short = lambda w: len(w) <= 4  # smallest NFA 5, minimal DFA 6
assert needs([("a" * i, "a" * (4 - i)) for i in range(5)], short) == 5 and size(AB, short) == 6
last = lambda w: len(w) >= 4 and w[-4] == "a"  # smallest NFA 5, minimal DFA 16
assert needs([("abbb"[:i], "abbb"[i:]) for i in range(5)], last) == 5 and size(AB, last) == 16
got["03-q06"] = "B"  # 6 beats C and 16 beats D; a DFA with fewer than 5 states would be a smaller NFA, so A is weaker than B
got["03-q07"] = size(B, lambda w: w[::-1][2:3] == "1")
assert size(B, lambda w: w[2:3] == "1") == 5
for _ in range(100):  # a new start with ε-arrows to all old rings gives the reverse
    d = {q: {c: random.randrange(4) for c in AB} for q in range(4)}
    acc = {q for q in range(4) if random.random() < 0.5}
    back = {q: {c: [p for p in d if d[p][c] == q] for c in AB} for q in d}
    m, r = Fsm(AB, 0, acc, {q: {c: [t] for c, t in row.items()} for q, row in d.items()}), Fsm(AB, "S", {0}, {"S": {EPS: list(acc)}, **back})
    assert all(m.accepts(w) == r.accepts(w[::-1]) for w in words(AB, 5))
got["03-q08"] = "B"

# ── Lesson 4 ──
even, some = smallest(AB, lambda w: w.count("a") % 2 == 0), smallest(AB, lambda w: "a" in w)
got["04-q01"] = len(product_of(even, some, lambda x, y: x and y).delta)
ring = [f"({q}, {r})" for q, r in product("AB", "XY") if r == "Y" and q != "B"]
got["04-q02"] = only("04-q02", " and ".join(ring))
got["04-q03"] = size(AB, lambda w: w != "ab")
m = Fsm(AB, "p", {"r"}, {"p": {"a": ["q"]}, "q": {"b": ["r"]}})
got["04-q04"] = [l for l, w in code("04-q04").items() if not m.accepts(w) and not swapped(m).accepts(w)]
sets = [frozenset(x) for n in range(4) for x in combinations(range(3), n)]
tests = {"A": lambda x, y: not x & y, "B": lambda x, y: not x - y, "C": lambda x, y: not y - x, "D": lambda x, y: not x | y}
got["04-q05"] = "".join(l for l, t in tests.items() if all(t(x, y) == (x <= y) for x in sets for y in sets))
got["04-q06"] = len(witness(smallest(AB, lambda w: "aa" in w), smallest(AB, lambda w: w.count("a") % 2 == 0 or w[-1:] == "b"), lambda x, y: x and not y))
ring = lambda n: Fsm("a", 0, {0}, {i: {"a": [(i + 1) % n]} for i in range(n)})
got["04-q07"] = len(witness(ring(2), ring(3)))
tests = {"B": lambda x, y: not (x - y) | (y - x), "D": lambda x, y: not x - y}
assert not equal(ring(2), smallest("a", lambda w: len(w) % 2 == 1)) and smallest("a", lambda w: len(w) % 2 == 1).size() == 2  # A
got["04-q08"] = sorted([l for l, t in tests.items() if all(t(x, y) == (x == y) for x in sets for y in sets)] + ["C"])  # C: no difference in any reachable pair

# ── Lesson 5 ──
got["05-q01"] = machine("05-q01").size()


def apart(m, p, q):
    return witness(Fsm(m.alphabet, p, m.accept, m.delta), Fsm(m.alphabet, q, m.accept, m.delta))


m = machine("05-q02")
got["05-q02"] = "".join(l for l, t in opts("05-q02").items() if apart(m, *t.split(" and ")) is None)
got["05-q03"] = len(apart(machine("05-q03"), "A", "B"))
m = Fsm("a", 0, {1, 5}, {i: {"a": [(i + 1) % 8]} for i in range(8)})
got["05-q04"] = [l for l, t in opts("05-q04").items() if apart(m, *map(int, t.split(" and "))) is None]
grown = set()
while len(grown) < 2:  # random 6-state languages without ε, and one that is certain to grow
    m = Fsm(AB, 0, {q for q in range(1, 6) if random.random() < 0.5}, {q: {c: [random.randrange(6)] for c in AB} for q in range(6)})
    if m.size() == 6:
        plus = Fsm(AB, "S", m.accept | {"S"}, {"S": m.delta[0], **m.delta})
        grown.add(plus.size())
assert grown <= {6, 7}
assert size("a", lambda w: len(w) % 6 == 1, look=8, verify=30) == 6 and size("a", lambda w: len(w) % 6 == 1 or not w, look=8, verify=30) == 7
got["05-q05"] = max(grown)
unary = set()
for back in range(3):
    for acc in product([0, 1], repeat=3):
        m = Fsm("a", 0, {q for q in range(3) if acc[q]}, {0: {"a": [1]}, 1: {"a": [2]}, 2: {"a": [back]}})
        if m.size() == 3:
            unary.add(tuple(m.accepts("a" * n) for n in range(12)))
got["05-q06"] = len(unary)


def smallest_writer(k):
    rows = {q: {c: t[0].split("/") for c, t in r.items()} for q, r in table(k)[0].items()}
    group = {q: tuple(t[1] for t in r.values()) for q, r in rows.items()}
    while True:
        new = {q: (group[q], *(group[t[0]] for t in r.values())) for q, r in rows.items()}
        if len(set(new.values())) == len(set(group.values())):
            return len(set(new.values()))
        group = new


got["05-q07"] = smallest_writer("05-q07")
got["05-q08"] = sum((p < 2) != (q < 2) for p, q in combinations(range(7), 2))
group = {q: q for q in "ABCDEFGH"}
for p, q in ("AB", "AC", "BC", "DE"):
    group = {s: group[p] if g == group[q] else g for s, g in group.items()}
got["05-q09"] = len(set(group.values()))
possible = set()  # minimal sizes of random 6-state writers with 4 output rows, no equal rows, all reachable
for _ in range(200000):
    outs = random.sample(["00", "01", "10", "11"] + random.choices(["00", "01", "10", "11"], k=2), 6)
    rows = [((random.randrange(6), o[0]), (random.randrange(6), o[1])) for o in outs]
    reach = [0]
    for q in reach:
        reach += [t for t, _ in rows[q] if t not in reach]
    if len(set(rows)) < 6 or len(reach) < 6:
        continue
    g = outs
    while True:
        new = [(g[q], *(g[t] for t, _ in rows[q])) for q in range(6)]
        if len(set(new)) == len(set(g)):
            break
        g = new
    possible.add(len(set(g)))
    if possible == {4, 5, 6}:
        break
got["05-q10"] = [l for l, t in opts("05-q10").items() if int(t) in possible]

# ── Lesson 6 ──
carries, todo = set(), {0}
while todo:
    c = todo.pop()
    carries.add(c)
    todo |= {(s + c) // 2 for s in range(4)} - carries
got["06-q01"] = len(carries)
# A and C have machines (checked here on every short input); B and D need unbounded memory.
for n in range(1, 6):
    for x, y in product(range(2 ** n), repeat=2):
        if x >= y:
            borrow, out = 0, 0
            for i in range(n):
                d = (x >> i & 1) - (y >> i & 1) - borrow
                out, borrow = out | (d % 2) << i, int(d < 0)
            assert out == x - y and borrow == 0
assert size(B, lambda w: int(w or "0", 2) % 5 == 0) == 5
got["06-q02"] = ["A", "C"]
rows = table("06-q03")[0]
at = {frozenset(rows): 0}
queue = [frozenset(rows)]
for s in queue:
    for c in B:
        t = frozenset(rows[q][c][0] for q in s)
        if t not in at:
            at[t] = at[s] + 1
            queue.append(t)
got["06-q03"] = min(n for s, n in at.items() if len(s) == 1)
got["06-q04"] = 1 + 7
got["06-q05"] = len({t[0] for r in table("06-q05")[0].values() for t in r.values()})  # "Q/1": state and output
arrow = {("P", "0"): ("P", "0"), ("P", "1"): ("Q", "0"), ("Q", "0"): ("P", "1"), ("Q", "1"): ("Q", "0")}


def writes(m, s, w):
    out = ""
    for c in w:
        s, o = m[s, c]
        out += o
    return out


job = {"A": lambda w: w[-2:] == "11", "B": lambda w: w[-2:] == "01", "C": lambda w: w[-2:] == "10", "D": lambda w: w[-1:] == "0"}
got["06-q06"] = "".join(l for l, f in job.items() if all(writes(arrow, "P", w)[-1] == str(int(f(w))) for w in words(B, 7, 1)))
# Mealy states = different futures of outputs; Moore states count the lamp as well.
future = lambda w, pat: tuple((w + t).endswith(pat) for t in words(B, 5, 1))
for pat in words(B, 5, 1):
    assert len({future(w, pat) for w in words(B, 6)}) == len(pat) and len({(w.endswith(pat), future(w, pat)) for w in words(B, 6)}) == len(pat) + 1
got["06-q07"] = len({future(w, "1011") for w in words(B, 6)})

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a common wrong answer is the right one")
print(f"{len(got)} practice answers agree")
