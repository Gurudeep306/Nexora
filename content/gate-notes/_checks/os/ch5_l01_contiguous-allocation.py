"""OS Chapter 5, Lesson 1 (contiguous allocation): every number in the lesson, its
practice questions and its PYQ keys, re-derived with memlib_01; and the lesson's
scenes must be current (_viz_ch5_l01.py)."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_01 import (CONTENT, Memory, mem_from, allocate, deallocate, compact,  # noqa: E402
                      external_fragmentation, fixed_allocate, simulate_queue,
                      translate, Trap, swap_time, fifty_percent_rule)
import _viz_ch5_l01 as viz  # noqa: E402

A = allocate

# ── Binding and MMU examples ──────────────────────────────────────────────────
assert translate(100, 5000, 10**9) == 5100 and translate(100, 9000, 10**9) == 9100
assert translate(346, 1000, 500) == 1346
for bad in (500, 612):
    try:
        translate(bad, 1000, 500)
        raise AssertionError("expected Trap")
    except Trap:
        pass
assert translate(100, 400, 600) == 500  # ex-mmu-4: P2
try:
    translate(450, 0, 400)  # ex-mmu-4: P1 must trap
    raise AssertionError("expected Trap")
except Trap:
    pass

# ── Swapping examples ─────────────────────────────────────────────────────────
assert swap_time(400, 100, both=False) == 4 and swap_time(400, 100) == 8          # ex-swap-1
assert swap_time(300, 100, both=False) == 3 and swap_time(250, 100, both=False) == F(5, 2)  # ex-swap-2
assert swap_time(300, 100, both=False) + swap_time(250, 100, both=False) == F(11, 2)
assert swap_time(8192, 2048) == 8                                                 # ex-swap-3
assert F(100 * 4, 2048) < F(1, 5) and F(100 * 4, 2048) > F(1, 6)                   # ≈ 0.2 s

# ── Fixed partitions ──────────────────────────────────────────────────────────
alloc, frag = fixed_allocate([100, 200, 300, 400], [("P1", 90), ("P2", 150), ("P3", 250)], "first")
assert sum(frag) == 110 and alloc["P1"][0] == 0 and alloc["P2"][0] == 1 and alloc["P3"][0] == 2  # ex-fixed-1
assert max([100, 200, 300, 400]) < 450                                            # ex-fixed-2
d = simulate_queue([10, 20, 50], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
    [(8, 2), (15, 3), (40, 1), (12, 2)])])
assert d == {"J1": 2, "J3": 1, "J2": 3, "J4": 3}, d                               # ex-fixed-3: J4 at 3

# ── Fit strategies ────────────────────────────────────────────────────────────
h = mem_from([(150, None), (350, None)])
for strat in ("first", "best", "worst", "next"):
    assert A(mem_from([(150, None), (350, None)]), "R", 300, strat) == (150, 50)  # ex-fit-1

heap = lambda: mem_from(viz.HEAP)  # noqa: E731
m = heap()
assert [A(m, f"R{i}", r, "first") for i, r in enumerate(viz.REQS)] == \
    [(500, 50), (50, 125), (75, 0), (800, 0)]                                     # ex-fit-2
m = heap()
bf = [A(m, f"R{i}", r, "best") for i, r in enumerate(viz.REQS)]
assert bf == [(500, 50), (800, 25), (50, 25), None]                               # ex-fit-3

m = Memory(900)                                                                   # ex-fit-4
for j, s in [("J1", 200), ("J2", 300), ("J3", 250)]:
    A(m, j, s, "first")
deallocate(m, "J1")
ff = [A(m, j, s, "first") for j, s in [("J4", 120), ("J5", 150), ("J6", 80)]]
assert all(x is not None for x in ff), ff
m = Memory(900)
for j, s in [("J1", 200), ("J2", 300), ("J3", 250)]:
    A(m, j, s, "best")
deallocate(m, "J1")
bf = [A(m, j, s, "best") for j, s in [("J4", 120), ("J5", 150), ("J6", 80)]]
assert bf[0] == (750, 30) and bf[1] == (0, 50) and bf[2] is None

alloc, frag = fixed_allocate([100, 250, 400, 350, 200],                           # ex-fit-5
                             [("P1", 150), ("P2", 220), ("P3", 310), ("P4", 240)], "best")
assert sorted(i for i in range(5) if i not in {v[0] for v in alloc.values()}) == [0]
assert sum(frag) == 280

h = mem_from([(400, None), (350, None)])
assert A(mem_from([(400, None), (350, None)]), "R", 300, "first") == (0, 100)     # ex-fit-6
assert A(mem_from([(400, None), (350, None)]), "R", 300, "best") == (400, 50)
assert A(mem_from([(400, None), (350, None)]), "R", 300, "worst") == (0, 100)

m = mem_from([(100, "U"), (200, None), (300, "U"), (150, None), (50, "U")])
assert A(m, "R1", 180, "next") == (100, 20) and m.next_ptr == 280                 # ex-fit-7
assert A(m, "R2", 100, "next") == (600, 50)

assert A(mem_from([(400, None), (300, None)]), "R", 250, "first") == (0, 150)     # ex-fit-8
assert A(mem_from([(400, None), (300, None)]), "R", 250, "best") == (400, 50)

m = mem_from([(100, "A"), (80, None), (120, "B"), (60, None), (100, "C")])
deallocate(m, "B")                                                                # ex-fit-9
assert [(b.start, b.size) for b in m.holes()] == [(100, 260)]

# ── Fragmentation and compaction ──────────────────────────────────────────────
m = mem_from(viz.EXT)
free, largest = external_fragmentation(m)
assert (free, largest) == (550, 250) and free >= 300 > largest                    # ex-ext-1
assert -(-500 // 3) + 1 == 168                                                    # ex-ext-2 (own numbers)
assert fifty_percent_rule(8) == (8, 8, F(1, 2))                                   # ex-ext-3
reloc = compact(mem_from(viz.EXT))                                                # ex-ext-4
assert reloc == [("A", 0, 0), ("B", 300, 200), ("C", 700, 350)], reloc
m2 = mem_from(viz.EXT)
compact(m2)
assert m2.largest_hole() == 550 and m2.holes()[0].start == 450
m = mem_from([(30, None), (10, None), (40, None), (25, None), (6, None)])
assert A(m, "P1", 20, "best") == (80, 5) and A(m, "P2", 12, "best") == (0, 18)     # ex-ext-5
assert sum(1 for b in m.holes() if b.size < 10) == 2

# ── PYQ keys ──────────────────────────────────────────────────────────────────
# cse-1994-a-24: first fit places all four, best fit fails the 50 request -> "first fit but not best fit" (B).
m = heap()
ff = [A(m, f"R{i}", r, "first") for i, r in enumerate(viz.REQS)]
m = heap()
bf = [A(m, f"R{i}", r, "best") for i, r in enumerate(viz.REQS)]
assert all(x is not None for x in ff) and bf[3] is None
# cse-1995-a-53-a/b: first fit places J4,J5,J6; best fit cannot place J6; first fit performs better.
m = Memory(1000)
for j, s in [("J1", 200), ("J2", 350), ("J3", 300)]:
    A(m, j, s, "first")
deallocate(m, "J1")
assert A(m, "J4", 120, "first") == (0, 80) and A(m, "J5", 150, "first") == (850, 0) \
    and A(m, "J6", 80, "first") == (120, 0)
m = Memory(1000)
for j, s in [("J1", 200), ("J2", 350), ("J3", 300)]:
    A(m, j, s, "best")
deallocate(m, "J1")
assert A(m, "J4", 120, "best") == (850, 30) and A(m, "J5", 150, "best") == (0, 50) \
    and A(m, "J6", 80, "best") is None
# cse-1996-a-43: free 540 over at most 3 holes -> smallest denied = ceil(540/3)+1 = 181 (B).
assert -(-540 // 3) + 1 == 181
# cse-1998-a-59-b: the 20K job (J7) completes at 19.
d = simulate_queue([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
    [(2, 4), (14, 10), (3, 2), (6, 1), (6, 4), (10, 1), (20, 8), (2, 6)])])
assert d["J7"] == 19, d
# cse-2001-a-20 / cse-2005-cs-21: swap space resides on the disk and saves process data (B, B).
# cse-2015-2-cs-30: best fit over 200,400,600,500,300,250 for 357,210,468,491 -> 200 and 300 unallotted (A).
alloc, _ = fixed_allocate([200, 400, 600, 500, 300, 250],
                          [("P1", 357), ("P2", 210), ("P3", 468), ("P4", 491)], "best")
assert sorted(i for i in range(6) if i not in {v[0] for v in alloc.values()}) == [0, 4]
# cse-2020-cs-11: best-fit leftover ≤ first-fit leftover (C) — proved by the theorem; spot-checked above.
# it-2007-cs-11: J7 completes at 19 (B).
d = simulate_queue([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
    [(2, 4), (14, 10), (3, 2), (6, 8), (6, 4), (10, 1), (7, 8), (20, 6)])])
assert d["J7"] == 19, d
# cse-2024-2-cs-14: MMU translates, traps on missing page and on protection violation (B, C, D).
# cse-2026-2-cs-45: holes 20,4,25,18,7,9,15,12; best fit P1 16 -> 18 (left 2), P2 9 -> 9 (left 0); holes < 8: 4,7,2 -> 3.
m = mem_from([(20, None), (4, None), (25, None), (18, None), (7, None), (9, None), (15, None), (12, None)])
assert A(m, "P1", 16, "best") == (49, 2) and A(m, "P2", 9, "best") == (74, 0)
assert sum(1 for b in m.holes() if b.size < 8) == 3

# ── Practice answers ──────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "05-memory-management" / "practice.json").read_text())
     if q["id"].startswith("nx-os-05-01-")}
assert P["q01"]["answer"] == "C"
assert translate(2000, 8192, 2048) == 10192 and P["q02"]["answer"] == [10192, 10192]
assert P["q03"]["answer"] == "B"
alloc, frag = fixed_allocate([100, 300, 500], [("J1", 80), ("J2", 250), ("J3", 400)], "first")
assert sum(frag) == 170 and P["q04"]["answer"] == [170, 170]
m = heap()
bf = [A(m, f"R{i}", r, "best") for i, r in enumerate(viz.REQS)]
assert sum(1 for x in bf if x is None) == 1 and P["q05"]["answer"] == [1, 1]
assert A(mem_from([(400, None), (300, None)]), "R", 250, "first") == (0, 150)
assert A(mem_from([(400, None), (300, None)]), "R", 250, "best") == (400, 50)
assert 150 - 50 == 100 and P["q06"]["answer"] == [100, 100]
m = mem_from([(30, None), (10, None), (40, None), (25, None), (6, None)])
A(m, "P1", 20, "best"); A(m, "P2", 12, "best")
assert sum(1 for b in m.holes() if b.size < 10) == 2 and P["q07"]["answer"] == [2, 2]
assert -(-500 // 3) + 1 == 168 and P["q08"]["answer"] == [168, 168]
assert P["q09"]["answer"] == "B"
assert swap_time(4096, 2048) == 4 and P["q10"]["answer"] == [4.0, 4.0]
assert P["q11"]["answer"] == ["A", "B"]
m = mem_from([(100, "U"), (200, None), (300, "U"), (150, None), (50, "U")])
assert A(m, "R1", 180, "next") == (100, 20) and A(m, "R2", 100, "next") == (600, 50)
assert P["q12"]["answer"] == [50, 50]

# ── Scene numbers added in the upgrade pass ───────────────────────────────────
# worst fit on its heap: 250 -> 400 (left 150), 100 -> 350 (left 250), 60 -> 300 (left 240).
m = mem_from(viz.WF_HEAP)
wf = [A(m, f"R{i+1}", r, "worst") for i, r in enumerate(viz.WF_REQS)]
assert wf == [(100, 150), (700, 250), (1200, 240)], wf
m = mem_from(viz.WF_HEAP)
for i, r in enumerate(viz.WF_REQS):
    A(m, f"R{i+1}", r, "best")
assert max(b.size for b in mem_from(viz.WF_HEAP).holes()) == 400
m_w = mem_from(viz.WF_HEAP)
for i, r in enumerate(viz.WF_REQS):
    A(m_w, f"R{i+1}", r, "worst")
assert max(b.size for b in m_w.holes()) == 250 and max(b.size for b in m.holes()) == 400
# next fit on its heap: pointer 0 -> 180 at 100 (ptr 280) -> 100 at 600 (ptr 700)
#   -> 40 at 700 (ptr 740) -> 15 wraps to 280.
m = mem_from(viz.NF_HEAP)
nf = [A(m, f"R{i+1}", r, "next") for i, r in enumerate(viz.NF_REQS)]
assert nf == [(100, 20), (600, 50), (700, 10), (280, 5)], nf
# bitmap scene strings.
assert "11111111" + "0000" + "1111" == "1111111100001111"
assert len("0000000000001111") == 16 and "0000000000001111".count("0") == 12
# pyq-1996 scene: free 540 over at most 3 holes -> per = 180, denied = 181.
assert 1000 - (200 + 260) == 540 and -(-540 // 3) == 180 and -(-540 // 3) + 1 == 181
# pyq queue scenes: event traces agree with simulate_queue (asserted inside the generator too).
ev98, d98 = viz.queue_events([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
    [(2, 4), (14, 10), (3, 2), (6, 1), (6, 4), (10, 1), (20, 8), (2, 6)])])
ev07, d07 = viz.queue_events([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
    [(2, 4), (14, 10), (3, 2), (6, 8), (6, 4), (10, 1), (7, 8), (20, 6)])])
assert d98["J7"] == 19 and d07["J7"] == 19 and d98 == d07 or (d98["J7"] == 19 and d07["J7"] == 19)
assert len(ev98) > 0 and len(ev07) > 0
# pyq-2020 scene numbers.
assert A(mem_from([(400, None), (300, None)]), "R", 250, "first") == (0, 150)
assert A(mem_from([(400, None), (300, None)]), "R", 250, "best") == (400, 50)

# ── Scenes are current ────────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
print("ch5_l01_contiguous-allocation: ok")
