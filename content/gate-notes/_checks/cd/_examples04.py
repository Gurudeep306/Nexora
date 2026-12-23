"""Chapter 4: every folded example, worked out by program. Imported by ch04_tricks.py."""
from _lib04 import Endless, ambiguous, cell, common_start, depth, descend, filled, forms, inline, inner, left_recursive, looks, rules_used, seen_after, words_upto
from _tricks import proves
from cdlib import END, Grammar


def fails_forever(g, word):
    try:
        descend(g, word)
    except Endless:
        return True
    return False


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@proves("ex-first-tokens", "ex-first-chain", "ex-first-loop", "ex-first-round-two", "ex-first-all-vanish", "ex-first-string")
def first_sets():
    """Each FIRST set of the examples."""
    assert inline("S → a S b | c d | ε").first("S") == {"a", "c", "ε"}
    assert inline("S → A x, A → B, B → C y | z, C → w").first("S") == {"w", "z"}
    g = inline("L → L ; S | S, S → id | ( L )")
    assert g.first("L") == g.first("S") == {"id", "("}
    assert ";" in inline("L → L ; S | S | ε, S → id | ( L )").first("L")
    g = inline("S → A a | b, A → S c | d")
    assert g.first("S") == g.first("A") == {"b", "d"}
    g = inline("S → A B C, A → a A | ε, B → b B | ε, C → c | A")
    assert g.first("C") == {"a", "c", "ε"} and g.first("S") == {"a", "b", "c", "ε"}
    assert g.first("B C d") == {"a", "b", "c", "d"}


@proves("ex-follow-inside", "ex-follow-vanish", "ex-follow-levels", "ex-follow-twice", "ex-follow-no-end")
def follow_sets():
    """Each FOLLOW set, by the rules and again by looking at the sentential forms."""
    for text, v, want in (
        ("S → a S b | c", "S", "$ b"),
        ("S → A B C d, A → a, B → b | ε, C → c | ε", "A", "b c d"),
        ("E → E + T | T, T → T * F | F, F → ( E ) | id", "E", "$ + )"),
        ("E → E + T | T, T → T * F | F, F → ( E ) | id", "T", "$ + ) *"),
        ("E → E + T | T, T → T * F | F, F → ( E ) | id", "F", "$ + ) *"),
        ("S → A a A b, A → c | ε", "A", "a b"),
        ("S → B A x, A → B y | ε, B → b | ε", "B", "b y x"),
    ):
        g = inline(text)
        assert g.follow(v) == set(want.split()) == seen_after(g, v, longest=7), (text, v)


@proves("ex-claim-empty", "ex-claim-share", "ex-claim-forms", "ex-claim-union")
def claims():
    """The small grammars behind the claims."""
    g = inline("S → A B, A → ε, B → ε")
    assert g.first("S") == {"ε"} and g.follow("A") == {END}
    g = inline("S → A a, A → a | b")
    assert "a" in g.first("A") & g.follow("A") and g.is_a("ll1")
    g = inline("S → A A b, A → a")
    assert seen_after(g, "A", "left") == {"b"} and seen_after(g, "A", "right") == {"a", "b"} == g.follow("A")
    g = inline("S → A B, A → a, B → b")
    assert g.first("S") == {"a"} != g.first("A") | g.first("B")
    g = inline("S → A B, A → a | ε, B → b")
    assert g.first("S") == {"a", "b"} == (g.first("A") - {"ε"}) | g.first("B") != g.first("A") | g.first("B")


@proves("ex-hole-one", "ex-hole-follow", "ex-hole-two")
def holes():
    """Exactly one candidate fits all the given sets."""
    fits = [h for h in ("c", "b S c", "b") if (g := inline(f"S → a S | {h}")).first("S") == {"a", "b"} and g.follow("S") == {END}]
    assert fits == ["b"]
    fits = [h for h in ("b A | a", "A b") if (g := inline(f"S → {h}, A → a | ε")).first("S") == {"a", "b"} and g.follow("A") == {"b"}]
    assert fits == ["A b"] and inline("S → b A | a, A → a | ε").first("S") == {"a", "b"}
    fits = [h for h in (("A S", "ε"), ("A c", "b"), ("A | A c", "b"))
            if (g := inline(f"S → {h[0]} | c, A → a A | {h[1]}")).first("S") == {"a", "b", "c"} and g.first("A") == {"a", "b"} and g.follow("A") == {END, "c"}]
    assert fits == [("A | A c", "b")]


# ── Lesson 2 ────────────────────────────────────────────────────────────────

@proves("ex-table-no-eps", "ex-table-words", "ex-table-unit", "ex-table-count")
def tables():
    """The filled cells of the four tables."""
    g = inline("S → a S | b A, A → c | d A")
    assert filled(g) == 4 and not any(t == END for _, t in g.ll1_table())
    g = inline("D → int L, L → id R, R → ; id R | ε")
    assert {t: cell(g, "R", t) for a, t in g.ll1_table() if a == "R"} == {";": ["R → ; id R"], END: ["R → ε"]}
    g = inline("S → A d, A → B C, B → b | ε, C → c | ε")
    assert {t for a, t in g.ll1_table() if a == "A"} == {"b", "c", "d"}
    g = inline("S → ( L ) | a, L → S R, R → ; S R | ε")
    assert filled(g) == 6 and len(g.vars) * (len(g.terminals) + 1) == 15 and g.follow("R") == {")"} and g.is_a("ll1")


@proves("ex-cell-blank", "ex-cell-through", "ex-cell-two", "ex-cell-four")
def cells():
    """The asked cells."""
    assert cell(inline("S → a A b, A → a A | ε"), "A", END) == []
    g = inline("S → A B c | d, A → a | ε, B → b | ε")
    assert cell(g, "S", "c") == ["S → A B c"] and cell(g, "A", "c") == ["A → ε"] and cell(g, "B", "c") == ["B → ε"]
    assert cell(inline("S → a S A | ε, A → a | b"), "S", "a") == ["S → a S A", "S → ε"]
    g = inline("S → x A y | B, A → z A | ε, B → w S | ε")
    assert cell(g, "S", "w") == cell(g, "S", END) == ["S → B"] and cell(g, "A", "y") == ["A → ε"] and cell(g, "B", "y") == []


@proves("ex-run-error", "ex-run-stack", "ex-run-moves", "ex-run-height", "ex-run-panic")
def runs():
    """The runs of the parser."""
    g = inline("S → a S b | c")
    stack, rest, act = g.ll_parse(["a", "b"])[-1]
    assert act == "error" and stack[0] == "S" and rest[0] == "b" and not cell(g, "S", "b")
    stack, rest, act = g.ll_parse(["a", "c", "c"])[-1]
    assert act == "error" and stack[0] == "b" and rest[0] == "c"
    assert next(s for s, r, a in g.ll_parse(list("aacbb")) if r[0] == "c") == ("S", "b", "b", END)
    g = inline("S → a S | b")
    for n in range(1, 7):
        acts = [a for *_, a in g.ll_parse(["a"] * (n - 1) + ["b"])]
        assert acts.count("match") == n and len(acts) - 1 == 2 * n
    g = inline("S → a S b S | ε")
    assert [max(len(s) for s, *_ in g.ll_parse(list(w))) for w in ("abab", "aabb")] == [5, 7]
    g = inline("S → A ;, A → id | ( A )")
    stack, rest, act = g.ll_parse(["(", ")", ";"])[-1]
    assert act == "error" and stack == ("A", ")", ";", END) and rest[0] == ")" and g.follow("A") == {")", ";"}
    assert stack[1:] == rest, "with A gone, the rest matches"


# ── Lesson 3 ────────────────────────────────────────────────────────────────

@proves("ex-pair-distinct", "ex-pair-mirror", "ex-pair-hidden", "ex-pair-two-vanish")
def pairs():
    """LL(1) or not, and the cell where it fails."""
    assert inline("S → a S A | b | c A, A → d A | e").is_a("ll1")
    assert inline("S → a S b | ε").is_a("ll1") and set(inline("S → a S a | ε").ll1_conflicts()) == {("S", "a")}
    g = inline("S → A x | B y, A → a A | c, B → b B | c")
    assert set(g.ll1_conflicts()) == {("S", "c")} and g.is_a("lr1")
    g = inline("S → A | B, A → a A | ε, B → b B | ε")
    assert set(g.ll1_conflicts()) == {("S", END)} and ambiguous(g) == ()


@proves("ex-why-right", "ex-why-circle", "ex-why-hidden-loop", "ex-why-two-starts", "ex-why-factored")
def reasons():
    """The reasons named in the examples hold."""
    g = inline("S → a S | b S | c")
    assert g.is_a("ll1") and not left_recursive(g)
    g = inline("S → A a | b, A → S c | d")
    assert left_recursive(g) == {"S", "A"} and not g.is_a("ll1") and ("S", "c", "a") in forms(g)
    g = inline("S → B S a | b, B → d | ε")
    assert left_recursive(g) == {"S"} and not g.is_a("ll1") and ("S", "a") in forms(g)
    g = inline("S → A | B, A → a | c, B → b | c")
    assert ambiguous(g) == ("c",) and not g.is_a("ll1") and not g.is_a("lr1")
    easy = inline("S → a | b | c")
    assert easy.is_a("ll1") and easy.words(3) == g.words(3)
    g = inline("S → a S R | c, R → b S | ε")
    assert set(g.ll1_conflicts()) == {("R", "b")} and ambiguous(g, 6) and not left_recursive(g) and not common_start(g)


CHAIN = "S → a A | b B, A → C c | D d, B → C d | D c, C → F E, D → F H, E → ε, F → ε, H → ε"


@proves("ex-claim-regular", "ex-claim-need", "ex-claim-lr", "ex-claim-cycle", "ex-claim-two-tokens")
def families():
    """The grammars that carry or break a claim."""
    one, two = inline("S → a S | a"), inline("S → a R, R → a R | ε")
    assert one.words(6) == two.words(6) and not one.is_a("ll1") and two.is_a("ll1")
    g = inline("S → S a | b")
    assert not common_start(g) and left_recursive(g) and not g.is_a("ll1")
    g = inline("S → A a A b | B b B a, A → ε, B → ε")
    assert g.is_a("ll1") and not g.is_a("slr") and g.is_a("lr1") and g.follow("A") == g.follow("B") == {"a", "b"}
    g = inline(CHAIN)
    assert g.is_a("ll1") and g.is_a("lr1") and not g.is_a("lalr")
    g = inline("S → A | b, A → S")
    assert ("S",) in forms(g) and ("A",) in forms(g) and left_recursive(g) == {"S", "A"} and not g.is_a("ll1")
    g = inline("S → a b | a c")
    assert not looks(g, g.rules[0], 2, 4) & looks(g, g.rules[1], 2, 4) and not g.is_a("ll1")
    g = inline("S → S a | b")
    for k in range(1, 6):
        assert ("b", *"a" * (k - 1)) in looks(g, g.rules[0], k, 8) & looks(g, g.rules[1], k, 8), k


# ── Lesson 4 ────────────────────────────────────────────────────────────────

@proves("ex-rd-loop", "ex-rd-eps", "ex-rd-depth", "ex-rd-circle", "ex-rd-first-line")
def functions():
    """The functions, run."""
    g = inline("E → E + T | T, T → id")
    assert fails_forever(g, "id + id") and fails_forever(g, "id")
    g = inline("S → A b, A → a A | ε")
    assert descend(g, "b") == (True, 2, 2)
    assert descend(inline("L → a L | b"), "aaab") == (True, 4, 4)
    g = inline("A → B a, B → A b | c")
    assert fails_forever(g, "ca") and g.makes(("c", "a")) and all("c" in g.first(r) for a, r in g.rules if a == "B")
    g = inline("S → a b | a c")
    assert [w for w in words_upto("abc", 3) if descend(g, w)[0]] == [("a", "b")] and g.makes(("a", "c"))
    better = inline("S → a R, R → b | c")
    assert better.is_a("ll1") and all(descend(better, w)[0] == g.makes(w) for w in words_upto("abc", 3))


@proves("ex-family-list", "ex-order-third", "ex-order-same", "ex-order-list")
def orders():
    """The order of the rules, top-down and bottom-up (the run of an LR parser agrees)."""
    kind = {"LALR(1)": "bottom", "operator precedence": "bottom", "shift-reduce": "bottom", "recursive descent": "top", "LL(1)": "top", "predictive": "top"}
    assert sorted(kind.values()).count("top") == 3 == list(kind.values()).count("bottom")
    g = inline("S → a S B | c, B → b")
    top, bottom = rules_used(g, "acb", "top"), rules_used(g, "acb", "bottom")
    assert g.rules[top[1] - 1] == ("S", ("c",)) and g.rules[bottom[1] - 1] == ("B", ("b",)) and bottom != top[::-1]
    g = inline("S → a S | b")
    assert rules_used(g, "aab", "top") == [1, 1, 2] == rules_used(g, "aab", "bottom")[::-1]
    g = Grammar("S → A S | b", "A → a")
    assert rules_used(g, "aab", "bottom") == [3, 3, 2, 1, 1] == [a for *_, a in g.lr_parse("aab") if isinstance(a, int)]
    assert rules_used(g, "aab", "top") == [1, 3, 1, 3, 2]
    tree = g.trees("aab")[0]
    assert inner(tree) == 5 and depth(tree) == 3
