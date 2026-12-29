"""Chapter 12: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import math
import random
import re

from _figs12 import FIGS
from _lib_run import run, serial_ends
from _lib_schedule import run as marks
from _lib_schedule import (
    at,
    cascadeless,
    conflict,
    conflicts,
    fall,
    is_serial,
    mixes,
    names,
    orders,
    parse,
    program,
    reach,
    reads_from,
    recoverable,
    serial,
    strict,
    view_orders,
    write,
)
from _tricks import finish, proves
from dbmslib import BANK, key, options, pick
from railway import rows

rnd = random.Random(12)


def ends(d, i=0):
    """The end of a run of a figure, and the ends of its serial orders."""
    r = d["runs"][i]
    start = r.get("start", d["start"])
    return run(r["script"], start), serial_ends(r["script"], start)


def says(qid, *words):
    """The question holds these words, so that the trick starts from what is printed."""
    text = BANK[qid]["text"].lower()
    assert all(w in text for w in words), (qid, words)


# ─────────────────────────────────────────────────────────────────── 1  acid
@proves("trick-key-word", "cse-2015-2-cs-1", "cse-2016-1-cs-22")
def the_word_that_names_the_danger():
    """The sentence names a rule; and a half transfer breaks the rule of the sum too, so a story can break two promises."""
    says("cse-2015-2-cs-1", "constraint", "sum")
    key("cse-2015-2-cs-1", "B")
    assert BANK["cse-2015-2-cs-1"]["options"][1]["t"] == "Consistency"
    half = run("r1(x); w1(x) = x - 50", {"x": 500, "y": 500})
    assert sum(half.values()) != 1000
    names = {"Atomicity", "Consistency", "Isolation", "Durability"}
    odd = [o["l"] for o in BANK["cse-2016-1-cs-22"]["options"] if o["t"] not in names]
    key("cse-2016-1-cs-22", odd[0])
    assert len(odd) == 1


@proves("trick-told-done", "cse-2024-2-cs-9", "it-2005-cs-24")
def done_before_the_crash():
    """After the commit it is durability, before it atomicity: both questions speak of a finished transaction."""
    says("cse-2024-2-cs-9", "successfully completed", "crashes")
    key("cse-2024-2-cs-9", "A")
    says("it-2005-cs-24", "successful transaction", "durability")
    key("it-2005-cs-24", "D")
    assert all(o["t"].startswith("Except") for o in BANK["it-2005-cs-24"]["options"][:3])


@proves("ex-order", "ex-report", "ex-seat", "ex-lonely")
def values_of_the_runs():
    """The runs behind the folded examples, step by step."""
    d = FIGS["ex-order"]
    trace = run(d["runs"][0]["script"], d["start"], trace=True)
    assert trace[-1] == d["start"] == {"S": 2, "N": 0} and trace[-2] == {"S": 1, "N": 1}
    d = FIGS["ex-report"]
    trace = run(d["runs"][0]["script"], d["start"], trace=True)
    assert trace[1] == trace[2] == {"S": 0, "T": 1} and trace[-1] == {"S": 1, "T": 1}, "T2 sees 0 free seats and one ticket of two"
    d = FIGS["ex-seat"]
    script = d["runs"][0]["script"]
    assert run(script, d["start"]) == {"S": 0} and all(s["S"] == -1 for s in serial_ends(script, d["start"]).values())
    d = FIGS["ex-lonely"]
    end = run(d["runs"][0]["script"], d["start"])
    assert end == {"S": 2, "T": 1} and end["S"] - end["T"] + 2 == 3


@proves("trick-add-up", "trick-alone", "cse-2025-2-cs-17")
def add_up_and_compare():
    """Transfers keep the sum in every serial run; two that lose each other in both accounts keep it as well, and one payment is gone."""
    for _ in range(100):
        a, b, x, y = (rnd.randint(1, 99) for _ in range(4))
        t1 = f"r1(A); w1(A) = A - {x}; r1(B); w1(B) = B + {x}"
        t2 = f"r2(B); w2(B) = B - {y}; r2(A); w2(A) = A + {y}"
        assert all(sum(s.values()) == a + b for s in serial_ends(f"{t1}; {t2}", {"A": a, "B": b}).values())
    both = "r1(A); r2(A); w1(A) = A - 1000; w2(A) = A - 1000; r1(B); r2(B); w1(B) = B + 1000; w2(B) = B + 1000"
    end = run(both, {"A": 5000, "B": 1000})
    assert sum(end.values()) == 6000 and end not in serial_ends(both, {"A": 5000, "B": 1000}).values()
    # One transaction only: the test with serial orders says nothing, because the run is its own serial order.
    alone = FIGS["ex-lonely"]["runs"][0]["script"]
    assert run(alone, FIGS["ex-lonely"]["start"]) in serial_ends(alone, FIGS["ex-lonely"]["start"]).values()
    # GATE 2025: B may start with anything.
    says("cse-2025-2-cs-17", "11000", "credited rs. 10000 twice", "balance of rs. 1000")
    start = {"A": 11000, "B": 0}
    story = "r1(A); r2(A); w1(A) = A - 10000; w2(A) = A - 10000; r1(B); w1(B) = B + 10000; r2(B); w2(B) = B + 10000"
    end = run(story, start)
    assert end == {"A": 1000, "B": 20000} and sum(end.values()) - sum(start.values()) == 10000
    assert end not in serial_ends(story, start).values()
    key("cse-2025-2-cs-17", "B;C")


ARROWS = {"active": {"partially committed", "failed"}, "partially committed": {"committed", "failed"}, "failed": {"aborted"}, "committed": set(), "aborted": set()}


def possible(*states):
    return all(b in ARROWS[a] for a, b in zip(states, states[1:]))


@proves("trick-two-ends", "ex-refused", "ex-late", "ex-statements", "ex-crashes", "ex-guards")
def the_states():
    """The five states and their arrows; the examples on crashes and guards are read from the rules."""
    assert [s for s, to in ARROWS.items() if not to] == ["committed", "aborted"]
    assert not possible("active", "committed", "aborted")
    assert possible("active", "failed", "aborted") and possible("active", "partially committed", "failed", "aborted")
    assert possible("partially committed", "failed") and not possible("failed", "active") and not possible("committed", "aborted")
    half = run("r1(A); w1(A) = A - 1000", {"A": 5000, "B": 1000})
    assert half == {"A": 4000, "B": 1000} and sum(half.values()) != 6000


# ────────────────────────────────────────────────────────────── 2  anomalies
def patterns(s):
    """The names of the troubles that one single item shows."""
    out = set()
    for x in {o[2] for o in s if o[2]}:
        on = [(i, o) for i, o in enumerate(s) if o[2] == x]
        for (i, a), (j, b), (k, c) in itertools.combinations(on, 3):
            if a[0] == c[0] != b[0] and a[1] == "r" and b[1] == "w":
                out.add("lost update" if c[1] == "w" else "unrepeatable read")
        for (i, a), (j, b) in itertools.combinations(on, 2):
            if a[0] != b[0] and a[1] + b[1] == "wr" and i < j < min(at(s, a[0], "c"), at(s, a[0], "a")):
                out.add("dirty read")
    return out


@proves("trick-middle", "ex-mark", "ex-one", "ex-skew")
def the_step_in_the_middle():
    """The pattern on one item gives the name; the sum of an old A and a new B shows no pattern and is still wrong."""
    names = {"w1(X) r2(X) a1 c2": "dirty read", "r1(X) w2(X) c2 r1(X)": "unrepeatable read", "r1(X) r2(X) w2(X) w1(X)": "lost update"}
    for text, name in names.items():
        assert patterns(parse(text)) == {name}
    d = FIGS["spot"]
    assert patterns(parse(d["script"])) == {"lost update"}
    d = FIGS["which"]
    for r, name in zip(d["runs"], ("lost update", "dirty read", "unrepeatable read")):
        assert patterns(parse(r["script"])) == {name}
    assert patterns(parse("r1(S) w1(S) r2(S) a1 c2")) == {"dirty read"}  # a seat that was never free
    d = FIGS["ex-one"]
    end, serial = ends(d)
    assert end == {"S": 0} and end in serial.values()
    d = FIGS["ex-skew"]
    s = parse(d["runs"][0]["script"])
    assert patterns(s) == set() and not orders(s)
    trace = run(d["runs"][0]["script"], d["start"], trace=True)
    free, ticket = trace[0]["S"], trace[5]["T"]
    assert free + (1 - ticket) + 1 == 1 and {t["S"] + (1 - t["T"]) + 1 for t in (d["start"], trace[-1])} == {2}


@proves("trick-value-or-rows")
def rows_or_values():
    """The bookings of train 29205 before and after Zoya joins the waiting list; the rows that were there have not changed."""
    before = [tuple(b.values()) for b in rows("booking") if b["train_no"] == 29205]
    after = [*before, (4114, 8, 29205, "2027-01-16", None, "WL")]
    assert len(before) == 3 and len(after) == 4 and set(before) < set(after)


def slabs(order, rules, value):
    """How often a value is changed when the rules run in this order; a rule is (over, up to, factor)."""
    n = 0
    for name in order:
        low, high, by = rules[name]
        if low < value <= high:
            value, n = value * by, n + 1
    return value, n


@proves("trick-top-down", "trick-edge", "ex-double", "ex-adds", "ex-sale", "it-2005-cs-67")
def ranges():
    """Raises: from the top down every row is changed once. Cuts: from the bottom up."""
    big = 10**9
    pay = {"1": (0, 50000, 1.02), "2": (50000, 100000, 1.04), "3": (100000, big, 1.06)}
    values = range(500, 200000, 500)
    good = [o for o in itertools.permutations("123") if all(slabs(o, pay, v)[1] == 1 for v in values)]
    assert good == [("3", "2", "1")]
    # Options B and C also let T1 run at any moment in between.
    assert slabs("23", pay, 99000)[1] == 2 and abs(slabs("2", pay, 99000)[0] - 102960) < 1e-6
    assert slabs("312", pay, 49500)[1] == 2 and abs(slabs("1", pay, 49500)[0] - 50490) < 1e-6 and slabs("123", pay, 40000)[1] == 1
    key("it-2005-cs-67", "D")
    assert BANK["it-2005-cs-67"]["options"][3]["t"] == "Execute T3 followed by T2 followed by T1"
    sale = {"1": (0, 500, 0.9), "2": (500, big, 0.8)}
    assert all(slabs("12", sale, v)[1] == 1 for v in range(5, 3000, 5)) and round(slabs("21", sale, 600)[0]) == 432
    for fig, right in (("ex-double", {300, 250}), ("ex-adds", {170})):
        assert {ends(FIGS[fig], i)[0]["X"] for i in (0, 1)} == right
    both = {run(f"r1(X); r2(X); {w}", {"X": 100})["X"] for w in ("w1(X) = X + 50; w2(X) = X + 20", "w2(X) = X + 20; w1(X) = X + 50")}
    assert both == {120, 150}


# ────────────────────────────────────────────────────────────── 3  conflicts
def some(n=200, ts=(2, 3), items="XYZ", steps=4):
    """Random schedules without commits."""
    for _ in range(n):
        programs = [[(str(t + 1), rnd.choice("rw"), rnd.choice(items)) for _ in range(rnd.randint(1, steps))] for t in range(rnd.choice(ts))]
        out = []
        while any(programs):
            p = rnd.choice([p for p in programs if p])
            out.append(p.pop(0))
        yield tuple(out)


def in_text(qid, schedule):
    """The schedule typed here is the one that the question prints."""
    printed = write(parse(BANK[qid]["text"].replace("[", "(").replace("]", ")"))).lower()
    assert write(schedule).lower() in printed, f"{qid}: {write(schedule)} is not printed"


def lines(s):
    """For each item its steps in order; neighbouring reads are sorted."""
    out = {}
    for t, act, x in s:
        if x:
            out.setdefault(x, []).append((t, act))
    return {x: [tuple(sorted(g)) if k else tuple(g) for k, g in ((k, list(g)) for k, g in itertools.groupby(on, key=lambda o: o[1] == "r"))] for x, on in out.items()}


@proves("trick-no-write", "trick-minus-reads", "ex-reads", "ex-count", "ex-three", "cse-2026-2-cs-10")
def counting_conflicts():
    """No conflict sits on an item without a write or with one user; a times b minus the pairs of reads counts the others."""
    for s in some():
        found = conflicts(s)
        for x in {o[2] for o in s}:
            on = [o for o in s if o[2] == x]
            here = [c for c in found if s[c[0]][2] == x]
            if all(o[1] == "r" for o in on) or len({o[0] for o in on}) == 1:
                assert not here
            else:
                assert here or len({o[0] for o in on if o[1] == "w"}) == 0
            n = 0
            for a, b in itertools.combinations(sorted({o[0] for o in on}), 2):
                mine, other = ([o[1] for o in on if o[0] == t] for t in (a, b))
                n += len(mine) * len(other) - mine.count("r") * other.count("r")
            assert n == len(here)
    assert not conflicts(parse("r1(X) r2(X) w2(Y) w2(Z)")) and not conflicts(parse("r1(X) r2(X)"))
    for fig, n in (("ex-count", 3), ("ex-three", 3)):
        assert len(conflicts(parse(FIGS[fig]["cases"][0]["schedule"]))) == n
    pairs = {"A": "r1(A) r2(A)", "B": "r1(A) w2(A)", "C": "w1(A) r2(A)", "D": "w1(A) w2(A)"}
    pick("cse-2026-2-cs-10", {o: not conflicts(parse(s)) for o, s in pairs.items()})


@proves("trick-one-turned", "trick-item-lines", "ex-far", "ex-blocked", "ex-items", "cse-2024-1-cs-36", "cse-2020-cs-37", "it-2008-it-63")
def the_same_conflicts():
    """Lines by item agree, up to neighbouring reads, exactly when swaps lead from one schedule to the other."""
    for s in some(120, steps=3):
        near = reach(s)
        for _ in range(6):
            left = {t: list(program(s, t)) for t in names(s)}
            other = []
            while any(left.values()):
                other.append(left[rnd.choice([t for t in left if left[t]])].pop(0))
            other = tuple(other)
            assert (other in near) == (lines(s) == lines(other))
    s = parse(FIGS["ex-far"]["schedule"])
    assert not conflicts(s) and orders(s) == ["12", "21"]
    d = FIGS["ex-blocked"]
    assert parse(d["to"][0]) not in reach(parse(d["schedule"]))
    d = FIGS["ex-items"]
    assert [parse(t) in reach(parse(d["schedule"])) for t in d["to"]] == [True, False]
    s = parse("r1(z) w1(z) r2(x) r3(y) w3(y) r2(y) w2(x) w2(y)")
    in_text("cse-2024-1-cs-36", s)
    pick("cse-2024-1-cs-36", {o: "".join(re.findall(r"T_(\d)", t)) in orders(s) for o, t in options("cse-2024-1-cs-36").items()})
    # 2020: the schedules are figures; their alternative texts give the order of the steps.
    alt = [parse(re.search(r"Order: (.*)", f["alt"])[1]) if "R1(" in f["alt"].split("Order:")[1] and "all of" not in f["alt"] else None for f in BANK["cse-2020-cs-37"]["figures"]]
    steps = lambda x: tuple(o for o in x if o[2])  # noqa: E731
    s, a, b, c, d = alt
    s = steps(s)
    wanted = {"A": steps(a), "B": serial(s, "12"), "C": steps(c), "D": serial(s, "21")}
    assert b is None and d is None
    near = reach(s)
    pick("cse-2020-cs-37", {o: x in near for o, x in wanted.items()})
    three = [tuple((a, b.lower(), c) for a, b, c in re.findall(r"(\d)([RW])([ABC])", part)) for part in re.findall(r"\(S\d\)([^\n]*)", BANK["it-2008-it-63"]["text"])[:3]]
    assert [len(x) for x in three] == [10, 10, 10]
    same = [three[j] in reach(three[i]) for i, j in ((0, 1), (0, 2), (1, 2))]
    assert same == [True, False, False]
    key("it-2008-it-63", "D")


# ─────────────────────────────────────────────────── 4  conflict-serializability
def firsts(s, a, b):
    """For two transactions: who comes first in the conflicts of each item."""
    out = {}
    for i, j in conflicts(s):
        if {s[i][0], s[j][0]} == {a, b}:
            out.setdefault(s[i][2], set()).add(s[i][0])
    return out


def split(s):
    """An item where a foreign write stands between two steps of one transaction, or a foreign read between two writes."""
    for x in {o[2] for o in s if o[2]}:
        on = [o for o in s if o[2] == x]
        for a, b, c in itertools.combinations(on, 3):
            if a[0] == c[0] != b[0] and (b[1] == "w" or a[1] == c[1] == "w"):
                return True
    return False


def printed_schedules(qid):
    """The schedules S1, S2, … of a question, read from its text."""
    text = BANK[qid]["text"].replace("[", "(").replace("]", ")").replace("$", "")
    return [parse(m) for m in re.findall(r"S_?\d\s*:\s*([^\n]+)", text)]


def table(qid, item):
    """A schedule printed as a table: one line for each step, one column for each transaction."""
    out = []
    for row in re.findall(r"^\|(.*)\|$", BANK[qid]["text"], re.M):
        cells = [c.strip() for c in row.split("|")]
        cells = cells[-3:] if qid == "cse-2003-cs-87" else cells[-2:] if qid == "cse-1999-a-31" else cells
        for t, c in enumerate(cells):
            m = re.match(item, c)
            if m:
                out.append((str(t + 1), m[1][0].lower(), m[2]))
    return tuple(out)


@proves("trick-two-first", "trick-sandwich", "ex-one-item", "ex-same-way", "ex-triangle", "cse-2025-2-cs-43", "cse-2021-1-cs-32", "cse-2014-1-cs-29", "cse-2014-3-cs-29",
        "cse-2009-cs-43", "cse-2007-cs-64", "it-2004-it-77", "cse-2003-cs-87", "cse-1999-a-31")
def serializable_or_not():
    """Two transactions: one name on all items is exactly the yes. A split item is a sure no; three may agree two by two and still run in a circle."""
    for s in some(300):
        if len(names(s)) == 2:
            assert bool(orders(s)) == (len(set().union(*firsts(s, "1", "2").values(), set())) <= 1)
        if split(s):
            assert not orders(s)
    figure = {f: parse(FIGS[f]["cases"][0]["schedule"]) for f in ("ex-one-item", "ex-same-way", "ex-triangle")}
    assert {f: orders(s) for f, s in figure.items()} == {"ex-one-item": [], "ex-same-way": ["21"], "ex-triangle": []}
    s = figure["ex-triangle"]
    assert not split(s) and all(len(set().union(*firsts(s, a, b).values())) == 1 for a, b in ("12", "13", "23"))
    assert split(figure["ex-one-item"])

    def schedule_of(t):
        return tuple(o for o in parse(re.sub(r"COMMIT\(T(\d)\)", r"c\1", t)) if o[2])
    given = {o: schedule_of(t) for o, t in options("cse-2025-2-cs-43").items()}
    pick("cse-2025-2-cs-43", {o: bool(orders(s)) for o, s in given.items()})
    assert [split(s) for s in given.values()] == [True, False, True, False]
    given = {o: parse(t) for o, t in options("cse-2014-1-cs-29").items()}
    pick("cse-2014-1-cs-29", {o: bool(orders(s)) for o, s in given.items()})
    assert [split(s) for s in given.values()] == [True, True, True, False]
    for qid, yes, answer in (("cse-2021-1-cs-32", [False, True], "B"), ("cse-2007-cs-64", [False, True], "C"), ("cse-2014-3-cs-29", [True, False], "A"), ("cse-2009-cs-43", [False, True, True, False], "B")):
        read = printed_schedules(qid)
        assert [bool(orders(s)) for s in read] == yes, qid
        key(qid, answer)
    assert orders(printed_schedules("cse-2014-3-cs-29")[0]) == ["231"] and split(printed_schedules("cse-2014-3-cs-29")[1])
    s = table("it-2004-it-77", r"(Read|Write)\((\w)\)")
    assert len(s) == 8 and split(s) and not orders(s) and not view_orders(s)
    key("it-2004-it-77", "D")
    s = table("cse-2003-cs-87", r"([RW])\((D\d)\)")
    assert len(s) == 13 and not orders(s) and firsts(s, "1", "2") == {"D1": {"1"}, "D2": {"2"}}
    key("cse-2003-cs-87", "D")
    s = table("cse-1999-a-31", r"(Read|Write) (\w)")
    assert len(s) == 8 and not orders(s) and not view_orders(s) and firsts(s, "1", "2") == {"A": {"1"}, "B": {"2"}}
    assert BANK["cse-1999-a-31"]["answer"] == ["D"]


@proves("trick-strike", "trick-start", "ex-chain", "ex-free", "ex-four", "cse-2022-cs-29", "cse-2016-2-cs-22", "cse-2010-cs-42")
def which_order():
    """Every equivalent order keeps each arrow, and starts with a transaction that no arrow enters."""
    for s in some(200):
        edges = {(s[i][0], s[j][0]) for i, j in conflicts(s)}
        free = set(names(s)) - {b for _, b in edges}
        good = orders(s)
        assert all(o.index(a) < o.index(b) for o in good for a, b in edges)
        assert not good or {o[0] for o in good} == free
        assert good == (["".join(o) for o in itertools.permutations(names(s)) if all(o.index(a) < o.index(b) for a, b in edges)])
    for fig, right in (("ex-chain", ["312"]), ("ex-free", ["123", "132", "312"]), ("ex-four", ["1243", "1423"])):
        assert orders(parse(FIGS[fig]["cases"][0]["schedule"])) == right, fig
    s = parse(BANK["cse-2022-cs-29"]["text"].split("S:")[1])
    assert len(s) == 8
    order = lambda t: "".join(re.findall(r"T_?(\d)", t))  # noqa: E731
    pick("cse-2022-cs-29", {o: order(t) in orders(s) for o, t in options("cse-2022-cs-29").items()})
    left = [o for o, t in options("cse-2022-cs-29").items() if order(t).index("3") < order(t).index("4") and order(t).index("1") < order(t).index("3")]
    assert left == ["A"]
    key("cse-2016-2-cs-22", "A")
    assert BANK["cse-2016-2-cs-22"]["options"][0]["t"] == "Topological order"
    s = table("cse-2010-cs-42", r"(Read|Write)\((\w)\)")
    assert len(s) == 8
    pick("cse-2010-cs-42", {o: order(t) in orders(s) for o, t in options("cse-2010-cs-42").items()})
    assert [o for o, t in options("cse-2010-cs-42").items() if order(t)[0] == "1"] == ["A"]


@proves("trick-ends", "ex-apart", "ex-writers", "ex-ends", "cse-2012-cs-27")
def every_mix():
    """When both first steps conflict with the other last step, only the two serial runs are right."""
    seen = 0
    for _ in range(400):
        a, b = (tuple((t, rnd.choice("rw"), rnd.choice("XY")) for _ in range(rnd.randint(1, 3))) for t in "12")
        if conflict(a[0], b[-1]) and conflict(b[0], a[-1]):
            seen += 1
            assert all(is_serial(m) for m in mixes(a, b) if orders(m))
    assert seen > 30
    count = lambda a, b: (sum(bool(orders(m)) for m in mixes(parse(a), parse(b))), len(list(mixes(parse(a), parse(b)))))  # noqa: E731
    assert count(*FIGS["ex-apart"]["programs"]) == (6, 6) and count(*FIGS["ex-writers"]["programs"]) == (4, 6)
    assert count("r1(A) r1(B) w1(B)", "r2(B) w2(A)") == (2, 10)
    says("cse-2012-cs-27", "read (p);\n    read (q)", "read (q);\n    read (p)")
    a, b = parse("r1(P) r1(Q) w1(Q)"), parse("r2(Q) r2(P) w2(P)")
    assert not any(orders(m) for m in mixes(a, b) if not is_serial(m))
    key("cse-2012-cs-27", "B")


# ───────────────────────────────────────────────────────── 5  counting-schedules
def steps_of(t, n):
    """A program of n steps that conflict with nobody."""
    return tuple((t, "r", "X") for _ in range(n))


@proves("trick-places", "trick-minus-serial", "ex-two-two", "ex-not-serial", "ex-three-of-two")
def all_and_serial():
    """The formulas against a list of all mixes; the serial ones are counted one by one."""
    for a, b, c in itertools.product(range(1, 5), range(1, 4), range(0, 3)):
        programs = [steps_of(str(t + 1), n) for t, n in enumerate((a, b, c)) if n]
        found = list(mixes(*programs))
        assert len(found) == len(set(found)) == math.factorial(a + b + c) // (math.factorial(a) * math.factorial(b) * math.factorial(c))
        if a + b + c <= 6:
            assert sum(is_serial(m) for m in found) == math.factorial(len(programs))
    assert math.comb(8, 2) == 28
    lengths = {f: [len(parse(x)) for x in FIGS[f]["programs"]] for f in ("ex-two-two", "ex-not-serial")}
    assert lengths == {"ex-two-two": [4, 2], "ex-not-serial": [4, 3]} and math.comb(6, 2) == 15 and math.comb(7, 3) == 35
    assert math.factorial(6) // 8 - math.factorial(3) == 84


def one_way(a, b, order):
    """The mixes in which every conflict points from the first name to the second."""
    return sum(all(s[i][0] == order[0] for i, _ in conflicts(s)) for s in mixes(a, b))


@proves("trick-last-first", "trick-sort", "ex-late-item", "ex-corner", "ex-two-items", "cse-2017-2-cs-44")
def right_ways():
    """With a conflict, the two groups do not meet and together are the serializable ones."""
    for _ in range(80):
        a, b = (tuple((t, rnd.choice("rw"), rnd.choice("XYZ")) for _ in range(rnd.randint(1, 3))) for t in "12")
        good = sum(bool(orders(m)) for m in mixes(a, b))
        meets = any(conflict(x, y) for x in a for y in b)
        assert good == one_way(a, b, "12") + one_way(a, b, "21") if meets else good == math.comb(len(a) + len(b), len(a))
        if conflict(a[-1], b[0]):
            assert one_way(a, b, "12") == 1
    want = {"ex-late-item": (6, 3, 3), "ex-corner": (20, 1, 10), "ex-two-items": (70, 6, 6)}
    for fig, (n, x, y) in want.items():
        a, b = map(parse, FIGS[fig]["programs"])
        assert (math.comb(len(a) + len(b), len(a)), one_way(a, b, "12"), one_way(a, b, "21")) == (n, x, y), fig
        assert sum(bool(orders(m)) for m in mixes(a, b)) == x + y
    a, b = parse("r1(X) w1(X) r1(Y) w1(Y)"), parse("r2(Y) w2(Y) r2(Z) w2(Z)")
    printed = write(parse(BANK["cse-2017-2-cs-44"]["text"]))
    assert write(a) in printed and write(b) in printed
    assert (one_way(a, b, "12"), one_way(a, b, "21")) == (1, 53)
    assert [math.comb(1 + i, i) * math.comb(4 - i + 2, 2) for i in range(3)] == [15, 20, 18]
    key("cse-2017-2-cs-44", 54)


# ───────────────────────────────────────────────────────── 6  view-serializability
def same_view(s, o):
    (a, fa), (b, fb) = marks(s), marks(o)
    return sorted(a) == sorted(b) and fa == fb


def blind(s):
    """Writes of a transaction that has not read the item before."""
    return [i for i, (t, act, x) in enumerate(s) if act == "w" and (t, "r", x) not in s[:i]]


def looking_back(s):
    """(reader, item, writer or None): from each read back to the nearest write whose transaction has not aborted by then."""
    out = []
    for i, (t, act, x) in enumerate(s):
        if act == "r":
            out.append((t, x, next((o[0] for o in reversed(s[:i]) if o[1] == "w" and o[2] == x and at(s, o[0], "a") > i), None)))
    return out


@proves("trick-look-back", "trick-fix-ends", "ex-initial", "ex-last", "ex-two-mixes")
def the_view():
    """The nearest write gives the value; first reads and final writes strike orders, but a middle read can still spoil what is left."""
    wrong = 0
    for s in some(250):
        seen = [(t, x, None if m is None else m[0]) for ((t, _), x, m) in marks(s)[0]]
        assert sorted(looking_back(s), key=str) == sorted(seen, key=str)
        final = {x: m[0] for x, m in marks(s)[1].items()}
        first = [(t, x) for t, x, w in looking_back(s) if w is None]
        writers = {(o[0], o[2]) for o in s if o[1] == "w"}
        fits = ["".join(o) for o in itertools.permutations(names(s))
                if all(o.index(t) < o.index(w) for t, x in first for w, y in writers if y == x and w != t)
                and all(o.index(w) <= o.index(final[x]) for w, x in writers)]
        assert set(view_orders(s)) <= set(fits)
        wrong += set(fits) != set(view_orders(s))
    assert wrong
    assert looking_back(parse("w1(X) w2(X) a2 r3(X)"))[0] == ("3", "X", "1") and looking_back(parse("w1(X) w2(X) r3(X)"))[0][2] == "2"
    assert view_orders(parse(FIGS["ex-initial"]["cases"][0]["schedule"])) == ["12"]
    assert view_orders(parse(FIGS["ex-last"]["cases"][0]["schedule"])) == []
    a, b = parse("w1(X) r2(X) w2(Y) w1(Y) w3(Y)"), parse("w1(X) r2(X) w1(Y) w2(Y) w3(Y)")
    assert same_view(a, b) and b not in reach(a)


@proves("trick-blind", "trick-covered", "ex-no-blind", "ex-covered", "ex-late-read")
def the_gap():
    """Conflict lies inside view; without blind writes they are the same; two covered neighbours can be swapped."""
    kinds = set()
    for s in some(500, steps=3, items="XY"):
        c, v = orders(s), view_orders(s)
        assert set(c) <= set(v)
        if not blind(s):
            assert c == v
        elif not c:
            kinds.add(bool(v))
        for i, (a, b) in enumerate(zip(s, s[1:])):
            if a[1] == b[1] == "w" and a[2] == b[2] and a[0] != b[0]:
                later = [o for o in s[i + 2:] if o[2] == a[2]]
                swapped = s[:i] + (b, a) + s[i + 2:]
                assert same_view(s, swapped) == bool(later and later[0][1] == "w")
    assert kinds == {True, False}
    assert not view_orders(parse("r1(X) w2(X) w1(X)")) and is_serial(parse("r1(X) w1(X) w2(X) w3(X)"))
    for fig, right in (("ex-no-blind", []), ("ex-covered", ["213"]), ("ex-late-read", ["123"])):
        s = parse(FIGS[fig]["cases"][0]["schedule"])
        assert view_orders(s) == right and not orders(s), fig
    assert not blind(parse(FIGS["ex-no-blind"]["cases"][0]["schedule"]))
    # Swapping the covered pair of ex-covered leaves a schedule that swaps turn into T2, T1, T3.
    assert "213" in orders(parse("r2(X) w1(X) w2(Y) w1(Y) w3(X) w3(Y)"))


# ────────────────────────────────────────────────────────────── 7  recoverability
def with_ends(n=300):
    """Random schedules in which every transaction commits at some time after its last step."""
    for s in some(n, steps=3, items="XY"):
        out = list(s)
        for t in names(s):
            last = max(i for i, o in enumerate(out) if o[0] == t)
            out.insert(rnd.randint(last + 1, len(out)), (t, "c", ""))
        yield tuple(out)


def marked(s, t):
    """Who falls with t: from each write of a fallen one forward to the reads of the item, up to the next write of it."""
    red, todo = {t}, [t]
    while todo:
        now = todo.pop()
        for i, o in enumerate(s):
            if o[0] == now and o[1] == "w":
                for q in s[i + 1:]:
                    if q[2] == o[2] and q[1] == "w":
                        break
                    if q[2] == o[2] and q[1] == "r" and q[0] not in red:
                        red.add(q[0])
                        todo.append(q[0])
    return sorted(red - {t})


@proves("trick-who-read", "ex-only-read", "ex-overwritten", "ex-long-chain", "cse-2025-1-cs-5")
def who_falls():
    """The marks reach exactly those who read a value that depends on the failed one."""
    for s in some():
        assert all(marked(s, t) == fall(s, t) for t in names(s))
    assert fall(parse("r1(X) w1(Y) r2(X) r3(Y)"), "1") == ["3"]
    for fig, right in (("ex-only-read", {"1": []}), ("ex-overwritten", {"1": [], "2": ["3"]}), ("ex-long-chain", {"1": ["2", "3", "4"], "3": ["4"]})):
        s = parse(FIGS[fig]["schedule"])
        assert {t: fall(s, t) for t in right} == right, fig
    s = tuple(o for o in parse(BANK["cse-2025-1-cs-5"]["text"].split("$$")[1]) if o[2])
    assert write(s).lower() == "r1(x) w1(y) r2(x) r2(y) r3(y)" and fall(s, "1") == ["2", "3"]
    key("cse-2025-1-cs-5", "C")


@proves("trick-strict-first", "trick-three-places", "ex-no-reader", "ex-circle-strict", "ex-order-only", "cse-2021-2-cs-32", "cse-2016-2-cs-51", "cse-2014-2-cs-29")
def the_classes():
    """Strict in cascadeless in recoverable; the place of the writer's commit decides; serializable is another question."""
    seen = set()
    for s in with_ends():
        k = recoverable(s), cascadeless(s), strict(s)
        seen.add((*k, bool(orders(s))))
        assert k[0] >= k[1] >= k[2]
        places = []
        for i, r, w in reads_from(s):
            places.append(0 if at(s, w, "c") < i else 1 if at(s, w, "c") < at(s, r, "c") else 2)
        assert (max(places, default=0) == 0) == k[1] and (max(places, default=0) <= 1) == k[0]
    assert len(seen) == 8  # each of the four classes, with and without a circle
    case = lambda f: parse(FIGS[f]["cases"][0]["schedule"])  # noqa: E731
    assert strict(case("ex-no-reader")) and strict(case("ex-circle-strict")) and not orders(case("ex-circle-strict"))
    assert orders(case("ex-order-only")) == ["12"] and not recoverable(case("ex-order-only"))
    assert strict(parse("w3(X) c3 w1(X) c1 r4(X)"))
    s = parse(BANK["cse-2021-2-cs-32"]["text"].split("$$")[1])
    assert len(s) == 9 and orders(s) == ["123"] and not recoverable((*s, ("3", "c", ""), ("2", "c", ""), ("1", "c", "")))
    key("cse-2021-2-cs-32", "B")
    s = parse(BANK["cse-2016-2-cs-51"]["text"].split("$")[5])
    assert len(s) == 8 and recoverable(s) and cascadeless(s) and not strict(s)
    key("cse-2016-2-cs-51", "C")
    rows = [[c.strip() for c in r.split("|")] for r in re.findall(r"^\|(.*)\|$", BANK["cse-2014-2-cs-29"]["text"], re.M)][2:]
    s = []
    for row in rows:
        t, c = next((i, c) for i, c in enumerate(row, 1) if c)
        s.append((str(t), "c", "") if c == "Commit" else (str(t), c[0].lower(), re.search(r"\((\w)\)", c)[1]))
    s = tuple(s)
    assert len(s) == 11 and orders(s) == ["2314"] and recoverable(s) and strict(s)
    key("cse-2014-2-cs-29", "C")


@proves("trick-too-late", "ex-in-time", "ex-second-hand", "ex-commit-orders", "cse-2015-3-cs-29", "cse-2003-cs-29")
def too_late():
    """A schedule is not recoverable exactly when some reader commits before the writer it has read from."""
    for s in with_ends():
        signs = any(at(s, r, "c") < at(s, w, "c") for _, r, w in reads_from(s))
        assert signs == (not recoverable(s))
    s = parse(FIGS["ex-in-time"]["schedule"])
    assert fall(s, "1") == ["2"] and all(o[1] != "c" for o in s)
    s = parse(FIGS["ex-second-hand"]["schedule"])
    assert fall(s, "1") == ["2", "3"] and at(s, "3", "c") < 10**6 and not [1 for _, r, w in reads_from(s) if (r, w) == ("3", "1")]
    s = parse("w1(X) w3(Y) r2(X) r2(Y)")
    assert ["".join(o) for o in itertools.permutations("123") if recoverable((*s, *((t, "c", "") for t in o)))] == ["132", "312"]
    rows = [[c.strip() for c in r.split("|")] for r in re.findall(r"^\|(.*)\|$", BANK["cse-2015-3-cs-29"]["text"], re.M)][2:]
    s = []
    for _, *row in rows:
        t, c = next((i, c) for i, c in enumerate(row, 1) if c)
        s.append((str(t), "c", "") if c == "commit" else (str(t), c[0], re.search(r"\((\w)\)", c)[1]))
    s = tuple(s)
    assert len(s) == 9 and at(s, "2", "c") == 7 and fall(s, "1") == ["2"] and not recoverable((*s, ("1", "c", "")))
    key("cse-2015-3-cs-29", "B")
    text = {o: t for o, t in options("cse-2003-cs-29").items()}
    pick("cse-2003-cs-29", {o: "reads a data item after it is written by an uncommitted" in t for o, t in text.items()})


if __name__ == "__main__":
    finish("12-transactions")
