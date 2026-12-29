"""Chapter 9: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import math
import random

from _figs09 import FIGS, FILE
from _lib_storage import Page, clock, faults, lay, look, pool, worst_halvings
from _tricks import finish, proves
from dbmslib import BANK, key

rnd = random.Random(9)


# ──────────────────────────────────────────────────────── 1  disks-and-pages
@proves("trick-half-turn", "ex-half-turn")
def half_a_turn():
    """The mean over all starting angles is half a turn; the worst case is a full one."""
    for rpm in (5400, 6000, 7200, 10000, 15000):
        turn = 60000 / rpm
        mean = sum(turn * (i + 0.5) / 1000 for i in range(1000)) / 1000
        assert math.isclose(mean, 30000 / rpm) and turn == 2 * (30000 / rpm)
    assert 30000 / 6000 == 5 == 30000 / FIGS["ex-half-turn"]["rpm"] and 30000 / 15000 == 2


@proves("trick-count-seeks", "ex-ten-blocks", "ex-ssd")
def seeks_first():
    """Scattered blocks cost their seeks; for very long runs the copying takes over."""
    assert round(100 * 13 / 1000, 1) == 1.3
    seek, copy = 13.17, 4096 / 100_000
    assert 10_000 * copy > 10 * seek  # 10,000 blocks in a row: mostly copying
    d = FIGS["ex-ten-blocks"]
    first, copy = d["seek"] + 30000 / d["rpm"], d["block"] / (d["rate"] * 1000)
    assert round(first + copy, 4) == 9.0512 and round(d["n"] * (first + copy), 1) == 90.5 and round(first + d["n"] * copy, 1) == 9.5
    row = 0.1 + 1000 * 4096 / 512_000
    assert round(row, 1) == 8.1 and round(100 / row) == 12
    # A hard disk with 9 ms for seek and wait, and 160 MB/s.
    assert round(1000 * (first + 4096 / 160_000) / (first + 1000 * 4096 / 160_000), -1) == 260


@proves("ex-track-rate")
def track_rate():
    """One track for each turn."""
    assert 500 * 7200 / 60 == 60_000


def smallest(largest, signed):
    return next(b for b in (1, 2, 4, 8) if largest <= 2 ** (8 * b - signed) - 1)


@proves("trick-ten-bits", "ex-age", "ex-six-digits", "ex-phone", "cse-1998-a-55")
def three_digits_ten_bits():
    """The rule of thumb gives the right size for every number of digits up to 18; zeros in front are lost."""
    for digits in range(1, 19):
        for signed in (0, 1):
            bits = math.ceil(digits * 10 / 3 + signed)
            assert next(b for b in (1, 2, 4, 8) if 8 * b >= bits) == smallest(10**digits - 1, signed), (digits, signed)
    assert str(int("0042")) == "42"
    for name, text, whole in (("ex-age", 2, 1), ("ex-six", 7, 4), ("ex-phone", 10, 8), ("values", 5, 2)):
        f = FIGS[name]
        assert f["digits"] + f["signed"] == text and smallest(10 ** f["digits"] - 1, f["signed"]) == whole
    assert round(300 / 7) == 43 and 2**32 - 1 == 4_294_967_295
    key("cse-1998-a-55", "C")
    assert "60%" in [o["t"] for o in BANK["cse-1998-a-55"]["options"] if o["l"] == "C"][0] and (5 - 2) / 5 == 0.6 and (4 - 2) / 4 == 0.5


# ────────────────────────────────────────────────────── 2  records-in-blocks
@proves("trick-two-roundings", "ex-exact", "ex-cut")
def two_divisions():
    """The two roundings agree with laying the records down one by one; so does the single one when records are cut."""
    for _ in range(300):
        n, r, b = rnd.randint(1, 2000), rnd.randint(5, 200), rnd.randint(200, 2000)
        assert lay(n, r, b) == math.ceil(n / (b // r)) and lay(n, r, b, True) == math.ceil(n * r / b)
    assert lay(1000, 300, 1000) == 334 and lay(1000, 300, 1000, True) == 300
    f = FIGS["ex-exact"]
    assert f["block"] % f["record"] == 0 and lay(f["n"], f["record"], f["block"]) == 9 and 70 - 8 * 8 == 6
    cut = [i for i in range(10) if (i * 300) // 1000 != ((i + 1) * 300 - 1) // 1000]
    assert len(cut) == 2


@proves("trick-head-first", "ex-delete-bit")
def heads_and_marks():
    """A head belongs to the block, a mark to the record."""
    assert (512 - 12) // 50 == 10
    page = Page(1000, 28, 0)
    n = 0
    while page.add(n, 120) is not None:
        n += 1
    assert n == 8 and math.ceil(9000 / n) == 1125


@proves("ex-waste")
def waste():
    """Empty bytes, block by block."""
    per = 2048 // 230
    assert per == 8 and lay(5000, 230, 2048) == 625 == 5000 / per and 625 * (2048 - per * 230) == 130_000


@proves("trick-free-piece", "trick-slot-stays", "ex-reuse", "ex-press")
def slots():
    """A record fits only in one piece; pressing never changes a slot number."""
    s = FIGS["slotted"]
    p = Page(s["size"], s["head"], s["slot"])
    for name, size in (("Asha", 70), ("Ravi", 60), ("Meera", 80)):
        p.add(name, size)
    p.drop(1)
    assert p.middle() == 62 and p.add("Imran", 90) is None
    p.press()
    assert p.slots == ["Asha", None, "Meera"] and p.middle() == 122 and p.add("Imran", 90) == 1
    q = Page(320, 24, 8)
    q.add("Asha", 60), q.add("Ravi", 60), q.drop(0)
    assert q.add("Divya", 50) == 0
    r = Page(320, 24, 8)
    for name in "ABCD":
        r.add(name, 60)
    r.drop(0), r.drop(2)
    assert r.middle() == 24 and r.add("E", 90) is None
    r.press()
    assert r.middle() == 144 and r.add("E", 90) == 0


@proves("ex-directory")
def fixed_or_slotted():
    """Both pages filled until nothing fits."""
    count = []
    for slot in (0, 4):
        p, n = Page(4096, 64, slot), 0
        while p.add(n, 96) is not None:
            n += 1
        count.append(n)
    assert count == [42, 40]


# ───────────────────────────────────────────────────── 3  file-organisations
@proves("trick-all-records", "ex-loose-hash", "cse-2024-2-cs-16")
def scans():
    """Dense blocks are read once each; pointers in a random order read a block for nearly every record."""
    n, per = 20_000, 20
    order = list(range(n))
    rnd.shuffle(order)
    jumps = 1 + sum(a // per != b // per for a, b in zip(order, order[1:]))
    assert n / per == 1000 and 0.99 * n < jumps <= n
    assert round(1200 / 0.8) == 1500
    dense = {"Sorted": True, "Heap": True, "Unclustered tree index": False, "Unclustered hash index": False}
    got = [o["l"] for o in BANK["cse-2024-2-cs-16"]["options"] if dense[o["t"]]]
    key("cse-2024-2-cs-16", ";".join(got))


@proves("trick-hash-equal", "ex-heap-range", "ex-hash-find", "ex-hash-range")
def equals_only():
    """A range of many keys meets every bucket; a range of few whole numbers does not."""
    lo, hi = FILE["range"]
    assert {k % 4 for k in range(lo, hi + 1)} == {0, 1, 2, 3} and FILE["find"] % 4 == 3
    assert sorted(k for k in FILE["keys"] if lo <= k <= hi) == [14, 17, 23, 29] and [k % 4 for k in (14, 17, 23, 29)] == [2, 1, 3, 1]
    assert len({k % 1000 for k in range(7, 10)}) == 3


@proves("trick-power-of-two", "ex-fifteen", "ex-missing", "ex-same-block")
def powers():
    """The exponent of the next power of 2 is the number of halvings, for every size."""
    for b in range(1, 5000):
        assert worst_halvings(b) == math.ceil(math.log2(b))
    assert 2**11 < 3000 <= 2**12
    d = FIGS["ex-fifteen"]
    file = [[(i * d["per"] + k + 1) * d["step"] for k in range(d["per"])] for i in range(d["blocks"])]
    assert look(file, 60) == ([8, 4, 6], True) and max(len(look(file, k)[0]) for k in range(160)) == 4
    d = FIGS["ex-missing"]
    file = [[(i * d["per"] + k + 1) * d["step"] for k in range(d["per"])] for i in range(d["blocks"])]
    read, there = look(file, 50)
    assert not there and [file[b - 1][0] for b in read] == [64, 28, 40, 52]
    # Halving records: how many different blocks are touched?
    most = 0
    for k in range(0, 20_000, 7):
        lo, hi, seen, looks = 0, 19_999, set(), 0
        while lo <= hi:
            m = (lo + hi) // 2
            seen.add(m // 20)
            looks += 1
            if m == k:
                break
            lo, hi = (m + 1, hi) if m < k else (lo, m - 1)
        most = max(most, len(seen))
        assert looks <= 15
    assert most in (10, 11)


@proves("trick-range-tail", "ex-range-sorted")
def tail():
    """Blocks that hold the range, one of them read by the search."""
    assert worst_halvings(1000) == 10 and 10 + 300 // 20 - 1 == 24 and 10 + 100 // 20 - 1 == 14


# ───────────────────────────────────────────────────────── 4  buffer-manager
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
    finish("09-storage")
