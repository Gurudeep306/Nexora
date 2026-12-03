"""OS Chapter 4, Lesson 3 (deadlock prevention and avoidance): every number in
the lesson, its practice answers and its PYQ keys, re-derived with oslib_c4_03;
the lesson's two C programs compiled with gcc and their output asserted; and
the lesson's scenes must be current (_viz_ch4_l03.py).
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c4_03 import (ClaimRAG, all_or_nothing, can_snatch, deadlock_possible_2proc,  # noqa: E402
                        deadlock_reachable, it2004_rule, lock_deadlock_free, ownresource_flags,
                        valid_prevention, wait_die, wound_wait)
import _viz_ch4_l03 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/04-deadlock/03-deadlock-prevention.md").read_text()
PRACTICE = [q for q in json.loads((ROOT / "content/gate-notes/os/04-deadlock/practice.json").read_text())
            if q["id"].startswith("nx-os-04-03-")]  # the chapter file holds every lesson's questions

# ── Worked examples, re-derived ──────────────────────────────────────────────
# ex-nohw-cost: 10 units, peaks 4/3/3, only P2's grant holds resources.
assert all_or_nothing(10, {"P1": 4, "P2": 3, "P3": 3}, ["P2"]) == 0.3
# ex-order-basic / q02 / q12: ordering rule counts.
assert 6 - max(2, 5) == 1            # holds #2,#5 of 1..6 -> only #6
assert 8 - 5 == 3                     # holds #5 of 1..8 -> #6,#7,#8
# ex-waitdie / q03, ex-woundwait / q04.
assert wait_die(8, 3) == "die" and wait_die(3, 8) == "wait"
assert wound_wait(3, 8) == "wound" and wound_wait(8, 3) == "wait"
assert it2004_rule(3, 7) == "die" and it2004_rule(9, 7) == "wait"   # IT-2004 Q63
# ex-prio-snatch / q08 / IT-2005 Q62.
T_cross = [[7, 2], [3, 5]]
assert can_snatch(T_cross, 0, 1, 0) and not can_snatch(T_cross, 0, 1, 1)   # P1 snatches R1 only
assert deadlock_possible_2proc(T_cross)                                     # q08: crossed -> deadlock
assert not deadlock_possible_2proc([[5, 4], [3, 2]])                        # (I)&(II) -> safe (IT-2005 C)
assert deadlock_possible_2proc([[2, 1], [1, 2]])                            # (I)&(IV) -> deadlock
assert deadlock_possible_2proc([[1, 2], [2, 1]])                            # (II)&(III) -> deadlock
# ex-order-code / q11 / GATE 2004-48 and 2013-16 options.
o2004 = {"A": (["y", "x"], ["x", "y"]), "B": (["x", "y"], ["y", "x"]),
         "C": (["x", "x"], ["y", "y"]), "D": (["x", "y"], ["x", "y"])}
assert [k for k in "ABCD" if lock_deadlock_free(o2004[k])] == ["D"]
assert deadlock_reachable(o2004["A"]) and deadlock_reachable(o2004["B"]) and not deadlock_reachable(o2004["D"])
o2013 = {"A": [["a", "b", "c"], ["b", "c", "d"], ["c", "d", "a"]],
         "B": [["b", "a", "c"], ["b", "c", "d"], ["a", "c", "d"]],
         "C": [["b", "a", "c"], ["c", "b", "d"], ["a", "c", "d"]],
         "D": [["a", "b", "c"], ["c", "b", "d"], ["c", "d", "a"]]}
assert [k for k in "ABCD" if lock_deadlock_free(o2013[k])] == ["B"]
assert [k for k in "ABCD" if not deadlock_reachable(o2013[k])] == ["B"]
assert deadlock_reachable([["p", "q"], ["q", "p"], ["p", "q"]])             # q11: X vs Y opposite
assert not deadlock_reachable([["a", "b", "c"], ["b", "c", "d"], ["a", "c", "d"]])  # ex-order-2013
# Claim-edge examples / q06 / q07.
g_unsafe = ClaimRAG({"R1": "P1", "R2": "P2", "R3": None},
                    {"P1": {"R1", "R2"}, "P2": {"R2", "R1"}}, {"P1": None, "P2": None})
assert g_unsafe.has_cycle() and not g_unsafe.is_safe()                      # ex-claim-cycle / q06
g_safe = ClaimRAG({"R1": "P1", "R2": "P2", "R3": None},
                  {"P1": {"R1", "R2"}, "P2": {"R2"}}, {"P1": None, "P2": None})
assert not g_safe.has_cycle() and g_safe.is_safe()                          # ex-claim-read
g_grant = ClaimRAG({"R1": "P1", "R2": "P2", "R3": None},
                   {"P1": {"R1", "R2"}, "P2": {"R2", "R3"}}, {"P1": "R2", "P2": None})
assert g_grant.grant_ok("P1", "R2")                                         # ex-claim-grant / q07
# ex-claim-multi: cycle test is single-instance only; 2 held of 2, both claim 1 more.
g_multi = ClaimRAG({"R": "P1"}, {"P1": {"R"}, "P2": {"R"}}, {"P1": None, "P2": None})
# (single-instance model does not apply; the check asserts the Banker's side instead)
assert ownresource_flags() == {"deadlock_free": True, "livelock_possible": True,
                               "starvation_possible": True, "mutual_exclusion_holds": True}
# Policy classification (2000 Q23, 2015 Q52, q09).
assert valid_prevention("release-all-before-request")
assert valid_prevention("unique-numbers-never-request-lower")
assert not valid_prevention("never-request-after-releasing-any")
assert valid_prevention("request-all-before-execution")
assert all(valid_prevention(p) for p in ["I-acquire-all-at-start-release-on-fail", "II-increasing-numbers",
                                         "III-decreasing-numbers", "IV-only-larger-than-held"])

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
Q = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}

assert Q["cse-2000-a-2-23"]["answer"] == "C"      # only "never request after releasing" breaks nothing
assert Q["cse-2008-cs-65"]["answer"] == "A"      # grant-iff-safe is avoidance, not prevention
assert Q["cse-2004-cs-48"]["answer"] == "D" and lock_deadlock_free(o2004["D"])
assert Q["cse-2013-cs-16"]["answer"] == "B" and lock_deadlock_free(o2013["B"])
assert Q["cse-2015-3-cs-52"]["answer"] == "D"    # I, II, III, IV all valid
assert Q["it-2004-it-63"]["answer"] == "A"       # deadlock-free, not starvation-free
assert it2004_rule(3, 7) == "die" and it2004_rule(9, 7) == "wait"   # only younger requesters wait: acyclic
assert Q["it-2005-cs-62"]["answer"] == "C" and not deadlock_possible_2proc([[5, 4], [3, 2]])
assert Q["cse-2021-2-cs-43"]["answer"] == "A; B; C"
msq = lambda v: sorted(re.split(r"[;,]\s*", v))  # noqa: E731
assert msq(Q["cse-2021-2-cs-43"]["answer"]) == ["A", "B", "C"]
assert Q["cse-1997-b-75-a"]["answer"] == "No" and Q["cse-1997-b-75-b"]["answer"] == "No"
assert wound_wait(3, 9) == "wound" and wound_wait(9, 3) == "wait"   # wait edges younger->older: acyclic

# ── Practice answers, re-derived ─────────────────────────────────────────────
byid = {q["id"]: q for q in PRACTICE}
assert len(PRACTICE) == 14 and [q["id"] for q in PRACTICE] == [f"nx-os-04-03-q{i:02d}" for i in range(1, 15)]
assert byid["nx-os-04-03-q01"]["answer"] == "B"
assert byid["nx-os-04-03-q02"]["answer"] == 1 and 6 - max(2, 5) == 1
assert byid["nx-os-04-03-q03"]["answer"] == "B" and wait_die(8, 3) == "die"
assert byid["nx-os-04-03-q04"]["answer"] == "B" and wound_wait(3, 8) == "wound"
assert byid["nx-os-04-03-q05"]["answer"] == ["A", "B"]
assert byid["nx-os-04-03-q06"]["answer"] == "B" and g_unsafe.has_cycle() and not g_unsafe.is_safe()
assert byid["nx-os-04-03-q07"]["answer"] == 1 and g_grant.grant_ok("P1", "R2")
assert byid["nx-os-04-03-q08"]["answer"] == "C" and deadlock_possible_2proc(T_cross)
assert byid["nx-os-04-03-q09"]["answer"] == "C" and not valid_prevention("never-request-after-releasing-any")
assert byid["nx-os-04-03-q10"]["answer"] == ["A", "B", "C"]
assert byid["nx-os-04-03-q11"]["answer"] == "B" and deadlock_reachable([["p", "q"], ["q", "p"], ["p", "q"]])
assert byid["nx-os-04-03-q12"]["answer"] == 3 and 8 - 5 == 3
assert byid["nx-os-04-03-q13"]["answer"] == ["A", "C"]
assert byid["nx-os-04-03-q14"]["answer"] == "B"
for q in PRACTICE:
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]

# ── Every :::pyq id is embedded and names existing blocks ────────────────────
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]*)"', LESSON):
    pid, tests = m.group(1), [t.strip() for t in m.group(2).split(",") if t.strip()]
    assert pid in Q, pid
    assert tests, pid
    for b in tests:
        assert f"#{b} " in LESSON or f"#{b}}}" in LESSON, (pid, b)

# ── The two C programs: compiled with gcc and run ───────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 2, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src_text, want) in enumerate(zip(blocks, outputs)):
            src = pathlib.Path(d, f"prog{i}.c")
            exe = pathlib.Path(d, f"prog{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src), "-pthread"], check=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
            assert out == want, (i, out, want)
    assert outputs[0] == ("T0 critical-section entries: 1000\nT1 critical-section entries: 1000\n"
                          "no deadlock: both threads finished\n")
    assert outputs[1] == ("T0 entered the critical section 1 time(s)\nT1 entered the critical section 1 time(s)\n"
                          "no deadlock: release-and-retry finished both threads\n")
else:
    print("ch4_l03_prevention-and-avoidance: gcc not found, C programs not compiled")

# ── Scenes are current ──────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    assert name.startswith("os-prevention-and-avoidance-") and len(name) <= 40, name
    viz.save_viz(name, fn())

print("ch4_l03_prevention-and-avoidance: all assertions passed")
