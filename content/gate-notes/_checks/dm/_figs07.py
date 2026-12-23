"""Chapter 7: every figure file of the lessons, written from here.

    python3 content/gate-notes/_checks/dm/_figs07.py --write    # writes machines/dm-07-*.json

ch07_lessons.py fails when a file differs from what is said here, so never edit one by hand.
"""
import json
import os
import sys

from dmlib import ROOT

FOLDER = os.path.join(ROOT, "content/gate-notes/dm/machines")

# ── Two made-up tables for the equations ────────────────────────────────────
PLUS = ["+ a b c", "a b c a", "b c a b", "c a b c"]
TIMES = ["× a b c", "a a b c", "b b a c", "c c c c"]
# ── Tables to read and to complete ──────────────────────────────────────────
CYC4 = ["* p q r s", "p r s p q", "q s p q r", "r p q r s", "s q r s p"]
THREE = ["* e a b", "e e a b", "a a ? ?", "b b ? ?"]
KLEIN = ["* e a b c", "e e a b c", "a a e ? ?", "b b ? e ?", "c c ? ? e"]
FOUR = ["* e a b c", "e e a b c", "a a ? e ?", "b b ? ? ?", "c c ? ? ?"]
FIVE = ["* e a b c d", "e e a b c d", "a a b c d e", "b b c ? ? ?", "c c d ? ? ?", "d d e ? ? ?"]
TASK = ["* e p q r", "e e p q r", "p p q r e", "q q ? ? ?", "r r ? ? ?"]
LOOP5 = ["* e a b c d", "e e a b c d", "a a e c d b", "b b d e a c", "c c b d e a", "d d c a b e"]

RUNGS = ["a set and a rule", "algebraic structure", "semigroup", "monoid", "group", "abelian group"]
RULES = ["closed", "associative", "has an identity", "all inverses", "commutative"]
CASES = {
    "strings": dict(name="Strings, joined", pass_=["Joining two strings gives a string.", "(uv)w and u(vw) write the same letters in the same order.", "The empty string ε changes nothing on either side."],
                    fail="Joining never makes a string shorter, so nothing joined to 0 gives ε back.", end="It is not commutative either: 0 joined to 1 is 01, and 1 joined to 0 is 10."),
    "positive": dict(name="1, 2, 3, … with +", pass_=["A sum of positive integers is a positive integer.", "Addition is associative."],
                     fail="x + e = x needs e = 0, and 0 is not in this set.", end="Put 0 into the set and it becomes a monoid."),
    "minus": dict(name="Integers with −", pass_=["A difference of integers is an integer."],
                  fail="(5 − 3) − 1 = 1, but 5 − (3 − 1) = 3.", end="Without associativity no higher name is possible."),
    "maps": dict(name="Functions A → A", pass_=["Two functions one after the other are again a function from A to A.", "Three functions in a row: brackets do not change what happens to a point.", "The function that leaves every point where it is."],
                 fail="A function that sends two points to one point cannot be undone.", end="This needs at least two points in A. Keep only the bijections and it is a group."),
    "integers": dict(name="Integers with +", pass_=["A sum of integers is an integer.", "Addition is associative.", "0 + x = x + 0 = x.", "The inverse of x is −x, and that is an integer.", "x + y = y + x."],
                     fail=None, end="All five rules hold. This is the first abelian group to think of."),
    "even": dict(name="Even integers with ×", pass_=["A product of even integers is even.", "Multiplication is associative."],
                 fail="x × e = x needs e = 1, and 1 is odd.", end="Order does not matter, so it is a commutative semigroup."),
    "union": dict(name="Subsets of S with ∪", pass_=["A union of two subsets of S is a subset of S.", "(A ∪ B) ∪ C and A ∪ (B ∪ C) hold the same elements.", "A ∪ ∅ = A."],
                  fail="A union never loses an element, so A ∪ B = ∅ is impossible when A is not empty.", end="A ∪ B = B ∪ A as well, so it is an abelian monoid."),
    "delta": dict(name="Subsets of S with ⊕", pass_=["A ⊕ B is again a subset of S.", "An element is in the result when it is in an odd number of the three sets.", "A ⊕ ∅ = A.", "A ⊕ A = ∅: every set is its own inverse.", "A ⊕ B = B ⊕ A."],
                  fail=None, end="Written with bits it is XOR."),
    "matrices": dict(name="2 × 2 matrices with ×", pass_=["A product of two 2 × 2 matrices is a 2 × 2 matrix.", "Matrix multiplication is associative.", "The identity matrix."],
                     fail="A matrix with determinant 0 has no inverse.", end="Keep only determinant ≠ 0 and it is a group, not abelian."),
}
RING_RUNGS = ["a set with + and ×", "ring", "commutative ring", "integral domain", "field"]
RING_RULES = ["the ring laws", "a × b = b × a", "1, no zero divisors", "inverses for ×"]
RINGS = {
    "matrices": dict(name="2 × 2 real matrices", pass_=["+ gives an abelian group, × is associative and distributes over +."],
                     fail="AB and BA differ for most matrices.", end="The best known ring that is not commutative."),
    "six": dict(name="Z6", pass_=["+ mod 6 gives an abelian group, × mod 6 is associative and distributes over +.", "a × b = b × a mod 6."],
                fail="2 × 3 = 0 mod 6, although neither is 0.", end="It has 1, but 2 and 3 are zero divisors."),
    "integers": dict(name="Integers", pass_=["The usual laws of + and ×.", "a × b = b × a.", "1 is there, and a product is 0 only when a factor is 0."],
                     fail="2 has no inverse: 1/2 is not an integer.", end="The standard example of an integral domain that is not a field."),
    "rationals": dict(name="Rational numbers", pass_=["The usual laws of + and ×.", "a × b = b × a.", "1 is there, and a product is 0 only when a factor is 0.", "The inverse of p/q is q/p, unless p = 0."],
                      fail=None, end="So are the real and the complex numbers, and Zp for a prime p."),
    "even": dict(name="Even integers", pass_=["Sums, differences and products of even integers are even, and the laws come from the integers.", "a × b = b × a."],
                 fail="No product is 0 by accident, but 1 is not even, and an integral domain needs 1.", end="It is a commutative ring without 1."),
    "root": dict(name="a + b√2, a and b rational", pass_=["Sums and products have the same form, because √2 × √2 = 2.", "They are real numbers, so a × b = b × a.", "1 = 1 + 0√2, and real numbers have no zero divisors.", "1/(a + b√2) = (a − b√2)/(a² − 2b²), again of this form. a² = 2b² only for 0."],
                 fail=None, end="It lies between the rational and the real numbers. With integers a and b it is only an integral domain."),
}


def ladder(cases, rungs=RUNGS, rules=RULES):
    return {"rungs": rungs, "rules": rules, "cases": [{"name": c["name"], "pass": c["pass_"], **({"fail": c["fail"]} if c["fail"] else {}), "end": c["end"]} for c in cases]}


def T(**kw):
    return [{"name": k.replace("_", " "), "lines": v} for k, v in kw.items()]


def P(*steps):
    return {"steps": [{"row": r, **({"line": line} if line else {}), "title": t, "text": x} for r, line, t, x in steps]}


def files():
    f = {}

    def add(name, view, title, hint=None, rest=None, **data):
        spec = {"kind": "discrete", "view": "groups/" + view, "title": title}
        if hint:
            spec["hint"] = hint
        if rest:
            spec["rest"] = "last"
        assert name not in f, name
        f["dm-07-" + name] = {**spec, "data": data}

    # ── Lesson 1 ────────────────────────────────────────────────────────────
    add("laws", "laws", "Three numbers, two ways to bracket", "Both columns must agree in every line.", tries=["x + 2y", "x + y + xy", "x^2 + y^2", "x - y"], law="group",
        proofs={"group:x + y + xy": "Both bracketings open to x + y + z + xy + yz + xz + xyz, so they agree for all numbers.", "swap:x + y + xy": "x + y + xy and y + x + yx are the same number.", "swap:x^2 + y^2": "x² + y² and y² + x² are the same number."})
    add("laws-minus", "laws", "Subtraction", tries=["x - y"], law="group")
    add("laws-first", "laws", "The first one wins", tries=["x"], law="group", proofs={"group:x": "Both sides are simply the first number."})
    add("laws-average", "laws", "The average of two numbers", tries=["(x + y)/2"], law="group", proofs={"swap:(x + y)/2": "x + y = y + x, and half of it is the same."})
    add("laws-spread", "laws", "Does one rule spread over the other?", "∘ is the first rule, □ the second.", law="spread", tries=["x + y over max(x, y)", "xy over x + 3y", "x + y over xy"],
        proofs={"spread:x + y over max(x, y)": "Adding the same a to two numbers keeps the larger one larger.", "spread:xy over x + 3y": "a(b + 3c) = ab + 3ac: multiplication spreads over every sum with fixed weights."})
    add("identity", "identity", "Who copies the headings?", "Row and column of the identity read like the headings.", tries=["max(x, y) on 1 2 3 4", "xy mod 10 on 2 4 6 8", "x - y mod 4 on 0 1 2 3"])
    add("identity-lcm", "identity", "lcm on the divisors of 6", tries=["lcm(x, y) on 1 2 3 6", "gcd(x, y) on 1 2 3 6"])
    add("identity-left", "identity", "An identity from one side only", tries=["y on 1 2 3"])
    add("window", "window", "max needs a smallest number", "Change the set, and look again.")
    add("ladder", "ladder", "Climb until a rule breaks", "It climbs to the highest name that fits.", **ladder([CASES[k] for k in ("strings", "positive", "minus", "maps", "integers")]))
    add("ladder-even", "ladder", "Even integers under ×", **ladder([CASES["even"]]))
    add("ladder-sets", "ladder", "Two rules on the same subsets", **ladder([CASES["union"], CASES["delta"]]))
    add("gates-ten", "gates", "2, 4, 6, 8 under × mod 10", tries=["xy mod 10 on 2 4 6 8"])
    add("climb", "climb", "How far does each one climb?", ask="Choose the highest name that fits.", rungs=["semigroup", "monoid", "group"],
        items=[{"name": "Integers with ×", "stops": "monoid", "why": "Integers with ×: 1 is the identity, but 2 has no inverse."},
               {"name": "Integers from 5 up, with max", "stops": "monoid", "why": "Integers from 5 up with max: 5 is the smallest, so it is the identity. Nothing takes 6 back to 5."},
               {"name": "Multiples of 3 with ×", "stops": "semigroup", "why": "Multiples of 3 with ×: the identity 1 is missing."},
               {"name": "Multiples of 3 with +", "stops": "group", "why": "Multiples of 3 with +: 0 is there, and so is −x for every x."}])
    add("equations", "equations", "Two tables, two equations", "Grey results failed the first equation.", plus=PLUS, times=TIMES, first="(a × x) + (b × y)", second="(x + y) × a", want=["c", "b"])
    add("equations-square", "equations", "Which x and y?", plus=PLUS, times=TIMES, first="x + x", second="x × y", want=["b", "c"])
    add("identity-plus", "identity", "The table of +", tables=T(The_table=PLUS))
    add("proof-inverse", "proof", "One inverse, not two", "The shaded part is replaced in the next step.", rest=True, **P(
        ("b", "b", "Take two inverses of a", "Suppose b ∘ a = e and a ∘ c = e. We want to show that b and c are the same."),
        ("b ( e )", "= b ∘ e", "Write an e behind b", "e changes nothing, so this is still b."),
        ("b ( a c )", "= b ∘ (a ∘ c)", "Replace e by a ∘ c", "That is what we know about c."),
        ("( b a ) c", "= (b ∘ a) ∘ c", "Move the brackets", "Only associativity is used: the letters stay where they are."),
        ("( e ) c", "= e ∘ c", "b ∘ a is e", "That is what we know about b."),
        ("c", "= c", "So b = c", "An element of a monoid has at most one inverse.")))
    add("proof-square", "proof", "When a and b commute", rest=True, **P(
        ("a b a b", "(ab)²", "Write (ab)² in full", "It is ab times ab. Brackets may stand anywhere."),
        ("a ( b a ) b", "= a(ba)b", "Look at the middle", "We are told that ab = ba."),
        ("a ( a b ) b", "= a(ab)b", "Swap the two letters", "This is the only place where ab = ba is used."),
        ("a a b b", "= a²b²", "Collect", "So (ab)² = a²b² whenever a and b commute.")))
    add("proof-cancel", "proof", "Cancel with a left inverse", rest=True, **P(
        ("a x", "ax = ay", "Start from ax = ay", "The row shows the left side. Let b be a left inverse of a: ba = e."),
        ("b ( a x )", "b(ax) = b(ay)", "Write b in front, on both sides", "Equal things stay equal."),
        ("( b a ) x", "(ba)x = (ba)y", "Move the brackets", "Associativity, on both sides."),
        ("x", "x = y", "ba = e disappears", "So a left inverse is enough to cancel a from the left.")))
    add("powers-tail", "powers", "The powers of one element must repeat", tries=["2^6 mod 12"])

    # ── Lesson 2 ────────────────────────────────────────────────────────────
    add("gates", "gates", "Four gates to a group", "The set stops at the first gate it fails.", tries=["xy mod 8 on 1 3 5 7", "xy mod 9 on 1 3 5 7", "x + y mod 4 on 0 1 2 3", "xy mod 10 on 0 1 5 6"])
    add("gates-sign", "gates", "1 and −1 under ×", tries=["xy on 1 -1", "xy on 0 1", "xy on 0 1 -1"])
    add("gates-six", "gates", "1 to n − 1 under × mod n", tries=["xy mod 6 on 1 2 3 4 5", "xy mod 5 on 1 2 3 4"])
    add("gates-s3", "gates", "The six moves of a triangle", "e, r, q turn it; a, b, c flip it. xy means y first.", tries=["S3"])
    add("inverse", "inverse", "Look for the 1", "Row ×5, column +2 is the multiple a × 7.", a=3, n=10)
    add("inverse-none", "inverse", "A number without an inverse", a=6, n=15)
    add("addn", "addn", "Count up in steps of n", tries=["5 mod 13", "7 mod 30"])
    add("pairing-sixteen", "pairing", "Who undoes whom mod 16?", tries=["U16"])
    add("complete", "complete", "Fill a group table", "The lit row and column decide the cell.", tables=T(a_and_b_undo_each_other=FOUR, five_elements=FIVE))
    add("complete-three", "complete", "Three elements: only one way", tables=T(three=THREE))
    add("complete-klein", "complete", "Every square is e", tables=T(all_squares_e=KLEIN))
    add("gates-loop", "gates", "Every row is fine. Is it a group?", tables=T(a_careful_look=LOOP5))
    add("finish", "finish", "Finish the table yourself", table=TASK, clue="p ∘ p = q and p ∘ q = r, so q ∘ p = r too: q is a power of p.")
    add("cancel", "cancel", "Cancel from both ends", tries=["(ab)^2 = a^2 b^2", "(ab)^3 = a^3 b^3", "aba = aab"])
    add("cancel-ends", "cancel", "One letter on each side is enough", tries=["abab = abba", "a b a b a = a a b b a"])
    add("mirror", "mirror", "Fold the table", tries=["S3", "xy mod 7 on 1 2 4"])
    add("proof-squares-e", "proof", "If every square is e", rest=True, **P(
        ("a b", "ab", "Take any two elements", "We know that x² = e for every x. So every element is its own inverse."),
        ("a b ( e )", "= ab·e", "Write an e behind", "Nothing changes."),
        ("a b ( b a b a )", "= ab(ba)²", "Replace e by (ba)²", "ba is an element too, so its square is e."),
        ("a ( b b ) a b a", "= a(b²)aba", "Two b meet", "b² = e, so they disappear."),
        ("( a a ) b a", "= (a²)ba", "Two a meet", "a² = e, so they disappear too."),
        ("b a", "= ba", "ab = ba", "The group is abelian.")))
    add("pairing", "pairing", "Pair every element with its inverse", "Filled at the end: its own inverse.", tries=["Z8", "U7", "S3", "Z2xZ4"])
    add("pairing-seven", "pairing", "An odd number of elements", tries=["Z7"])
    add("pairing-eight", "pairing", "Everyone is its own inverse", tries=["U8", "U12"])
    add("factors", "factors", "Count row by row", tries=["2 4 6", "3 5", "2 2 2"])

    # ── Lesson 3 ────────────────────────────────────────────────────────────
    add("jump", "jump", "Jump by a on a circle of n", "The filled places are the ones it reaches.", n=12, a=5)
    add("jump-eight", "jump", "Jump by 8 on 12 places", n=12, a=8)
    add("orders-table", "orders", "Generators from a table", tables=T(four_elements=CYC4))
    add("orders-nine", "orders", "The numbers without a factor 3, × mod 9", tries=["U9"])
    add("orders-eight", "orders", "1, 3, 5, 7 under × mod 8", tries=["U8", "U5"])
    add("generators", "generators", "Tap the generators", n=10, clue="A generator shares no factor with n.")
    add("compare", "compare", "The same group or not?", "The number beside an element is its order.", tries=["Z4 and Z2xZ2", "Z6 and S3", "Z8 and Z2xZ4"])
    add("compare-six", "compare", "Two names for one group", tries=["Z6 and Z2xZ3"])
    add("compare-unit", "compare", "Multiplication dressed as addition", tries=["U8 and Z2xZ2", "U5 and Z4"])
    add("compare-eight", "compare", "Two groups of order 8 that are not abelian", tries=["D4 and Q8"])
    add("abelian", "abelian", "Split the exponents", tries=["72", "8", "30"])
    add("words", "words", "All words in x and y", "A line writes one more letter behind the word.", m=3)
    add("words-four", "words", "When xy has order 4", m=4)
    add("sort", "sort", "Sort a word", tries=["babab", "bbaaa"], m=3, n=2)
    add("sort-turn", "sort", "Sort with a turn", tries=["ba", "baab"], m=4, n=2, rule="turn")

    # ── Lesson 4 ────────────────────────────────────────────────────────────
    add("tiles", "tiles", "Blocks of equal size", "Change the block. When does it fit?", n=12, k=5)
    add("sizes-prime", "sizes", "A prime order", tries=["17", "91"])
    add("sizes-from", "sizes", "Strike out what is too small", tries=["30", "28"], **{"from": 11})
    add("subgroups", "subgroups", "All subgroups of a cyclic group", tries=["24", "20", "16"])
    add("subgroups-meet", "subgroups", "Where two subgroups meet", tries=["36"])
    add("cosets", "cosets", "Shift H until the group is covered", "The number beside an element is its block.", tries=["Z12 by 4", "Z12 by 3", "U13 by 3", "S3 by r"])
    add("cosets-sides", "cosets", "gH against Hg", tries=["S3 by a", "S3 by r"], sides=True)
    add("cosets-ten", "cosets", "Five blocks of two", tries=["Z10 by 5"])
    add("closure", "closure", "Does it stay inside?", "Red: a result that is not in the set.", tries=["Z12: 0 3 6 9", "Z12: 0 4 5 8", "S3: e r a"])
    add("closure-union", "closure", "Two subgroups put together", tries=["Z12: 0 4 8 | 0 6", "Z12: 0 6 | 0 3 6 9"])
    add("closure-odd", "closure", "The odd numbers and 0", tries=["Z8: 0 1 3 5 7", "Z8: 0 2 4 6"])
    add("closure-flips", "closure", "All x with x² = e", tries=["S3: e a b c", "Z2xZ4: 00 02 10 12"])
    add("smallest", "smallest", "Tap the smallest subgroup", group="Z12", hold=["9"], clue="Add 9 again and again: 9, 6, 3, 0.")
    add("classes", "classes", "Sort the elements by g⁻¹bg", "Each surface is one class.", tries=["S3", "Q8"])
    add("classes-abelian", "classes", "An abelian group", tries=["Z6"])
    add("classes-square", "classes", "The eight moves of a square", tries=["D4"])
    add("relation-commute", "relation", "Commuting is not an equivalence", group="S3", ask=["comm"])
    add("relation-square", "relation", "Equal squares", group="S3", ask=["square"])

    # ── Lesson 5 ────────────────────────────────────────────────────────────
    add("powers", "powers", "Powers go round in a circle", "One jump multiplies once more.", tries=["3^50 mod 7", "2^100 mod 9", "5^30 mod 6"])
    add("powers-digit", "powers", "The last digit of a power", tries=["7^222 mod 10", "3^45 mod 10"])
    add("powers-short", "powers", "The round can be shorter than p − 1", tries=["2^50 mod 7", "5^2027 mod 13"])
    add("powers-out", "powers", "The first power may never come back", tries=["2^50 mod 12", "6^9 mod 8"])
    add("squares", "squares", "Square again and again", tries=["3^45 mod 100", "7^45 mod 23"])
    add("reduce", "reduce", "Three moves for a large power", a=2, e=1000, n=13, clue="2, 4, 8, 3, 6, 12: and 12 is −1.")
    add("field", "field", "Is it a field?", "Red: a product 0. Lit: a product 1.", n=6)
    add("field-five", "field", "A prime modulus", n=5)
    add("ladder-ring", "ladder", "From ring to field", "It climbs to the highest name that fits.", **ladder([RINGS[k] for k in ("six", "integers", "rationals", "matrices")], RING_RUNGS, RING_RULES))
    add("ladder-even-ring", "ladder", "Even integers with + and ×", **ladder([RINGS["even"]], RING_RUNGS, RING_RULES))
    add("ladder-root", "ladder", "Numbers a + b√2", **ladder([RINGS["root"]], RING_RUNGS, RING_RULES))
    return f


def text(spec):
    return json.dumps(spec, ensure_ascii=False, indent=1) + "\n"


def fresh():
    """Every file on disk is what this script writes."""
    made = files()
    have = {n[:-5] for n in os.listdir(FOLDER) if n.startswith("dm-07-")}
    assert have == set(made), f"run _figs07.py --write: {sorted(have ^ set(made))}"
    for n, spec in made.items():
        assert open(os.path.join(FOLDER, n + ".json"), encoding="utf-8").read() == text(spec), f"{n}: run _figs07.py --write"


if __name__ == "__main__" and "--write" in sys.argv:
    made = files()
    for old in os.listdir(FOLDER):
        if old.startswith("dm-07-") and old[:-5] not in made:
            os.remove(os.path.join(FOLDER, old))
    for name, spec in made.items():
        with open(os.path.join(FOLDER, name + ".json"), "w", encoding="utf-8") as h:
            h.write(text(spec))
    print(len(made), "figures")
