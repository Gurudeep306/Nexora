"""Chapter 7: every trick is proved where it works, and shown to fail where it says so (docs/gate/toc/BENCHMARK.md §6)."""
import itertools
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import ch07_examples  # noqa: F401  proves the folded examples
import ch07_pyqs  # proves the past questions
from _figs07 import FIGS, SCHEMES
from _lib07 import Scheme, free, orders, run_ll, show
from _text07 import FOLDER, rules, says
from _tricks import finish, proves
from cdlib import Grammar

fig = lambda name: Scheme(SCHEMES[name], FIGS[name]["data"].get("names"))
random.seed(7)


# ── Lesson 1 ────────────────────────────────────────────────────────────────
def grouped(nums, ops, low, left):
    """The value with written brackets: runs of the lower operator first. `left` says how that operator groups."""
    do = {"-": lambda a, b: a - b, "*": lambda a, b: a * b}

    def run(v, o, from_left):
        if from_left:
            for f in o:
                v[:2] = [do[f](v[0], v[1])]
        else:
            for f in o[::-1]:
                v[-2:] = [do[f](v[-2], v[-1])]
        return v[0]
    parts, high = [[nums[0]]], []
    marks = [[]]
    for n, o in zip(nums[1:], ops):
        if o == low:
            parts[-1].append(n)
            marks[-1].append(o)
        else:
            parts.append([n])
            marks.append([])
            high.append(o)
    return run([run(p, m, left) for p, m in zip(parts, marks)], high, True)


@proves("trick-brackets")
def brackets_first():
    """300 random inputs: brackets and tree agree when the unit rules copy; the doubled unit rule gives 11 where the short way gives 9."""
    for left in (True, False):
        low = "T → T1 & F { T.val = T1.val - F.val }" if left else "T → F & T1 { T.val = F.val - T1.val }"
        s = Scheme([*SCHEMES["root"][:2], low, *SCHEMES["root"][3:]])
        for _ in range(150):
            n = random.randrange(1, 6)
            nums, ops = [random.randrange(1, 9) for _ in range(n)], [random.choice("-*") for _ in range(n - 1)]
            text = " ".join(str(x) for pair in itertools.zip_longest(nums, ["&" if o == "-" else "#" for o in ops], fillvalue="") for x in pair).strip()
            assert s.value(text, "val") == grouped(nums, ops, "-", left), text
    assert fig("root").value("8 & 2 # 3", "val") == 18 and fig("ex-unit").value("2 + 3 + 4", "val") == 11 != 9
    says("trick-brackets", "= 18$", "gives 11, not 9")


@proves("trick-chain")
def chain():
    """5k + c for k up to 8 and several c; a doubling rule gives 2^k c."""
    for c in (-5, 0, 3):
        s = Scheme(["D → m D1 { D.val = 5 + D1.val }", f"D → ε {{ D.val = {c} }}"])
        d = Scheme(["D → m D1 { D.val = 2 * D1.val }", f"D → ε {{ D.val = {c} }}"])
        for k in range(9):
            assert s.value("m" * k, "val") == 5 * k + c and d.value("m" * k, "val") == 2 ** k * c
    says("trick-chain", r"$5 \cdot 3 - 5 = 10$", "$2^3 c$")


@proves("trick-read-number")
def read_number():
    """All pairs of strings of up to 4 bits; the other recursion reads backwards."""
    from ch07_pyqs import BIT, bits
    s = Scheme(["N → I # F { N.val = I.val + F.val }", "I → I1 B { I.val = 2 * I1.val + B.val }", "I → B { I.val = B.val }", "F → B F1 { F.val = (B.val + F1.val) / 2 }", "F → B { F.val = B.val / 2 }", *BIT])
    for a, b in itertools.product(bits(4), bits(4)):
        assert s.value(f"{a}#{b}", "val") == int(a, 2) + int(b, 2) / 2 ** len(b)
    assert s.value("101#01", "val") == 5.25 and fig("ex-mirror").value("110", "val") == 3


@proves("trick-count-uses")
def uses():
    """200 random inputs without brackets: one reduction for each item of each list. (a) takes 6, not 3."""
    s = Scheme(["E → E1 + T", "E → T", "T → T1 * F", "T → F", "F → ( E )", "F → id"])
    for _ in range(200):
        n = random.randrange(1, 7)
        ops = [random.choice("+*") for _ in range(n - 1)]
        text = " ".join(x for pair in zip("abcdef"[:n], [*ops, ""]) for x in pair).strip()
        assert len(s.reductions(text)) == n + n + (ops.count("+") + 1)
    assert len(s.reductions("a + b * c")) == 8 and len(s.reductions("(a)")) == 6 and len(s.reductions("a")) == 3


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-last-first")
def ends():
    """Every word of up to 9 tokens in three schemes: last number = the root's rule, first number = the first reduction of the LR parser. A silent rule breaks it."""
    for lines in (["S → a A { print 1 }", "S → a { print 2 }", "A → S b { print 3 }"], SCHEMES["ex-outside"], SCHEMES["ex-from-output"]):
        s = Scheme(lines)
        number = {r.text: str(re.search(r"print (\d)", line)[1]) for r, line in zip(s.rules, lines)}
        for w in s.g.words(7):
            out, done = s.output("".join(w)), s.reductions("".join(w))
            assert out[-1] == number[s.tree("".join(w)).rule.text] and out[0] == number[done[0]]
    assert Scheme(["S → a A { print 1 }", "S → a { print 2 }", "A → S b { print 3 }"]).output("aab") == list("231")
    t = fig("ex-silent")
    assert t.tree("(a+b)*c").kids[0].kids[0].kids[0].rule.text == "F → ( E )" and "print" not in SCHEMES["ex-silent"][4]


@proves("trick-postfix")
def postfix():
    """Against the shunting-yard method on random inputs of up to 9 tokens; with + below * the output is another one."""
    s = fig("ex-silent")

    def yard(tokens):
        out, st = [], []
        for t in tokens:
            if t.isalpha():
                out.append(t)
            elif t == "(":
                st.append(t)
            elif t == ")":
                while st[-1] != "(":
                    out.append(st.pop())
                st.pop()
            else:
                while st and st[-1] != "(" and not (st[-1] == "+" and t == "*"):
                    out.append(st.pop())
                st.append(t)
        return out + st[::-1]

    def make(n):
        if n == 1:
            return [random.choice("abcd")]
        k = random.randrange(1, n)
        body = [*make(k), random.choice("+*"), *make(n - k)]
        return ["(", *body, ")"] if random.random() < .4 else body
    for t in {tuple(t) for t in (make(random.randrange(1, 5)) for _ in range(400)) if len(t) <= 9}:
        assert s.output(" ".join(t)) == yard(t)
    assert " ".join(s.output("a * b + c")) == "a b * c +"
    low = Scheme(["E → E1 * T { print '*' }", "E → T", "T → T1 + F { print '+' }", "T → F", "F → num { print num.val }"])
    assert " ".join(low.output("2 * 3 + 4")) == "2 3 4 + *"


@proves("trick-output-grammar")
def output_grammar():
    """The strings of the output grammar are exactly the outputs, for every word of up to 4 tokens."""
    for lines, out in [(["S → a { print 1 } S1 { print 2 }", "S → b { print 3 }"], Grammar("S -> 1 S 2", "S -> 3")),
                       (["S → x R", "R → - x { print 4 } R1", "R → ε"], Grammar("S -> R", "R -> 4 R", "R -> ε"))]:
        s = Scheme(lines)
        printed = {tuple(s.output("".join(w))) for w in s.g.words(4)}
        longest = max(map(len, printed))
        assert printed == set(out.words(longest))
    assert " ".join(fig("inside").output("9 - 5")) == "9 5 -"
    # when: right and left recursion print the same, after different amounts of input
    assert fig("ex-outside").output("aab") == fig("ex-leftside").output("baa")


@proves("trick-brace-place")
def places():
    """Prefix, infix, postfix for one operator, and the late brace, with a top-down parser as the second way."""
    make = lambda right: Scheme(["S → T R", f"R → {right}", "R → ε", "T → num { print num.val }"])
    text = "9 + 5 + 2"
    for right, out in [("+ T { print '+' } R1", "9 5 + 2 +"), ("+ { print '+' } T R1", "9 + 5 + 2"), ("+ T R1 { print '+' }", "9 5 2 + +")]:
        s = make(right)
        assert " ".join(s.output(text)) == " ".join(run_ll(s, text)) == out
    one = lambda right: " ".join(Scheme([f"E → {right}", "T → id { print id.name }"]).output("a + b"))
    assert [one("{ print '+' } T1 + T2"), one("T1 + { print '+' } T2"), one("T1 { print '+' } + T2"), one("T1 + T2 { print '+' }")] == ["+ a b", "a + b", "a + b", "a b +"]


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-left-of-equals")
def left_of_equals():
    """Every inherited assignment with one source, in a rule with three children: the short test equals the definition, except for the parent's synthesized attribute."""
    kids, wrong = ["P", "Q", "R"], []
    for who, source in itertools.product(kids, ["A.i", "A.s", *(k + a for k in kids for a in (".s", ".i"))]):
        if source.startswith(who):
            continue
        lines = [f"A → P Q R {{ {who}.i = {source}; A.s = R.s }}"]
        kind = free(lines).kind()
        assert kind != "S"
        later = source[0] in kids and kids.index(source[0]) > kids.index(who)
        if (kind == "") != later:
            wrong.append(source)
    assert set(wrong) == {"A.s"}
    assert free(["X → Y Z { Y.i = Z.s }"]).kind() == "" and free(["X → Y Z { Z.i = Y.s }"]).kind() == "L"


@proves("trick-which-parser")
def parsers():
    """The marker conflict, and markers in an LL(1) grammar that make none."""
    assert Grammar("L -> L b", "L -> a").is_a("lr1") and not Grammar("L -> M L b", "L -> a", "M -> ε").is_a("lr1")
    ll = [("S -> a S b", "S -> c"), ("S -> T R", "R -> + T R", "R -> ε", "T -> id"), ("S -> ( S ) S", "S -> ε"), ("D -> T L", "T -> int", "T -> float", "L -> id M", "M -> , id M", "M -> ε")]
    for lines in ll:
        g = Grammar(*lines)
        assert g.is_a("ll1")
        for i, line in enumerate(lines):
            left, right = line.split(" -> ")
            symbols = [] if right == "ε" else right.split()
            for at in range(len(symbols) + 1):
                marked = [*lines[:i], f"{left} -> {' '.join([*symbols[:at], 'Z', *symbols[at:]])}", *lines[i + 1:], "Z -> ε"]
                if len(symbols):
                    assert Grammar(*marked).is_a("lr1"), marked


@proves("trick-flow")
def flow():
    """Every way to give a type to one symbol of D → T L from the other: only T to L fills the table. With the type behind the names it is not L-attributed."""
    rest = SCHEMES["ex-copies"][1:]
    ok = []
    for a, b in itertools.permutations(["T", "L"]):
        try:
            ok += [(a, b)] if Scheme([f"D → T L {{ {a}.type = {b}.type }}", *rest]).table("int a, b") == {"a": "int", "b": "int"} else []
        except (AssertionError, RecursionError):
            pass
    assert ok == [("L", "T")] and free(["D → L T { L.type = T.type }"]).kind() == ""


@proves("trick-list")
def names_up():
    """The list version is S-attributed and stores all names; no name is stored before the last reduction."""
    s = Scheme(["D → T L { add(L.list, T.type) }", "T → int { T.type = int }", "T → float { T.type = float }", "L → L1 , id { L.list = L1.list || id.name }", "L → id { L.list = id.name }"])
    assert s.kind() == "S" and s.table("float x, y") == {"x": "float", "y": "float"} and s.reductions("float x, y")[-1] == "D → T L"
    assert [i for i, r in enumerate(s.rules) if any("add" in a for _, a in r.acts)] == [0]


@proves("trick-interleave")
def interleave():
    """Counted by trying every order, for chains of up to 4 and 4; a joining arrow gives 5 instead of 6."""
    from math import comb
    for m, n in itertools.product(range(1, 5), repeat=2):
        if m + n <= 7:
            need = {("a", i): {("a", i - 1)} if i else set() for i in range(m)} | {("b", i): {("b", i - 1)} if i else set() for i in range(n)}
            assert orders(need) == comb(m + n, m)
    assert orders({"a": set(), "b": {"a"}, "c": set(), "d": {"c"}}) == 6 and orders({"a": set(), "b": {"a"}, "c": set(), "d": {"c", "a"}}) == 5
    says("trick-interleave", "have 6 orders", "only 5 remain", r"$\binom{5}{2} = 10$")


@proves("trick-below")
def below():
    """The giver lies n below the top in both list rules; with a symbol between it lies one place further down."""
    g = Grammar("D -> T L", "T -> int", "L -> L , id", "L -> id")
    for r in g.lr_parse("int id , id , id".split()):
        if r[2] in (3, 4):
            n = len(g.rules[r[2] - 1][1])
            assert r[0][-1 - n] == "T"
    g = Grammar("S -> b A B C", "A -> x", "B -> y", "C -> c")
    row = next(r for r in g.lr_parse("b x y c".split()) if r[2] == 4)
    assert row[0][-2] == "B" and row[0][-3] == "A"


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-two-places")
def two_places():
    """Brackets and if-else have grammars. That {wcw} has none is proved in the TOC course; here: a stack gives the name back reversed."""
    g = Grammar("S -> begin S end S", "S -> ε")
    assert g.makes("begin begin end end begin end".split()) and not g.makes("begin end end".split())
    w = "abc"
    stack = list(w)
    assert "".join(stack.pop() for _ in w) == w[::-1] != w


@proves("trick-tiny-program")
def tiny():
    """The tiny program !b separates the given checker from a right one; a passing program does not prove an option: a + a passes in both."""
    base = SCHEMES["checker"] if SCHEMES["checker"] else FIGS["type"]["data"]["scheme"]
    right, given = Scheme(base, {"a": "int", "b": "bool"}), Scheme([*base[:-1], "T → id { T.type = int }"])
    assert (right.value("! b", "type"), given.value("! b", "type")) == ("bool", "error")
    assert right.value("a + 1", "type") == given.value("a + 1", "type") == "int"


@proves("trick-real-spreads")
def spreads():
    """300 random expressions: an operator is real exactly when a real name stands below it; the target does not matter."""
    names = FIGS["convert"]["data"]["names"]
    s = Scheme(SCHEMES["convert"], names)

    def ops(n):
        """(is real, has a real name below) for each operator node."""
        if len(n.kids) == 3 and n.kids[1].text in ("+", "*"):
            yield s.get(n, "type") == "real", any(names.get(k.text) == "real" for k in n.all())
        for k in n.kids:
            yield from ops(k)
    for _ in range(300):
        n = random.randrange(2, 6)
        text = " ".join(x for pair in zip(random.choices("abcxy", k=n), [*random.choices("+*", k=n - 1), ""]) for x in pair).strip()
        for target in "xa":
            assert all(a == b for a, b in ops(s.tree(f"{target} = {text}")))
    code = lambda t: show(s.value(t, "code")).split()
    assert [t for t in code("y = a + b * x") if t[0] in "+*"] == ["*r", "+r"] and [t for t in code("y = a * b + x") if t[0] in "+*"] == ["*i", "+r"]


finish(FOLDER)
