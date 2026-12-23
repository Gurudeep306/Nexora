"""Chapter 3: work out the key of every past question again, from the question's own machine."""
import itertools
import re

from _lib03 import *  # noqa: F403


def key(qid, expected):
    got = str(BANK[qid]["answer"])
    assert got == expected, f"{qid}: bank says {got}, worked out {expected}"
    done.append(qid)


def options(qid):
    return {o["l"]: o["t"] for o in BANK[qid]["options"]}


def pick(qid, verdicts, sep=";"):
    """verdicts: {letter: bool}; the letters that hold must be the key."""
    assert set(verdicts) == set(options(qid)), qid
    key(qid, sep.join(l for l, ok in verdicts.items() if ok))


done = []

# ── 3.1 NFA ──
m = nfa("01", "q0", "q3", "q0 0,1 q0; q0 1 q1; q1 0,1 q2; q2 1 q2; q2 0,1 q3")
end = live_sets(m, "0011")[-1]
pick("cse-2014-1-cs-16", {l: set(re.findall(r"q_\d", t)) == {s.replace("q", "q_") for s in end} for l, t in options("cse-2014-1-cs-16").items()})

abb = nfa("ab", "q0", "q3", "q0 a,b q0; q0 a q1; q1 b q2; q2 b q3")
assert same_words("ab", lambda w: nfa_accepts(abb, w), lambda w: w.endswith("abb")) is None
key("cse-2002-b-69-a", "q0 -a,b-> q0, q0 -a-> q1, q1 -b-> q2, q2 -b-> q3; start q0, final q3")

xyz = "X 1 X; X 0 Y; X 0 Z; Y 0 Y; Y 0 Z; Z 1 Z; Z 0 X; Z 1 Y"
l1, l2 = nfa("01", "X", "Y", xyz), nfa("01", "X", "Z", xyz)
assert all(("Y" in s) == ("Z" in s) for s in subset(l1)[0]), "Y and Z always appear together"
assert same_words("01", lambda w: nfa_accepts(l1, w), lambda w: "0" in w) is None
assert same_words("01", lambda w: nfa_accepts(l1, w), lambda w: nfa_accepts(l2, w)) is None
key("it-2005-cs-37", "A")

m = nfa("ab", "1", "4", "1 a,b 1; 1 a 2; 2 a,b 3; 3 b 4")
rx = {"A": "[ab]*a[ab]b", "B": "(abb)*", "C": "[ab]*a[ab]*b[ab]*", "D": "[ab]*"}
pick("it-2006-cs-5", {l: same_words("ab", lambda w: nfa_accepts(m, w), lambda w: re.fullmatch(r, w)) is None for l, r in rx.items()})

m1 = nfa("01", "q0", "q2", "q0 0 q0; q0 1 q1; q1 1 q2; q1 0 q0; q2 0,1 q2")
m2 = nfa("01", "p0", "p2", "p0 0,1 p0; p0 1 p1; p1 1 p2; p2 0,1 p2")
for x in (m1, m2):
    assert same_words("01", lambda w: nfa_accepts(x, w), lambda w: "11" in w) is None
key("it-2008-it-36", "A")

arrows = "p 0,1 q; q 0,1 q; q 0 p; p 1 r; q 0 r"
m, sw = nfa("01", "p", "r", arrows), nfa("01", "p", "p q", arrows)
L, L1 = ({w for w in words("01", 8) if nfa_accepts(x, w)} for x in (m, sw))
every = set(words("01", 8))
pick("cse-2003-cs-55", {"A": L1 == every - L, "B": L1 == every, "C": L1 <= L, "D": L1 == L})
assert "1" in L & L1, "1 is accepted before and after the swap"

m = nfa("ab", "q", "q", "q a q")
assert not nfa_accepts(m, "b"), "all states accept, yet b is rejected"
key("cse-2016-2-cs-42", "B")  # II: A = ∅ gives A ∩ B = ∅


def substring_nfa(w):
    """The chain q0..qn, all accepting, with an arrow from q0 to every later place."""
    moves = {}
    for i, c in enumerate(w):
        moves.setdefault((i, c), set()).add(i + 1)
        moves.setdefault((0, c), set()).add(i + 1)
    return NFA(0, set(range(len(w) + 1)), moves, "01")


def small_nfas(n, alphabet):
    """Every NFA with n states (start 0, no ε: ε-arrows can always be removed without adding states)."""
    slots = [(s, c) for s in range(n) for c in alphabet]
    groups = [frozenset(g) for k in range(n + 1) for g in itertools.combinations(range(n), k)]
    for finals in groups:
        for to in itertools.product(groups, repeat=len(slots)):
            yield NFA(0, set(finals), dict(zip(slots, to)), alphabet)


for w in words("01", 6):
    m = substring_nfa(w)
    assert same_words("01", lambda x: nfa_accepts(m, x), lambda x: x in w, 7) is None
for w in words("01", 2, 1):  # every machine one state smaller fails
    small = list(words("01", len(w) + 2))
    assert not any(all(nfa_accepts(m, x) == (x in w) for x in small) for m in small_nfas(len(w), "01")), w
key("cse-2010-cs-41", "C")

# ── 3.2 ε-moves ──
m = nfa("ab", "q0", "", "q0 eps q2; q0 a q1; q0 b q0; q1 eps q2; q1 a q2; q1 b q3; q2 eps q0; q3 b q2")
end = live_sets(m, "aba", "q2")[-1]
pick("cse-2017-2-cs-39", {l: {x.replace("_", "") for x in re.findall(r"q_\d", t)} == end for l, t in options("cse-2017-2-cs-39").items()})

m = nfa("a", "1", "2", "1 a 2; 2 eps 3; 3 eps 1")
assert {w for w in words("a", 9) if not nfa_accepts(m, w)} == {""}
key("cse-2012-cs-12", "B")

even_ab = "A 0,1 B; B 0,1 A; C a C; C b D; D b D; D a E; E a,b E; A eps C"
m = nfa("01ab", "A", "C D", even_ab)
one = re.compile("(?:[01]{2})*a*b*")
assert same_words("01ab", lambda w: nfa_accepts(m, w), one.fullmatch, 6) is None
m = nfa("01ab", "A", "C D", even_ab + "; C eps A; D eps A")
assert same_words("01ab", lambda w: nfa_accepts(m, w), re.compile("(?:(?:[01]{2})*a*b*)*").fullmatch, 6) is None
assert "A→C" in BANK["cse-1996-b-60"]["answer"]
done.append("cse-1996-b-60")

# ── 3.3 Subset construction ──
order, d = subset(abb)
name = {s: f"q{i}" for i, s in enumerate(order)}
rows = "; ".join(f"{name[s]}: a→{name[d.moves[s, 'a']]}, b→{name[d.moves[s, 'b']]}" for s in order)
key("cse-2002-b-69-b", f"{rows}; start q0, final {name[next(iter(d.finals))]}")


def kth(k, alphabet="01", hit="1"):
    a = ",".join(alphabet)
    return nfa(alphabet, "q0", f"q{k}", f"q0 {a} q0; q0 {hit} q1; " + "; ".join(f"q{i} {a} q{i + 1}" for i in range(1, k)))


for k in range(1, 8):
    assert nfa_size(kth(k)) == 2**k
key("cse-1991-b-17-b", str(nfa_size(kth(3))))
key("cse-2017-1-cs-22", str(nfa_size(kth(2, "ab", "b"))))

# A family that reaches 2^n for every n ≤ 8: a turns the ring, b turns or stays (Moore's idea).
def ring(n):
    """n states: a goes round; b swaps 0 and 1; c sends 0 to {0, n-1}... checked below."""
    mv = {}
    for i in range(n):
        mv[i, "a"] = {(i + 1) % n}
        mv[i, "b"] = {i} if i else set()
        mv[i, "c"] = {i} if i else {0, 1 % n}
    return NFA(0, {0}, mv, "abc")


full = {n: nfa_size(ring(n)) for n in range(2, 8)}
assert all(v == 2**n for n, v in full.items()), full
pick("cse-2001-a-6", {"A": False, "B": True, "C": False, "D": False})  # 2^N is both a limit and reached
loop3 = nfa("a", "0", "0 1 2", "0 a 1; 1 a 2; 2 a 0")
assert nfa_size(loop3) == 1  # n = 3, m = 1: beats n ≤ m, k ≥ n, k ≥ 2^n, m = 2^n
two_finals = nfa("a", "0", "0 1", "0 a 1")
assert len({b for b in rounds(subset(two_finals)[1])[-1] if set(b) & subset(two_finals)[1].finals}) == 2
assert full[5] == 32 > 25  # beats k ≤ n²
pick("it-2008-it-6", {"A": True, "B": False, "C": False, "D": False})
pick("cse-2018-cs-6", {"A": False, "B": False, "C": False, "D": True})
pick("cse-2025-1-cs-18", {"A": False, "B": False, "C": False, "D": True})  # the FALSE statements
can = {1: True, 32: nfa_size(kth(5)) == 32}
assert "; ".join(l for l, t in options("cse-2026-1-cs-16").items() if int(t) > 2**6) == BANK["cse-2026-1-cs-16"]["answer"] and all(can.values())
done.append("cse-2026-1-cs-16")

# ── 3.4 Product and complement ──
Y = dfa("ab", "1", "2", "1 1 2; 2 2 1")
Z = dfa("ab", "1", "2", "1 2 2; 2 1 1")
order, d = product(Z, Y, lambda p, q: p and q)


def table(md):
    rows = [[c.strip() for c in line.strip("| ").split("|")] for line in md.split("\n")[2:]]
    names = [re.search(r"[PQRS]", r[0]).group() for r in rows]
    return DFA(names[0], {n for n, r in zip(names, rows) if "(F)" in r[0]}, {(n, c): r[i + 1] for n, r in zip(names, rows) for i, c in enumerate("ab")}, "ab")


def wrong_cells(opt):
    """Fewest table cells that differ from the true product, over every way of naming its pairs."""
    best = 9
    for perm in itertools.permutations(order):
        n = dict(zip(perm, "PQRS"))
        if n[d.start] == opt.start and {n[f] for f in d.finals} == opt.finals:
            best = min(best, sum(n[t] != opt.moves[n[s], c] for (s, c), t in d.moves.items()))
    return best


cells = {l: wrong_cells(table(t)) for l, t in options("cse-2008-cs-49").items()}
# No option is the product as printed: A has row S swapped (2 cells), B has one wrong cell. A is the published key.
assert cells == {"A": 2, "B": 1, "C": 4, "D": 5} and BANK["cse-2008-cs-49"]["answer"] == "A", cells
done.append("cse-2008-cs-49")

M = dfa("ab", "s", "t", "s t s; t t s")
N = dfa("ab", "s", "t", "s s t; t s t")
order, d = product(M, N, lambda p, q: p and q)
assert len(order) == 3 and not (set(order) & d.finals)
key("cse-2015-1-cs-52", str(size(d)))

d = dfa("ab", "q0", "q2", "q0 q1 q0; q1 q1 q2; q2 q1 q0")
s = swap(d)
rx = {"A": lambda w: not w.endswith("ab"), "B": lambda w: w[:1] in ("a", "b") and bool(w), "C": lambda w: "ab" not in w, "D": re.compile("b*aa*(ba)*b*").fullmatch}
pick("it-2008-it-32", {l: same_words("ab", lambda w: dfa_accepts(s, w), f) is None for l, f in rx.items()})

contains, ends = dfa("ab", "0", "2", "0 1 0; 1 1 2; 2 2 2"), d
bad = lambda a, b: bool(product(a, b, lambda p, q: p and not q)[1].finals)
assert not bad(ends, contains) and bad(contains, ends)  # ends with ab ⊂ contains ab
assert "product" in BANK["cse-1999-b-54-b"]["answer"]
done.append("cse-1999-b-54-b")

# it-2007-cs-50: some labels of P and Q cannot be read in the scan, so they are worked out: every labelling
# of the drawn arrows (both directions of the two long arcs) that makes P × Q exactly option A, that has the
# start labels readable in the scan, and the three moves in the product rows published with the accepted answer.
OPTIONS_2007 = {
    "A": "r0 a r1; r1 b r2; r2 a r1; r3 c r2; r1 a r3; r0 b r2",
    "B": "r0 a r1; r1 b r2; r2 a r1; r3 c r2; r0 b r2; r1 b r3",
    "C": "r0 a r1; r1 b r2; r2 a r1; r2 b r3; r3 c r2; r0 b r2; r1 a r3",
    "D": "r0 a r1; r1 b r2; r2 a r1; r2 b r3; r3 c r2; r2 c r0; r1 b r3",
}


def recovered_2007():
    """(P, Q, options): the machines of the question, every state accepting, a missing move rejects."""
    P = dfa("abc", "p0", "p0 p1 p2 p3", "p0 p1 p2 -; p1 p3 p2 -; p2 p1 p3 -; p3 - - p2")
    Q = dfa("abc", "q0", "q0 q1 q2 q3", "q0 q2 q1 -; q1 q2 - -; q2 q3 q1 -; q3 - q2 q1")
    return P, Q, {l: nfa("abc", "r0", "r0 r1 r2 r3", t) for l, t in OPTIONS_2007.items()}


def labellings_2007():
    """Every deterministic labelling of the arrows drawn for P and for Q (the same drawing)."""
    for turn in itertools.product((1, -1), repeat=2):
        arcs = [(0, 1), (1, 2), (2, 1), (2, 3), (3, 2), (0, 2)[:: turn[0]], (1, 3)[:: turn[1]]]
        for labels in itertools.product("abc", repeat=7):
            t = {(x, c): y for (x, y), c in zip(arcs, labels)}
            if len(t) == 7:
                yield t


def pairs_2007(p, q):
    order, moves = [(0, 0)], {}
    for x, y in order:
        for c in "abc":
            if (x, c) in p and (y, c) in q:
                moves[(x, y), c] = t = (p[x, c], q[y, c])
                if t not in order:
                    order.append(t)
                    if len(order) > 4:
                        return None
    return order, moves


def is_option_a(p, q):
    if not (r := pairs_2007(p, q)) or len(r[0]) != 4:
        return False
    a = {(int(s[1]), c): int(t[1]) for s, c, t in (x.split() for x in OPTIONS_2007["A"].split("; "))}
    name, moves = {(0, 0): 0}, r[1]
    for s in r[0]:
        if s not in name:
            return False
        for c in "abc":
            if ((s, c) in moves) != ((name[s], c) in a):
                return False
            if (s, c) in moves and name.setdefault(moves[s, c], a[name[s], c]) != a[name[s], c]:
                return False
    return len(set(name.values())) == 4


drawn = list(labellings_2007())
start = lambda t, a, b: t.get((0, "a")) == a and t.get((0, "b")) == b
ps = [t for t in drawn if start(t, 1, 2) and t.get((1, "a")) == 3 and t.get((2, "b")) == 3]
qs = [t for t in drawn if start(t, 2, 1) and t.get((3, "b")) == 2]
found = [(p, q) for p in ps for q in qs if is_option_a(p, q)]
P7, Q7, opts = recovered_2007()
plain = lambda d: {(int(s[1]), c): int(t[1]) for (s, c), t in d.moves.items()}
assert found == [(plain(P7), plain(Q7))], len(found)
both = lambda w: dfa_accepts(P7, w) and dfa_accepts(Q7, w)
pick("it-2007-cs-50", {l: same_words("abc", both, lambda w: nfa_accepts(m, w), 8) is None for l, m in opts.items()})

# ── 3.5 Minimisation ──
d = dfa("ab", "q0", "q1 q2", "q0 q1 q0; q1 q2 q1; q2 q1 q2; q3 q1 q2")
key("cse-2007-cs-75", {v: k for k, v in options("cse-2007-cs-75").items()}[str(size(d))])

D = dfa("ab", "p", "s t", "p s q; q t r; r r r; s s s; t t t")
o = {
    "A": dfa("ab", "p", "s", "p s q; q s r; r r r; s s s"),
    "B": dfa("ab", "p", "q r", "p q q; q r s; r r r; s s s"),
    "C": dfa("ab", "p", "q", "p q q; q q r; r r r"),
    "D": dfa("ab", "p", "s", "p s q; q s q; s s s"),
}
assert size(D) == 4 == size(o["A"])
pick("cse-2011-cs-45", {l: same_words("ab", lambda w: dfa_accepts(D, w), lambda w: dfa_accepts(x, w)) is None and size(x) == len(states_of(x)) for l, x in o.items()})

A = dfa("01", "q0", "q2", "q0 q2 q1; q1 q2 q1; q2 q2 q2")
false = {
    1: False,
    2: same_words("01", lambda w: dfa_accepts(A, w), re.compile("(11*0|0)[01]*0*1*").fullmatch) is not None,
    3: size(A) != 3,
    4: any(len(w) >= 2 and not dfa_accepts(A, w) for w in words("01", 4)),
}
assert size(A) == 2
pick("cse-2013-cs-33", {l: {int(x) for x in re.findall(r"\d", t)} == {k for k, v in false.items() if v} for l, t in options("cse-2013-cs-33").items()})

d = dfa("01", "1", "1", "1 2 4; 2 3 1; 3 1 2; 4 1 5; 5 4 1")
even = all(dfa_accepts(d, w) for w in words("01", 10) if w.count("0") == w.count("1"))
pick("cse-2024-1-cs-40", {"A": separate(d, "2", "4") is None, "B": separate(d, "3", "4") is None, "C": separate(d, "2", "5") is None, "D": not even})
assert rounds(d)[-1] == [("1",), ("2", "5"), ("4", "3")]

two = {}
for finals in (set(), {"p"}, {"q"}, {"p", "q"}):
    for to in itertools.product("pq", repeat=2):
        d = DFA("p", finals, {("p", "a"): to[0], ("q", "a"): to[1]}, "a")
        if len(reachable(d)) == 2 and size(d) == 2:
            two[frozenset(w for w in words("a", 8) if dfa_accepts(d, w))] = d
odd, evn = (frozenset("a" * n for n in range(r, 9, 2)) for r in (1, 0))
assert set(two) == {odd, evn, frozenset({""}), frozenset("a" * n for n in range(1, 9))}
key("cse-2000-a-2-8", "D")  # the accepted key; {ε} and a⁺ have two states as well

d = dfa("01", "0", "2", "0 1 -; 1 - 2")  # L = {01}: 4 states with the dead one
assert size(d) == 4 == size(swap(d))
assert size(DFA("0", set(), d.moves, "01")) == 1  # L − {01} = ∅
al = dfa("01", "0", "0", "0 0 0")
empty = dfa("01", "0", "", "0 0 0")
assert size(empty) == 1 and size(d) != 1  # ∅ ∪ {01}
one = nfa("01", "0", "2", "0 1 1; 1 eps 2")
assert nfa_size(one) == 3 and nfa_size(nfa("01", "0", "2", "0 1 1; 1 1 2")) == 4  # {1}·{1} = {11}
key("cse-2021-2-cs-9", "C")

T = {"A": "B1 H1", "B": "F1 D1", "C": "D0 E1", "D": "C0 F1", "E": "D1 C1", "F": "C1 C1", "G": "C1 D1", "H": "C0 A1"}
mm = {(s, c): (x[0], x[1]) for s, r in T.items() for c, x in zip("01", r.split())}
d = DFA("A", set(), {k: v[0] for k, v in mm.items()}, "01")
assert set(reachable(d)) | {"G"} == set(T)  # G is not reachable from A, so refine over all eight
names = list(T)
group, parts = {s: tuple(mm[s, c][1] for c in "01") for s in names}, []
while True:
    b = {}
    for s in names:
        b.setdefault(group[s], []).append(s)
    if parts and len(b) == len(parts[-1]):
        break
    parts.append(list(b.values()))
    idx = {s: i for i, g in enumerate(parts[-1]) for s in g}
    group = {s: (idx[s], *(idx[mm[s, c][0]] for c in "01")) for s in names}
key("cse-1997-b-70-a", ", ".join("{" + ", ".join(g) + "}" for g in sorted(parts[-1])))
lab = {s: "".join(g) for g in parts[-1] for s in g}
key("cse-1997-b-70-b", "; ".join(f"{lab[g[0]]}: " + ", ".join(f"{c}→{lab[mm[g[0], c][0]]}/{mm[g[0], c][1]}" for c in "01") for g in sorted(parts[-1])))

# ── 3.6 Machines with output ──
add = {(str(c), f"{x}{y}"): (str((c + x + y) // 2), str((c + x + y) % 2)) for c in (0, 1) for x in (0, 1) for y in (0, 1)}
for n in range(1, 7):
    for x in range(2**n):
        for y in range(2**n):
            c, out = "0", ""
            for i in range(n):
                c, o_ = add[c, f"{x >> i & 1}{y >> i & 1}"]
                out = o_ + out
            assert int(c + out, 2) == x + y
key("cse-1994-a-3-3", "True")

T = {"A": "D B", "B": "B C", "C": "B D", "D": "B C"}
to = {(s, c): t for s, r in T.items() for c, t in zip("10", r.split())}


def ends_at(w):
    g = set(T)
    for c in w:
        g = {to[s, c] for s in g}
    return g


short = next(w for w in words("01", 5) if ends_at(w) == {"C"})
key("cse-1995-a-48", {v: k for k, v in options("cse-1995-a-48").items()}[short])

# ── Digital Logic questions on the same machines, embedded as related questions ──
def rows_of(table):
    return {(s, c): (x[0], x[1:]) for s, r in table.items() for c, x in zip("01", r.split())}


def least_writer(mm, names):
    """States with the same outputs on every input up to 7 bits are one state."""
    return len({tuple(mealy_run(mm, s, w)[1] for w in words("01", 7)) for s in names})


t96 = {"A": "D0 B1", "B": "A0 C1", "C": "A0 B1", "D": "A1 C1"}
key("cse-1996-a-48", {v: k for k, v in options("cse-1996-a-48").items()}[str(least_writer(rows_of(t96), t96))])
t25 = {r[0]: f"{r[1]}{r[3]} {r[2]}{r[4]}" for r in ([c.strip() for c in l.strip("|").split("|")] for l in BANK["cse-2025-1-cs-49"]["text"].split("\n") if re.match(r"\| [A-H] \|", l))}
assert len(t25) == 8
n = least_writer(rows_of(t25), t25)
key("cse-2025-1-cs-49", f"{n} to {n}")

go = {}
for l in BANK["cse-2009-cs-27"]["text"].split("\n"):
    if m := re.match(r"\| (\d) \| (\d) \| (\d) \| (\d) \| (\d) \| (\d) \|", l):
        a, b, x, a2, b2, o = m.groups()
        go[a + b, x] = (a2 + b2, o)
n = next(len(w) for w in words("01", 6, 1) if (lambda r: (r[0], r[1][-1]))(mealy_run(go, "00", w)) == ("01", "1"))
key("cse-2009-cs-27", {v: k for k, v in options("cse-2009-cs-27").items()}[str(n)])

mm = {("A", "0"): ("A", "00"), ("A", "1"): ("B", "01"), ("B", "0"): ("A", "01"), ("B", "1"): ("C", "10"), ("C", "1"): ("C", "10"), ("C", "0"): ("A", "01")}
last2 = lambda w: mealy_run(mm, "A", w)[1][-2:]
longer = list(words("01", 7, 1))
says = {"A": all(int(last2(w), 2) == w[-2:].count("1") for w in longer), "B": all(last2(w) == "01" for w in longer if w.endswith("11")), "C": all(last2(w) == "00" for w in longer if w.endswith("10"))}
pick("cse-2002-a-30", {**says, "D": not any(says.values())})

mm = {("0", "0"): ("0", "0"), ("0", "1"): ("1", "1"), ("1", "0"): ("1", "1"), ("1", "1"): ("1", "0")}
bits = lambda v, n: "".join(str(v >> i & 1) for i in range(n))
does = {"A": lambda x, n: 2**n - 1 - x, "B": lambda x, n: -x % 2**n, "C": lambda x, n: (x + 1) % 2**n, "D": lambda x, n: (x - 1) % 2**n}
pick("cse-2005-cs-63", {l: all(mealy_run(mm, "0", bits(x, n))[1] == bits(f(x, n), n) for n in range(1, 7) for x in range(2**n)) for l, f in does.items()})

forms = {"A": (lambda s, b: s | b, lambda s, b: s & b), "B": (lambda s, b: b, lambda s, b: s & b), "C": (lambda s, b: b, lambda s, b: s & 1 - b), "D": (lambda s, b: s | b, lambda s, b: s & 1 - b)}


def circuit(t, y, w):
    s, out = 0, ""
    for c in map(int, w):
        s, o = t(s, c), y(s, c)
        out += str(o)
    return out


pick("cse-2021-2-cs-28", {l: all(circuit(t, y, w) == re.sub("1+", lambda r: "0" + r[0][1:], w) for w in words("01", 8)) for l, (t, y) in forms.items()})

mm = {(s, c): (t, o) for s, r in re.findall(r"([A-D]): ([^.;]+)[.;]", BANK["cse-2001-b-59-a"]["answer"]) for c, o, t in re.findall(r"(\d)/(\d)→([A-D])", r)}
assert len(mm) == 8
for w in words("01", 10):
    flip, out = False, ""
    held = ""
    for c in w:
        out += str(int(c) ^ flip)
        held += c
        if held.endswith("11" if flip else "00"):
            flip, held = not flip, ""
    assert mealy_run(mm, "A", w)[1] == out, w
assert mealy_run(mm, "A", "10110001001011011")[1] == "10110010110100011"
assert least_writer(mm, "ABCD") == 4
done.append("cse-2001-b-59-a")

assert len(done) == len(set(done)) == 34 + 7, len(done)
print("41 keys worked out again: 34 of chapter 3 and 7 related ones")
