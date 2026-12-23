"""Chapter 7: the key of every past question worked out from its rules, and the trick in its solution."""
import itertools
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib07 import Scheme, free, run_ll, show
from _text07 import past
from _tricks import proves
from cdlib import Grammar

Q = past()
key = lambda q: Q[q]["answer"]
opts = lambda q: {o["l"]: o["t"] for o in Q[q]["options"]}
asks = lambda q, *parts: [None for p in parts if p in Q[q]["text"] or (_ for _ in ()).throw(AssertionError((q, p)))]
bits = lambda n: ("".join(w) for i in range(1, n + 1) for w in itertools.product("01", repeat=i))


@proves("cse-2024-1-cs-27")
def mmlk():
    """45, by the tree and by letters times step plus end; with doubling the short form fails."""
    asks("cse-2024-1-cs-27", '"MMLK"')
    s = Scheme(["S → D H T U { S.val = D.val + H.val + T.val + U.val }", "D → M D1 { D.val = 5 + D1.val }", "D → ε { D.val = -5 }", "H → L H1 { H.val = 5 * 10 + H1.val }", "H → ε { H.val = -10 }",
                "T → C T1 { T.val = 5 * 100 + T1.val }", "T → ε { T.val = -5 }", "U → K { U.val = 5 }"])
    for m, l, c in itertools.product(range(4), repeat=3):
        assert s.value("M" * m + "L" * l + "C" * c + "K", "val") == (5 * m - 5) + (50 * l - 10) + (500 * c - 5) + 5
    v = s.value("MMLK", "val")
    assert [k for k, t in opts("cse-2024-1-cs-27").items() if float(t) == v] == [key("cse-2024-1-cs-27")] == ["A"]
    double = Scheme(["D → M D1 { D.val = 2 * D1.val }", "D → ε { D.val = -5 }"])
    assert double.value("MM", "val") == -20 != 2 * 2 - 5


def two(top, low, do_top, do_low, right=False):
    lower = f"T → F {low} T1 {{ T.v = F.v {do_low} T1.v }}" if right else f"T → T1 {low} F {{ T.v = T1.v {do_low} F.v }}"
    return Scheme([f"E → E1 {top} T {{ E.v = E1.v {do_top} T.v }}", "E → T { E.v = T.v }", lower, "T → F { T.v = F.v }", "F → num { F.v = num.val }"])


@proves("cse-2022-cs-55")
def divide():
    """80; with the division grouped from the right 320."""
    asks("cse-2022-cs-55", r"20 \# 10 \% 5 \# 8 \% 2 \% 2")
    assert two("#", "%", "*", "/").value("20 # 10 % 5 # 8 % 2 % 2", "v") == 80 and key("cse-2022-cs-55").startswith("80")
    assert two("#", "%", "*", "/", True).value("20 # 10 % 5 # 8 % 2 % 2", "v") == 320


@proves("cse-2004-cs-45")
def add_first():
    """160; with # done first the same operations give 40, option D."""
    asks("cse-2004-cs-45", "2 # 3 & 5 # 6 & 4")
    v = two("#", "&", "*", "+").value("2 # 3 & 5 # 6 & 4", "v")
    w = two("&", "#", "+", "*").value("2 # 3 & 5 # 6 & 4", "v")
    assert opts("cse-2004-cs-45")[key("cse-2004-cs-45")] == show(v) == "160" and opts("cse-2004-cs-45")["D"] == show(w) == "40"


VAL = ["E → E1 * T { E.val = E1.val * T.val; E.red = E1.red + T.red + 1 }", "E → T { E.val = T.val; E.red = T.red + 1 }", "T → F - T1 { T.val = F.val - T1.val; T.red = F.red + T1.red + 1 }",
       "T → F { T.val = F.val; T.red = F.red + 1 }", "F → 2 { F.val = 2; F.red = 1 }", "F → 4 { F.val = 4; F.red = 1 }"]


@proves("cse-2000-b-19-a", "cse-2000-b-19-b")
def minus_right():
    """12, and red equals the number of reductions for every input of up to 4 numbers."""
    asks("cse-2000-b-19-a", "4 - 2 - 4 * 2")
    s = Scheme(VAL)
    assert s.value("4 - 2 - 4 * 2", "val") == (4 - (2 - 4)) * 2 == 12 and "12" in key("cse-2000-b-19-a") and 4 - 2 - 4 * 2 == -6
    for n in range(1, 5):
        for nums, ops in itertools.product(itertools.product("24", repeat=n), itertools.product("*-", repeat=n - 1)):
            text = " ".join(x for pair in zip(nums, [*ops, ""]) for x in pair).strip()
            assert s.value(text, "red") == len(s.reductions(text))
    assert s.value("4 - 2 - 4 * 2", "red") == 10 and s.kind() == "S"


BIT = ["B → 0 { B.val = 0 }", "B → 1 { B.val = 1 }"]


@proves("cse-2023-cs-50")
def fraction():
    """2.375, and the scheme reads every number; with F → F1 B the bits after # count in reverse."""
    asks("cse-2023-cs-50", r"10\#011")
    head = ["N → I # F { N.val = I.val + F.val }", "I → I1 B { I.val = 2 * I1.val + B.val }", "I → B { I.val = B.val }"]
    s = Scheme([*head, "F → B F1 { F.val = (B.val + F1.val) / 2 }", "F → B { F.val = B.val / 2 }", *BIT])
    turned = Scheme([*head, "F → F1 B { F.val = (B.val + F1.val) / 2 }", "F → B { F.val = B.val / 2 }", *BIT])
    for a, b in itertools.product(bits(3), bits(4)):
        assert s.value(f"{a}#{b}", "val") == int(a, 2) + int(b, 2) / 2 ** len(b) and turned.value(f"{a}#{b}", "val") == int(a, 2) + int(b[::-1], 2) / 2 ** len(b)
    low, high = map(float, key("cse-2023-cs-50").split(" to "))
    assert low <= s.value("10#011", "val") == 2.375 <= high and turned.value("10#011", "val") == 2.75


@proves("cse-1999-b-57", "cse-1998-b-75")
def val_len():
    """The published rules give int + fraction for every pair of short strings, with synthesized attributes only."""
    s = Scheme(["S → L1 . L2 { S.val = L1.val + L2.val / 2 ^ L2.len }", "S → L { S.val = L.val }", "L → L1 B { L.val = 2 * L1.val + B.val; L.len = L1.len + 1 }", "L → B { L.val = B.val; L.len = 1 }", *BIT])
    assert s.kind() == "S" and s.value("101.101", "val") == 5.625
    for a, b in itertools.product(bits(3), bits(4)):
        assert s.value(f"{a}.{b}", "val") == int(a, 2) + int(b, 2) / 2 ** len(b)
    one, far = s.tree("0.1").kids[2], s.tree("0.001").kids[2]
    assert s.get(one, "val") == s.get(far, "val") == 1 and (s.value("0.1", "val"), s.value("0.001", "val")) == (.5, .125)
    # inherited weights do it without len
    w = Scheme(["S → L . R { L.i = 0; R.w = 1 / 2; S.val = L.val + R.val }", "L → L1 B { L.val = 2 * L1.val + B.val }", "L → B { L.val = B.val }", "R → B R1 { R1.w = R.w / 2; R.val = B.val * R.w + R1.val }", "R → B { R.val = B.val * R.w }", *BIT])
    assert w.value("101.101", "val") == 5.625


@proves("cse-2016-1-cs-46", "cse-1995-a-35")
def first_last():
    """The key is the list of reductions, and the first and last number alone leave only the key."""
    for q, lines, text in [("cse-2016-1-cs-46", ["S → a A { print 1 }", "S → a { print 2 }", "A → S b { print 3 }"], "aab"), ("cse-1995-a-35", ["S → x x W { print 1 }", "S → y { print 2 }", "W → S z { print 3 }"], "xxxxyzz")]:
        asks(q, text)
        out = "".join(Scheme(lines).output(text))
        flat = {k: t.replace(" ", "") for k, t in opts(q).items()}
        assert flat[key(q)] == out
        assert [k for k, t in flat.items() if t[0] == out[0] and t[-1] == out[-1]] == [key(q)]
    assert [k for k, t in opts("cse-1995-a-35").items() if t[0] == "2"] == ["A"]


@proves("cse-1996-b-68")
def postfix():
    """The key, from the one tree of the input; a + b * c has two trees in this grammar."""
    asks("cse-1996-b-68", "(a+b)*(c+d)")
    amb = Grammar("E -> E + E", "E -> E * E", "E -> id", "E -> ( E )")
    word = "( id + id ) * ( id + id )".split()
    assert len(amb.trees(word)) == 1 and len(amb.trees("id + id * id".split())) == 2
    names = iter("abcd")

    def out(t):
        if t[1] == "id":
            return [next(names)]
        return out(t[2]) if t[1] == "(" else [*out(t[1]), *out(t[3]), t[2]]
    assert " ".join(out(amb.trees(word)[0])) == key("cse-1996-b-68").replace("\\", "").strip()


@proves("cse-2003-cs-58")
def nine_five_two():
    """9 5 + 2 +, from the tree and from a top-down parser; with the brace behind R option C."""
    asks("cse-2003-cs-58", "9 + 5 + 2")
    lines = ["S → T R", "R → + T { print '+' } R1", "R → ε", "T → num { print num.val }"]
    s = Scheme(lines)
    out = " ".join(s.output("9 + 5 + 2"))
    assert out == " ".join(run_ll(s, "9 + 5 + 2")) == opts("cse-2003-cs-58")[key("cse-2003-cs-58")]
    assert " ".join(Scheme([lines[0], "R → + T R1 { print '+' }", *lines[2:]]).output("9 + 5 + 2")) == opts("cse-2003-cs-58")["C"]


@proves("cse-2006-cs-59")
def two_three_four():
    """2 3 4 + *; the school grouping is option C."""
    asks("cse-2006-cs-59", "2 * 3 + 4")
    s = Scheme(["S → E R", "R → * E { print '*' } R1", "R → ε", "E → F + E1 { print '+' }", "E → F", "F → ( S )", "F → num { print num.val }"])
    assert " ".join(s.output("2 * 3 + 4")) == opts("cse-2006-cs-59")[key("cse-2006-cs-59")] == "2 3 4 + *" and opts("cse-2006-cs-59")["C"] == "2 3 * 4 +"


@proves("cse-2025-2-cs-12")
def three_rules():
    """Neither, L only, both."""
    asks("cse-2025-2-cs-12", r"B.i = R.i - 1;\ A.i = B.i;\ R.i = A.i + 1", r"P.i = C.i + D.i;\ D.i = C.i + 2", "Q.i = E.i + F.i")
    kinds = [free([r]).kind() for r in ("R → A B { B.i = R.i - 1; A.i = B.i; R.i = A.i + 1 }", "P → C D { P.i = C.i + D.i; D.i = C.i + 2 }", "Q → E F { Q.i = E.i + F.i }")]
    assert kinds == ["", "L", "S"]
    words = {"": "neither S-attributed nor L-attributed", "L": "not S-attributed and is L-attributed", "S": "S-attributed and L-attributed"}
    want = "; ".join(f"Rule {i} is {words[k]}" for i, k in enumerate(kinds, 1))
    assert [k for k, t in opts("cse-2025-2-cs-12").items() if t == want] == [key("cse-2025-2-cs-12")]


MARK = Grammar("L -> M L b", "L -> a", "M -> ε")


@proves("cse-2024-2-cs-19")
def false_ones():
    """B: a depth-first walk orders every L-attributed definition (ch07_lessons). D: a marker makes L → L b | a not LR(1)."""
    asks("cse-2024-2-cs-19", "FALSE")
    assert "cannot always be evaluated in a depth-first order" in opts("cse-2024-2-cs-19")["B"] and "All L-attributed definitions based on LR(1)" in opts("cse-2024-2-cs-19")["D"]
    assert Grammar("L -> L b", "L -> a").is_a("lr1") and not MARK.is_a("lr1")
    assert key("cse-2024-2-cs-19") in (["B", "D"], "B;D", "B, D")


@proves("cse-2020-cs-33")
def rules_s_i():
    """Only Rule 1 is L-attributed; a child that uses A.s is not allowed either."""
    asks("cse-2020-cs-33", "P.i = A.i + 2", "Q.i = P.i + A.i", "X.i = A.i + Y.s", "Y.i = X.s + A.i")
    one = free(["A → P Q { P.i = A.i + 2; Q.i = P.i + A.i; A.s = P.s + Q.s }"]).kind()
    two_ = free(["A → X Y { X.i = A.i + Y.s; Y.i = X.s + A.i }"]).kind()
    assert (one, two_) == ("L", "") and opts("cse-2020-cs-33")[key("cse-2020-cs-33")] == "Only Rule 1 is L-attributed."
    assert free(["A → P Q { P.i = A.s; A.s = Q.s }"]).kind() == ""


@proves("cse-2026-1-cs-43")
def two_definitions():
    """The same language and table for every declaration tried; SDD1 is L with a synthesized T.type, SDD2 is S."""
    one = Scheme(["D → T V { D.type = T.type; V.type = T.type }", "T → int { T.type = int }", "T → float { T.type = float }", "V → V1 id { V1.type = V.type; add(id.name, V.type) }", "V → id { add(id.name, V.type) }"])
    two_ = Scheme(["D → D1 id { D.type = D1.type; add(id.name, D1.type) }", "D → T id { D.type = T.type; add(id.name, T.type) }", "T → int { T.type = int }", "T → float { T.type = float }"])
    assert one.g.words(5) == two_.g.words(5)
    for t in ("int", "float"):
        for n in range(1, 5):
            text = f"{t} " + " ".join("abcd"[:n])
            assert one.table(text) == two_.table(text) == {c: t for c in "abcd"[:n]}
    assert one.kind() == "L" and any(s for _, _, s, _ in one.judge()) and two_.kind() == "S"
    assert "only inherited" in opts("cse-2026-1-cs-43")["C"] and key("cse-2026-1-cs-43") in (["A", "B", "D"], "A, B, D", "A;B;D")


@proves("cse-2019-cs-36")
def placeholders():
    """Each option put into the rules: only A fills the table."""
    good = []
    for k, t in opts("cse-2019-cs-36").items():
        x = [p.split("=")[1].strip(" $").replace("_", "") for p in t.replace("$,", "$;").split(";")]
        assert len(x) == 4
        try:
            s = Scheme([f"D → T L {{ {x[0]}.type = {x[1]}.type }}", "T → int { T.type = int }", "T → float { T.type = float }", f"L → L1 , id {{ {x[2]}.type = {x[3]}.type; add(id.name, L.type) }}", "L → id { add(id.name, L.type) }"])
            good += [k] if s.table("int a, b, c") == dict(a="int", b="int", c="int") else []
        except (AssertionError, ValueError):
            pass
    assert good == [key("cse-2019-cs-36")]


@proves("cse-1992-b-11-a")
def ends_only():
    """The list rises, every action is at an end, and all names are stored at D (float stands for the real of the question); the inherited version needs an action before L."""
    s = Scheme(["D → T L ; { add(L.list, T.type) }", "T → int { T.type = int }", "T → float { T.type = float }", "L → L1 , id { L.list = L1.list || id.name }", "L → id { L.list = id.name }"])
    assert s.kind() == "S" and s.table("float x, y, z;") == dict(x="float", y="float", z="float") and all(at == len(r.right) for r in s.rules for at, _ in r.acts)
    assert "L.list" in key("cse-1992-b-11-a")


@proves("cse-2009-cs-42")
def statements():
    """III is false by one example that an LR parser evaluates; only B has I and IV without II and III."""
    s = Scheme(["E → E1 + T { E.val = E1.val + T.val }", "E → T { E.val = T.val }", "T → num { T.val = num.val }"])
    assert s.kind() == "S" and all(x[3] for x in s.judge()) and s.g.is_a("lr1") and s.g.is_a("ll1") is False
    true = {"I", "IV"}
    sets = {k: set(t.replace(" and ", ", ").split(", ")) for k, t in opts("cse-2009-cs-42").items()}
    assert [k for k, v in sets.items() if v == true] == [key("cse-2009-cs-42")]
    assert {k for k, v in sets.items() if "III" in v} == {"C", "D"} and "II" in sets["A"]


@proves("cse-2003-cs-18")
def bottom_up():
    """An earlier brother is on the stack at the time, a later one is not read; a definition that is not L can still be computed after a rewrite."""
    g = Grammar("A -> P M Q", "M -> ε", "P -> p", "Q -> q")
    row = next(r for r in g.lr_parse(["p", "q"]) if r[2] == 2)
    assert row[0] == ("P",) and row[1][0] == "q"
    assert free(["A → P Q { A.s = P.s; Q.i = A.s }"]).kind() == "" and free(["A → P Q { A.s = P.s; Q.i = P.s }"]).kind() == "L"
    assert "only if the definition is L-attributed" in opts("cse-2003-cs-18")[key("cse-2003-cs-18")]


@proves("cse-1998-a-27", "cse-1994-a-18")
def phases():
    """The grammar accepts a wrong and a right program alike, the attribute tells them apart. Copies: see also the TOC course, wcw."""
    names = {"a": "int", "b": "bool"}
    s = Scheme(["E → E1 + T { E.type = E1.type == int and T.type == int ? int : error }", "E → T { E.type = T.type }", "T → id { T.type = type(id.name) }"], names)
    assert [s.value(t, "type") for t in ("a + a", "a + b")] == ["int", "error"]
    assert opts("cse-1998-a-27")[key("cse-1998-a-27")] == "Syntax directed translation" and "declared before its use" in opts("cse-1994-a-18")[key("cse-1994-a-18")]
    # pairs that open and close have a grammar; if and else too
    pairs = Grammar("S -> { S } S", "S -> ε")
    assert pairs.makes("{ { } } { }".split()) and not pairs.makes("{ { }".split())


@proves("cse-2021-1-cs-26")
def every_name_int():
    """Compared with a right checker on all small expressions: with int names no difference, with a bool name !b is rejected and b + 1 is accepted."""
    lines = ["E → E1 + U { E.type = E1.type == int and U.type == int ? int : error }", "E → U { E.type = U.type }", "U → ! U1 { U.type = U1.type == bool ? bool : error }"]
    given = Scheme([*lines, "U → id { U.type = int }"])
    for names, same in [({"a": "int", "b": "int"}, True), ({"a": "int", "b": "bool"}, False)]:
        right = Scheme([*lines, "U → id { U.type = type(id.name) }"], names)
        atoms = ["a", "b", "!a", "!b"]
        texts = atoms + [f"{x} + {y}" for x in atoms for y in atoms]
        differ = [t for t in texts if given.value(t, "type") != right.value(t, "type")]
        assert (not differ) == same
        if not same:
            assert right.value("!b", "type") == "bool" and given.value("!b", "type") == "error" and given.value("a + b", "type") == "int" and right.value("a + b", "type") == "error"
    assert "integer expressions" in opts("cse-2021-1-cs-26")[key("cse-2021-1-cs-26")]


@proves("cse-1997-b-68")
def typed_postfix():
    """The published scheme on sample statements; the target does not change the operators inside."""
    names = {"a": "i", "b": "i", "x": "r", "n": "i"}
    pick = lambda p, q, op, up: f"{up}.type = {p}.type == 'i' and {q}.type == 'i' ? 'i' : 'r'; {up}.code = {p}.code || {q}.code || '{op}' || {up}.type"
    s = Scheme(["S → id = E { S.code = id.name || E.code || ':=' || type(id.name) }", f"E → E1 + T {{ {pick('E1', 'T', '+', 'E')} }}", "E → T { E.type = T.type; E.code = T.code }",
                f"T → T1 * V {{ {pick('T1', 'V', '*', 'T')} }}", "T → V { T.type = V.type; T.code = V.code }", "V → ( E ) { V.type = E.type; V.code = E.code }", "V → id { V.type = type(id.name); V.code = id.name }"], names)
    assert s.kind() == "S"
    assert show(s.value("x = a + b * x", "code")) == "x a b x * r + r := r"
    assert show(s.value("x = a * b", "code")) == "x a b * i := r"


if __name__ == "__main__":
    print(f"{len(Q)} past questions worked out")
