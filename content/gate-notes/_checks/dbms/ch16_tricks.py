"""Chapter 16: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import json
import os
import random

from _figs16 import FIGS
from _lib_storage import clock, faults, pool
from _tricks import finish, proves
from railway import rows

rnd = random.Random(16)
with open(os.path.join(os.path.dirname(__file__), "postgres.json"), encoding="utf-8") as f:
    PG = json.load(f)
PAID = rows("payment")


# ────────────────────────────────────────────────────────────────── 1  life-of-a-query
KNOWS = [("parser", {"grammar"}), ("analyzer", {"grammar", "names"}), ("planner", {"grammar", "names", "sizes"}), ("executor", {"grammar", "names", "sizes", "rows"})]


@proves("trick-needs")
def the_first_part_that_knows():
    """The first part that has what is needed finds the mistake; a value written in the text needs no row."""
    first = lambda need: next(part for part, has in KNOWS if need <= has)  # noqa: E731
    need = [{"grammar"}, {"names"}, {"rows"}]
    assert [first(n) for n in need] == [g["answer"] for g in FIGS["who"]["gaps"]] and first({"sizes"}) == "planner"
    part = {"42601": "parser", "42P01": "analyzer", "22012": "executor"}  # the class of the error that PostgreSQL gave for each
    assert [part[b["code"]] for b in PG["broken"]] == [g["answer"] for g in FIGS["who"]["gaps"]]
    assert min(r["seats_left"] for r in rows("run")) == 0
    assert first(set()) != "executor"  # 1 / 0


def read_until(data, test, wanted=1, sort=None):
    """Rows read until `wanted` rows came out, without and with a sort in the plan."""
    if sort:
        return len(data)
    got = 0
    for i, x in enumerate(data, 1):
        got += bool(test(x))
        if got == wanted:
            return i
    return len(data)


@proves("trick-last-row", "ex-first-row", "ex-blocking", "ex-limit")
def last_row():
    """The smallest value can move to the last row and change the first answer; a filter's first answer cannot change that way."""
    paid = [p["amount"] for p in PAID]
    assert min(paid[:-1]) != min(paid) and next(x for x in paid if x > 1000) == next(x for x in paid + [9999] if x > 1000)
    assert min(sorted(paid)) == sorted(paid)[0]  # sorted already: the first row is the answer
    assert read_until(PAID, lambda p: p["method"] == "Card") == 3 and len(PAID) == 13
    card = sorted((p for p in PAID if p["method"] == "Card"), key=lambda p: p["amount"])
    assert (card[0]["pnr"], card[0]["amount"], len(card)) == (4112, 540, 3) and read_until(PAID, None, sort="amount") == 13
    high = lambda p: p["amount"] > 1200  # noqa: E731
    assert [p["pay_id"] for p in PAID if high(p)][:2] == [3, 9] and read_until(PAID, high, 2) == 9 and read_until(PAID, high, 2, sort="amount") == 13


# ───────────────────────────────────────────────────────── 2  buffer-manager
@proves("trick-look-back", "ex-fifo")
def look_back():
    """LRU has a hit exactly when fewer than M different pages were asked for since; FIFO does not follow this."""
    differs = False
    for _ in range(400):
        pages, m = [rnd.choice("ABCDEF") for _ in range(20)], rnd.randint(2, 5)
        misses = 0
        for i, p in enumerate(pages):
            last = next((j for j in range(i - 1, -1, -1) if pages[j] == p), None)
            misses += last is None or len(set(pages[last + 1:i])) >= m
        assert faults(pages, m, "LRU") == misses
        differs |= faults(pages, m, "FIFO") != misses
    assert differs and faults("A B B C A".split(), 3, "LRU") == 3
    f = FIGS["ex-fifo"]["asks"].split()
    assert faults(f, 3, "FIFO") == 5 and faults(f, 3, "LRU") == 4


@proves("trick-writes-last", "ex-stuck")
def writes():
    """Dirty pages that leave are written; those that stay are not, until the end."""
    r, w, _ = pool(["change A", "change B", "change C", "read D", "read E", "read F", "read G", "read H"], 3)
    assert (r, w) == (8, 3) and r + w == 11
    assert pool(["change A", "read B"], 2)[1] == 0
    assert pool(["pin A", "pin B", "read C"], 2) == (2, 0, 1) and pool(["pin A", "pin B", "free A", "read C"], 2) == (3, 0, 0)


@proves("ex-clock")
def clock_hand():
    """All six are read."""
    assert clock(FIGS["ex-clock"]["asks"].split(), 3) == 6


@proves("ex-hit-rate")
def hit_rate():
    """Means over 1000 requests."""
    a, b = ((h * 0.0001 + (1000 - h) * 12) / 1000 for h in (950, 990))
    assert round(a, 2) == 0.6 and round(b, 2) == 0.12 and round(a / b) == 5 and 950 * 0.0001 < 0.1


@proves("trick-fits-or-not", "trick-loop-mru", "ex-loop-fits", "ex-loop-mru", "ex-nested")
def loops():
    """A circle that does not fit has no hit with LRU; back and forth it has some; MRU saves pages in a circle and loses with favourites."""
    assert faults(list(range(5)) * 10, 5, "LRU") == 5 and faults(list(range(5)) * 10, 4, "LRU") == 50
    back = [1, 2, 3, 4, 5, 4, 3, 2, 1]
    assert faults(back, 4, "LRU") < len(back)
    for n in range(3, 9):
        for m in range(2, n):
            assert faults(list(range(n)) * 5, m, "MRU") < faults(list(range(n)) * 5, m, "LRU")
    favourite = [x for i in range(20) for x in ("A", f"p{i}")]
    assert faults(favourite, 3, "MRU") > faults(favourite, 3, "LRU")
    assert faults(FIGS["ex-loop-fits"]["asks"].split(), 3, "LRU") == 3
    m = FIGS["ex-loop-mru"]["asks"].split()
    assert faults(m, 4, "MRU") == 6 and faults(m, 4, "LRU") == 10
    assert faults(list(range(10)) * 200, 10, "LRU") == 10 and faults(list(range(10)) * 200, 9, "LRU") == 2000


if __name__ == "__main__":
    finish("16-inside-postgresql")
