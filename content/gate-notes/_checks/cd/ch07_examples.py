"""Chapter 7: every folded example worked out, with the rules of its own figure or the rules printed in its text."""
import itertools
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs07 import FIGS, SCHEMES
from _lib07 import Scheme, free, orders, run_ll, show
from _text07 import answer, block, rules, says
from _tricks import proves
from cdlib import Grammar

fig = lambda name: Scheme(SCHEMES[name], FIGS[name]["data"].get("names"))
one = lambda text: re.sub(r"(?<=[A-Z])1\b", "", re.sub(r"\s+", " ", text))
bits = lambda n: ("".join(w) for i in range(1, n + 1) for w in itertools.product("01", repeat=i))


def same_rules(name, only=None):
    """The rules printed in the example are the rules of its figure (subscripts apart)."""
    mine = [one(r) for r in rules(block(name)) if "{" in r]
    figure = [one(r) for r in SCHEMES[name]]
    assert mine and all(r in figure for r in mine if not only or only in r), (name, [r for r in mine if r not in figure])


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("ex-swapped", "ex-right", "ex-chain", "ex-unit")
def values():
    """The value at the root for the input of the example."""
    for name, text, value in [("ex-swapped", "2 + 3 * 4", 14), ("ex-right", "9 - 4 - 2", 7), ("ex-chain", "aabb", 28), ("ex-unit", "2 + 3 + 4", 11)]:
        assert fig(name).value(text, "val") == value
        assert str(value) in answer(name), name
    for name in ("ex-right", "ex-chain", "ex-unit"):
        same_rules(name)


@proves("ex-find-x")
def backwards():
    """Only x = 7 gives 20."""
    assert [x for x in range(100) if fig("root").value(f"{x} & 3 # 7 & 2", "val") == 20] == [7]
    assert "$x = 7$" in answer("ex-find-x")


@proves("ex-base3", "ex-halves", "ex-zeros", "ex-mirror")
def numbers():
    """Each scheme reads the number the example says, for every string of up to 6 digits."""
    for n in range(1, 6):
        for w in map("".join, itertools.product("012", repeat=n)):
            assert fig("ex-base3").value(w, "val") == int(w, 3)
    for w in bits(6):
        assert fig("ex-halves").value(w, "val") == int(w, 2) / 2 ** len(w) == fig("ex-zeros").value("0." + w, "val") == fig("ex-zeros").value("0." + w + "0", "val")
        assert fig("ex-mirror").value(w, "val") == int(w[::-1], 2)
    assert [fig(n).value(t, "val") for n, t in [("ex-base3", "120"), ("ex-halves", "101"), ("ex-mirror", "110"), ("ex-zeros", "0.10"), ("ex-zeros", "0.01")]] == [15, .625, 3, .5, .25]
    for name, value in [("ex-base3", "**15**"), ("ex-halves", "**0.625**"), ("ex-mirror", "**3**"), ("ex-zeros", "**0.5**")]:
        says(name, value)


@proves("ex-plus", "ex-odd", "ex-longest", "ex-uses")
def counters():
    """The attribute equals the count made directly on the text, or on the tree."""
    for n in range(1, 6):
        assert fig("ex-plus").value(" + ".join("abcde"[:n]), "n") == n - 1
    for w in ["", *bits(7)]:
        assert fig("ex-odd").value(w, "odd") == (w.count("1") % 2 == 1)
        assert fig("ex-longest").value(w, "best") == max(map(len, w.split("0")))
    # best alone is not enough: two strings with the same best differ after one more 1
    best = lambda w: max(map(len, w.split("0")))
    assert best("01") == best("10") and best("011") != best("101")
    s = fig("ex-uses")
    assert s.value("a + b * c", "red") == len(s.reductions("a + b * c")) == 8 and "= 8$" in answer("ex-uses")


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("ex-outside", "ex-leftside", "ex-silent", "ex-before", "ex-both-sides", "ex-prefix", "ex-marker-print")
def outputs():
    """What is printed, for the input of the example."""
    for name, text, out in [("ex-outside", "aab", "2 1 1"), ("ex-leftside", "baa", "2 1 1"), ("ex-silent", "(a+b)*c", "a b + c *"), ("ex-before", "aab", "0 0 1"),
                            ("ex-both-sides", "aa", "1 1 2 2"), ("ex-prefix", "a + b", "+ a b"), ("ex-marker-print", "aab", "1 1 3 2 2")]:
        assert " ".join(fig(name).output(text)) == out and out in answer(name), name
    assert Scheme(["S → a S1 { print 0 }", "S → b { print 1 }"]).output("aab") == ["1", "0", "0"]
    says("ex-before", "1 0 0")
    assert max(fig("ex-leftside").stack_heights("b" + "a" * 9)) == 2 and max(fig("ex-outside").stack_heights("a" * 9 + "b")) == 10
    for n in range(6):
        assert fig("ex-both-sides").output("a" * n) == ["1"] * n + ["2"] * n


@proves("ex-from-output")
def back():
    """Among all words of up to 7 tokens only aabcc prints 2 3 1 3 1."""
    s = fig("ex-from-output")
    assert ["".join(w) for w in s.g.words(7) if " ".join(s.output("".join(w))) == "2 3 1 3 1"] == ["aabcc"]


def marker_same():
    """The marker prints what the inside action prints."""
    inside = Scheme(["S → a { print 1 } S1 { print 2 }", "S → b { print 3 }"])
    for n in range(5):
        w = "a" * n + "b"
        assert inside.output(w) == fig("ex-marker-print").output(w) == run_ll(inside, w)
    assert fig("ex-marker-print").g.is_a("lr1")


marker_same()

# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("ex-both", "ex-brothers", "ex-own-result", "ex-three")
def classes():
    """The class of each definition, from the printed rules."""
    for name, kind in [("ex-both", "S"), ("ex-brothers", "L"), ("ex-own-result", ""), ("ex-three", "")]:
        assert free(rules(block(name))[:3 if name == "ex-both" else 1]).kind() == kind, name
    bad = [who for _, who, _, fine in free(rules(block("ex-three"))[:1]).judge() if not fine]
    assert bad == ["Y.k"]
    s = Scheme(["A → B C { A.s = B.s; C.i = A.s }", "B → b { B.s = 1 }", "C → c { C.s = C.i }"])
    assert orders(s.graph("bc")) > 0 and free(["A → B C { A.s = B.s; C.i = B.s }"]).kind() == "L"


@proves("ex-copies", "ex-pascal", "ex-names-up", "ex-array")
def declarations():
    """The symbol table, its order, the number of copies, and the array size."""
    s = fig("ex-copies")
    for n in range(1, 6):
        tree = s.tree("int " + ", ".join("vwxyz"[:n]))
        assert sum(k.sym == "L" for k in tree.all()) == n
    assert list(fig("ex-pascal").table("a, b : int").items()) == [("b", "int"), ("a", "int")]
    up = fig("ex-names-up")
    assert up.table("a, b : int") == {"a": "int", "b": "int"} and up.kind() == "S" and up.reductions("a, b : int")[-1].startswith("D")
    a = fig("ex-array")
    assert a.value("int [2][3]", "w") == 24 and a.kind() == "L" and "**24**" in answer("ex-array")
    same_rules("ex-array")


@proves("ex-line", "ex-two-chains", "ex-circle", "ex-diamond")
def graphs():
    """Every order of the values is tried."""
    for name, n in [("ex-line", 1), ("ex-two-chains", 6), ("ex-diamond", 10)]:
        d = FIGS[name]["data"]
        assert orders({k: {a for a, b in d["arrows"] if b == k} for k in d["nodes"]}) == n and str(n) in answer(name)
    s = fig("ex-circle")
    assert orders(s.graph("a")) == 0 and s.kind() == ""
    same_rules("ex-circle")


@proves("ex-value-stack", "ex-depth", "ex-marker")
def stacks():
    """Where values lie on the stack of a real LR parser."""
    def seen(g, word):
        return [tuple(r[0]) for r in g.lr_parse(word)]
    g = Grammar("E -> E + T", "E -> T", "T -> num")
    assert ("E", "+", "T") in seen(g, "num + num".split())
    g = Grammar("D -> T L", "T -> int", "L -> id : L", "L -> id")
    for n in range(1, 6):
        first = next(tuple(r[0]) for r in g.lr_parse(["int", *" : ".join(["id"] * n).split()]) if r[2] == 4)
        assert len(first) - 1 - first.index("T") == 2 * n - 1
    says("ex-depth", "val[top - 5]", "$2n - 1$")
    g = Grammar("S -> a A C", "S -> b A B C", "A -> x", "B -> y", "C -> c")
    assert ("a", "A", "c") in seen(g, "a x c".split()) and ("b", "A", "B", "c") in seen(g, "b x y c".split())
    g = Grammar("S -> a A C", "S -> b A B M C", "A -> x", "B -> y", "C -> c", "M -> ε")
    rows = g.lr_parse("b x y c".split())
    assert next(tuple(r[0]) for r in rows if r[2] == 6)[-2:] == ("A", "B") and ("b", "A", "B", "M", "c") in seen(g, "b x y c".split())
    assert fig("ex-marker").value("babc", "s") == 7


@proves("ex-procedure")
def descent():
    """The printed procedure returns the value of the scheme."""
    def run(tokens):
        pos = 0

        def R(inh):
            nonlocal pos
            if pos < len(tokens) and tokens[pos] == "*":
                pos += 2
                return R(inh * int(tokens[pos - 1]))
            return inh
        pos = 1
        return R(int(tokens[0]))
    for text in ("7", "3 * 5", "2 * 3 * 4"):
        assert run(text.split()) == fig("depend").value(text, "val")
    assert run("3 * 5".split()) == 15
    assert all(one(r) in map(one, SCHEMES["depend"]) for r in rules(block("ex-procedure")) if "{" in r)


# ── Lesson 4 ────────────────────────────────────────────────────────────────
def table_check(lines, functions=None):
    """The first line with a mistake that a grammar cannot see, or None. The form: `type name`, `name = number`."""
    known = {}
    for i, line in enumerate(lines, 1):
        m = re.fullmatch(r"(int|bool) (\w+)", line)
        if m:
            if m[2] in known:
                return i
            known[m[2]] = m[1]
        elif line.split(" = ")[0] not in known:
            return i
    return None


@proves("ex-twice", "ex-order-matters", "ex-arguments")
def tables():
    """A table filled line by line finds the mistake where the example says."""
    assert table_check(["int a", "int b", "bool a"]) == 3 and "third line" in answer("ex-twice")
    assert table_check(["x = 1", "int x"]) == 1 and table_check(["int x", "x = 1"]) is None
    kind = lambda a: "bool" if a in ("true", "false") else "int"
    calls = {"f(1, true)": 0, "f(1)": 0, "f(true, 1)": 0}
    good = [c for c in calls if [kind(a.strip()) for a in c[2:-1].split(",")] == ["int", "bool"]]
    assert good == ["f(1, true)"] and "last two are wrong" in answer("ex-arguments")
    g = Grammar("C -> f ( A )", "A -> A , E", "A -> E", "E -> num", "E -> t")
    assert all(g.makes(c.split()) for c in ("f ( num , t )", "f ( num )", "f ( t , num )"))


@proves("ex-fits", "ex-pass-on", "ex-forgot")
def types():
    """The type at the root."""
    f = fig("ex-fits")
    assert [f.value(t, "type") for t in ("a + 1 == 4", "a == b")] == ["bool", "error"]
    p = fig("ex-pass-on")
    root = p.tree("a + b + 1")
    assert p.get(root, "type") == p.get(root.kids[0], "type") == "error"
    loose, strict = fig("ex-forgot"), Scheme(["E → T1 == T2 { E.type = T1.type == T2.type ? bool : error }", *SCHEMES["ex-forgot"][1:]], {"a": "int", "b": "bool"})
    both = [(loose.value(t, "type"), strict.value(t, "type")) for t in ("a == a", "a == 1", "a == b", "b == b", "b == 1")]
    assert all(x == "bool" for x, _ in both) and ("bool", "error") in both


@proves("ex-equivalence")
def equivalence():
    """All pairs from four declared structs: equal by name implies equal by structure, and A and B are equal only by structure."""
    declared = {"A": (("x", "int"),), "B": (("x", "int"),), "C": (("x", "bool"),), "D": (("x", "int"), ("y", "int"))}
    pairs = [(p, q) for p in declared for q in declared]
    assert all(declared[p] == declared[q] for p, q in pairs if p == q)
    assert [(p, q) for p, q in pairs if p < q and declared[p] == declared[q]] == [("A", "B")]


@proves("ex-mixed", "ex-late", "ex-divide")
def code():
    """The postfix text with its conversions, and what the machine makes of it."""
    assert show(fig("ex-mixed").value("a + b * x", "code")) == "a itor b itor x *r +r" and "`a itor b itor x *r +r`" in block("ex-mixed")
    late = show(fig("ex-late").value("(a+b)*x", "code"))
    assert late == "a b +i itor x *r" and f"`{late}`" in block("ex-late")
    assert show(fig("ex-late").value("a * x + b * x", "code")).split().count("itor") == 2
    text = show(fig("ex-divide").value("x = a / 2", "code"))
    assert text == "x a 2 /i itor =r" and f"`{text}`" in answer("ex-divide")
    stack = []
    for t in text.split()[1:-1]:
        if t == "/i":
            y, x = stack.pop(), stack.pop()
            stack.append(x // y)
        else:
            stack.append(float(stack.pop()) if t == "itor" else {"a": 5}.get(t) or int(t))
    assert stack == [2.0] and "**2.0**" in answer("ex-divide")


if __name__ == "__main__":
    print("the folded examples of chapter 7 are worked out")
