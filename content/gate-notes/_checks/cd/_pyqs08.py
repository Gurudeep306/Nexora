"""Chapter 8: the key of every past question worked out again from the question, and its trick shown to work and to fail."""
import itertools
import re

from _examples08 import accumulator, one_register
from _lib08 import *  # noqa: F403
from _tricks import proves


def key(qid, got, trick=()):
    """The bank's answer is what was worked out, and the trick under the question prints it."""
    q = bank()[qid]
    assert q["answer"] == got or str(q["answer"]) == str(got), (qid, q["answer"], got)
    with open(os.path.join(ROOT, "src/gate/solutions", f"{re.match(r'cse-[0-9]{4}(-[123](?=-cs))?', qid)[0]}.json"), encoding="utf-8") as f:
        s = json.load(f)["solutions"][qid]["shortcut"]
    for p in trick:
        assert p in s, (qid, p)
    if q.get("options"):
        assert f"({got})" in s or got in options(q) and options(q)[got].strip("`") in s, (qid, "the trick does not name the answer")


squeeze = lambda s: re.sub(r"[`\s$]", "", s)


@proves("cse-2021-2-cs-13")
def not_a_form():
    """Three options tell a - b from b - a; the symbol table does not."""
    x, y = tree("a - b"), tree("b - a")
    differ = {"A": code(x) != code(y), "B": x != y, "C": [code(x)] != [code(y)], "D": sorted(set(operands(x))) != sorted(set(operands(y)))}
    assert "Symbol table" in options(bank()["cse-2021-2-cs-13"])["D"]
    key("cse-2021-2-cs-13", "".join(l for l, d in differ.items() if not d))


@proves("cse-1995-b-57-a")
def syntax_tree():
    """a * -(b + c)"""
    n = tree("a*-(b+c)")
    assert n == ("*", "a", ("uminus", ("+", "b", "c"))) and nodes(n) == 6
    assert tree("a - (b + c)") == ("-", "a", ("+", "b", "c"))
    key("cse-1995-b-57-a", "Root *, left child a, right child unary minus whose child is + with children b and c", ["6 nodes"])


@proves("cse-1995-a-46")
def two_products():
    """Only B has the value of the expression for all inputs, and the usual form is not offered."""
    n, o = tree("A+B*(C+D)/F+D*E"), options(bank()["cse-1995-a-46"])
    usual = " ".join(post(n))
    assert usual == "A B C D + * F / + D E * +" and squeeze(usual) not in map(squeeze, o.values())
    same = []
    for l, t in o.items():
        m = back(" ".join(squeeze(t)))
        if m and all(abs(value(m, dict(zip("ABCDEF", v))) - value(n, dict(zip("ABCDEF", v)))) < 1e-9 for v in itertools.product((1, 2, 5), repeat=6)):
            same.append(l)
    starts = [l for l, t in o.items() if squeeze(t).startswith("ABCD+")]
    assert starts == same
    key("cse-1995-a-46", "".join(same), [usual])


@proves("cse-2004-cs-38")
def own_strength():
    """^ x + - from the strongest on; with ^ on the other side the key would be B."""
    q = bank()["cse-2004-cs-38"]
    s = {"^": (9, "R"), "*": (8, "L"), "+": (7, "L"), "-": (6, "L"), **{u: USUAL[u] for u in UNARY}}
    e = "a + b * c - d ^ e ^ f"
    form = lambda s: squeeze(P(e, strength=s)).replace("*", "x")
    pick = lambda f: "".join(l for l, t in options(q).items() if squeeze(t) == f)
    assert pick(form({**s, "^": (9, "L")})) == "B" and sorted(l for l, t in options(q).items() if squeeze(t).startswith("abcx+")) == ["A", "B"]
    key("cse-2004-cs-38", pick(form(s)))


@proves("cse-1998-b-71-b")
def with_log():
    """log is an operator with one operand."""
    n = tree("3 * log(x + 1) - a / 2")
    assert operands(n) == ["3", "x", "1", "a", "2"]
    key("cse-1998-b-71-b", " ".join(post(n)), [" ".join(post(n))])


@proves("cse-2007-cs-38")
def half_way():
    """The stack after the first *."""
    form = "8 2 3 ^ / 2 3 * + 5 1 * -"
    seen = machine(form)[2]
    at = form.split().index("*")
    two = lambda s: ", ".join(str(int(x)) for x in reversed(s[-2:]))
    assert two(seen[at + 4]) == "5, 7"
    key("cse-2007-cs-38", "".join(l for l, t in options(bank()["cse-2007-cs-38"]).items() if squeeze(t) == squeeze(two(seen[at]))), [two(seen[at])])


@proves("cse-2015-3-cs-12")
def value_of_a_form():
    """142, and the last digits differ."""
    v = machine("10 5 + 60 6 / * 8 -")[0]
    o = options(bank()["cse-2015-3-cs-12"])
    assert len({t.strip("$")[-1] for t in o.values()}) == 4
    key("cse-2015-3-cs-12", "".join(l for l, t in o.items() if int(t.strip("$")) == v), [str(int(v))])


@proves("cse-1997-a-7")
def what_waits():
    """The conversion with one operator stack only, against the tree; no operand ever waits."""
    def shunt(text):
        out, wait = [], []
        for t in tokens(text):
            if t == "(":
                wait.append(t)
            elif t == ")":
                while wait[-1] != "(":
                    out.append(wait.pop())
                wait.pop()
            elif t in USUAL:
                while wait and wait[-1] != "(" and (USUAL[wait[-1]][0] > USUAL[t][0] or USUAL[wait[-1]][0] == USUAL[t][0] and USUAL[t][1] == "L"):
                    out.append(wait.pop())
                wait.append(t)
            else:
                out.append(t)
            assert all(w in USUAL or w == "(" for w in wait)
        return " ".join(out + wait[::-1])
    for e in ("a + b * c", "a * (b + c) - d ^ e ^ f", "(a - b) - (c - d) / e"):
        assert shunt(e) == P(e)
    key("cse-1997-a-7", "A")


@proves("cse-1994-b-45")
def one_register_machine():
    """The rules of the key, run on every sum with up to 4 operands; keeping a value only in the register breaks."""
    def sums(names):
        if len(names) == 1:
            yield names[0]
        for i in range(1, len(names)):
            for a in sums(names[:i]):
                for b in sums(names[i:]):
                    yield ("+", a, b)
    for k in range(1, 5):
        env = dict(zip("abcd", (1, 10, 100, 1000)))
        for n in sums("abcd"[:k]):
            assert accumulator(one_register(n, "x"), env)["x"] == value(n, env)
    env = dict(a=1, b=10, c=100)
    assert accumulator(["LOAD a", "LOAD b", "ADD c", "STORE t1", "ADD t1", "STORE x"], env)["x"] != 111
    key("cse-1994-b-45", bank()["cse-1994-b-45"]["answer"], ["LOAD the first place, ADD the second, STORE a new temporary"])


@proves("cse-2003-cs-59")
def rules_for_one_plus():
    """The definition of the question, carried out; and with a newtemp for id it gives D."""
    def go(names_too):
        new, out = itertools.count(1), []
        def E(n):
            if leaf(n):
                if not names_too:
                    return n
                t = f"t{next(new)}"
                out.append(f"{t} = {n}")
                return t
            a, b = E(n[1]), E(n[2])
            t = f"t{next(new)}"
            out.append(f"{t} = {a} + {b}")
            return t
        out.append(f"X = {E(tree('Y + Z'))}")
        return "; ".join(out)
    o = {l: re.sub(r"\$t_(\d)\$", r"t\1", t).rstrip(";") for l, t in options(bank()["cse-2003-cs-59"]).items()}
    pick = lambda s: "".join(l for l, t in o.items() if squeeze(t) == squeeze(s))
    assert pick(go(True)) == "D" and [len(set(re.findall(r"t\d", t))) for t in o.values()] == [0, 1, 2, 3]
    key("cse-2003-cs-59", pick(go(False)))


@proves("cse-2024-2-cs-33")
def missing_triples():
    """All eight triples; the given ones agree with the printed table."""
    q = bank()["cse-2024-2-cs-33"]
    rows = triples(tree("(p + r) * -s[i] + u / w"), tree("x[i]"))
    for line in q["text"].split("\n"):
        cells = [squeeze(c) for c in line.strip("| ").split("|")]
        if re.fullmatch(r"\(\d\)", cells[0]) and any(cells[1:]):
            assert squeeze("".join(cells[1:])) == squeeze(rows[int(cells[0][1])]), line
    want = squeeze(f"(1){rows[1]};(3){rows[3]};(6){rows[6]}")
    key("cse-2024-2-cs-33", "".join(l for l, t in options(q).items() if squeeze(t) == want), ["=[] s i"])


@proves("cse-2014-2-cs-34")
def which_declaration():
    """The multipliers of every option; another first size gives the same code."""
    q = bank()["cse-2014-2-cs-34"]
    want = [int(x) for x in re.findall(r"= [ijk] \* (\d+)", q["text"])]
    fit = [l for l, t in options(q).items() for kind, *s in [re.search(r'(int|char) X\[(\d+)\]\[(\d+)\]\[(\d+)\]', t).groups()] if multipliers(tuple(map(int, s)), {"int": 4, "char": 1}[kind]) == want]
    assert multipliers((4, 32, 8), 4) == want
    key("cse-2014-2-cs-34", "".join(fit))


@proves("cse-1992-b-11-b")
def full_evaluation():
    """Seven lines, the or last, and the right value for all inputs."""
    n = tree("(a + b) > (c + d) or a > c and b < d")
    lines = code(n)
    for v in itertools.product(range(3), repeat=4):
        env = dict(zip("abcd", v))
        assert run(lines, env)["t7"] == value(n, env)
    assert lines[-1][1] == "or"
    key("cse-1992-b-11-b", "; ".join(map(show, lines)), ["7 lines"])


@proves("cse-2001-b-65")
def repeat_until():
    """The layout of the key against a real repeat loop; a while needs the test first."""
    c = "L: x = x + 1\ne = x > k\nif e == z goto L\nnext"
    for x, k in itertools.product(range(5), repeat=2):
        y = x
        while True:
            y += 1
            if y > k:
                break
        assert execute(c, dict(x=x, k=k, z=0))[0]["x"] == y
    ans = bank()["cse-2001-b-65"]["answer"]
    assert squeeze(ans) == squeeze("S.begin = newlabel(); S.code = gen(S.begin ':') || S1.code || E.code || gen('if' E.varName '= 0 goto' S.begin)")
    key("cse-2001-b-65", ans, ["One label is enough"])


@proves("cse-2025-2-cs-11")
def one_pass():
    """Conditions and an if, else and while are written once from the front, with blanks filled and nothing written again."""
    n = tree("a < b or c < d and e < f")
    lines, t, f = backpatch(n)
    assert all(to is None or to > 100 + i for i, (_, to) in enumerate(lines)), "only jumps forward were blank"
    I = all(patched_value(n, dict(zip("abcdef", v)))[0] == value(n, dict(zip("abcdef", v))) for v in itertools.product(range(2), repeat=6))
    # while (cond) x = x + 1: the test at 100.., the body, the jump back; the false list gets the next line.
    after = 100 + len(lines)
    II = after not in t and all(at < after for at in t + f)
    key("cse-2025-2-cs-11", {(True, True): "C", (True, False): "A", (False, True): "B", (False, False): "D"}[I, II])


@proves("cse-2017-1-cs-12")
def ssa_form():
    """The definition, for all four options."""
    q = bank()["cse-2017-1-cs-12"]
    lines = lambda s: [read(x) for x in re.sub("```", "", s).strip().split("\n")]
    old = lines(q["text"].split("```")[1])
    good = [l for l, t in options(q).items() if is_ssa_of(lines(t), old)]
    a = lines(options(q)["A"])
    assert len({t for t, *_ in a}) < len(a)
    key("cse-2017-1-cs-12", "".join(good))


@proves("cse-2015-1-cs-55")
def least_temporaries():
    """8 different operator nodes; 7 temporaries if the last line writes a variable."""
    n = tree("q + r/3 + s - t*5 + u*v/w")
    assert operators(n) == len(inner(n))
    assert sum(bool(re.fullmatch(r"t\d+", t)) for t, *_ in code(n, "x", direct=True)) == 7
    key("cse-2015-1-cs-55", len(inner(n)), ["8", "7 temporaries"])


@proves("cse-2016-1-cs-19")
def all_variables():
    """The block of the question."""
    q = bank()["cse-2016-1-cs-19"]
    b = [read(x) for x in q["text"].split("```")[1].strip().split("\n")]
    strangers = {x for i, (_, _, *a) in enumerate(b) for x in a if x not in {t for t, *_ in b[:i]}}
    assert strangers == set("utvwz") and total([read("s = s + a")]) == 3
    key("cse-2016-1-cs-19", total(b), ["Total 10"])
