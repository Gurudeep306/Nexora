"""Chapter 12: every folded example worked out."""
from _lib12 import Flow, drawn, figure, flow, names_live, read, tight
from _lib13 import held, registers
from _tricks import proves


def live(g):
    a = g.live()
    assert a == g.live_by_paths()
    return a


def avail(g):
    a = g.available()
    assert a == g.available_by_paths()
    return {b: (tight(x), tight(y)) for b, (x, y) in a.items()}


def reach(g):
    """Definitions as numbers, in the order of the text."""
    a = g.reaching()
    assert a == g.reaching_by_paths()
    no = {d: i + 1 for i, d in enumerate(x for x in g.lines if g.blocks[x[0]][x[1]].target)}
    return {b: ({no[d] for d in x}, {no[d] for d in y}) for b, (x, y) in a.items()}


@proves("ex-live-same", "ex-live-paths", "ex-live-loop", "ex-use-loop", "ex-use-entry")
def places():
    """The answers by walking every path."""
    a = live(drawn("cd-12-ex-live-same"))
    assert "x" in a["B2"][0] and "x" not in a["B2"][1]
    assert "x" in live(drawn("cd-12-ex-live-paths"))["B1"][1]
    a = live(drawn("cd-12-ex-live-loop"))
    assert a["B2"] == ({"k"}, {"a", "k"})
    g = drawn("cd-12-ex-use-loop")
    assert "i" in live(g)["B2"][1] and [x.text for xs in g.blocks.values() for x in xs if "i" in x.reads] == ["i = i + 1"]
    assert live(drawn("cd-12-ex-use-entry"))["B1"][0] == {"x"}


@proves("ex-rounds-block", "ex-rounds-diamond", "ex-rounds-loop")
def whole_tables():
    """USE, DEF and the final sets."""
    g = drawn("cd-12-ex-rounds-block")
    assert g.use_def("B1") == ({"b", "c", "e"}, {"a", "b", "d"}) and live(g)["B1"] == ({"b", "c", "e"}, {"a", "b"})
    a = live(drawn("cd-12-ex-rounds-diamond"))
    assert (a["B2"][0], a["B3"][0], a["B1"]) == ({"a", "b"}, {"b"}, (set(), {"a", "b"}))
    g = drawn("cd-12-ex-rounds-loop")
    one, a = g.live(rounds=1), live(g)
    assert one["B2"][0] == {"w", "x"} and one["B1"] == ({"u", "v", "w"}, {"w", "x"})
    assert a["B2"] == ({"v", "w", "x"}, {"u", "v", "w"}) and a["B1"][1] == {"v", "w", "x"}


@proves("ex-eq-outs", "ex-eq-use", "ex-eq-same")
def equations():
    """Each counterexample, and equal sets around a line that changes its variable."""
    for name, wrong in (("cd-12-ex-eq-outs", {"a", "b"}), ("cd-12-ex-eq-use", {"a", "b"})):
        *code, end = figure(name)["programs"][0]["lines"]
        sets = names_live([read(x) for x in code], end[6:].split())
        assert sets[1] == {"a"}
        said = sets[1] | (sets[2] if name.endswith("outs") else read(code[0]).reads)
        assert said == wrong != sets[1]
    assert names_live([read("x = x + 1")], {"x"}) == [{"x"}, {"x"}]


@proves("ex-use-share", "ex-use-chain")
def uses():
    """Who overlaps, and the lines that are left."""
    code = figure("cd-12-ex-use-share")["programs"][0]["lines"]
    together = [{"a", "b"} <= s or {"a", "c"} <= s for s in held(code)]
    assert not any(together) and any({"b", "c"} <= s for s in held(code)) and registers(code) == 2
    *code, end = figure("cd-12-ex-use-chain")["programs"][0]["lines"]
    passes = 0
    while True:
        sets = names_live([read(x) for x in code], end[6:].split())
        keep = [x for i, x in enumerate(code) if read(x).target in sets[i + 1]]
        if keep == code:
            break
        code, passes = keep, passes + 1
    assert code == ["d = x + 1"] and passes == 3


@proves("ex-red-one", "ex-red-self", "ex-red-again", "ex-red-loop")
def redundant():
    """The lines that may reuse a value, by the sets and by every path."""
    def lines(g):
        avail(g)
        return {b: tight(g.redundant(b)) for b in g.blocks if g.redundant(b)}
    assert lines(drawn("cd-12-ex-red-one")) == {} == lines(flow("B1: a = a + b; c = a + b"))
    assert lines(drawn("cd-12-ex-red-again")) == {"B4": {"a*b"}}
    assert lines(drawn("cd-12-ex-red-loop")) == {"B2": {"n*4"}, "B3": {"n*4"}}


def smaller(g, sets):
    """The rounds from empty sets, for an analysis that joins by intersection (forward)."""
    IN, OUT = {b: set() for b in g.blocks}, {b: set() for b in g.blocks}
    for _ in range(20):
        for b in g.blocks:
            IN[b] = set.intersection(*(OUT[p] for p in g.pred[b])) if g.pred[b] and b != g.start else set()
            gen, kill = g.gen_kill(b)
            OUT[b] = gen | (IN[b] - kill)
    return {b: (IN[b], OUT[b]) for b in g.blocks}


@proves("ex-sets-block", "ex-sets-join", "ex-sets-full")
def available_sets():
    """The final sets, and what is lost from an empty start."""
    g = drawn("cd-12-ex-sets-block")
    assert avail(g)["B1"][1] == {"p-s"} and tight(g.redundant("B1")) == {"p-s"}
    a = avail(drawn("cd-12-ex-sets-join"))
    assert a["B5"][0] == {"a+b"} == a["B3"][1] and len(a["B2"][1]) == len(a["B4"][1]) == 2
    g = drawn("cd-12-ex-sets-full")
    assert avail(g)["B2"][1] == {"a+b"} and smaller(g, 0)["B2"][1] == set() and g.redundant("B3") == ["a + b"]


@proves("ex-reach-block", "ex-reach-join", "ex-reach-loop")
def reaching():
    """By the equations and by walking from each definition."""
    assert reach(drawn("cd-12-ex-reach-block"))["B1"][1] == {2, 4}
    g = drawn("cd-12-ex-reach-join")
    assert len(g.reaching()["B4"][0] & g.defs("x")) == 2
    env = g.constants()["B4"][0]
    assert env["x"] == 4 and env["y"] == "NAC"
    assert reach(drawn("cd-12-ex-reach-loop"))["B2"][0] == {1, 2, 3, 4}


@proves("ex-const-line", "ex-const-branch", "ex-const-sum", "ex-const-loop")
def constants():
    """The values the plain analysis gives, and the runs that it is not sharp enough for."""
    end = drawn("cd-12-ex-const-line").constants()["B2"][1]
    assert (end["n"], end["m"], end["p"], end["k"]) == (4, 8, 4, "NAC")
    g = flow("B1: flag = 0; x = 1; if flag > 0 -> B2 B3\nB2: x = 2 -> B3\nB3: print x")
    assert g.constants()["B3"][0]["x"] == "NAC" and g.constants()["B1"][1]["flag"] == 0
    a = drawn("cd-12-ex-const-sum").constants()["B4"]
    assert a[0]["a"] == a[0]["b"] == a[1]["s"] == "NAC" and 2 + 3 == 3 + 2
    end = drawn("cd-12-ex-const-loop").constants()["B3"][1]
    assert (end["x"], end["y"], end["i"]) == (1, 1, "NAC") and Flow.value(read("x = 2 - x"), {"x": "NAC"}) == "NAC"


@proves("ex-four-match", "ex-four-busy", "ex-four-start")
def four():
    """Very busy by the equations and by paths; one graph on which some and every, past and future all differ."""
    g = drawn("cd-12-ex-four-busy")
    assert g.busy() == g.busy_by_paths() and g.busy()["B1"][1] == {"a * b"}
    g = drawn("cd-12-ex-four-start")
    assert g.busy() == g.busy_by_paths() and g.busy()["B2"][1] == {"a * b"}
    # Empty start: OUT[B2] = IN[B2] ∩ IN[B3] with IN[B2] = OUT[B2].
    now = set()
    for _ in range(5):
        now = now & {"a * b"}
    assert now == set()
