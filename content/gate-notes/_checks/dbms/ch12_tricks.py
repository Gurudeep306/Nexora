"""Chapter 12: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random

from _figs12 import FIGS
from _lib_run import run, serial_ends
from _lib_schedule import at, parse
from _tricks import finish, proves
from college import ROWS
from dbmslib import BANK, key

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
    assert trace[-1] == d["start"] == {"Stock": 8, "Orders": 40} and trace[-2] == {"Stock": 7, "Orders": 41}
    end, serial = ends(FIGS["ex-report"])
    assert end["S"] == 5000 and {s["S"] for s in serial.values()} == {6000}
    d = FIGS["ex-seat"]
    script = d["runs"][0]["script"]
    assert run(script, d["start"]) == {"Seats": 0} and all(s["Seats"] == -1 for s in serial_ends(script, d["start"]).values())
    d = FIGS["ex-lonely"]
    end = run(d["runs"][0]["script"], d["start"])
    assert end == {"A": 4000, "B": 1100} and sum(end.values()) == 5100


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


@proves("trick-middle", "ex-mark", "ex-price", "ex-skew")
def the_step_in_the_middle():
    """The pattern on one item gives the name; the sum of an old A and a new B shows no pattern and is still wrong."""
    names = {"w1(X) r2(X) a1 c2": "dirty read", "r1(X) w2(X) c2 r1(X)": "unrepeatable read", "r1(X) r2(X) w2(X) w1(X)": "lost update"}
    for text, name in names.items():
        assert patterns(parse(text)) == {name}
    d = FIGS["spot"]
    assert patterns(parse(d["script"])) == {"lost update"}
    for fig, name in (("ex-mark", {"dirty read"}), ("ex-price", {"unrepeatable read"}), ("ex-skew", set())):
        assert patterns(parse(FIGS[fig]["runs"][0]["script"])) == name, fig
    assert run(FIGS["ex-mark"]["runs"][0]["script"], {"Mark": 64}) == {"Mark": 64}
    end, serial = ends(FIGS["ex-skew"])
    assert end["S"] == 7000 and {s["S"] for s in serial.values()} == {6000}


@proves("trick-value-or-rows")
def rows_or_values():
    """The CS students of the college before and after Zoya joins; the rows that were there have not changed."""
    before = [s for s in ROWS["student"] if s[2] == "CS"]
    after = [s for s in (s if s[1] != "Zoya" else (*s[:2], "CS", *s[3:]) for s in ROWS["student"]) if s[2] == "CS"]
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


if __name__ == "__main__":
    finish("12-transactions")
