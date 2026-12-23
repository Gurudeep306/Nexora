"""Chapter 10: every trick proved, also where it is said to fail, and every folded example worked out. The general
claims are tried on thousands of small programs made at random."""
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import ch10_pyqs as asked
from _figs10 import FIGS
from _lib09 import Bad, Gone, bank, nested, option, out, run
from _tricks import finish, proves
from ch10_lessons import both, visible, ways

rng = random.Random(10)
prog = FIGS.program


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-cross-out", "cse-1997-a-33", "ex-param", "ex-blocks", "ex-late")
def first_box_wins():
    """Boxes inside boxes, 500 times: collecting outwards and keeping the first of each name gives what the program prints."""
    for _ in range(500):
        boxes = [{n: rng.randint(1, 99) for n in "abc" if rng.random() < .6} for _ in range(rng.randint(1, 5))]
        boxes[0] = {n: rng.randint(1, 99) for n in "abc"}
        kept = {}
        for box in reversed(boxes):
            for n, v in box.items():
                kept.setdefault(n, v)
        text = "void main() {" + "{".join(" ".join(f"int {n} = {v};" for n, v in box.items()) for box in boxes) + " print(a, b, c);" + "}" * len(boxes)
        assert out(text) == "{a} {b} {c}".format(**kept)
    # From the outside, keeping the first one, line 7 would print the hidden global x = 1.
    assert visible(prog("boxes"), 7)["x"] == "3"
    assert "x of B, y" in option("cse-1997-a-33", "A") and "z in S2" in option("cse-1997-a-33", "B")
    assert out(prog("ex-box-param")) == "4, 9" and out(prog("ex-box-blocks")) == "2 3, 2 2, 1" and out(prog("ex-box-late")) == "1, 2"


@proves("ex-with", "cse-1995-b-58-a")
def with_is_a_box():
    """with r written as a block whose first names are the fields."""
    assert [asked.with_block("ab", "r", n) for n in ("a", "c")] == ["r.a", "c"]
    text = "void main() { int a = 0; int c = 0; { int a = 7; int b = 8; a = 1; c = 2; print(a, b); } print(a, c); }"
    assert out(text) == "1 8, 0 2"


def flat(rng):
    """A program without nesting. Each procedure may declare x, store into x, print it and call later procedures."""
    n = rng.randint(2, 5)
    text = ["int x = 1;"]
    for i in range(n):
        body = [f"int x = {10 * i + 10};"] if rng.random() < .5 else []
        for _ in range(rng.randint(1, 4)):
            body.append(rng.choice(["print(x);", f"x = x + {rng.randint(1, 5)};"] + [f"p{j}();" for j in range(i + 1, n)]))
        text.append(f"void p{i}() {{ {' '.join(body)} }}")
    return "\n".join(text) + "\nvoid main() { p0(); print(x); }"


def with_piles(program, scope):
    """The two tricks as an algorithm: static looks at the own x and then the global, dynamic at the top of the pile."""
    procs = {m[0]: [s.strip() for s in m[1].split(";") if s.strip()] for m in re.findall(r"void (\w+)\(\) \{ (.*?) \}", program)}
    pile, printed = [1], []

    def call(p):
        own = False
        for s in procs[p]:
            top = len(pile) - 1 if own or scope == "dynamic" else 0
            if s.startswith("int x"):
                pile.append(int(s.split("=")[1]))
                own = True
            elif s.startswith("print"):
                printed.append(str(pile[top]))
            elif s.startswith("x ="):
                pile[top] += int(s.split("+")[1])
            else:
                call(s[:-2])
        if own:
            pile.pop()
    call("main")
    return ", ".join(printed)


@proves("trick-flat", "trick-pile", "it-2007-cs-34", "cse-1999-a-38", "cse-1994-b-44-i", "cse-1994-b-44-ii", "cse-1991-b-9-b")
def straight_to_the_global_and_piles():
    """2000 flat programs: the own x or the global, and the top of the pile, print what the two rules print. With nesting the first one fails."""
    differ = 0
    for _ in range(2000):
        p = flat(rng)
        assert (with_piles(p, "static"), with_piles(p, "dynamic")) == both(p)
        differ += len(set(both(p))) == 2
    assert differ > 300
    assert out(prog("boxes")).startswith("3 2 4")  # inner is nested: its x is not the global 1
    # What the tricks of the past questions say.
    assert both(asked.Q44) == ("2, 2, 2", "2, 5, 2") and out(asked.Q44.replace("one() { int r; r", "one() { r")) == "2, 5, 5"
    assert both(asked.Q38) == ("250, 250", "250, 125") and option("cse-1999-a-38", "B") == "0.25 0.25"
    assert both(asked.Q34) == ("10", "20")
    assert out(asked.Q9.replace("P(); }", "P(); print(a, b); }"), "dynamic") == "5 10, 1 2"


@proves("ex-main-x", "ex-static-local", "ex-chain", "cse-2012-cs-48")
def three_scope_examples():
    """Their outputs under both rules, and the last line of the past question."""
    assert both(prog("ex-scope-main")) == ("5", "6")
    assert out(prog("ex-scope-static-local")) == "6 2, 7 2, 4 0"
    assert both(prog("ex-scope-chain")) == ("1, 7, 7", "2, 7, 1")
    assert [l for l in "ABCD" if option("cse-2012-cs-48", l).endswith("\n2 0")] == ["C"] and run(asked.Q48).out[-1] == "2 0"


@proves("trick-two-runs", "ex-when-array", "ex-when-call", "ex-binding-cost", "it-2007-cs-35")
def what_two_runs_can_change():
    """One text with two inputs: the free x of the callee is another variable under dynamic scope and the same one under static scope."""
    text = "int x = 1; void show() { print(x); } void a() { int x = 2; show(); } void b() { int x = 3; show(); } void main() { int n = INPUT; if (n > 0) a(); else b(); }"
    runs = [both(text.replace("INPUT", v)) for v in ("1", "0")]
    assert [r[0] for r in runs] == ["1", "1"] and [r[1] for r in runs] == ["2", "3"]
    size = lambda n: "void main() { int n = %d; int A[n]; int i = 0; while (i < n) { A[i] = i; i++; } print(A[n - 1]); }" % n
    assert [out(size(n)) for n in (2, 5)] == ["1", "4"]
    handed = "void one(v) { print(v); } void two(v) { print(v + v); } void run(g) { one(3); g(3); } void main() { run(one); run(two); }"
    assert out(handed) == "3, 3, 3, 6"
    stage = {i["what"]: i["when"] for n in ("when", "ex-when-array", "ex-when-call") for i in FIGS[n]["data"]["items"]}
    assert {w for w, t in stage.items() if t == 3} == {"x under dynamic scope", "the value of x", "int A[n], n is read", "g(3), g a parameter"}
    # Early raises, late lowers: only then do two options with "early, late" remain apart.
    assert [l for l in "ABCD" if option("it-2007-cs-35", l).lower().startswith("early, late")] == ["A", "D"]


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-two-questions", "cse-1992-b-10-a", "cse-1993-ii-c-26", "ex-only-out", "ex-element")
def copy_and_store_back():
    """The steps written out by hand print what the rule prints, for the four rules without text."""
    body = "x = x + 1; g = g * 2; print(x);"
    call = "int g = 3; void f(x) { %s } void main() { f(g); print(g); }" % body
    hand = {
        "value": "int g = 3; void main() { int x = g; %s print(g); }" % body,
        "result": "int g = 3; void main() { int x = g; %s g = x; print(g); }" % body,
        "reference": "int g = 3; void main() { %s print(g); }" % body.replace("x", "g"),
    }
    assert {b: out(p) for b, p in hand.items()} == {b: out(call, by=b) for b in hand} and len({out(p) for p in hand.values()}) == 3
    # C with a pointer: the parameter itself is a copy, and moving it changes nothing outside.
    assert out("void f(p) { *p = 5; p = 0; } void main() { int a = 1; int *q = &a; f(q); print(a, *q); }") == "5 5"
    # By result nothing goes in: the output does not depend on what the argument was.
    by_result = "void main() { int a = %d; int x; x = 4; a = x; print(a); }"
    assert out(by_result % 1) == out(by_result % 7) == "4"
    assert out(prog("ex-element"), by="result") == "0 8"
    assert out("int i = 1; void main() { int A[4] = {5, 6, 7, 8}; int x = A[i]; i = 3; x = 0; A[i] = x; print(A[1], A[3]); }") == "6 0"


@proves("ex-shared-object")
def a_copy_of_the_arrow():
    """The object changes for both, the variable of the caller stays. By reference the caller's arrow moves too."""
    assert ways(prog("ex-shared-object"), "value", "reference") == ["5, 9", "5, 5"]


@proves("ex-pointer", "ex-swap", "ex-temp", "ex-same", "cse-2004-cs-2", "cse-2006-cs-56")
def reference_examples():
    """What the programs print by reference and by value."""
    assert out(prog("ex-c-pointer")) == "8 3" and ways(prog("ex-ref-swap"), "reference", "value") == ["8 3", "3 8"]
    assert out(prog("ex-ref-temp"), by="reference") == "9, 4"
    assert out(prog("ex-ref-same"), by="reference") == "8 5" and out(prog("ex-ref-same")) == "1 5"
    assert out(asked.Q56.replace("ib + 5", "ib"), by="reference") == "8 3"


def body(names, rng, lines=4, free=()):
    """Straight lines that store into and read the names."""
    every = [*names, *free]
    some = lambda: rng.choice(every + [str(rng.randint(1, 5))])
    return " ".join(rng.choice([f"{rng.choice(every)} = {some()} + {some()};", f"print({rng.choice(every)});"]) for _ in range(rng.randint(2, lines + 1)))


put = lambda text, new: re.sub(r"\b[a-z]\b", lambda m: new.get(m.group(), m.group()), text)


@proves("trick-rename", "cse-2001-a-42", "it-2007-cs-33", "cse-1997-a-54-b", "cse-1997-a-54-a-i", "cse-1997-a-54-a-ii", "cse-2013-cs-42")
def the_callers_names():
    """2000 bodies: with the caller's names written in they print what call by reference prints. A local of the same name must be renamed."""
    for _ in range(2000):
        b, args = body("xyz", rng), [rng.choice("abc") for _ in "xyz"]
        start = "int a = 1; int b = 2; int c = 3;"
        call = f"void f(x, y, z) {{ {b} }} void main() {{ {start} f({', '.join(args)}); print(a, b, c); }}"
        assert out(call, by="reference") == out(f"void main() {{ {start} {put(b, dict(zip('xyz', args)))} print(a, b, c); }}")
    local = "void f(x) { int a = 5; x = x + a; } void main() { int a = 1; f(a); print(a); }"
    assert out(local, by="reference") == "6" and out("void main() { int a = 1; { int a = 5; a = a + a; } print(a); }") == "1"
    assert out("void main() { int a = 1; { int t = 5; a = a + t; } print(a); }") == "6"
    # The past questions.
    assert out(asked.Q42.replace("func1(y, x, x)", "func1(x, y, y)"), by="reference") != out(asked.Q42, by="reference") == "31 3"
    assert out(asked.Q42.replace("func1(y, x, x);", "x = x + 4; x = y + x + x;")) == "31 3"
    values = [option("it-2007-cs-33", l).split(";")[0] for l in "ABCD"]
    assert len(set(values)) == 4 and values[3].endswith("i = 100, j = 60")
    assert [c.label for c in run(asked.Q54).calls[1:]] == [f"recur({n})" for n in (10, 20, 30, 40, 50)]
    # The z's on the way down double, and three calls add 10 on the way back.
    z, passed = 10, 0
    while z <= 40:
        z, passed = 2 * z, passed + 1
    assert (z, passed, z + 10 * passed) == (80, 3, 110)
    assert 9 ** 4 == 6561 and bank("cse-2013-cs-42")["answer"] == "MTA"


@proves("trick-alias", "cse-2002-a-18", "ex-clean")
def no_second_name_no_difference():
    """2000 calls with two different locals of the caller: reference and value-result agree. With an alias many differ; stopped halfway they differ even without."""
    differ = 0
    for _ in range(2000):
        b = body("xy", rng, free=("g",))
        call = "int g = 7; void f(x, y) { %s } void main() { int a = 1; int b = 2; f(%s); print(a, b, g); }"
        assert out(call % (b, "a, b"), by="reference") == out(call % (b, "a, b"), by="result")
        for alias in ("a, a", "a, g"):
            differ += out(call % (b, alias), by="reference") != out(call % (b, alias), by="result")
    assert differ > 400
    assert ways(prog("ex-pair-clean"), "reference", "result") == ["10 0", "10 0"]
    assert ways(asked.half, "reference", "result") == ["5", "1"]


@proves("trick-last-copy", "ex-order", "ex-pair-global", "cse-1999-b-63", "cse-1996-b-67")
def copies_go_back_in_order():
    """1000 bodies: copies in, the body on the copies, copies back from first to last. In the other order some results change."""
    other = 0
    for _ in range(1000):
        b, args = body("xy", rng, free=("g",)), rng.choice([("a", "a"), ("a", "g"), ("g", "g"), ("a", "b")])
        start, end = "int a = 1; int b = 2;", "print(a, b, g); }"
        call = f"int g = 7; void f(x, y) {{ {b} }} void main() {{ {start} f({', '.join(args)}); {end}"
        hand = f"int g = 7; void main() {{ {start} int x = {args[0]}; int y = {args[1]}; {b} %s {end}"
        back = [f"{args[0]} = x;", f"{args[1]} = y;"]
        assert out(call, by="result") == out(hand % " ".join(back))
        other += out(hand % " ".join(back)) != out(hand % " ".join(back[::-1]))
    assert other > 50
    assert out(prog("ex-pair-order"), by="result") == "2"
    assert ways(prog("ex-pair-global"), "reference", "result") == ["12", "5"]
    # 1999: y comes back as 3 and z as 7; in the other order 3 would win.
    assert out("void main() { int a = 2; int b = 3; int x = a + b; int y = a; int z = a; y = y + 1; z = z + x; print(y, z); }") == "3 7"
    assert run(asked.Q67, by="result").out == ["5 3", "5 10", "5"]


@proves("trick-paste", "ex-swap-name", "ex-jensen", "ex-unused", "cse-1994-a-20")
def paste_the_argument():
    """1500 bodies that read x and change i and j: with (i + j) pasted in they print what call by name prints. A local i must be renamed first."""
    for _ in range(1500):
        lines = " ".join(rng.choice([f"print(x + {rng.randint(0, 3)});", "print(x);", f"i = {rng.randint(1, 9)};", "j = j + 1;", "i = x;"]) for _ in range(5))
        head = "int i = 1; int j = 10;"
        assert out(f"{head} void f(x) {{ {lines} }} void main() {{ f(i + j); }}", by="name") == out(f"{head} void main() {{ {put(lines, {'x': '(i + j)'})} }}")
    local = "int i = 1; void f(x) { int i = 5; print(x); } void main() { f(i + 1); }"
    assert both(local, "name") == ("2", "6")
    swap = prog("ex-name-swap")
    assert out(swap, by="name") == "3 3 1" and out(swap, by="reference") == "3 1 9"
    assert ways(prog("ex-name-sum"), "name", "value", "reference", "need") == ["12", "0", "0", "6"]
    assert out(prog("ex-name-unused"), by="name") == "100"
    try:
        out(prog("ex-name-unused"))
        assert False, "8 / 0 was worked out"
    except (Bad, Gone, ZeroDivisionError):
        pass


@proves("trick-freeze", "cse-2003-cs-73")
def work_it_out_once():
    """1500 bodies that only read x: need is the value of the first use, kept. If nothing in the argument changes after the first use, name and need agree."""
    apart = 0
    for _ in range(1500):
        parts = [rng.choice(["print(x);", f"i = {rng.randint(1, 9)};", "j = j + 1;"]) for _ in range(6)]
        text = "int i = 1; int j = 10; void f(x) { %s } void main() { %s }"
        name, need = ways(text % (" ".join(parts), "f(i + j);"), "name", "need")
        if "print(x);" not in parts:
            continue
        first = parts.index("print(x);")
        frozen = parts[:first] + ["int t = i + j;"] + [p.replace("x", "t") for p in parts[first:]]
        assert need == out(text % ("", " ".join(frozen)))
        last = len(parts) - 1 - parts[::-1].index("print(x);")
        if all(p == "print(x);" for p in parts[first:last]):
            assert name == need
        apart += name != need
    assert apart > 200
    assert ways(asked.Q73, "need", "value") == ["115, 105", "115, 105"]
    before = "int i = 1; void f(x) { i = 2; print(x); } void main() { f(i); }"
    assert ways(before, "value", "need", "name") == ["1", "2", "2"]


@proves("trick-box-then-cell", "ex-both-main", "ex-both-chain", "ex-both-name", "cse-2016-1-cs-36", "cse-2003-cs-74", "cse-2001-a-44", "cse-2000-b-18-a", "cse-2000-b-18-b")
def the_argument_belongs_to_the_caller():
    """By value, reference and value-result a local a of the callee never touches the argument a; by name under dynamic scope it does."""
    m = "int a = 3; void m(x) { int a = 50; a = a + 1; print(x); } void main() { m(a); }"
    for scope in ("static", "dynamic"):
        assert {out(m, scope, by) for by in ("value", "reference", "result")} == {"3"}
    assert both(m, "name") == ("3", "51")
    # Only names that are neither local nor parameter differ: 500 callees without free names print the same under both rules.
    for _ in range(500):
        b = body("xt", rng)
        text = f"int t = 9; void f(x) {{ int t = 4; {b} print(x, t); }} void g() {{ int t = 6; f(t); print(t); }} void main() {{ g(); }}"
        for by in ("value", "reference", "result"):
            assert len(set(both(text, by))) == 1
    assert both(prog("ex-both-main"), "reference") == ("9, 9", "14, 14")
    assert out(prog("ex-both-chain"), by="reference") == "12, 2"
    assert both(prog("ex-both-name"), "name") == ("7, 6", "41, 80")
    # The past questions, also with the other scope rule the tricks mention.
    assert out(asked.Q18, "static", "reference").startswith("12, 12") and out(asked.Q18, "dynamic", "reference") == "14, 14, 10, 10"
    assert out(asked.Q73, "static", "name") == "115, 120"
    assert out(asked.Q2.replace("int n; n = 3;", ""), "dynamic", "reference") == "11"


finish("10-scope-and-parameters")
