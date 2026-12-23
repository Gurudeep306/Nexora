"""Chapter 2: the figure files, and the worlds and formulas the checks share with them.

    python3 content/gate-notes/_checks/dm/_figs02.py    # writes machines/dm-02-*.json

A formula or a world of a figure is written once, here; the check scripts read it back with fig(name).
"""
import json
import os

from dmlib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/dm/machines")
FIGS = {}


def add(name, view, title, hint=None, rest=None, **data):
    spec = {"kind": "discrete", "view": f"predicates/{view}", "title": title}
    if hint:
        spec["hint"] = hint
    if rest:
        spec["rest"] = rest
    FIGS[name] = {**spec, "data": data}


def fig(name):
    return FIGS[name]["data"]


LAST = "last"
MAPS = "Every world with two elements is one cell."
ALL_CLASS = ["∀x (S(x) → K(x))", "∀x (S(x) ∧ K(x))", "∃x (S(x) ∧ K(x))", "∃x (S(x) → K(x))"]
PEOPLE = ["Asha", "Ravi", "Neha", "Kabir", "Isha", "Dev"]
STUDENTS = {"S": "student", "K": "knows C"}

# ── Lesson 1: from English to quantifiers ───────────────────────────────────
add("first-big", "numbers", "∀ asks everybody, ∃ looks for one", "The search stops as soon as the answer is settled.", tries=["∀x (x ≤ 4)", "∃x (x > 4)", "∀x (x > 0)", "∃x (x > 9)"])
add("all-some", "walk", "Four formulas walk over four people", "Watch the row of somebody who is not a student.", letters=STUDENTS, names=PEOPLE, worlds=["SK K SK -", "- S S", "SK S K"], tries=ALL_CLASS)
add("ex-empty-class", "walk", "Nobody here is a student", letters=STUDENTS, names=PEOPLE, worlds=["K - K"], tries=[ALL_CLASS[0], ALL_CLASS[2]])
add("ex-two-subjects", "walk", "Is anything both an apple and a mango?", letters={"A": "apple", "M": "mango", "S": "sweet"}, worlds=["AS M -", "AS MS -"], tries=["∀x ((A(x) ∧ M(x)) → S(x))", "∀x ((A(x) ∨ M(x)) → S(x))"])
JOIN = "∀x (S(x) → (A(x) → P(x))) ↔ ∀x ((S(x) ∧ A(x)) → P(x))"
add("ex-condition", "law", "Two arrows, or one arrow with ∧", tries=[JOIN], because={JOIN: "“If S, then if A, then P” says “if S and A, then P”."})
WEAK = "∃x (A(x) → B(x)) → ∃x (A(x) ∧ B(x))"
add("ex-tell-apart", "law", "Where the wrong “some” is true", MAPS, tries=[WEAK])
SENTENCES = [("All S are K", "∀x (S(x) → K(x))"), ("Not all S are K", "¬∀x (S(x) → K(x))"), ("Some S is not K", "∃x (S(x) ∧ ¬K(x))"), ("No S is K", "¬∃x (S(x) ∧ K(x))"), ("Only S are K", "∀x (K(x) → S(x))")]
add("not-none-only", "flip", "People join, and sentences change their value", "Two of the five sentences always change together.", letters=STUDENTS, names=PEOPLE, worlds=["- SK S K", "S S SK", "K SK S"], sentences=[{"say": s, "f": f} for s, f in SENTENCES])
NONE = "∀x (B(x) → ¬M(x)) ↔ ¬∃x (B(x) ∧ M(x))"
add("ex-none-two-ways", "law", "Two ways to write “none”", MAPS, tries=[NONE])
add("ex-only", "walk", "Only members vote", letters={"M": "member", "V": "votes"}, worlds=["MV M -", "MV V M"], tries=["∀x (V(x) → M(x))", "∀x (M(x) → V(x))"])
NOTALL = "¬∃x (A(x) ∧ B(x)) → ¬∀x (A(x) → B(x))"
add("ex-none-not-all", "law", "Does “none” give “not all”?", MAPS, tries=[NOTALL])
add("ex-unless", "write", "Write the sentence", ask="S: student, P: passes, R: registered. Write “No student passes unless registered”.", form="∀x ((S(x) ∧ {1}) {2} {3})",
    gaps=[{"label": "Second condition", "options": ["P(x)", "¬P(x)"]}, {"label": "Connective", "options": ["→", "∧"]}, {"label": "Conclusion", "options": ["R(x)", "¬R(x)"]}], answer=["P(x)", "→", "R(x)"], clue="Think of a student who passed. What must be true of this student?", right="A student who passes must be registered.")
ABC = ["a", "b", "c"]
add("two-quantifiers", "grid", "Who likes whom", "Rows are asked by x, columns by y.", rows=ABC, mark="x likes y", grids=["ab bb cb", "ab bc ca", "aa ab ac"], patterns=["∀x ∃y", "∃x ∀y", "∃y ∀x"], sayings={"∀x ∃y": "Everyone likes someone", "∃x ∀y": "Someone likes everyone", "∃y ∀x": "Someone is liked by everyone"})
add("ex-liked-by", "grid", "Everyone is liked by someone", rows=ABC, mark="x likes y", grids=["ab ac ba", "ab ac"], patterns=["∀y ∃x"], sayings={"∀y ∃x": "Everyone is liked by someone"})
STAR = "∃y ∀x (x ≠ y → R(x,y))"
add("ex-else", "arrows", "Everyone else knows this person", "x → y says that x knows y.", tries=[STAR, "∃y ∀x R(x,y)"], worlds=["ac bc", "ab bc ca"])
add("ex-every-problem", "write", "Write the sentence", ask="S: student, P: problem, R(x,y): x solved y. Write “Some student solved every problem”.", form="∃x (S(x) {1} ∀y (P(y) {2} R(x,y)))",
    gaps=[{"label": "After the student", "options": ["→", "∧"]}, {"label": "After the problem", "options": ["→", "∧"]}], answer=["∧", "→"], clue="∃ goes with ∧ and ∀ goes with →, each at its own place.", right="∃ took ∧, ∀ took →.")
add("ex-no-every", "grid", "Does anybody like every lecture?", rows=ABC, cols=["p", "q", "r"], mark="student x likes lecture y", grids=["ap aq bq cr", "ap aq ar bq"], patterns=["∃x ∀y"], sayings={"∃x ∀y": "Some student likes every lecture"})
add("exactly-one", "exact", "Exactly one mother for every child", "Rows are children, columns are mothers.", rows=ABC, cols=["p", "q", "r"], mark="y is the mother of x", grids=["ap bp cq", "ap bp bq cr", "ap cq"])
ATMOST = "∀x ∀y ((P(x) ∧ P(y)) → x = y)"
add("ex-at-most", "law", "At most one", tries=[ATMOST])
UNIQUE = "∃!x P(x) ↔ ∃y ∀z (P(z) ↔ z = y)"
add("ex-one-iff", "law", "Exactly one, with a single ↔", tries=[UNIQUE], because={UNIQUE: "The y has P (take z = y), and whatever has P is y."})
add("ex-one-each", "exact", "One for each, not one for all", rows=ABC, cols=["1", "2", "3"], mark="student x sits on chair y", grids=["a1 b2 c3", "a1 b1 c1"])
add("ex-functions", "exact", "Each row chooses one column", rows=["1", "2", "3"], mark="R(x, y)", grids=["12 22 31", "11 12 23 31"])

# ── Lesson 2: order, negation, reading ──────────────────────────────────────
add("inner-first", "arrows", "The inner part is settled first", "The ring is x. The inner quantifier looks at the arrows for this x only.", tries=["∀x ∃y R(x,y)", "∃x ∀y R(x,y)"], worlds=["ab bc ca", "aa ab ac bc"])
add("order", "order", "A key for every lock, or one key for all", "Rows are locks x, columns are keys y.", rows=ABC, cols=["p", "q", "r"], mark="key y opens lock x", grids=["ap bq cr", "aq bq cq cr", "ap bq"])
add("ex-smaller", "numbers", "Is there always a smaller one?", tries=["∀x ∃y (y < x)", "∀x ∃y (y ≤ x)"])
add("ex-one-for-all", "numbers", "One y that serves every x", tries=["∃y ∀x (y|x)", "∃y ∀x (y·x = x)", "∃y ∀x (y + x = x)"])
SWAP = "∀x ∀y R(x,y) ↔ ∀y ∀x R(x,y)"
add("ex-same-kind", "law", "Two of the same kind", MAPS, tries=[SWAP, SWAP.replace("∀", "∃")], because={SWAP: "Both sides ask for every pair.", SWAP.replace("∀", "∃"): "Both sides ask for one pair."})
AE_EA = "∀x ∃y R(x,y) → ∃y ∀x R(x,y)"
add("ex-count-order", "law", "Where the order matters", MAPS, tries=[AE_EA])
NEG = ["¬∀x ∃y (P(x,y) → Q(y))", "¬∃x (∀y A(x,y) ∧ ∀z B(x,z))", "¬∀x ∀y (x < y)"]
add("push-not", "negate", "The ¬ walks inwards", "The filled block is the sign that moved.", tries=NEG)
add("task-negate", "write", "Finish the negation", ask="Fill the gaps so that this line says the same as ¬∀x (P(x) → ∃y R(x,y)).", form="{1}x (P(x) {2} {3}y ¬R(x,y))",
    gaps=[{"label": "First quantifier", "options": ["∀", "∃"]}, {"label": "Connective", "options": ["→", "∧"]}, {"label": "Second quantifier", "options": ["∀", "∃"]}], answer=["∃", "∧", "∀"], clue="Flip each quantifier the ¬ passes. An implication fails when its left side is true and its right side is false.")
add("ex-not-friend", "negate", "Not everyone has a friend", tries=["¬∀x ∃y F(x,y)"])
add("ex-not-some", "negate", "No student is bored", tries=["¬∃x (S(x) ∧ B(x))"])
add("ex-not-unique", "negate", "Not exactly one", tries=["¬∃x (P(x) ∧ ∀y (P(y) → y = x))"])
add("ex-not-limit", "negate", "Three quantifiers and an arrow", tries=["¬∀e ∃d ∀x (N(x,d) → C(x,e))"])
add("claim", "numbers", "Prove it, or break it", "Grey numbers were never needed.", tries=["∀x (x|6 → x ≤ 3)", "∀x (x|4 → x ≠ 3)", "∃x (2|x ∧ 3|x)"])
add("ex-no-half", "numbers", "A witness that does not exist", tries=["∃x (x + x = 5)"])
NOTHING = "¬∃x P(x) → ∀x (P(x) → ∃y Q(x,y))"
add("ex-nothing", "law", "No x has P", tries=[NOTHING], because={NOTHING: "Without an x that has P, every implication has a false left side."})
add("ex-partner", "numbers", "A partner for every number", tries=["∀x ∃y (x + y = 7)"])
LADDER = ["∀x ∀y R(x,y)", "∃y ∀x R(x,y)", "∀x ∃y R(x,y)", "∃x ∃y R(x,y)"]
DOWN = {LADDER[2]: "The one y that serves all serves each x.", LADDER[3]: "Take any x: the full column has a mark in its row."}
add("ex-ladder", "imply", "What does one full column give?", given=LADDER[1], tries=[LADDER[2], LADDER[3], LADDER[0]], because=DOWN)
PRIME = "x ≠ 1 ∧ ∀y (y|x → (y = 1 ∨ y = x))"
SQUARE = "∃y (x = y · y)"
EVEN = "∃y (x = y + y)"
says = lambda *t: [{"f": f, "name": n} for f, n in t]
add("says", "says", "Which numbers pass?", "Numbers that passed stay lit.", rest=LAST, tries=says((PRIME, "a prime number"), (EVEN, "even"), (SQUARE, "a perfect square")))
add("ex-says-least", "says", "x divides everything", tries=says(("∀y (x|y)", "the number 1")))
COMPOSITE = "∃y ∃z (y ≠ 1 ∧ (z ≠ 1 ∧ x = y · z))"
add("ex-says-composite", "says", "Two factors, neither of them 1", tries=says((COMPOSITE, "composite")))
add("ex-no-largest", "numbers", "Always a larger one", tries=["∀x ∃y (y > x)"])
add("ex-pull-not", "negate", "From “no one knows everything”", tries=["¬∃x ∀y K(x,y)"])

# ── Lesson 3: laws and validity ─────────────────────────────────────────────
FA, FE = "∀x P(x) → ∃x P(x)", "∃x P(x) → ∀x P(x)"
add("first-law", "law", "True in every world, or not", "The dash means neither a nor b.", tries=[FA, FE], because={FA: "The world is never empty, so one of its elements is a witness."})
OR_OUT = "(∀x P(x) ∨ ∀x Q(x)) → ∀x (P(x) ∨ Q(x))"
OR_IN = "∀x (P(x) ∨ Q(x)) → (∀x P(x) ∨ ∀x Q(x))"
AND_IN = "(∃x P(x) ∧ ∃x Q(x)) → ∃x (P(x) ∧ Q(x))"
IMP_IN = "∀x (P(x) → Q(x)) → (∀x P(x) → ∀x Q(x))"
add("law", "law", "Try to break it with two elements", MAPS, tries=[OR_IN, OR_OUT, IMP_IN], because={OR_OUT: "If all have P, then all have P or Q; the same for Q.", IMP_IN: "Every x has P, and P gives Q, so every x has Q."})
add("ex-two-witnesses", "law", "Two ∃s, two witnesses", MAPS, tries=[AND_IN])
IFF_IN = "∀x (P(x) ↔ Q(x)) → (∀x P(x) ↔ ∀x Q(x))"
IFF_OUT = "(∀x P(x) ↔ ∀x Q(x)) → ∀x (P(x) ↔ Q(x))"
add("ex-iff", "law", "The same law with ↔", MAPS, tries=[IFF_IN, IFF_OUT], because={IFF_IN: "If P and Q agree at every x, they agree about “all”."})
add("ex-count-break", "law", "The two worlds that break it", MAPS, tries=[OR_IN])
THREE = "(∃x P(x) ∧ (∃x Q(x) ∧ ∃x ¬(P(x) ∨ Q(x)))) → ∃x (P(x) ∧ Q(x))"
add("ex-three-elements", "law", "Two elements are not enough", tries=[THREE])
CHAIN_NO = "(∀x (A(x) → B(x)) ∧ ∃x (B(x) ∧ C(x))) → ∃x (A(x) ∧ C(x))"
CHAIN_YES = "(∀x (A(x) → B(x)) ∧ ∃x (A(x) ∧ C(x))) → ∃x (B(x) ∧ C(x))"
add("ex-syllogism", "law", "Which conclusion follows?", tries=[CHAIN_NO, CHAIN_YES], because={CHAIN_YES: "The x that has A and C also has B, so it has B and C."})
add("task-break", "break", "Break the law yourself", f=OR_IN, letters=["P", "Q"], size=2, answer=["P", "Q"], clue="Every element needs P or Q. But neither P nor Q may cover both elements.")
add("past", "past", "W is let out of the quantifier", "W has no x, so it is the same for every element.", quant="∀")
W_OR = "∀x (P(x) ∨ W) ↔ (∀x P(x) ∨ W)"
W_WRONG = "∀x (P(x) → W) ↔ (∀x P(x) → W)"
add("ex-w-two", "law", "W false, then W true", "Rows: who has P. Columns: the value of W.", tries=[W_OR, W_WRONG], because={W_OR: "W true makes both sides true; W false leaves ∀x P(x) on both."})
DRINKER = "∃x (P(x) → ∀y P(y))"
add("ex-drinker", "law", "One x that speaks for all", tries=[DRINKER], because={DRINKER: "If all have P, any x works. If not, take an x without P: its left side is false."})
PRENEX = "(∃x P(x) → ∀y Q(y)) ↔ ∀x ∀y (P(x) → Q(y))"
add("ex-prenex", "law", "All quantifiers in front", MAPS, tries=[PRENEX])
RENAME = "(∀x P(x) ∨ ∀x Q(x)) ↔ ∀x ∀y (P(x) ∨ Q(y))"
add("ex-rename", "law", "Rename, then pull out", MAPS, tries=[RENAME, "(∀x P(x) ∨ ∀x Q(x)) ↔ ∀x (P(x) ∨ Q(x))"])
GIVEN = "∀x ∃y R(x,y)"
FOUR = ["∃y ∃x R(x,y)", "∃y ∀x R(x,y)", "∀y ∃x R(x,y)", "¬∃x ∀y ¬R(x,y)"]
add("implied", "imply", "A mark in every row: what follows?", "● in row x and column y says R(x, y).", given=GIVEN, tries=FOUR, because={FOUR[0]: "The domain is not empty: take any x, and its row has a mark.", FOUR[3]: "Push the ¬ in: it is the given sentence itself."})
add("ex-loops", "imply", "Marks on the diagonal", given="∀x R(x,x)", tries=[GIVEN, FOUR[2], FOUR[1]], because={GIVEN: "Take y = x.", FOUR[2]: "Take x = y."})
SYM = "∀x ∀y (R(x,y) → R(y,x))"
TRANS = "∀x ∀y ∀z ((R(x,y) ∧ R(y,z)) → R(x,z))"
REFL = "∀x R(x,x)"
add("ex-symmetric", "imply", "A second premise helps", given=f"{GIVEN} ∧ {SYM}", say="a mark in every row, and symmetric", tries=[FOUR[2], FOUR[1]], because={FOUR[2]: "Row y has a mark at some x, and symmetry turns it round: R(x, y)."})
add("ex-together", "imply", "Three facts together", given=f"{GIVEN} ∧ ({SYM} ∧ {TRANS})", say="a mark in every row, symmetric, transitive", tries=[REFL], because={REFL: "x has a partner y. Symmetry gives the way back, and transitivity gives R(x, x)."})
add("induction", "induct", "A start and a step", "T means: forced by the start and the step.", start=0)
add("ex-down", "induct", "From 5 downwards", start=5, step="-1", fixed=True)
add("ex-by-two", "induct", "Steps of two", start=0, step="+2", fixed=True)

# ── Lesson 4: interpretations, models, logic programs ───────────────────────
NAMED = {REFL: "every element has a loop", SYM: "every arrow has its way back", TRANS: "two arrows in a row have a direct one"}
add("first-world", "arrows", "One sentence, two worlds", "Change the arrows and the value may change.", tries=[GIVEN], worlds=["ab ba cb", "ab bc"])
add("world", "arrows", "Is it true in this world?", "Take one x, settle the inner part, then the next x.", tries=[SYM, REFL, TRANS], worlds=["ab ba bc", "aa bb cc ab", "ab ba"], names=NAMED)
add("ex-divides", "numbers", "One formula, two meanings", tries=["∃x ∀y (x|y)", "∃x ∀y (y|x)", "∃x ∀y (y ≤ x)"])
add("ex-count-symmetric", "law", "The symmetric relations on two elements", MAPS, tries=[SYM])
BARBER = "¬∃x ∀y (S(x,y) ↔ ¬S(y,y))"
add("ex-barber", "law", "The barber", "S(x, y): x shaves y.", tries=[BARBER], because={BARBER: "Take y = x: it would say S(x, x) ↔ ¬S(x, x), which is false."})
add("ex-no-chain", "arrows", "No two arrows in a row", tries=[TRANS], worlds=["ab cd", "ab ba"], names=NAMED)
ASYM = "∀x ∀y (R(x,y) → ¬R(y,x))"
add("task-draw", "draw", "Draw a model with three elements", sentences=[GIVEN, ASYM], names=ABC, answer="a>b,b>c,c>a", clue="Every element needs an arrow out, and no arrow may have its way back. Go round.")
COVER = "∃s ∃t ∀v (R(s,v) ∨ R(t,v))"
add("small", "small", "Keep the witnesses, drop the rest", "The tags show which ∃ an element answers.", f=COVER, worlds=["aa ab ac ad be bf bg", "ab ba bc bd"], say="Two elements s and t together have an arrow to everybody.")
add("chain", "chain", "A model that can never be finished", "Change the number of elements and try to close the chain.")
BOTH = "¬∃x ∃y (R(x,y) ∧ R(y,x))"
add("ex-same-element", "law", "x and y may be the same", tries=[BOTH])
add("ex-loop-model", "arrows", "One element with a loop", tries=[GIVEN, TRANS], worlds=["aa"])
ONLY_TWO = "∃s ∃t ∀v (v = s ∨ v = t)"
add("ex-upper", "small", "A sentence that allows two elements", f=ONLY_TWO, worlds=["ab", "aa"], say="Every element is s or t.")
R92 = ["¬Q(x) ∨ P(x) ∨ ¬R(a)", "R(a) ∨ ¬Q(a)", "Q(a)", "¬P(y)"]
clauses = lambda *t: [{"name": n, "lines": l} for n, l in t]
add("resolve", "resolve", "Down to the empty clause", "The two clauses with a thick outline are used in this step.", tries=clauses(("GATE 1992", R92), ("Everyone who works", ["¬W(x) ∨ P(x)", "¬P(x) ∨ H(x)", "W(a)", "¬H(a)"]), ("No clash", ["¬P(x) ∨ Q(x)", "P(a)", "¬Q(b)"])))
add("program", "program", "A rule becomes a sentence", "Watch the variable that stands only in the body.", tries=["A(x) ← B(x,y), C(y)", "← B(x,x)", "A(x) ← B(x), C(x)"])
add("ex-grandparent", "program", "Somebody in the middle", tries=["G(x,z) ← P(x,y), P(y,z)"])
add("ex-goal", "program", "A rule without a head", tries=["← L(x,y), L(y,x)"])
add("ex-socrates", "resolve", "Prove it by refuting the opposite", tries=clauses(("With the negated goal", ["¬H(x) ∨ M(x)", "H(s)", "¬M(s)"])))
add("ex-knows", "resolve", "A variable gets its value late", tries=clauses(("Knowing goes both ways", ["¬K(x,y) ∨ K(y,x)", "K(a,b)", "¬K(b,x)"])))


def files():
    return {f"dm-02-{n}.json": json.dumps(s, ensure_ascii=False, indent=2) + "\n" for n, s in FIGS.items()}


def check():
    """The files on disk are exactly these."""
    want = files()
    have = {f for f in os.listdir(OUT) if f.startswith("dm-02-")}
    assert have == set(want), f"run _figs02.py: {sorted(have ^ set(want))}"
    for f, text in want.items():
        assert open(os.path.join(OUT, f), encoding="utf-8").read() == text, f"{f} was changed by hand; run _figs02.py"


if __name__ == "__main__":
    for f in os.listdir(OUT):
        if f.startswith("dm-02-") and f not in files():
            os.remove(os.path.join(OUT, f))
    for f, text in files().items():
        with open(os.path.join(OUT, f), "w", encoding="utf-8") as h:
            h.write(text)
    print(f"{len(FIGS)} figures written")
