"""Chapter 2: the 25 practice questions, every one worked out here."""
import itertools

from _bank import Practice
from _lib02 import count, decide, grid, parse, prime, same, small, tidy, true_in
from predlib import ev, interpretations

p = Practice("02-predicate-logic")
o = lambda k: {l: tidy(t).replace("\\ne", "≠") for l, t in p.options(k).items()}
each = lambda k, test: p.is_(k, {l: test(f) for l, f in o(k).items()})

# ── Lesson 1 ──
each("01-q11", lambda f: small(f"({f}) ↔ ∀x (((B(x) ∨ T1(x)) ∧ W) → S(x))".replace("T(x)", "T1(x)"), 1))
each("01-q12", lambda f: same(f, "¬∃x (E(x) ∧ ¬G(x))"))
each("01-q13", lambda f: small(f"({f}) ↔ ∃x (S(x) ∧ ∀y (C(y) → U(y,x)))"))
rows = list(itertools.product((0, 1), repeat=5))
p.is_("01-q14", min(sum(first) + 3 * min(sum(r) for r in rows if any(r)) for first in rows if all(first)))
each("01-q15", lambda f: all(ev(parse(f), d, w) == (len(w["P"]) == 1) for n in (1, 2, 3) for d in [list(range(n))] for w in interpretations({"P": 1}, d)))
p.is_("01-q16", sum(len(set(f)) < 4 for f in itertools.product(range(4), repeat=4)))

# ── Lesson 2 ──
Z = range(-60, 61)
p.is_("02-q11", {"A": all(isinstance(10 - x, int) and x + (10 - x) == 10 for x in Z),
                 "B": any(all(x + y == 10 for x in Z) for y in Z), "C": any(all(x * y == 0 for x in Z) for y in Z),
                 "D": all(any(x * y == 1 for y in Z) for x in Z)})
given = "∀x (Q(x) → ∃t ∀u (L(t,u) → A(x,u)))"
# Three letters on two elements: 2^2 · 2^4 · 2^4 worlds.
each("02-q12", lambda f: small(f"({f}) ↔ ¬{given}"))
# One element settles a claim when the claim's value is the same in every world that has this element.
KIND = [(a, b) for a in (0, 1) for b in (0, 1)]


def one_is_enough(f, value):
    e = parse(f)
    def val(kinds):
        return ev(e, list(range(len(kinds))), {"P": {(i,) for i, k in enumerate(kinds) if k[0]}, "Q": {(i,) for i, k in enumerate(kinds) if k[1]}})
    return any(all(val((k,) + more) == value for n in range(4) for more in itertools.product(KIND, repeat=n)) for k in KIND)


p.is_("02-q13", {"A": one_is_enough("∀x P(x)", False), "B": one_is_enough("∃x P(x)", True), "C": one_is_enough("∃x P(x)", False), "D": one_is_enough("∀x (P(x) → Q(x))", False)})
p.is_("02-q14", next(n for n in range(1, 50) if not prime(n * n + n + 11)))
divs = lambda x: [d for d in range(1, x + 1) if x % d == 0]
assert [x for x in range(1, 31) if any(y not in (1, x) and all(z in (1, y, x) for z in divs(x)) for y in divs(x))] == [4, 9, 25]
p.is_("02-q15", 3)
nxt = lambda s: all(any(y > x and all(z >= y for z in s if z > x) for y in s) for x in s)
assert not nxt(range(1, 101))
# x + 1 is next in the integers, as nothing lies between; (x + y)/2 lies between any two rational numbers.
assert all(not any(x < z < x + 1 for z in Z) for x in Z)
p.is_("02-q16", {"A": False, "B": True, "C": True, "D": False})

# ── Lesson 3 ──
each("03-q01", decide)
f = "(∀x P(x) → ∀x Q(x)) → ∀x (P(x) → Q(x))"
p.is_("03-q02", 16 - count(f, 2))
assert 16 - count("∀x (P(x) → Q(x))", 2) == 7
each("03-q03", lambda f: decide(f"({f}) ↔ ((∃x P(x) ∧ ∀y Q(y)) → W)"))
each("03-q04", decide)
each("03-q05", lambda f: small(f"∃y ∀x R(x,y) → {f}", 3))
p.is_("03-q06", count("∀x ∃y R(x,y) ∧ ¬∀y ∃x R(x,y)", 3))
assert count("∀x ∃y R(x,y) ∧ ∀y ∃x R(x,y)", 3) == 265
sums = {3 * a + 5 * b for a in range(40) for b in range(40)}
p.is_("03-q07", len([n for n in range(100) if n not in sums]))
starts = {"A": (0, 1, 2), "B": (0, 4, 5), "C": (1, 2, 3), "D": (0, 1, 2, 5)}
p.is_("03-q08", {l: all(any(n >= s and (n - s) % 3 == 0 for s in ss) for n in range(200)) for l, ss in starts.items()})
assert all([int(d) for d in __import__("re").findall(r"P\((\d)\)", t)] == list(starts[l]) for l, t in o("03-q08").items())

# ── Lesson 4 ──
four = ["∀x P(x) → ∃x P(x)", "∃x P(x) → ∀x P(x)", "∃x ∀y R(x,y)", "∀x ∃y R(x,y) ∧ ∃x ∀y ¬R(x,y)"]
kinds = []
for f in four:
    some = any(count(f, n) for n in (1, 2, 3))
    kinds.append((some, some and small(f, 3)))
assert kinds == [(True, True), (True, False), (True, False), (False, False)]
p.is_("04-q01", sum(s and not v for s, v in kinds))
# p, q, r, s and c all different: 5 needed. Keeping the four witnesses and c: 5 are enough.
p.is_("04-q02", max(len({*w, 0}) for w in itertools.product(range(6), repeat=4)))
SERIAL, TRANS, IRR, ASYM = "∀x ∃y R(x,y)", "∀x ∀y ∀z ((R(x,y) ∧ R(y,z)) → R(x,z))", "∀x ¬R(x,x)", "∀x ∀y (R(x,y) → ¬R(y,x))"
finite = lambda *s: any(count(" ∧ ".join(f"({x})" for x in s), n) for n in (1, 2, 3))
p.is_("04-q03", {"A": finite(SERIAL, TRANS), "B": finite(SERIAL, IRR), "C": finite(SERIAL, TRANS, IRR), "D": finite(SERIAL, ASYM)})
assert true_in(ASYM, grid("010", "001", "100")) and not any(count(f"{SERIAL} ∧ {ASYM}", n) for n in (1, 2))
each("04-q04", lambda f: small(f"({f}) ↔ ∀x ∀y ∀z ((E(x,y) ∧ E(z,x)) → D(x))", 3))
sets = {"A": "∀x (¬P(x) ∨ Q(x)) ∧ (P(a) ∧ ¬Q(a))", "B": "∀x (¬P(x) ∨ Q(x)) ∧ (P(a) ∧ ¬Q(b))", "C": "∀x P(x) ∧ (¬P(a) ∨ ¬P(b))", "D": "∀y R(a,y) ∧ ∀x ¬R(x,x)"}
p.is_("04-q05", {l: small(f"¬∃a ∃b ({f})") for l, f in sets.items()})
p.done()
