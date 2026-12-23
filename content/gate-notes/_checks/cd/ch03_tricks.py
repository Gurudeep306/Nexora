"""Chapter 3: every trick, where it works, where it fails, and its own example."""
import itertools
import os
import sys
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import G, L, T, arrows, common_start, expr, left_recursive, means, one_tree, redundant, same, size, trees, value, witness, written
from _tricks import proves

ELSE = G("S → if S | if S else S | x")
AB = G("S → a S b S | b S a S | ε")


# ── Lesson 1 ────────────────────────────────────────────────────────────────
def cuts(g, w, right):
    """In how many ways the pieces of one rule can be cut out of a string (each piece must be made by its variable)."""
    toks = w.split()
    langs = {v: L(G(*[f"{v} → " + " | ".join(" ".join(r) or "ε" for a, r in g.rules if a == v)] + [f"{u} → " + " | ".join(" ".join(r) or "ε" for a, r in g.rules if a == u) for u in g.vars if u != v]), len(toks)) for v in g.vars}

    def go(k, i):
        if k == len(right):
            return i == len(toks)
        s = right[k]
        if s not in langs:
            return go(k + 1, i + 1) if i < len(toks) and toks[i] == s else 0
        return sum(go(k + 1, j) for j in range(i, len(toks) + 1) if " ".join(toks[i:j]) in langs[s])
    return go(0, 0)


@proves("trick-cut")
def _():
    """Trees = cuts when every piece has one tree (baba: 2 and 2). A piece with two trees counts double (ababab: 3 cuts, 5 trees)."""
    b_rule, a_rule = "b S a S".split(), "a S b S".split()
    assert cuts(AB, "b a b a", b_rule) == 2 == T(AB, "b a b a")
    assert cuts(AB, "a b a b a b", a_rule) == 3 and T(AB, "a b a b a b") == 5


@proves("trick-two-empty")
def _():
    """Two neighbours that share a token and can vanish."""
    assert T(G("S → A A", "A → a | ε"), "a") == 2
    assert one_tree(G("S → A B", "A → a A | ε", "B → b B | ε"))


@proves("trick-signs")
def _():
    """The sign on a useful variable gives two trees; on a useless one it does not."""
    assert T(G("S → S a S | b"), "b a b a b") == 2
    g = G("S → a | A", "A → A b A")
    assert L(g) == {"a"} and T(g, "a") == 1
    # Every small grammar with one variable, a token end and a sign has a witness.
    ends = ["", "a", "b", "a b"]
    for mid in ends:
        for end in ("c", "c a"):
            assert witness(G(f"S → S {mid} S".replace("  ", " ") + f" | {end}"), 10)
    for x in ends[1:]:
        for y in ends[1:]:
            for end in ("c", "c a"):
                assert witness(G(f"S → {x} S | S {y} | {end}"), 9), (x, y, end)


@proves("trick-chain")
def _():
    """abc has two trees; the other grammar hides its first double until aaaaab."""
    assert witness(G("S → A B", "A → a | a b", "B → b c | c")) == {"a b c"}
    assert witness(G("S → a a S | a a a S | b"), 9) == {"a a a a a b"}


@proves("trick-choose")
def _():
    """C(k, m) for k ifs in a row and m elses at the end; not when an if stands behind an else."""
    for k in range(1, 5):
        for m in range(k + 1):
            assert T(ELSE, "if " * k + "x" + " else x" * m, 99) == comb(k, m), (k, m)
    assert T(ELSE, "if x else if x") == 1 != comb(2, 1)


@proves("trick-middle")
def _():
    """The matched statement between if and else is safe; S there is not, and a while must be followed too."""
    safe = G("S → M | U", "M → if M else M | x", "U → if S | if M else U")
    assert same(safe, ELSE, 9) and one_tree(safe, 9)
    assert one_tree(G("S → if M else S | if S | x", "M → if M else M | x"), 9)
    assert T(ELSE, "if if x else x") == 2
    assert not one_tree(G("S → M | U", "M → while S | if M else M | x", "U → if S | if M else U"), 7)


@proves("trick-three-strings")
def _():
    """s shows the difference; chains of three do not find a grammar that stops there."""
    a, b = G("L → L ; s | s"), G("L → s ; L | ε")
    assert "s" in L(a) - L(b)
    full, short = G("E → E - id | id"), G("E → id - id - id | id - id | id")
    assert same(full, short, 5) and L(full) - L(short) == {"id - id - id - id"}


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-writer")
def _():
    """@ before #; with a way back without a bracket the levels are gone."""
    g = G("S → S # A | A", "A → B @ A | B", "B → id")
    assert {written(m) for m in means(g, "id # id @ id")} == {"(id # (id @ id))"} and {written(m) for m in means(g, "id @ id # id")} == {"((id @ id) # id)"}
    bad = G("E → E + T | T", "T → T * F | F", "F → E | id")
    # F → E is a loop, so count meanings and not trees.
    assert len({written(m) for m in means(bad, "id + id * id")}) == 2


@proves("trick-side")
def _():
    """The neighbour that is the same variable shows the side; both the same fix nothing."""
    assert {written(m) for m in means(G("P → Q + P | Q", "Q → id"), "id + id + id")} == {"(id + (id + id))"}
    assert T(G("P → P + P | id"), "id + id + id") == 2


@proves("trick-root")
def _():
    """The root of a - b * c - d is the last minus; inside a bracket nothing counts."""
    e = expr("a - b * c - d", "* left", "- left")
    assert e[2] == "d" and e[1] == "-"
    assert expr("a - b * c - d", "* left", "- right")[0] == "a"
    assert expr("( a - b ) * c", "* left", "- left")[1] == "*"


@proves("trick-chain-itself")
def _():
    """A tree can lean to the right because of a bracket."""
    assert written(expr("a - ( b - c )", "- left")) == written(expr("a - b - c", "- right")) == "(a - (b - c))"
    assert written(expr("a # b # c", "# right")) == "(a # (b # c))"


@proves("trick-alternate")
def _():
    """a - b + c - d for minus alone, a·c / (b·d) for division; not with + on the same level."""
    for a, b, c, d in itertools.product((9, 7, 4, 2), (4, 3, 2), (7, 5, 1), (6, 2, 1)):
        assert value(expr(f"{a} - {b} - {c} - {d}", "- right")) == a - b + c - d
        assert value(expr(f"{a} / {b} / {c} / {d}", "/ right")) == value((str(a * c), "/", str(b * d)))
    assert value(expr("9 - 4 - 7 - 6", "- right")) == 6
    assert value(expr("9 - 4 + 2 - 1", "+ - right")) == 4


@proves("trick-rewrite")
def _():
    """Level by level gives the value; two operators on one level go together."""
    assert value(expr("2 * 3 + 1 * 2", "+ left", "* left")) == 16 == value(expr("2 * 4 * 2", "* left"))
    assert value(expr("8 - 3 + 2", "+ - left")) == 7 and value(expr("8 - 3 + 2", "+ left", "- left")) == 3


@proves("trick-template")
def _():
    """The ladder gives the table; C → E < E | E allows < once."""
    g = G("E → E + T | T", "T → F * T | F", "F → id")
    for k in (1, 2, 3):
        for ops in itertools.product("+*", repeat=k):
            w = "id" + "".join(f" {o} id" for o in ops)
            assert means(g, w) == {expr(w, "* right", "+ left")} and T(g, w) == 1
    c = G("C → E < E | E", "E → id")
    assert L(c) == {"id", "id < id"}


@proves("trick-two-tests")
def _():
    """One string for the levels, one for the side; a mixed level needs a mixed chain."""
    g = G("E → E + E | T", "T → T * F | F", "F → id")
    assert T(g, "id + id * id") == 1 and T(g, "id + id + id") == 2
    mixed = G("E → E + T | T - E | T", "T → T * F | F", "F → id")
    assert T(mixed, "id + id * id") == T(mixed, "id + id + id") == 1 and T(mixed, "id - id + id") == 2


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-first-symbol")
def _():
    """First symbols find the loop, unless a variable at the front vanishes."""
    assert left_recursive(G("S → B a", "B → S b | d")) == {"S", "B"}
    g = G("S → A S b | c", "A → a | ε")
    assert left_recursive(g) == {"S"} and [r[0] for v, r in g.rules if v == "S"] == ["A", "c"]


@proves("trick-options")
def _():
    """A direct loop goes at once; starting with a variable alone is no loop."""
    assert left_recursive(G("S → A B", "A → A a | b", "B → c")) == {"A"} and not left_recursive(G("S → A b", "A → a"))


@proves("trick-tails")
def _():
    """c (a|b)*; and an end that leads back to A stays left recursive."""
    g, r = G("S → S a | S b | c"), G("S → c S'", "S' → a S' | b S' | ε")
    assert same(g, r) and not left_recursive(r) and L(g, 4) == {" ".join(("c", *w)) for n in range(4) for w in itertools.product("ab", repeat=n)}
    half = G("A → B A'", "A' → a A' | ε", "B → A b | c")
    assert same(half, G("A → A a | B", "B → A b | c")) and left_recursive(half)


@proves("trick-count-rules")
def _():
    """m + n + 1 rules with ε, 2m + 2n without, always for the same strings."""
    tails, ends = ["a", "b c", "d"], ["e", "f g", "h"]
    for n in (1, 2, 3):
        for m in (1, 2, 3):
            t, e = tails[:n], ends[:m]
            g = G("A → " + " | ".join([f"A {x}" for x in t] + e))
            r = G("A → " + " | ".join(f"{x} A'" for x in e), "A' → " + " | ".join([f"{x} A'" for x in t] + ["ε"]))
            s = G("A → " + " | ".join([f"{x} A'" for x in e] + e), "A' → " + " | ".join([f"{x} A'" for x in t] + t))
            assert (len(g.rules), len(r.rules), len(s.rules)) == (m + n, m + n + 1, 2 * m + 2 * n) and same(g, r, 6) and same(g, s, 6)


@proves("trick-cut-loop")
def _():
    """One loop, one cut; two loops without a common variable need two."""
    g = G("S → A a | b", "A → S d | e")
    r = G("S → A a | b", "A → b d A' | e A'", "A' → a d A' | ε")
    assert same(g, r, 9) and not left_recursive(r)
    two = G("S → S a | A", "A → A b | c")
    assert left_recursive(two) == {"S", "A"} and arrows(two)["A"] == {"A"}
    assert left_recursive(G("S → A S'", "S' → a S' | ε", "A → A b | c")) == {"A"}


@proves("trick-same-start")
def _():
    """id twice; and a start that hides in a variable."""
    assert common_start(G("T → id | id [ num ]")) == {"T"}
    g = G("S → A b | a e", "A → a c | d")
    assert not common_start(g) and g.first(["A"]) == {"a", "d"} and not g.is_a("ll1")


@proves("trick-tiny")
def _():
    """S → a S b | ε contains ε, which no grammar without ε-rules makes."""
    g = G("S → a S b | ε")
    assert "" in L(g) and same(G("S → a S b | a b"), g, 8) is False and L(g, 8) - L(G("S → a S b | a b"), 8) == {""}


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-smallest")
def _():
    """, id is made; and a grammar that passes all three tests and stops at two names."""
    assert sorted(L(G("A → A , id | ε"), 4), key=size)[:2] == ["", ", id"]
    want = {"int " + " , ".join(["id"] * k) + " ;" for k in range(1, 5)}
    g = L(G("D → int id ; | int id , id ;"), 9)
    assert {"int id ;", "int id , id ;"} <= g and "int id , ;" not in g and want - g


@proves("trick-one-round")
def _():
    """Rounds plus ending: two rounds of E → E [ num ] give three sizes."""
    assert L(G("L → id , L | id"), 7) == {" , ".join(["id"] * k) for k in range(1, 5)}
    g = G("E → E [ num ] | [ num ]")
    t = trees(g, "[ num ] [ num ] [ num ]")[0]
    rounds = lambda t: 1 + rounds(t[1]) if isinstance(t[1], tuple) else 0
    assert rounds(t) == 2


@proves("trick-between")
def _():
    """The last statement tells; with an empty statement both ends are legal."""
    between, after = G("B → begin L end", "L → L ; S | S", "S → s"), G("B → begin L end", "L → L S | S", "S → s ;")
    assert "begin s ; s end" in L(between) - L(after) and "begin s ; s ; end" in L(after) - L(between)
    empty = G("B → begin L end", "L → L ; S | S", "S → s | ε")
    assert "begin s ; end" in L(empty)


@proves("trick-body")
def _():
    """A list as the body has two trees; repeat … until may hold a list."""
    g = G("L → L ; S | S", "S → s | while e do L")
    assert T(g, "while e do s ; s") == 2
    ok = G("L → L ; S | S", "S → s | while e do S | begin L end")
    assert one_tree(ok, 9) and one_tree(G("L → L ; S | S", "S → s | repeat L until e"), 9)


@proves("trick-neighbours")
def _():
    """Stronger inside goes, weaker stays, equal depends on the side."""
    t = ("* / left", "+ - left")
    assert redundant("( a + b ) * c", *t)[0] == [] and redundant("( a * b ) + c", *t)[0] == [0]
    assert redundant("( a - b ) - c", *t)[0] == [0] and redundant("a - ( b - c )", *t)[0] == []


@proves("trick-bracket-tests")
def _():
    """F → ( E ) | id fails at once; a grammar without any bracket passes the three tests and loses a needed pair."""
    g = L(G("E → E - T | T", "T → ( E ) | id"), 7)
    tests = {"( id )", "( ( id - id ) )", "( id - id )"}
    assert tests <= g
    bare = L(G("E → E - id | id"), 7)
    assert not tests & bare and "id - ( id - id )" not in bare
    assert redundant("id - ( id - id )", "- left")[0] == []
