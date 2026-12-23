"""The figures of chapter 7, written from one place so that a figure and the check of its example use the same rules.

    python3 content/gate-notes/_checks/cd/_figs07.py --write

SCHEMES holds every set of rules by the name of its figure; the check scripts import it. How rules are written is at
the top of client/src/motion/compiler/attributes/scheme.ts.
"""
import json
import os
import sys

from cdlib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/cd/machines")
FIGS = {}


def fig(name, view, title, data, hint=None, rest=None):
    spec = {"kind": "compiler", "view": f"attributes/{view}", "title": title}
    if hint:
        spec["hint"] = hint
    if rest:
        spec["rest"] = "last"
    spec["data"] = data
    assert name not in FIGS
    FIGS[name] = spec


def run(name, title, scheme, tries, hint=None, rest="last", **more):
    fig(name, "run", title, {"scheme": scheme, "tries": tries, **more}, hint, rest)


# ── Lesson 1: attributes on a parse tree ─────────────────────────────────────
VAL = dict(show=["val"])
run("idea", "A grammar that computes", ["E → E1 + T { E.val = E1.val + T.val }", "E → T { E.val = T.val }", "T → num { T.val = num.val }"],
    ["2 + 3", "7 + 1 + 4", "9"], "Under each node: its val. A rule in braces makes the value of the parent from its children.", **VAL)

HASH = ["E → E1 # T { E.val = E1.val * T.val }", "E → T { E.val = T.val }", "T → T1 & F { T.val = T1.val - F.val }", "T → F { T.val = F.val }", "F → num { F.val = num.val }"]
run("root", "The value climbs to the root", HASH, ["3 # 9 & 4", "9 & 4 # 3", "9 & 4 & 2"], "# multiplies and & subtracts here. Look which of them is lower in the tree.", **VAL)
run("ex-swapped", "A plus that multiplies", ["E → E1 + T { E.val = E1.val * T.val }", "E → T { E.val = T.val }", "T → T1 * F { T.val = T1.val + F.val }", "T → F { T.val = F.val }", "F → num { F.val = num.val }"], ["2 + 3 * 4"], **VAL)
run("ex-right", "Grouping from the right", ["T → F - T1 { T.val = F.val - T1.val }", "T → F { T.val = F.val }", "F → num { F.val = num.val }"], ["9 - 4 - 2"], **VAL)
run("ex-chain", "Two chains and their ends", ["S → A B { S.val = A.val * B.val }", "A → a A1 { A.val = A1.val + 3 }", "A → ε { A.val = 1 }", "B → b B1 { B.val = 2 * B1.val }", "B → ε { B.val = 1 }"], ["a a b b", "a b", "b b"], **VAL)
run("ex-unit", "A unit rule that changes the value", ["E → E1 + T { E.val = E1.val + T.val }", "E → T { E.val = 2 * T.val }", "T → num { T.val = num.val }"], ["2 + 3 + 4"], **VAL)

BITS = ["B → 0 { B.val = 0 }", "B → 1 { B.val = 1 }"]
VL = dict(show=["val", "len"])
run("bits", "Value and length rise together", ["S → L1 . L2 { S.val = L1.val + L2.val / 2 ^ L2.len }", "S → L { S.val = L.val }", "L → L1 B { L.val = 2 * L1.val + B.val; L.len = L1.len + 1 }", "L → B { L.val = B.val; L.len = 1 }", *BITS],
    ["11.01", "1.011", "110"], "Under each L: val · len. Only the last rule divides.", **VL)
run("ex-base3", "Base 3", ["N → N1 D { N.val = 3 * N1.val + D.val }", "N → D { N.val = D.val }", "D → 0 { D.val = 0 }", "D → 1 { D.val = 1 }", "D → 2 { D.val = 2 }"], ["120", "21"], **VAL)
run("ex-halves", "Halving from the far end", ["F → B F1 { F.val = (B.val + F1.val) / 2 }", "F → B { F.val = B.val / 2 }", *BITS], ["101", "011"], **VAL)
run("ex-zeros", "Zeros at the end of a fraction", ["S → 0 . L { S.val = L.val / 2 ^ L.len }", "L → L1 B { L.val = 2 * L1.val + B.val; L.len = L1.len + 1 }", "L → B { L.val = B.val; L.len = 1 }", *BITS], ["0.10", "0.1", "0.01"], **VL)
run("ex-mirror", "The number read backwards", ["I → B I1 { I.val = B.val + 2 * I1.val }", "I → B { I.val = B.val }", *BITS], ["110", "011"], **VAL)

fig("choose", "choose", "Count the reductions", {
    "ask": "Choose an action for each rule so that E.red is the number of reductions that a bottom-up parser makes.",
    "clue": "Every use of a rule is one reduction. What do the children already know?",
    "attr": "red", "counts": "reductions", "tests": ["7", "2 + 4", "2 + 4 + 6"],
    "rules": [
        {"of": "E → E1 + T", "choices": ["E.red = E1.red + T.red + 1", "E.red = E1.red + T.red", "E.red = E1.red + 1"]},
        {"of": "E → T", "choices": ["E.red = T.red + 1", "E.red = T.red", "E.red = 1"]},
        {"of": "T → num", "choices": ["T.red = 1", "T.red = 0", "T.red = num.val"]}]})
fig("own", "own", "Run your own rules", {"schemes": [
    {"name": "depth of brackets", "show": ["d"], "lines": ["S → ( S1 ) S2 { S.d = max(S1.d + 1, S2.d) }", "S → ε { S.d = 0 }", "input: ( ( ) )"]},
    {"name": "smallest number", "show": ["min"], "lines": ["L → L1 , num { L.min = min(L1.min, num.val) }", "L → num { L.min = num.val }", "input: 7 , 3 , 5"]},
    {"name": "tokens", "show": ["n"], "lines": ["E → E1 + T { E.n = E1.n + T.n + 1 }", "E → T { E.n = T.n }", "T → id { T.n = 1 }", "input: a + b + c"]}]},
    "Press “Write your own”, change a rule or the input, and see the tree.", "last")
run("ex-plus", "Count the plus signs", ["E → E1 + T { E.n = E1.n + 1 }", "E → T { E.n = 0 }", "T → id"], ["a + b + c", "a"], show=["n"])
run("ex-odd", "Odd or even", ["S → S1 0 { S.odd = S1.odd }", "S → S1 1 { S.odd = S1.odd != true }", "S → ε { S.odd = false }"], ["1011", "110"], show=["odd"])
run("ex-longest", "The longest run of 1s", ["S → S1 0 { S.run = 0; S.best = S1.best }", "S → S1 1 { S.run = S1.run + 1; S.best = max(S1.best, S.run) }", "S → ε { S.run = 0; S.best = 0 }"], ["11011", "01101"], "Under each S: run · best.", show=["run", "best"])
run("ex-uses", "Every use of a rule counts one", ["E → E1 + T { E.red = E1.red + T.red + 1 }", "E → T { E.red = T.red + 1 }", "T → T1 * F { T.red = T1.red + F.red + 1 }", "T → F { T.red = F.red + 1 }", "F → id { F.red = 1 }"], ["a + b * c"], show=["red"])

# ── Lesson 2: actions that print ─────────────────────────────────────────────
POST = ["E → E1 + T { print '+' }", "E → T", "T → T1 * F { print '*' }", "T → F", "F → ( E )", "F → id { print id.name }"]
run("first-print", "The same tree, now it prints", ["E → E1 + T { print '+' }", "E → T", "T → id { print id.name }"], ["a + b"], "The square cells below the tree are the output, in the order in which they were printed.", None, parser=True)
run("reduce", "Every reduction may print", POST, ["a + b * c", "a * b + c", "a * b * c"], "Dashed nodes are not reduced yet. “stack” is what the parser holds.", None, parser=True)
run("ex-outside", "Right recursion", ["S → a S1 { print 1 }", "S → b { print 2 }"], ["aab", "aaab"], None, None, parser=True)
run("ex-leftside", "Left recursion", ["S → S1 a { print 1 }", "S → b { print 2 }"], ["baa", "baaa"], None, None, parser=True)
run("ex-silent", "A rule that prints nothing", ["E → E1 + T { print '+' }", "E → T", "T → T1 * F { print '*' }", "T → F", "F → ( E )", "F → id { print id.name }"], ["(a+b)*c"], None, None, parser=True)
run("ex-from-output", "From the output to the input", ["S → a A { print 1 }", "S → b { print 2 }", "A → S c { print 3 }"], ["aabcc", "abc"], None, None, parser=True)

run("inside", "Actions as leaves of the tree", ["S → T R", "R → - T { print '-' } R1", "R → ε", "T → num { print num.val }"], ["9 - 5", "7"], "A square is an action. Circles are the parse tree.", None, leaves=True)
run("ex-before", "The brace before the rest", ["S → a { print 0 } S1", "S → b { print 1 }"], ["aab", "ab"], None, None, leaves=True)
run("ex-both-sides", "One action on each side", ["R → a { print 1 } R1 { print 2 }", "R → ε"], ["aa", "a"], None, None, leaves=True)
run("ex-prefix", "The brace in front", ["E → { print '+' } E1 + T", "E → T", "T → id { print id.name }"], ["a + b"], None, None, leaves=True)
run("ex-marker-print", "A marker carries the action", ["S → a M S1 { print 2 }", "S → b { print 3 }", "M → ε { print 1 }"], ["aab", "ab"], None, None, parser=True)

# ── Lesson 3: S-attributed and L-attributed ──────────────────────────────────
run("down-up", "Down with the depth, up with the answer", ["P → S { S.d = 0; P.m = S.m }", "S → ( S1 ) { S1.d = S.d + 1; S.m = S1.m }", "S → x { S.m = S.d }"], ["((x))", "(x)", "x"], "Under each S: d · m. d goes down the tree, m comes back up.", None, show=["d", "m"])
CLASSES = {
    "only upwards": ["E → E1 T { E.val = E1.val + T.val }"],
    "from the left": ["A → P Q { P.i = A.i; Q.i = P.s; A.s = Q.s }"],
    "from the right": ["A → P Q { P.i = Q.s; A.s = P.s }"],
    "from the parent’s result": ["A → P Q { A.s = P.s; Q.i = A.s }"],
}
fig("classes", "classes", "S, L, both or neither?", {"schemes": [{"name": k, "lines": v} for k, v in CLASSES.items()]}, "A red arrow brings a value that is not ready yet.", "last")


def classes(name, title, lines):
    fig(name, "classes", title, {"schemes": [{"name": "this definition", "lines": lines}]}, None, "last")


classes("ex-both", "Every arrow goes up", ["E → E1 + T { E.val = E1.val + T.val }", "E → T { E.val = T.val }", "T → num { T.val = num.val }"])
classes("ex-brothers", "From one brother to the next", ["A → B C { B.i = A.i + 1; C.i = B.s; A.s = C.s }"])
classes("ex-own-result", "Neither, and still computable", ["A → B C { A.s = B.s; C.i = A.s }"])
classes("ex-three", "Three children", ["A → X Y Z { X.i = A.i; Y.i = X.s; Z.i = X.s + Y.s; A.s = Z.s; Y.k = Z.s }"])

DOWN = ["D → T L { L.type = T.type }", "T → int { T.type = int }", "T → float { T.type = float }", "L → L1 , id { L1.type = L.type; add(id.name, L.type) }", "L → id { add(id.name, L.type) }"]
UP = ["D → D1 , id { D.type = D1.type; add(id.name, D1.type) }", "D → T id { D.type = T.type; add(id.name, T.type) }", "T → int { T.type = int }", "T → float { T.type = float }"]
fig("declare", "own", "The type reaches every name", {"schemes": [
    {"name": "handed down", "show": ["type"], "lines": [*DOWN, "input: int a, b, c"]},
    {"name": "carried up", "show": ["type"], "lines": [*UP, "input: int a, b, c"]}]}, "Both grammars accept the same declarations. Compare the way the type takes.", None)
run("ex-copies", "How often is the type copied?", DOWN, ["int x, y, z", "float x"], None, None, show=["type"])
run("ex-pascal", "The type comes last", ["D → id R { add(id.name, R.type) }", "R → , id R1 { R.type = R1.type; add(id.name, R1.type) }", "R → : T { R.type = T.type }", "T → int { T.type = int }"], ["a, b : int", "a : int"], None, None, show=["type"])
run("ex-names-up", "The names wait for the type", ["D → L : T { add(L.list, T.type) }", "L → L1 , id { L.list = L1.list || id.name }", "L → id { L.list = id.name }", "T → int { T.type = int }"], ["a, b : int"], "Under L: its list. Under T: its type.", None, show=["list", "type"])
run("ex-array", "Base type down, size up", ["T → B C { C.b = B.w; T.w = C.w }", "B → int { B.w = 4 }", "C → [ num ] C1 { C1.b = C.b; C.w = num.val * C1.w }", "C → ε { C.w = C.b }"], ["int [5]"], "Under each C: b · w. b comes down, w goes up. Try int [2][3].", None, show=["b", "w"])

PROD = ["T → F R { R.inh = F.val; T.val = R.syn }", "R → * F R1 { R1.inh = R.inh * F.val; R.syn = R1.syn }", "R → ε { R.syn = R.inh }", "F → num { F.val = num.val }"]
fig("depend", "depend", "Which attribute can be first?", {"scheme": PROD, "tries": ["3 * 5", "3"]}, "Each row of the graph is one level of the parse tree.", "last")
fig("ex-line", "orders", "One chain", {"nodes": {"a": [0, 0], "b": [1, 0], "c": [2, 0]}, "arrows": [["a", "b"], ["b", "c"]]})
fig("ex-two-chains", "orders", "Two chains that meet", {"nodes": {"a": [0, 0], "b": [1, 0], "c": [0, 1], "d": [1, 1], "e": [2, 0.5]}, "arrows": [["a", "b"], ["c", "d"], ["b", "e"], ["d", "e"]]})
fig("ex-circle", "depend", "Two rules that wait for each other", {"scheme": ["S → A { A.i = A.s + 1; S.s = A.s }", "A → a { A.s = A.i + 1 }"], "tries": ["a"]})
fig("ex-diamond", "orders", "A diamond and a loner", {"nodes": {"a": [0, 0.5], "b": [1, 0], "c": [1, 1], "d": [2, 0.5], "e": [0, 1.5]}, "arrows": [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"]]})

fig("stack", "stack", "An inherited value lies below", {"scheme": DOWN, "show": "type", "tries": ["int a, b", "float x"]}, "Nobody copies the type to L. The parser reads it from the row of T.")
fig("ex-value-stack", "stack", "Add on the stack", {"scheme": ["E → E1 + T { E.val = E1.val + T.val }", "E → T { E.val = T.val }", "T → num { T.val = num.val }"], "show": "val", "tries": ["2 + 3", "2 + 3 + 4"]})
fig("ex-depth", "stack", "How deep is the type?", {"scheme": ["D → T L { L.type = T.type }", "T → int { T.type = int }", "L → id : L1 { L1.type = L.type; add(id.name, L.type) }", "L → id { add(id.name, L.type) }"], "show": "type", "tries": ["int a"]})
fig("ex-marker", "stack", "A marker brings the value near", {"scheme": ["S → b A B M C { M.i = A.s; C.i = M.s; S.s = C.s }", "A → a { A.s = 7 }", "B → b { B.s = 1 }", "M → ε { M.s = M.i }", "C → c { C.s = C.i }"], "show": "s", "tries": ["babc"]})

# ── Lesson 4: type checking and semantic rules ───────────────────────────────
fig("names", "names", "Grammar first, then names", {"programs": [
    {"name": "undeclared", "lines": ["int a", "a = 5", "b = a + 1"]},
    {"name": "wrong type", "lines": ["int a", "bool b", "a = b + 1"]},
    {"name": "wrong call", "lines": ["int f(int, int)", "int a", "a = f(3)"]},
    {"name": "correct", "lines": ["int a", "bool b", "b = a == 4"]}]}, "Every program here has the right form. Three of them are still wrong.")
fig("ex-twice", "names", "One name, two lines", {"programs": [{"name": "twice", "lines": ["int a", "int b", "bool a"]}, {"name": "once", "lines": ["int a", "int b", "bool c"]}]})
fig("ex-order-matters", "names", "The same lines in another order", {"programs": [{"name": "use first", "lines": ["x = 1", "int x"]}, {"name": "declare first", "lines": ["int x", "x = 1"]}]})
fig("ex-arguments", "names", "Three calls, one function", {"programs": [{"name": "three calls", "lines": ["int f(int, bool)", "f(1, true)", "f(1)", "f(true, 1)"]}]})

CHECK = ["E → E1 + T { E.type = E1.type == int and T.type == int ? int : error }", "E → T { E.type = T.type }", "T → ! T1 { T.type = T1.type == bool ? bool : error }", "T → num { T.type = int }", "T → id { T.type = type(id.name) }"]
LOOSE = [*CHECK[:4], "T → id { T.type = bool }"]
IDS = {"a": "int", "b": "bool"}
run("type", "Every node gets a type", CHECK, ["a + 1", "! b", "a + b"], "Under each node: its type. The names ask the symbol table: a is int, b is bool.", None, show=["type"], names=IDS)
fig("checker", "own", "Where do the two sides disagree?", {"names": IDS, "show": ["type"], "schemes": [
    {"name": "! b", "lines": [*CHECK, "input: ! b"]},
    {"name": "a + ! b", "lines": [*CHECK, "input: a + ! b"]},
    {"name": "every name is bool", "lines": [*LOOSE, "input: a + 1"]}]}, "a is declared int and b is declared bool.", None)
run("ex-fits", "Types that fit", ["E → T1 == T2 { E.type = T1.type == T2.type ? bool : error }", "T → T1 + F { T.type = T1.type == int and F.type == int ? int : error }", "T → F { T.type = F.type }", "F → num { F.type = int }", "F → id { F.type = type(id.name) }"], ["a + 1 == 4", "a == b"], None, None, show=["type"], names=IDS)
run("ex-forgot", "A rule that never compares", ["E → T1 == T2 { E.type = bool }", "T → num { T.type = int }", "T → id { T.type = type(id.name) }"], ["a == b", "a == 1"], None, None, show=["type"], names=IDS)
run("ex-pass-on", "The error travels up", ["E → E1 + T { E.type = E1.type == int and T.type == int ? int : error }", "E → T { E.type = T.type }", "T → num { T.type = int }", "T → id { T.type = type(id.name) }"], ["a + b + 1", "a + c"], None, None, show=["type"], names=IDS)

WIDE = "{0}.type = {1}.type == int and {2}.type == int ? int : real"
CODE = ("{0}.code = ({1}.type == {0}.type ? {1}.code : {1}.code || 'itor') || ({2}.type == {0}.type ? {2}.code : {2}.code || 'itor') || ({0}.type == int ? '{3}i' : '{3}r')")
TYPED = ["E → E1 + T { %s; %s }" % (WIDE.format("E", "E1", "T"), CODE.format("E", "E1", "T", "+")), "E → T { E.type = T.type; E.code = T.code }",
         "T → T1 * F { %s; %s }" % (WIDE.format("T", "T1", "F"), CODE.format("T", "T1", "F", "*")), "T → F { T.type = F.type; T.code = F.code }",
         "F → ( E ) { F.type = E.type; F.code = E.code }", "F → num { F.type = int; F.code = num.val }", "F → id { F.type = type(id.name); F.code = id.name }"]
KINDS = {"i": "real", "r": "real", "p": "real", "x": "real", "y": "real", "a": "int", "b": "int", "c": "int"}
run("convert", "One statement, three real operators", ["S → id = E { S.type = type(id.name); S.code = id.name || (E.type == S.type ? E.code : E.code || 'itor') || (S.type == int ? '=i' : '=r') }", *TYPED], ["p = i + r * 60"],
    "p, i, r are position, initial and rate, all real. 60 is an int. itor turns an int into a real.", None, show=["type"], names=KINDS, tell="code", plain=True)
run("ex-mixed", "One real is enough", TYPED, ["a + b * x", "a * b + x"], "a and b are int, x is real.", None, show=["type"], names=KINDS, tell="code", plain=True)
run("ex-late", "Real only at the end", TYPED, ["(a+b)*x"], "a and b are int, x is real.", None, show=["type"], names=KINDS, tell="code", plain=True)
run("ex-divide", "The target does not reach down", ["S → id = E { S.type = type(id.name); S.code = id.name || (E.type == S.type ? E.code : E.code || 'itor') || (S.type == int ? '=i' : '=r') }",
    "E → F1 / F2 { E.type = F1.type == int and F2.type == int ? int : real; E.code = F1.code || F2.code || (E.type == int ? '/i' : '/r') }", "F → num { F.type = int; F.code = num.val }", "F → id { F.type = type(id.name); F.code = id.name }"],
    ["x = a / 2"], "a is int, x is real.", None, show=["type"], names=KINDS, tell="code", plain=True)

SCHEMES = {k: v["data"].get("scheme") for k, v in FIGS.items()}


def path(name):
    return os.path.join(OUT, f"cd-07-{name}.json")


def text(spec):
    return json.dumps(spec, ensure_ascii=False, indent=2) + "\n"


def check():
    """The files are what this script writes, and there is no other cd-07 file."""
    have = {f[6:-5] for f in os.listdir(OUT) if f.startswith("cd-07-")}
    assert have == set(FIGS), f"run _figs07.py --write: {sorted(have ^ set(FIGS))}"
    for name, spec in FIGS.items():
        assert open(path(name), encoding="utf-8").read() == text(spec), f"cd-07-{name}.json was changed by hand; change _figs07.py and run it with --write"


if __name__ == "__main__":
    if "--write" in sys.argv:
        for f in os.listdir(OUT):
            if f.startswith("cd-07-") and f[6:-5] not in FIGS:
                os.remove(os.path.join(OUT, f))
        for name, spec in FIGS.items():
            with open(path(name), "w", encoding="utf-8") as f:
                f.write(text(spec))
    check()
    print(f"{len(FIGS)} figures")
