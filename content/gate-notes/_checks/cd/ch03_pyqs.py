"""Chapter 3: every past question of the chapter answered again from its own words, with the trick of its solution."""
import itertools
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import G, L, T, arrows, expr, left_recursive, means, one_tree, redundant, same, size, trees, value, witness, written
from _tricks import finish, proves
from ch03_examples import needed_only
import ch03_tricks  # noqa: F401  (proves the tricks)
from cdlib import ROOT

with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
    BANK = {q["id"]: q for q in json.load(f)["questions"]}


def key(qid, got):
    """got: the right letters, a number, or None when only the text of the answer exists (then a check stands beside it)."""
    want = str(BANK[qid]["answer"])
    if isinstance(got, str):
        assert sorted(re.findall(r"\b[A-D]\b", want)) == sorted(got), (qid, want, got)
    else:
        assert {float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", want)} == {float(got)}, (qid, want, got)


said = lambda g, w: {written(m) for m in means(g, w)}
letters = lambda d: "".join(k for k, v in d.items() if v)
ELSE = G("S → if S | if S else S | x")
LOOSE = G("E → E + E | E * E | id")
MINUS = ["E → E - T | T", "T → T / F | F", "F → ( E ) | id"]


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("cse-2026-1-cs-15")
def _():
    """A, B, C: abb has two trees, abab one; abab has several derivations when the order is free."""
    g = G("S → a S b S | b S | ε")
    key("cse-2026-1-cs-15", letters({"A": witness(g) != set(), "B": T(g, "a b b") >= 2, "C": T(g, "a b a b") == 1, "D": False}))
    assert T(g, "a b b") == 2 and "b a" not in L(g)

    def derivations(form, goal):
        if not any(s in g.vars for s in form):
            return form == goal
        if sum(s not in g.vars for s in form) > len(goal):
            return 0
        return sum(derivations(form[:i] + r + form[i + 1:], goal) for i, s in enumerate(form) if s in g.vars for v, r in g.rules if v == s)
    assert derivations(("S",), tuple("abab")) > 1


@proves("it-2005-cs-83-1", "it-2005-cs-83-2")
def _():
    """Only the chain of three + signs has several trees: 5. Brackets cut a chain."""
    g = G("E → E + E | ( E * E ) | id")
    o = {"A": "id + id + id + id", "B": "id + ( id * ( id * id ) )", "C": "( id * ( id * id ) ) + id", "D": "( ( id * id + id ) * id )"}
    n = {k: T(g, w) for k, w in o.items()}
    key("it-2005-cs-83-1", letters({k: v > 1 for k, v in n.items()}))
    key("it-2005-cs-83-2", {5: "A", 4: "B", 3: "C", 2: "D"}[n["A"]])
    assert T(g, "id + ( id + id * id )") == 1 and [T(g, " + ".join(["id"] * k)) for k in (2, 3, 4, 5)] == [1, 2, 5, 14]
    assert T(g, "( id + id + id * id ) + id + id") == 4


@proves("cse-2002-b-70-a")
def _():
    """Two trees, one for each operator at the top; with three operators 5."""
    assert said(LOOSE, "id + id * id") == {"((id + id) * id)", "(id + (id * id))"} and T(LOOSE, "id + id * id + id") == 5


@proves("cse-2001-b-66-b")
def _():
    """Two trees for abab; three partners but five trees for ababab."""
    g = G("S → a S b S | b S a S | ε")
    t = trees(g, "a b a b")
    assert len(t) == 2 and {len(x[2]) for x in t} == {1, 5} and T(g, "a b a b a b") == 5


@proves("cse-1997-a-55-b")
def _():
    """bcde is the only shortest string with two trees; bbce has one."""
    g = G("S → b S e | P Q R", "P → b P c | ε", "Q → c Q d | ε", "R → d R e | ε")
    assert witness(g, 6) == {"b c d e"} and T(g, "b b c e") == 1 and str(BANK["cse-1997-a-55-b"]["answer"]) == "bcde"


@proves("cse-2026-2-cs-19")
def _():
    """B and C."""
    o = {"A": G("S → a S b | ε"), "B": LOOSE, "C": G("S → a S | S a | ε"), "D": G("S → a S | ε")}
    key("cse-2026-2-cs-19", letters({k: bool(witness(g, 6)) for k, g in o.items()}))
    assert witness(o["C"]) == {"a"} and witness(G("S → a | A", "A → A A")) == set()


@proves("cse-2003-cs-51")
def _():
    """Ambiguous; closed under joining; not regular; one letter decides push or pop."""
    g = G("S → a S b | S S | ε")
    lang = L(g, 10)

    def stack(w):
        n = 0
        for s in w.split():
            n += 1 if s == "a" else -1
            if n < 0:
                return False
        return n == 0
    assert lang == {w for n in range(11) for w in map(" ".join, itertools.product("ab", repeat=n)) if stack(w)}
    closed = all(" ".join((x + " " + y).split()) in lang for x in L(g, 4) for y in L(g, 4))
    # aⁱ and aʲ are told apart by bⁱ for every i ≠ j, so no finite automaton is enough.
    regular = any(" ".join("a" * i + "b" * i) not in lang or " ".join("a" * j + "b" * i) in lang for i in range(1, 5) for j in range(1, 5) if i != j)
    key("cse-2003-cs-51", letters({"A": not witness(g, 6), "B": not closed, "C": True, "D": regular}))
    h = L(G("S → a S b | ε"), 6)
    assert "a b" in h and "a b a b" not in h


@proves("cse-1999-a-40")
def _():
    """A useless variable with the sign leaves the grammar unambiguous; a useful one does not. So nothing can be decided."""
    unknown = witness(G("S → S a S | b")) and not witness(G("S → b | A", "A → A a A"))
    key("cse-1999-a-40", "C" if unknown else "A")


@proves("cse-1996-a-35")
def _():
    """Two trees for the sentence with one else; one tree without; two elses leave one tree."""
    g = G("S → if id then S | if id then S else S | id := id")
    one, two = "if id then if id then id := id", "if id then if id then id := id else id := id"
    key("cse-1996-a-35", letters({"A": T(g, "if the if then id := id") == 2, "B": T(g, one) > 1, "C": T(g, two) > 2, "D": T(g, two) == 2}))
    assert T(ELSE, "if if x else x else x") == 1


@proves("it-2007-cs-9")
def _():
    """The levels keep every string. Deleting a rule loses the products."""
    d = G("E → E + T | T", "T → T * F | F", "F → id")
    key("it-2007-cs-9", "C" if same(LOOSE, d, 9) and one_tree(d, 9) else "")
    small = G("E → E + T | T", "T → id")
    assert one_tree(small, 9) and L(small) < L(LOOSE)


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("cse-2014-2-cs-17")
def _():
    """* from the left, + from the right."""
    g = G("S → T * P", "T → U | T * U", "P → Q + P | Q", "Q → id", "U → id")
    star = said(g, "id * id * id") == {"((id * id) * id)"}
    plus = said(g, "id * id + id + id") == {"(id * (id + (id + id)))"}
    key("cse-2014-2-cs-17", "B" if star and plus else "")


@proves("cse-2002-b-70-b")
def _():
    """Either operator can be on top, whichever rule is written first."""
    for g in (LOOSE, G("E → E * E | E + E | id")):
        assert len(said(g, "id + id * id")) == 2 == len(said(g, "id * id + id"))


@proves("cse-2000-a-2-21")
def _():
    """- before the others; * and + on one level. With F → E nothing is fixed."""
    g = G("E → E * F | F + E | F", "F → F - | id")
    minus = said(g, "id * id -") == {"(id * (id -))"}
    mixed = len(said(g, "id + id * id")) == 2
    key("cse-2000-a-2-21", "B" if minus and mixed else "")
    assert len(said(G("E → E * F | F + E | F", "F → F - | id | E"), "id * id -")) == 2


@proves("cse-1997-a-6")
def _():
    """⊕ from the left, ⊙ from the right; both sides fix nothing."""
    g = G("X → X ⊕ Y | Y", "Y → Z ⊙ Y | Z", "Z → id")
    key("cse-1997-a-6", "A" if said(g, "id ⊕ id ⊕ id") == {"((id ⊕ id) ⊕ id)"} and said(g, "id ⊙ id ⊙ id") == {"(id ⊙ (id ⊙ id))"} else "")
    assert T(G("X → X ⊕ X | Y", "Y → id"), "id ⊕ id ⊕ id") == 2


@proves("cse-1991-b-10-a")
def _():
    """One tree each, and / before −."""
    g = G(*MINUS)
    assert one_tree(g, 7) and said(g, "id - id / id") == {"(id - (id / id))"} and said(g, "id / id - id") == {"((id / id) - id)"}
    assert T(G("E → E - E | T", *MINUS[1:]), "id - id - id") == 2


@proves("cse-2018-cs-38")
def _():
    """Of the four descriptions only A gives the drawn tree; a # b alone looks the same for both sides."""
    drawn = "(a # (((b $ c) $ d) # (e # f)))"
    w = "a # b $ c $ d # e # f"
    o = {"A": ("$ left", "# right"), "B": ("# left", "$ right"), "C": ("$ left", "# left"), "D": ("# right", "$ left")}
    key("cse-2018-cs-38", letters({k: written(expr(w, *t)) == drawn for k, t in o.items()}))
    assert expr("a # b", "# left") == expr("a # b", "# right")


@proves("cse-2011-cs-27")
def _():
    """The tree of B, as its figure describes it; from the right the first ↓ would be the root."""
    e = expr("7 ↓ 3 ↑ 4 ↑ 3 ↓ 2", "↑ right", "↓ left")
    o = {"A": "(7 ↓ (3 ↑ (4 ↑ (3 ↓ 2))))", "B": "((7 ↓ (3 ↑ (4 ↑ 3))) ↓ 2)", "C": "(7 ↓ (((3 ↑ 4) ↑ 3) ↓ 2))", "D": "((((7 ↓ 3) ↑ 4) ↑ 3) ↓ 2)"}
    key("cse-2011-cs-27", letters({k: written(e) == t for k, t in o.items()}))
    assert expr("7 ↓ 3 ↑ 4 ↑ 3 ↓ 2", "↑ right", "↓ right")[0] == "7"


@proves("cse-2024-1-cs-23")
def _():
    """6."""
    t = ("+ left", "- right", "* right", "/ right")
    key("cse-2024-1-cs-23", value(expr("3 + 1 + 5 * 2 / 7 + 2 - 4 - 7 - 6 / 2", *t)))
    assert value(expr("18 / 6 / 2", "/ left")) == 1.5 and value(expr("18 / 6 / 2", "/ right")) == 6


@proves("cse-2016-1-cs-45")
def _():
    """9, by school order −23."""
    w = "2 - 5 + 1 - 7 * 3"
    key("cse-2016-1-cs-45", value(expr(w, "+ left", "- right", "* left")))
    assert value(expr(w, "* left", "+ - left")) == -23


@proves("cse-2002-b-70-c")
def _():
    """One tree, the same strings, LALR(1); the half repair keeps two trees."""
    d = G("E → E + T | T", "T → T * F | F", "F → id")
    assert same(LOOSE, d, 9) and one_tree(d, 9) and d.is_a("lalr") and T(G("E → E + E | T", "T → T * F | F", "F → id"), "id + id + id") == 2


def walk(t):
    if isinstance(t, tuple):
        yield t
        for k in t[1:]:
            yield from walk(k)


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("cse-2016-2-cs-45")
def _():
    """Only B is free. In A → a | ε the second symbol counts."""
    o = {"A": G("S → A B", "A → A a | b", "B → c"), "B": G("S → A b | B b | c", "A → B d | ε", "B → e"),
         "C": G("S → A a | B", "A → B b | S c | ε", "B → d"), "D": G("S → A a | B b | c", "A → B d | ε", "B → A e | ε")}
    key("cse-2016-2-cs-45", letters({k: not left_recursive(g) for k, g in o.items()}))
    assert left_recursive(o["C"]) == {"S", "A"} and left_recursive(o["D"]) == {"A", "B"} and "A" in arrows(o["B"])["S"]
    assert left_recursive(G("S → A S b | c", "A → a | ε")) == {"S"}


@proves("cse-2017-2-cs-32")
def _():
    """Only C is not left recursive and keeps the strings; D loses ((id)); without X → ε there is no string at all."""
    g = G("E → E - T | T", "T → T + F | F", "F → ( E ) | id")
    o = {"A": g, "B": G("E → T E'", "E' → - T E' | ε", "T → T + F | F", "F → ( E ) | id"),
         "C": G("E → T X", "X → - T X | ε", "T → F Y", "Y → + F Y | ε", "F → ( E ) | id"), "D": G("E → T X | ( T X )", "X → - T X | + T X | ε", "T → id")}
    key("cse-2017-2-cs-32", letters({k: not left_recursive(x) and same(x, g) for k, x in o.items()}))
    assert "( ( id ) )" in L(g) - L(o["D"]) and L(G("E → T X", "X → - T X", "T → id")) == set()


@proves("cse-2001-b-66-a")
def _():
    """Ends, then tails; without ε no string."""
    g, r = G("S → S a | S b | a | b"), G("S → a S' | b S'", "S' → a S' | b S' | ε")
    assert same(g, r) and not left_recursive(r) and L(G("S → a S' | b S'", "S' → a S' | b S'")) == set()


NEEDED = ["E → E - T | T / F | id", "T → T / F | ( E - T ) | id", "F → ( E - T ) | ( T / F ) | id"]


@proves("cse-1991-b-10-b")
def _():
    """Exactly the needed pairs up to 11 tokens. From the right the sides change places."""
    needed_only(G(*NEEDED), "/-", ["/ left", "- left"], 11)
    # “At most one more rule”: 7 rules given, 9 now, and only right sides were changed: no variable is new.
    assert G(*NEEDED).vars == G(*MINUS).vars
    assert redundant("( id - id ) - id", "- right")[0] == [] and redundant("id - ( id - id )", "- right")[0] == [4 - 2]


@proves("cse-1991-b-10-c")
def _():
    """The same strings as (b), not left recursive. Starting from the question's grammar brings (id) back."""
    r = G("E → T / F E' | id E'", "E' → - T E' | ε", "T → ( E - T ) T' | id T'", "T' → / F T' | ε", "F → ( E - T ) | ( T / F ) | id")
    assert not left_recursive(r) and same(r, G(*NEEDED), 9)
    assert not any(right[0] in G(*NEEDED).vars for v, right in G(*NEEDED).rules if v == "F")
    old = G("E → T E'", "E' → - T E' | ε", "T → F T'", "T' → / F T' | ε", "F → ( E ) | id")
    assert same(old, G(*MINUS), 7) and "( id )" in L(old, 3) and "( id )" not in L(r)


@proves("cse-1998-a-58-b")
def _():
    """The key has 7 rules; a grammar with 6 makes the same strings."""
    g = G("S → A a | b", "A → A c | S d | ε")
    k = G("S → A a | b", "A → b d A' | A'", "A' → c A' | a d A' | ε")
    s = G("S → b | b d T | T", "T → c T | a d T | a")
    assert left_recursive(g) and not left_recursive(k) and not left_recursive(s) and same(g, k, 8) and same(g, s, 8)
    assert (len(k.rules), len(s.rules)) == (7, 6) and same(g, G("S → A a | b", "A → A c | A a d | b d | ε"), 8)


@proves("cse-2008-cs-50")
def _():
    """II is false because of ε. III and IV are checked on examples; I is Greibach's theorem, checked on one grammar."""
    second = "" not in L(G("S → a S b | ε"))
    third = L(G("X → a b Y | c", "Y → d X | d"), 9) == {w for w in L(G("X → a P | c", "P → b Y", "Y → d Q | d", "Q → a P | c"), 9)}
    cnf = G("S → A B | S S", "A → a", "B → b")
    fourth = all(len(t) - 1 <= 2 for w in L(cnf, 6) for top in trees(cnf, w) for t in walk(top))
    first = same(G("S → S a | b"), G("S → b T | b", "T → a T | a"))
    o = {"A": (1, 2, 3, 4), "B": (2, 3, 4), "C": (1, 3, 4), "D": (1, 2, 4)}
    true = tuple(i for i, v in enumerate((first, second, third, fourth), 1) if v)
    key("cse-2008-cs-50", letters({k: v == true for k, v in o.items()}))


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("cse-2016-2-cs-46")
def _():
    """Both make one or more dimensions; with E → ε there may be none."""
    want = {"int id" + " [ num ]" * k + " ;" for k in range(1, 4)}
    a, b = G("D → int L ;", "L → id [ E", "E → num ] | num ] [ E"), G("D → int L ;", "L → id E", "E → E [ num ] | [ num ]")
    right = (L(a, 12) == want, L(b, 12) == want)
    key("cse-2016-2-cs-46", {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[right])
    assert "int id ;" in L(G("D → int L ;", "L → id E", "E → E [ num ] | ε"))


@proves("cse-1993-ii-c-25")
def _():
    """One tree for the given statement, one for every short string."""
    g = G("S → id := E | for id := E to E do S | begin L end", "L → L ; S | S", "E → e")
    assert T(g, "for id := e to e do begin id := e ; id := e end") == 1 and one_tree(g, 13)
    assert one_tree(G("S → s | repeat L until e", "L → L ; S | S"), 9)


@proves("cse-1997-b-67")
def _():
    """One tree for every string; + before <. With if and else S needs two forms."""
    for first in ("E → E < T | T", "E → T < T | T"):
        g = G("S → id := E | while E do S | begin SL end", "SL → SL ; S | S", first, "T → T + F | F", "F → id | num | ( E )")
        assert one_tree(g, 7) and T(g, "while id + num < id do begin id := id ; id := id + id end") == 1
    e = G("E → T < T | T", "T → T + F | F", "F → id")
    assert said(e, "id + id < id + id") == {"((id + id) < (id + id))"} and T(ELSE, "if if x else x") == 2


finish("03-grammars-for-parsing")
