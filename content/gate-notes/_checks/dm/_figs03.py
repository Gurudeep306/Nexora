"""The figures of chapter 3, written to dm/machines/dm-03-*.json:  python3 content/gate-notes/_checks/dm/_figs03.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import Figures

FIGS = Figures("03")
add = FIGS.add

# ── 3.1 Sets ────────────────────────────────────────────────────────────────
add("boxes", "sets/boxes", "Element, subset, both or neither?", "The first level under A holds its elements. Deeper levels belong to the elements.",
    sets=["{1, {2}, {1, 2}}", "{1, 2, {1, 2}}", "{∅, {∅}}"], tests=["{2}", "2", "{1}", "{{2}}", "∅"])
add("ex-empty", "sets/boxes", "A box that holds an empty box", "∅ here is an element of A, like any other thing.", sets=["{∅}", "∅"], tests=["∅", "{∅}"])
add("ex-chain", "sets/boxes", "One level at a time", "1 lies two levels down.", sets=["{{1}}", "{1, {1}}"], tests=["1", "{1}"])
add("ex-own", "sets/boxes", "Every element is a subset too", "Test the elements one after the other.", sets=["{∅, {∅}, {∅, {∅}}}"], tests=["{∅}", "{∅, {∅}}", "{{∅}}"])
add("try-tray", "sets/tray", "Which cards are members of P(A)?",
    ask="A = {1, {2}}. Tap every card that is an element of P(A).", clue="X ∈ P(A) means X ⊆ A. Take the braces off X and look up what is inside.",
    cards=[{"text": "∅", "yes": True, "why": ""},
           {"text": "1", "why": "1 is an element of A. The members of P(A) are sets."},
           {"text": "{1}", "yes": True, "why": ""},
           {"text": "{2}", "why": "That would need 2 ∈ A. A has the element {2}, not 2."},
           {"text": "{{2}}", "yes": True, "why": ""},
           {"text": "{1, 2}", "why": "That would need 2 ∈ A. A has the element {2}, not 2."},
           {"text": "{1, {2}}", "yes": True, "why": ""}],
    right="Right: 4 members, and 2² = 4, because A has two elements.")
add("power", "sets/power", "Every new element doubles the power set", "ab stands for {a, b}.", "last", tries=["a b c", "a b c d", "a b", ""])
add("ex-inout", "sets/picks", "Some elements have no choice", "An end shows the subset.",
    heading="Subsets of {1, 2, 3, 4} with 1 and without 2", wide=0.55,
    items=[{"name": "1", "picks": ["in"], "why": "1 must be in. That is one choice, not two."},
           {"name": "2", "picks": ["out"], "why": "2 must stay out. Again one choice."},
           {"name": "3", "picks": ["in", "out"], "why": "3 is free: two choices for every path."},
           {"name": "4", "picks": ["in", "out"], "why": "4 is free as well."}],
    end="Only the free elements count: two of them, so 2² subsets.")
add("ex-tower", "sets/boxes", "P(P(P(∅))), opened", "Each element is a subset of {∅, {∅}}.", sets=["{∅, {∅}, {{∅}}, {∅, {∅}}}"], tests=["{{∅}}", "{∅}"])
add("ex-toggle", "sets/toggle", "Partners: with 1 and without 1", "The filled ones have even size.", "last", n=3)
add("pairs", "sets/pairs", "How many pairs (A, B)?", "The numbers in the picture count the places that are open to one element.",
    rules=["sub", "apart", "cover", "proper", "any"], n=3)
add("ex-tree", "sets/pairTree", "All pairs with A ⊆ B, written out", "1, 12 means A = {1}, B = {1, 2}.", "last", rule="sub")
add("ex-proper", "sets/pairs", "Proper subsets only", "Count A ⊆ B, then take away A = B.", rules=["proper"], n=4)
add("ex-meet", "sets/pairs", "Exactly one shared element", "The shared element is chosen first.", rules=["meet"], n=4)

# ── 3.2 Identities ──────────────────────────────────────────────────────────
add("shade", "sets/shade", "A set expression, shaded from the inside out", "Each region is one way to be in or out of the three sets.", "last",
    tries=["(A ∪ B) − C", "A − (B − C)", "(A ∪ B)' ∪ (A ∩ B)"])
add("ex-absorb", "sets/shade", "The larger set swallows the smaller", None, "last", names={"A": "A", "B": "B"}, tries=["A ∪ (A ∩ B)", "A ∩ (A ∪ B)"])
add("ex-twice", "sets/shade", "Take away what is not in B", None, "last", names={"A": "A", "B": "B"}, tries=["A − (A − B)"])
add("ex-ring", "sets/shade", "Three differences and the middle", None, "last", tries=["(A − B) ∪ (B − C) ∪ (C − A)", "(A − B) ∪ (B − C) ∪ (C − A) ∪ (A ∩ B ∩ C)"])
add("equal", "sets/equal", "Both sides on one picture", "XY: both sides keep the region. One letter alone: they differ there.",
    tries=["(A − B) − C = A − (B − C)", "A ∩ (B ⊕ C) = (A ∩ B) ⊕ (A ∩ C)", "(A ∪ B) − C = A ∪ (B − C)"])
add("ex-swap", "sets/equal", "A − B against B − A", None, tries=["A − B = B − A"])
add("ex-spread", "sets/equal", "Does ∩ spread over − ?", None, tries=["A ∩ (B − C) = (A ∩ B) − (A ∩ C)", "A ∪ (B − C) = (A ∪ B) − (A ∪ C)"])
add("ex-demorgan", "sets/equal", "Taking away a union", None, tries=["A − (B ∪ C) = (A − B) ∪ (A − C)", "A − (B ∪ C) = (A − B) ∩ (A − C)"])
add("try-pick", "sets/pick", "Shade it yourself", expr="(A − B) ∪ (B ∩ C)", clue="Do the two brackets one after the other. A region stays if one of them keeps it.")
add("bits", "sets/bits", "Two sets as rows of bits", "Column i belongs to element i.", tries=["110010 011011", "1010 0110 0011", "1111 0101"], ops=["⊕", "∩", "∪", "−"])
add("ex-self", "sets/bits", "A set meets itself", None, tries=["1011 1011", "1011 0000", "1011 1111"], ops=["⊕"])
add("ex-three", "sets/shade", "Three sets: an odd number of them", None, "last", tries=["A ⊕ B ⊕ C"])
add("ex-solve", "sets/bits", "Solve for the unknown set", "Y is A ⊕ X. Adding A once more gives X.", tries=["1101 0111"], ops=["⊕"])
add("claims", "sets/claims", "Test a claim about all subsets", "The lit subset is X, the filled one Y. 12 stands for {1, 2}.",
    tries=["|X| = |X'|", "X − Y = Y − X", "X ⊆ X ∪ Y", "|X ∪ Y| = |X| + |Y|"], ways=["all", "some"])
add("ex-inside", "sets/claims", "An intersection is never larger", None, tries=["X ∩ Y ⊆ X", "X ⊆ X ∩ Y"], ways=["all"])
add("ex-less", "sets/claims", "Subtract the sizes?", None, tries=["|X − Y| = |X| − |Y|"], ways=["all", "some"])
add("ex-sum", "sets/claims", "Nothing gets lost", None, tries=["|X ∪ Y| + |X ∩ Y| = |X| + |Y|", "|X ⊕ Y| = |X| + |Y|"], ways=["all"])

# ── 3.3 Proofs ──────────────────────────────────────────────────────────────
add("dominoes", "sets/dominoes", "A base, a step, and the run", "A filled number is a proved case.", claims=["sum", "pow", "cube"], broken=["none", "base", "step"])
add("polygon", "sets/polygon", "The polygon gains a corner", "Filled lines are sides, thin lines are diagonals.", n=5)
add("triangle", "sets/triangle", "sum(m + n) cut into three pieces", None, "last", m=3, n=3)
add("ex-odd", "sets/dominoes", "The odd numbers add up to a square", None, claims=["odd"], broken=["none", "base"])
add("ex-stamps", "sets/strong", "A step of length 4 needs 4 bases", "Choose fewer base cases and see which chains stop.",
    **{"from": 12, "jump": 4, "bases": ["4 + 4 + 4", "4 + 4 + 5", "4 + 5 + 5", "5 + 5 + 5"], "claim": "n = 4a + 5b from 12 on"})
add("ex-horses", "sets/dominoes", "Good base, one broken step", None, claims=["horses", "next"])
add("try-proof", "sets/choose", "Complete the induction",
    ask="Claim: 1 + 2 + 4 + … + 2^n = 2^(n+1) − 1 for every n ≥ 0. Fill the four gaps.",
    lines=["Base n = 0:  left side 1, right side [1]", "Assume:      the claim for [2]", "Add to both sides: [3]", "New right side:    [4]"],
    clue="The next power after 2^n is 2^(n+1), and 2^(n+1) + 2^(n+1) = 2^(n+2).",
    gaps=[{"label": "[1]", "answer": "1", "why": "Put n = 0 into 2^(n+1) − 1."},
          {"label": "[2]", "options": ["n", "n + 1", "all n"], "answer": "n", "why": "Assuming n + 1 would assume what has to be proved."},
          {"label": "[3]", "options": ["2^n", "2^(n+1)", "n + 1"], "answer": "2^(n+1)", "why": "The left side for n ends in 2^n. The next term is one power higher."},
          {"label": "[4]", "options": ["2^(n+1) − 1", "2^(n+2) − 1", "2^(n+2)"], "answer": "2^(n+2) − 1", "why": "Add the new term to 2^(n+1) − 1."}],
    right="Right. The assumption was used exactly once: when 1 + … + 2^n was replaced by 2^(n+1) − 1.")
even = {"claim": "if n² is even, n is even", "p": "n² even", "q": "n even", "np": "n² odd", "nq": "n odd",
        "direct": {"ok": False, "start": "n² = 2k for some k. We want n itself.", "mid": "n = √(2k). A root says nothing about even or odd.", "end": "The given part is the complicated one. Start from the simple end: from n."},
        "contra": {"ok": True, "start": "Take n = 2k + 1.", "mid": "n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1.", "end": "n² is odd. So “n odd gives n² odd”, and that says the same as the claim."},
        "clash": {"ok": True, "start": "n² is even, and n = 2k + 1 is odd.", "mid": "Then n² = 2(2k² + 2k) + 1 is odd. But it was even.", "end": "Both cannot be. So n odd is impossible when n² is even."}}
sums = {"claim": "if a + b ≥ 15, one of them is ≥ 8", "p": "a + b ≥ 15", "q": "one ≥ 8", "np": "a + b ≤ 14", "nq": "both ≤ 7",
        "direct": {"ok": False, "start": "Only the sum is known. We want a or b alone.", "mid": "a = 15 − b, and b is unknown. We would have to split into cases.", "end": "“Or” in the wanted part is a sign: its opposite is an “and”, which is easier to start from."},
        "contra": {"ok": True, "start": "The opposite of “a ≥ 8 or b ≥ 8” is “a ≤ 7 and b ≤ 7”, for whole numbers.", "mid": "Add the two: a + b ≤ 14.", "end": "Both small gives a small sum. So a sum of 15 or more needs one that is at least 8."},
        "clash": {"ok": True, "start": "a + b ≥ 15, and both are at most 7.", "mid": "Then a + b ≤ 14 and a + b ≥ 15.", "end": "No number does both, so the second assumption was wrong."}}
square = {"claim": "if n is odd, n² is odd", "p": "n odd", "q": "n² odd", "np": "n even", "nq": "n² even",
          "direct": {"ok": True, "start": "Write what odd means: n = 2k + 1.", "mid": "n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1.", "end": "Twice something plus 1: odd. The direct route was short, so take it."},
          "contra": {"ok": False, "start": "n² = 2k. We want n even.", "mid": "n = √(2k) says nothing.", "end": "Here the opposite is the harder start. Go back to the direct route."},
          "clash": {"ok": True, "start": "n is odd and n² is even.", "mid": "n = 2k + 1 gives n² odd. But it was even.", "end": "It works, but it only wraps the direct proof into two more lines."}}
add("routes", "sets/routes", "One claim, three routes", "Try each route on each claim.", claims=[even, sums, square], first="direct")
add("ex-hunt", "sets/hunt", "One bad number is enough", None, claims=["p11"])
add("ex-irrational", "sets/routes", "Rational plus irrational", "x ∉ ℚ says that x is irrational. r is rational.",
    claims=[{"claim": "if x is irrational, so is x + r", "p": "x ∉ ℚ", "q": "x + r ∉ ℚ", "np": "x ∈ ℚ", "nq": "x + r ∈ ℚ",
             "direct": {"ok": False, "start": "x is not a fraction. That tells us what x is not.", "mid": "There is nothing to calculate with.", "end": "“Not” at the start is a sign to turn round: the opposite gives a fraction to work with."},
             "contra": {"ok": True, "start": "x + r = p/q is a fraction, and so is r.", "mid": "x = p/q − r, a difference of two fractions.", "end": "So x is a fraction. Turned round: x irrational makes x + r irrational."},
             "clash": {"ok": True, "start": "x is irrational, and x + r is a fraction.", "mid": "x = (x + r) − r is a difference of fractions, so a fraction. Clash.", "end": "The sum cannot be a fraction."}}], first="contra")
add("ex-long", "sets/hunt", "Forty good cases", None, claims=["p41", "six"])
add("towers", "sets/towers", "Every block is used once", "The gcd takes the shorter row of each prime, the lcm the longer one.", tries=["12 18", "8 12", "20 50", "9 10"])
add("ex-coprime", "sets/towers", "Nothing in common", None, tries=["9 10", "4 15"])
add("ex-share", "sets/towers", "The same gcd and lcm from two pairs", None, tries=["8 12", "4 24"])

# ── 3.4 Countable sets ──────────────────────────────────────────────────────
add("walk", "sets/walk", "Walk along the diagonals", "The numbers give the order of the walk.", kind="pairs", tries=["1 2", "0 3", "4 0"])
add("code", "sets/code", "The number of a finite set", "Each place is worth twice the one before.", tries=["0 2 3", "1 4", ""])
add("ex-integers", "sets/list", "One positive, one negative", None, kind="integers", tries=["-3", "5"])
add("ex-strings", "sets/list", "Short strings first", None, kind="strings", tries=["ba", "abb"])
add("ex-fractions", "sets/walk", "Fractions on the same grid", "A dot marks a value that was there before.", kind="fractions", tries=["3/2", "1/4"])
add("flip", "sets/flip", "A row that no list has", "Change the diagonal, and every row differs from the new one somewhere.", tries=["0110 1010 1110 0001", "00000 11111 01010 10101 00111", "111 000 101"])
add("ex-flip", "sets/flip", "Work out the missing row", None, tries=["1011 0010 1101 0111"])
add("ex-finite", "sets/flip", "A list of finite sets", "Row i shows which numbers are in the i-th set.", tries=["0000 1000 0100 1100"])
add("pour", "sets/pour", "Which set never gets full?", "Rows are sets, places are elements.", tries=["3 ∞ 2", "2 3 1", "∞ 0 ∞"])
add("ex-full", "sets/pour", "Four finite sets", None, tries=["2 4 1 3"])
add("ex-many", "sets/walk", "Endlessly many sets, each a row", "Row i is the i-th set.", kind="pairs", tries=["2 1", "3 0"])
add("try-tray2", "sets/tray", "Which ones can be listed?",
    ask="Tap every set that is countable. Arrows mean: all functions from the first set to the second.",
    clue="Count the free choices that fix one member. Finitely many choices from ℕ: countable.",
    cards=[{"text": "ℤ × ℤ", "yes": True, "why": ""},
           {"text": "ℕ → {0, 1}", "why": "One free choice for every number: endless rows of 0 and 1."},
           {"text": "{0, 1} → ℕ", "yes": True, "why": ""},
           {"text": "P(ℕ)", "why": "A subset says in or out for every number. That is an endless row of 0 and 1."},
           {"text": "the primes", "yes": True, "why": ""},
           {"text": "C programs", "yes": True, "why": ""},
           {"text": "ℝ", "why": "Already the numbers 0.b₁b₂b₃… with digits 0 and 1 cannot be listed."}],
    right="Right. Each of the four is fixed by a finite piece of information.")

if __name__ == "__main__":
    FIGS.write()
