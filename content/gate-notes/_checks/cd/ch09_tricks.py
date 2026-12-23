"""Chapter 9: every trick proved, also where it is said to fail, and every folded example worked out."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import ch09_lessons as lessons
import ch09_pyqs as asked
from _figs09 import CHAIN, CYCLE, FIGS, HALF, SHARE
from _lib09 import Display, Objects, a_stack_is_enough, nested, one_record_is_enough, option, out, run
from _tricks import finish, proves

rng = random.Random(9)
prog = FIGS.program
names = lambda r: [c.name for c in r.calls]
RECURSIVE = asked.FACT


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-when-dies", "cse-1997-a-10", "cse-2010-cs-14", "cse-1994-a-1")
def needed_after_the_return():
    """Data that dies with its call never needs a heap; a cell read after the return does. Globals live on in one place."""
    assert a_stack_is_enough(RECURSIVE) and not one_record_is_enough(RECURSIVE)
    assert not a_stack_is_enough(prog("ex-dangling")) and out(prog("ex-new-node")) == "4 9"
    glob = "int g = 0; void add() { g++; } void main() { add(); add(); print(g); }"
    assert one_record_is_enough(glob) and out(glob) == "2"


@proves("trick-recursion-stack")
def dynamic_scope_looks_only_at_callers():
    """Under dynamic scope every variable that is found belongs to a record on the stack; recursion rules out static memory only."""
    for _ in range(60):
        p = nested(rng)
        assert a_stack_is_enough(p, scope="dynamic") and a_stack_is_enough(p)
    assert not one_record_is_enough(RECURSIVE)


@proves("trick-one-program", "cse-2014-3-cs-18", "cse-2008-cs-54")
def one_small_program():
    """The small programs settle every statement, and the options fall as the tricks say."""
    f = asked.facts
    assert [f[k] for k in ("I", "II", "III", "IV", "V")] == [False, True, False, False, True]
    assert "III" in asked.says["D"] and all("I" in asked.says[x] for x in "BC") and "I" not in asked.says["A"]
    assert all(s & {"2", "4"} for l, s in asked.said.items() if l != "D") and not asked.said["D"] & {"2", "4"}
    # Nesting without recursion, and recursion without nesting.
    assert one_record_is_enough(prog("ex-no-recursion")) and len(names(run(prog("ex-no-recursion")))) == 4
    assert all(c.around.name == "globals" for c in run(RECURSIVE).calls)


@proves("cse-1997-a-8")
def the_size_comes_late():
    """The same call with another n makes a record of another length: one fixed place cannot do, a stack can."""
    q = lambda n: "void show(n) { int d[n]; int i = 0; while (i < n) { d[i] = i; i++; } print(d[n - 1]); } void main() { show(%d); }" % n
    assert [out(q(n)) for n in (3, 7)] == ["2", "6"] and a_stack_is_enough(q(7))


@proves("trick-reachable", "ex-gc-share", "ex-gc-chain", "ex-gc-half")
def fingers_and_counts():
    """What no variable reaches is garbage; counting frees nothing that is in use, and misses exactly dead cycles and what hangs on them."""
    marked, counted = Objects(CYCLE), Objects(CYCLE, counting=True)
    assert marked.garbage() == [1, 2] and counted.freed == [] and [counted.count(o) for o in (1, 2)] == [1, 1]
    share = Objects(SHARE, counting=True)
    assert share.after[2] == ([], []) and share.after[4] == ([1], [1])
    chain = Objects(CHAIN, counting=True)
    assert chain.after[-2][1] == [] and chain.freed == [1, 2, 3]
    assert Objects(HALF).garbage() == [3]
    v = "abc"
    for _ in range(3000):
        lines, held = [f"{x} = new" for x in v], dict.fromkeys(v, 1)
        for _ in range(rng.randint(1, 8)):
            x, y = rng.choice(v), rng.choice(v)
            kind = rng.choice(["new", "null", "copy", "next"])
            if kind == "next" and held[x]:
                lines.append(f"{x}.next = {y}")
            elif kind != "next":
                lines.append(f"{x} = " + {"new": "new", "null": "null", "copy": y}[kind])
                held[x] = {"new": 1, "null": 0, "copy": held[y]}[kind]
        heap = Objects(lines, counting=True)
        lost = set(heap.garbage()) - set(heap.freed)
        assert set(heap.freed) <= set(heap.garbage())
        for o in lost:  # each one that stays is held by another one that stays, back to a cycle
            assert any(heap.next[p] == o for p in lost)


@proves("ex-global-array", "ex-late-size", "ex-new-node", "ex-dangling")
def places():
    """The first place that can hold each one, and the two programs with pointers."""
    first = lambda size, copies, dies: "static" if (size, copies) == ("known", "one") else "stack" if dies == "call" else "heap"
    of = lambda name: [first(i["size"], i["copies"], i["dies"]) for i in FIGS[name]["data"]["items"]]
    assert of("ex-global-array") == ["static", "static"] and of("ex-late-size") == ["stack"]
    assert of("place") == ["static", "stack", "stack", "heap"] and of("try-sort") == ["static", "stack", "heap"]
    assert out(prog("ex-new-node")) == "4 9"
    assert not a_stack_is_enough(prog("ex-dangling"))


@proves("ex-no-recursion", "ex-pass-down", "ex-plain-return")
def nested_and_passed():
    """Without recursion one record each is enough; passing down is safe; returning a function that uses only globals is safe."""
    assert one_record_is_enough(prog("ex-no-recursion"))
    down = prog("ex-pass-down")
    assert out(down) == "6, 7" and a_stack_is_enough(down)
    plain = prog("ex-plain-return")
    assert out(plain) == "15" and a_stack_is_enough(plain) and one_record_is_enough(plain)


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-own-calls", "cse-2023-cs-26", "ex-tree-loop", "ex-tree-if")
def nodes_of_the_options():
    """Only option A has eight nodes; f2(2) has the children f3 and f2; the loop makes brothers."""
    count = lambda text: len([w for w in __import__("re").findall(r"\w+", text)])
    assert [count(option("cse-2023-cs-26", l)) for l in "ABCD"] == [8, 6, 5, 7] and len(asked.r.calls) > 0
    r = run(asked.TREE23)
    assert sorted(names(r)) == ["f1", "f1", "f2", "f2", "f3", "f3", "f3", "main"]
    two = next(c for c in r.calls if c.label == "f2(2)")
    assert [c.label for c in r.calls if c.caller is two] == ["f3", "f2(1)"]
    loop = run(prog("ex-tree-loop"))
    assert len(loop.calls) == 4 and all(c.caller is loop.calls[0] for c in loop.calls[1:])
    if_ = run(prog("ex-tree-if"))
    assert [(c.label, c.caller.label) for c in if_.calls[1:]] == [("p(1)", "main"), ("p(2)", "p(1)"), ("q", "p(2)"), ("q", "p(2)"), ("q", "p(1)")]


@proves("trick-count-calls", "ex-tree-count")
def the_recurrence_of_calls():
    """C(n) = 1 + C(n - 1) + C(n - 2) is the count of the run; with a global that changes the branch the argument is not enough."""
    C = [1, 1]
    for n in range(2, 7):
        C.append(1 + C[n - 1] + C[n - 2])
    assert C == [1, 1, 3, 5, 9, 15, 25] == [len(run(prog("tree", N=n)).calls) - 1 for n in range(7)]
    fickle = "int k = 0; void g(n) { k++; if (k == 1) g(n); } void main() { g(3); g(3); }"
    assert [len([c for c in run(fickle).calls if c.caller.name == who]) for who in ("main", "g")] == [2, 1]


@proves("cse-2021-1-cs-4", "ex-tree-orders")
def two_lists_one_tree():
    """Among all trees with five nodes only one gives both lists, and in it c called d. One order is not the other reversed."""
    want = (["main", "a", "b", "c", "d"], ["b", "d", "c", "a", "main"])
    letters = dict(zip(["main", "p1", "p2", "p3", "p4"], want[0]))
    fits = [t for t in lessons.trees(5) if ([letters[x] for x in lessons.orders(t)[0]], [letters[x] for x in lessons.orders(t)[1]]) == want]
    assert len(fits) == 1
    r = run(prog("ex-tree-orders"))
    assert (names(r), r.returns) == want and next(c for c in r.calls if c.name == "d").caller.name == "c"
    two = run("void a() { } void b() { } void main() { a(); b(); }")
    assert names(two) == ["main", "a", "b"] and two.returns == ["a", "b", "main"] != names(two)[::-1]


@proves("trick-path", "cse-2002-a-17")
def the_path_is_the_stack():
    """For every tree with up to 7 calls the stack is the path to the root (ch09_lessons.py); main can be any distance away."""
    r = run(prog("tree", N=3))
    assert r.stack(5)[::-1] == ["f(0)", "f(2)", "f(3)", "main"] and "f(1)" in r.returns[:1]
    assert [asked.between(n) for n in range(4)] == [0, 1, 2, 3]
    # Under static scope a variable of the caller is on the stack and still not visible.
    assert out(prog("ex-links-brother")) == "7"


@proves("ex-stack-fact", "ex-stack-mutual", "ex-stack-bytes")
def deepest_moments():
    """The largest stacks of the three programs."""
    for n in range(6):
        assert run(prog("ex-stack-fact", N=n)).most == n + 2
    m = run(prog("ex-stack-mutual"))
    assert m.stack(4) == ["main", "even(2)", "odd(1)", "even(0)"] and m.most == 4
    f = run(prog("ex-stack-wide", N=3))
    assert (f.most - 1) * 40 + 60 == 180 and (len(f.calls) - 1) * 40 + 60 == 260


@proves("ex-stack-tail")
def one_record_for_a_tail_call():
    """Four records as written; one record overwritten in a loop gives the same result for every n. fact needs its n afterwards."""
    text = prog("ex-stack-tail")
    assert out(text) == "3" and run(text).most == 4
    reuse = "int sum(n, s) { while (n > 0) { s = s + n; n = n - 1; } return s; } void main() { print(sum(2, 0)); }"
    for n in range(9):
        a, b = text.replace("sum(2", f"sum({n}"), reuse.replace("sum(2", f"sum({n}")
        assert out(a) == out(b) and run(a).most == n + 2 and run(b).most == 2
    wrong = "int fact(n) { while (n > 0) n = n - 1; return 1 * n; } void main() { print(fact(3)); }"
    assert out(wrong) != out(prog("ex-stack-fact", N=3))


@proves("ex-offset")
def distances_in_a_record():
    """The sizes in front of each field added up."""
    at, start = {}, 0
    for name, size in [("control link", 4), ("return address", 4), ("x", 4), ("A", 5 * 4), ("y", 4)]:
        at[name], start = start, start + size
    assert (at["x"], at["A"], at["y"], at["A"] + 2 * 4) == (8, 12, 32, 20)


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-indent", "trick-hops", "cse-1999-b-64", "cse-2012-cs-36", "cse-1997-b-69")
def links_of_random_programs():
    """300 nested programs: the access link leads to the newest record of the procedure around, m - k + 1 links from the caller."""
    calls = 0
    for _ in range(300):
        r = run(nested(rng, rng.randint(2, 8)))
        lessons.links_of(r)
        assert all(c.level <= c.caller.level + 1 for c in r.calls[1:])
        calls += len(r.calls)
    assert calls > 3000
    sort = run("void main() { void sort(n) { if (n > 0) sort(n - 1); } sort(1); }").calls[-1]
    assert sort.caller.name == "sort" and sort.around.name == "main"
    late = run(prog("ex-links-passed"))
    b = late.calls[-1]
    assert b.name == "b" and b.around.label.startswith("a(1") and b.caller.label.startswith("a(2")


@proves("ex-links-brother", "ex-links-recursive", "ex-links-passed")
def three_link_examples():
    """What they print, and one link from every copy of p to main."""
    assert [out(prog(f"ex-links-{x}")) for x in ("brother", "recursive", "passed")] == ["7", "5", "1"]
    r = run(prog("ex-links-recursive"))
    assert all(c.around.name == "main" for c in r.calls[1:]) and r.calls[-1].level - 1 == 1
    assert out(prog("ex-links-passed"), "dynamic") == "2"


@proves("trick-display-size", "trick-display-chain", "cse-1992-b-10-b", "cse-1998-a-50")
def the_display_is_the_chain():
    """300 nested programs: up to the level of the running procedure the display is its access chain, and no entry beyond the deepest nesting is used."""
    for _ in range(300):
        r = run(nested(rng, rng.randint(2, 8)))
        for i, d in enumerate(Display(r).at):
            chain = asked.display(r, i + 1)
            assert [d[k] for k in range(1, len(chain) + 1)] == chain
            assert max(d) <= max(c.level for c in r.calls)
    r = run(prog("display"))
    last = r.calls[-1]
    assert last.name == "r" and last.level == 2 and [c.name for c in asked.display(r, len(r.calls))] == ["main", "r"]
    # The past question: every open procedure has a level of its own, so display and stack agree. In the figure they do not.
    q = run(asked.Q10)
    assert list(Display(q).at[-1].values()) == q.calls
    assert len(r.stack(len(r.calls))) > len(asked.display(r, len(r.calls)))


@proves("ex-display-size", "ex-display-jump", "ex-display-same")
def display_examples():
    """Two entries at any depth; d[2] moves to s and back; 1 is printed before 2."""
    for n in (2, 50):
        r = run(prog("ex-display-size").replace("p(2)", f"p({n})"))
        assert max(map(max, Display(r).at)) == 2 and len(r.calls) == n + 2
    r = run(prog("ex-display-jump"))
    d = Display(r)
    assert [c.name for c in d.at[-1].values()] == ["main", "s", "q"] and d.saved[r.calls[-1]].name == "p" == d.end[0][2].name
    assert out(prog("ex-display-same-name")) == "1, 2"


finish("09-runtime-environments")
