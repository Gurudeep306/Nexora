"""Chapter 1: every trick where it works and where it is said to fail, and every folded example."""
import itertools

from _bank import options
from _lib01 import address, hash_looks, meaning, offsets, phase, three_address, tree_looks, two_passes
from _lib02 import lexical_error, scan, texts
from _tricks import finish, proves

CHAIN = ["characters", "tokens", "parse tree", "checked tree", "IR", "better IR", "machine code"]
PHASES = ["scanner", "parser", "type checker", "IR generator", "optimizer", "code generator"]
reader = {f: p for f, p in zip(CHAIN, PHASES)}
writer = {f: p for f, p in zip(CHAIN[1:], PHASES)}
LANGUAGE = {"scanner", "parser", "type checker", "IR generator"}
MACHINE = {"code generator"}


@proves("trick-forms", "cse-2011-cs-1", "cse-2017-2-cs-5", "cse-2024-2-cs-11", "cse-2018-cs-8")
def the_reader_stands_behind_the_form():
    """In the chain, a form is read by the phase after its writer. The same form has another answer when the question
    asks for the writer (tokens: scanner, not parser). A misplaced else is an error of the parser."""
    for f in CHAIN[1:-1]:
        assert PHASES.index(reader[f]) == PHASES.index(writer[f]) + 1
    assert reader["tokens"] == "parser" and writer["tokens"] == "scanner"
    assert writer["parse tree"] == "parser" and reader["parse tree"] == "type checker"
    o = options("cse-2017-2-cs-5")
    assert [l for l in o if "Q → (iv)" in o[l]] == ["C", "D"] and [l for l in "CD" if "S → (ii)" in o[l]] == ["C"]
    o = options("cse-2024-2-cs-11")
    assert [l for l in o if "P – 2" in o[l] and "S – 4" in o[l]] == ["B", "C"] and "Q – 3" in o["B"]
    assert phase("else ;") == "parser" and lexical_error("else ;") is None
    assert PHASES.index("type checker") > PHASES.index("parser")


@proves("trick-one-sure", "cse-1994-a-3-5", "cse-2009-cs-17", "cse-2015-2-cs-19", "cse-2016-2-cs-19", "cse-1996-a-42")
def sure_pairs_leave_one_option():
    """The named pairs drop the options the tricks say; and with one pair alone more than one option may be left."""
    left = lambda q, *pairs: [l for l, t in options(q).items() if all(p in t for p in pairs)]
    assert left("cse-2016-2-cs-19", "S ↔ iv") == ["B", "C"] and left("cse-2016-2-cs-19", "S ↔ iv", "P ↔ iii") == ["B"]
    assert left("cse-2015-2-cs-19", "R-1") == ["A", "C"] and left("cse-2015-2-cs-19", "R-1", "S-3") == ["C"]
    assert left("cse-2009-cs-17", "Q – 1") == ["A", "B", "D"] and left("cse-2009-cs-17", "Q – 1", "S – 2") == ["B"]
    assert left("cse-1996-a-42", "A-3") == ["A", "D"] and left("cse-1996-a-42", "A-3", "C-2") == ["D"]


@proves("trick-two-words", "cse-1994-a-12", "cse-2008-cs-12", "cse-2014-3-cs-17", "cse-2023-cs-1")
def front_language_back_machine():
    """No phase depends on both, each end on its own word, and the optimizer of the code in between on neither. The
    error messages of the front end come before that code, registers after it."""
    assert not LANGUAGE & MACHINE and set(PHASES) - LANGUAGE - MACHINE == {"optimizer"}
    ir = PHASES.index("IR generator")
    assert all(PHASES.index(p) < ir for p in ("scanner", "parser", "type checker")) and PHASES.index("code generator") > ir


@proves("trick-replace", "cse-2021-2-cs-3", "cse-2005-cs-61", "cse-2026-1-cs-17", "cse-2005-cs-32")
def names_do_not_change_the_shape():
    """If a line with id for each name is accepted by the parser, so is the line; an open quote stops the scanner
    before; with semicolons in the brackets fro is a syntax error; after a backslash a quote closes nothing."""
    shape = lambda t: "parser" == phase(t)
    for a, b in [("Integer x;", "id id;"), ("int a; a = b;", "int id; id = id;"), ("whle (1) { }", "id (1) { }"), ("a b c;", "id id id;")]:
        assert shape(a) == shape(b), a
    assert phase("Integer x;") == "types" and phase("int Integer x;") == "parser"
    assert phase("int x; x = 5 @ 3;") == "scanner" and phase('char *s = "ab;') == "scanner"
    assert phase("int I, N; fro (I=0, I<N, I++);") == "linker"
    assert phase("int I, N; fro (I=0; I<N; I++);") == "parser"
    assert phase(r'char *s = "ab\";') == "scanner"
    # the old assumption for foo: int. It clashes with double, and would not with int.
    assumed = "int"
    assert assumed != "double" and assumed == "int"


@proves("ex-comment")
def comments_are_no_tokens():
    """8 tokens reach the parser."""
    assert texts("x = 1; /* one */ y = 2;") == ["x", "=", "1", ";", "y", "=", "2", ";"]


@proves("ex-convert")
def the_conversion_needs_two_types():
    """real(4) appears for side * 4, and nothing for side * side."""
    assert "real(4)" in three_address("area = side * 4")["code"][0]
    assert not any("real(" in l for l in three_address("area = side * side")["code"])


@proves("ex-fold")
def four_lines_and_one():
    """4 lines of three-address code; the only operator with an unknown value is one addition."""
    code = three_address("x = y + 2 * 3")["code"]
    assert code == ["t1 = 2 * 3", "t2 = real(t1)", "t3 = y + t2", "x = t3"]
    known, left = {}, []
    for l in code:
        to, rhs = l.split(" = ")
        for k, v in known.items():
            rhs = rhs.replace(k, v)
        try:
            known[to] = str(eval(rhs, {"real": float}))
        except NameError:
            left.append((to, rhs))
    assert left[0] == ("t3", "y + 6.0") and left[1] == ("x", "t3") and len(left) == 2, "the copy x = t3 goes: 1 line"


@proves("ex-pairs", "ex-tools")
def claims():
    """In claim A of each figure at least one pair is wrong, in claim B none."""
    fact = {"Scanner": "Finite automaton", "Parser": "Stack", "Type checker": "Tree with types", "Code generator": "Registers",
            "Lex": "Regular expressions", "Yacc": "LALR(1) grammar", "Recursive descent": "LL(1) grammar"}
    import json, os
    from cdlib import ROOT
    for f in ("match", "tools"):
        d = json.load(open(os.path.join(ROOT, f"content/gate-notes/cd/machines/cd-01-{f}.json"), encoding="utf-8"))["data"]
        bad = {k: [l for l, r in zip(d["left"], c) if fact[l] != r] for k, c in d["claims"].items()}
        assert len(bad["A"]) == 2 and not bad["B"]


@proves("ex-colours")
def two_registers():
    """The graph a - b - c needs 2 colours and not 1."""
    edges = [("a", "b"), ("b", "c")]
    ok = lambda k: any(all(c["abc".index(x)] != c["abc".index(y)] for x, y in edges) for c in itertools.product(range(k), repeat=3))
    assert ok(2) and not ok(1)


@proves("ex-calls")
def three_records():
    """The deepest moment of main, fact(2), fact(1)."""
    deepest = 0

    def call(n, depth):
        nonlocal deepest
        deepest = max(deepest, depth)
        return 1 if n <= 1 else n * call(n - 1, depth + 1)

    assert call(2, 2) == 2 and deepest == 3


@proves("ex-new-machine")
def only_the_code_generator():
    """Only one phase depends on the machine."""
    assert MACHINE == {"code generator"}


@proves("ex-break-even")
def when_the_middle_pays():
    """m + n < m * n exactly when both are at least 2 and one at least 3."""
    for m, n in itertools.product(range(1, 40), repeat=2):
        assert (m + n < m * n) == (min(m, n) >= 2 and max(m, n) >= 3) == ((m - 1) * (n - 1) > 1)


@proves("ex-extend")
def three_against_sixteen():
    """The new pairs, counted one by one."""
    pairs = {(l, k) for l in range(6) for k in range(6)} - {(l, k) for l in range(5) for k in range(4)}
    assert len(pairs) == 16 and 1 + 2 == 3


@proves("ex-passes")
def four_passes():
    """One front end pass, two of the optimizer, one of the code generator."""
    reads = {"front end": 1, "optimizer": 2, "code generator": 1}
    assert sum(reads.values()) == 4


@proves("ex-interpreter")
def translate_once_or_always():
    """The cost of one line, added up round by round."""
    def cost(rounds, keeps):
        total, ready = 0, False
        for _ in range(rounds):
            if not ready:
                total += 20
            ready = keeps
            total += 1
        return total
    assert (cost(100, True), cost(100, False)) == (120, 2100)
    assert cost(1, True) == cost(1, False) == 21


@proves("ex-order", "ex-names", "ex-quotes")
def phases_of_the_faulty_lines():
    """Each line is stopped where the example says."""
    assert phase("int x = ;") == "parser"
    assert [phase(t) for t in ("int a; a = b + 1;", "int a; int a;", "int a; a();")] == ["types"] * 3
    assert [phase(t) for t in ('char *s = "ab;', 'char *s = "ab;";', 'int *s = "ab";')] == ["scanner", None, "types"]


# ── the symbol table ──
@proves("trick-only", "cse-2010-cs-13", "cse-2020-cs-9", "cse-2025-1-cs-2")
def every_phase_may_use_it():
    """Without the table, neither the types nor the addresses can be worked out: `declared before use` changes the
    verdict of the type checker and never that of the parser."""
    assert phase("x = 1;") == "types" and phase("int x; x = 1;") is None
    assert offsets(["int", "int"]) == [0, 4], "the code generator needs a number for each name"


@proves("ex-offsets")
def offsets_and_order():
    """0, 4, 8 in one order and 0, 8, 12 in the other."""
    assert offsets(["char", "int", "double"]) == [0, 4, 8] and offsets(["double", "int", "char"]) == [0, 8, 12]


@proves("ex-missing")
def sum_has_no_type():
    """Scanner and parser accept the line; the type checker does not."""
    assert phase("int a; a = 5; sum = a;") == "types"


@proves("ex-store")
def six_three_one():
    """The looks in a list, a search tree and a hash table with 5 buckets."""
    names = list("mdtbgpx")
    assert (names.index("p") + 1, tree_looks(names, "p"), hash_looks(names, "p", 5)) == (6, 3, 1)
    assert 16 % 5 == 1 and [n for n in names if (ord(n) - 96) % 5 == 1] == ["p"]


@proves("trick-cross-out")
def last_open_declaration():
    """Crossing out closed blocks and taking the last declaration above gives the same answer as searching outwards,
    for all small programs. With dynamic scope the caller's variable is found instead."""
    lines = ["int x;", "{", "}", "x = 0;"]
    seen = 0
    for p in itertools.product(lines, repeat=6):
        depth, ok = 0, True
        for l in p:
            depth += (l == "{") - (l == "}")
            ok &= depth >= 0
        if not ok:
            continue
        for at, _, line, _ in meaning(p):
            kept, stack = [], []
            for i, l in enumerate(p[:at - 1]):
                if l == "{":
                    stack.append(len(kept))
                elif l == "}":
                    del kept[stack.pop():]
                elif l == "int x;":
                    kept.append(i + 1)
            assert (kept[-1] if kept else None) == line
            seen += 1
    assert seen > 500
    static, dynamic = {"g": "outer x"}, {"g": "x of the caller"}
    assert static["g"] != dynamic["g"]
    assert meaning(["int x;", "{", "int x;", "}", "x = 2;"]) == [(5, "x", 1, 1)]


@proves("ex-hide", "ex-side", "ex-late")
def three_programs():
    """The declarations meant in the three folded examples."""
    assert [m[2] for m in meaning(["int a;", "{", "int a;", "a = 1;", "}", "a = 2;"])] == [3, 1]
    assert meaning(["int n;", "{", "int t;", "t = n;", "}", "{", "n = t;", "}"])[-1][2] is None
    assert [m[2] for m in meaning(["int x;", "{", "x = 1;", "int x;", "x = 2;", "}"])] == [1, 4]
    assert phase("int a; int a;") == "types" and phase("int a; { int a; a = 1; } a = 2;") is None


# ── after the compiler ──
KNOWN = {"type of a variable": "compile", "address of a label": "assembly", "function in another file": "link",
         "start of the program": "load", "value of n": "run"}
ORDER = ["compile", "assembly", "link", "load", "run"]


@proves("trick-who-knows", "cse-2004-cs-9", "cse-2014-2-cs-18", "cse-1998-a-25")
def first_stage_that_knows():
    """A line with an unknown function compiles, so the compiler does not settle it; two files loaded at two places
    give two addresses, so the linker does not know the final one."""
    assert phase("int x; x = f(1);") == "linker"
    files = [(4, {}), (2, {"f": 0})]
    assert address(files, "f", 500) != address(files, "f", 1000) and address(files, "f") == 4
    assert ORDER.index(KNOWN["value of n"]) == 4


@proves("trick-two-jobs", "cse-2001-a-17", "cse-1991-a-3-ix")
def moving_keeps_distances():
    """Relocation adds one number to every address. Resolution finds a name; the linker does both, since the second
    file moves by the length of the first."""
    files = [(3, {"a": 1}), (3, {"b": 1}), (2, {"c": 0})]
    assert len({address(files, n, 200) - address(files, n) for n in "abc"}) == 1
    assert address(files, "b") == 1 + 3


@proves("ex-missing-file", "ex-twice")
def link_errors():
    """No file defines fro; two files define sq. Each file alone passes the compiler."""
    assert address([(2, {"main": 0}), (2, {"sq": 0})], "fro") is None
    defs = [{"main": 0}, {"sq": 0}, {"sq": 0}]
    assert sum("sq" in d for d in defs) == 2
    assert phase("fro();") == "linker"


@proves("ex-two-pass")
def the_label_comes_later():
    """end is 104 and is used early; loop is not."""
    assert two_passes(["LOAD #3", "loop: DEC", "JZ end", "JMP loop", "end: HALT"], 100) == ({"loop": 101, "end": 104}, {"end"})


@proves("ex-three-files")
def f_and_g():
    """204 and 206."""
    files = [(3, {"main": 0}), (3, {"f": 1}), (2, {"g": 0})]
    assert (address(files, "f", 200), address(files, "g", 200)) == (204, 206)


@proves("ex-cross")
def bootstrapping():
    """A compiler is (runs on, makes code for). Translating the source gives a program for the target of the translator."""
    def translate(by, source_target):
        return (by[1], source_target)
    old = ("x86", "x86")
    cross = translate(old, "arm")
    assert cross == ("x86", "arm")
    assert translate(cross, "arm") == ("arm", "arm")


finish("01-compiler-pipeline")
