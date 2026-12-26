"""Chapter 12: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import random

from _figs12 import FIGS
from _lib_run import run, serial_ends
from _tricks import finish, proves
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


if __name__ == "__main__":
    finish("12-transactions")
