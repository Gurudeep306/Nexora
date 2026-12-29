#!/usr/bin/env python3
"""OS Chapter 3, Lesson 5 (precedence graphs, fork/join, parbegin/parend):
every number in the lesson, its practice answers and every embedded PYQ key
re-derived with oslib_c3_05, the three POSIX programs compiled with gcc and
run, and the lesson's scenes current (_viz_ch3_l05.py).

    python3 scripts/gate-notes/run_checks.py os     # runs this among the others
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import CONTENT  # noqa: E402
from oslib_c3_05 import (  # noqa: E402
    parbegin_edges, cobegin_sem_edges, forkjoin_edges, transitive_reduction,
    all_topo_orders, count_topo_orders, explore_dag, explore_precedence,
    sem_program_for_graph, run_precedence, bernstein_ok, is_series_parallel,
    C_PRECEDENCE_CHAIN, C_PRECEDENCE_DIAMOND, C_FORK_WAIT,
)
import _viz_ch3_l05 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (CONTENT / "03-synchronisation" / "05-precedence-graphs.md").read_text()
QUESTIONS = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}

# ── 1. The lesson's own numbers, re-derived ─────────────────────────────────
# diamond + tail from the intro scene
nodes, edges = parbegin_edges("S1; parbegin S2; S3 parend; S4; S5")
assert sorted(edges) == [("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4"), ("S4", "S5")]
assert count_topo_orders(["S1", "S2", "S3", "S4"],
                         {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")}) == 2  # ex-pg-small
# 1996 graph: 8 orders (ex-pg-count-orders)
assert count_topo_orders(["S1", "S2", "S3", "S4", "S5"],
                         {("S1", "S3"), ("S2", "S3"), ("S3", "S5"), ("S4", "S5")}) == 8
# outputs example: A,B,C prints with A→C -> 3 outputs
outs, _, _ = explore_dag({"A": ("print", "a"), "B": ("print", "b"), "C": ("print", "c")},
                         {("A", "C")}, {})
assert sorted(outs) == ["abc", "acb", "bac"]
# values examples
_, finals_c, _ = explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 1)}, set(), {"x": 0})
assert sorted(finals_c) == [(1,), (2,)]
_, finals_s, _ = explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 1)}, {("A", "B")}, {"x": 0})
assert finals_s == {(2,)}
_, finals12, _ = explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 2)}, set(), {"x": 0})
assert sorted(finals12) == [(1,), (2,), (3,)]                      # ex-pg-values2
# bernstein example
assert bernstein_ok({"x"}, {"y"}, {"z"}, {"w"}) is True
assert bernstein_ok({"x"}, {"y"}, {"x"}, {"x"}) is False
assert bernstein_ok({"z"}, {"w"}, {"x"}, {"x"}) is True
# semaphore-enforced diamond: exactly the 2 legal orders, no deadlock
d_outs, d_dead = explore_precedence(["S1", "S2", "S3", "S4"],
                                    {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")})
assert sorted(d_outs) == ["S1S2S3S4", "S1S3S2S4"] and not d_dead
sems, procs = sem_program_for_graph(["S1", "S2", "S3", "S4"],
                                    {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")})
assert len(sems) == 4 and all(v == 0 for v in sems.values())
st, steps = run_precedence(["S1", "S2", "S3", "S4"],
                           {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")},
                           ["S1", "S1", "S1", "S2", "S2", "S2", "S3", "S3", "S3", "S4", "S4", "S4"])
assert st["out"] == "S1S2S3S4"
# min-sem examples
assert len(transitive_reduction(["S1", "S2", "S3", "S4"],
          {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4"), ("S1", "S4")})) == 4  # ex-pg-min-sem
assert len(transitive_reduction(["S1", "S2", "S3", "S4"],
          {("S1", "S2"), ("S2", "S3"), ("S3", "S4")})) == 3
# series-parallel verdicts
assert is_series_parallel(["S1", "S2", "S3", "S4"],
                          {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")}) is True
assert is_series_parallel(["S1", "S2", "S3"], {("S1", "S2"), ("S2", "S3")}) is True
assert is_series_parallel(["S1", "S2", "S3"], {("S1", "S2"), ("S1", "S3")}) is True
assert is_series_parallel(["a", "b", "c", "d"], {("a", "b"), ("c", "b"), ("c", "d")}) is False

# ── 2. PYQ keys, re-derived ─────────────────────────────────────────────────
PYQS = ["cse-1991-a-1-xii", "cse-1992-b-12-a", "cse-1993-ii-c-22", "cse-1994-b-49-a",
        "cse-1994-b-49-b", "cse-1995-b-67", "cse-1996-b-69", "cse-1998-b-76-b"]
for pid in PYQS:
    assert f':::pyq{{id="{pid}"' in LESSON, pid

# 1991: parbegin alone iff series-parallel
assert "series" in QUESTIONS["cse-1991-a-1-xii"]["answer"].lower() and "parallel" in \
       QUESTIONS["cse-1991-a-1-xii"]["answer"].lower()

# 1992-b-12-a: parbegin program -> 11 edges (official key)
PROG_1992 = """S1
parbegin
    begin S2; S4 end;
    begin
    S3;
    parbegin
        S5;
        begin S6; S8 end
    parend
    end;
    S7
parend;
S9"""
_, e92 = parbegin_edges(PROG_1992)
want92 = {("S1", "S2"), ("S1", "S3"), ("S1", "S7"), ("S2", "S4"), ("S3", "S5"),
          ("S3", "S6"), ("S6", "S8"), ("S4", "S9"), ("S5", "S9"), ("S8", "S9"), ("S7", "S9")}
assert e92 == want92 and len(e92) == 11
for u, v in want92:
    assert f"{u}→{v}" in QUESTIONS["cse-1992-b-12-a"]["answer"]

# 1993-ii-c-22: 7 edges, one semaphore per edge
E93 = {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S2", "S5"), ("S3", "S5"),
       ("S6", "S4"), ("S6", "S5")}
assert len(transitive_reduction(["S1", "S2", "S3", "S4", "S5", "S6"], E93)) == 7
assert "7 edges" in QUESTIONS["cse-1993-ii-c-22"]["answer"]

# 1994-b-49-a/b: official edge list; TR = the parbegin answer of (b)
E94 = {("S1", "S3"), ("S2", "S3"), ("S3", "S4"), ("S3", "S6"), ("S2", "S4"),
       ("S4", "S5"), ("S4", "S6"), ("S5", "S6")}
tr94 = transitive_reduction(["S1", "S2", "S3", "S4", "S5", "S6"], E94)
assert tr94 == {("S1", "S3"), ("S2", "S3"), ("S3", "S4"), ("S4", "S5"), ("S5", "S6")}
_, e94b = parbegin_edges("parbegin S1; S2 parend; S3; S4; S5; S6")
assert e94b == tr94
assert "parbegin S1; S2 parend; S3; S4; S5; S6" in QUESTIONS["cse-1994-b-49-b"]["answer"]
# NOTE (errata): the loop back edge S5->S3 is not in the stored key; see _errata/os.md

# 1995-b-67: cobegin semaphores -> 11 edges (official key)
BRANCHES_1995 = [
    [("S", "S1"), ("V", "a"), ("V", "b")],
    [("P", "a"), ("S", "S2"), ("V", "c"), ("V", "d")],
    [("P", "c"), ("S", "S4"), ("V", "e")],
    [("P", "d"), ("S", "S5"), ("V", "f")],
    [("P", "e"), ("P", "f"), ("S", "S7"), ("V", "k")],
    [("P", "b"), ("S", "S3"), ("V", "g"), ("V", "h")],
    [("P", "g"), ("S", "S6"), ("V", "i")],
    [("P", "h"), ("P", "i"), ("S", "S8"), ("V", "j")],
    [("P", "j"), ("P", "k"), ("S", "S9")],
]
e95 = cobegin_sem_edges(BRANCHES_1995, {})
want95 = {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S2", "S5"), ("S4", "S7"),
          ("S5", "S7"), ("S3", "S6"), ("S3", "S8"), ("S6", "S8"), ("S7", "S9"), ("S8", "S9")}
assert e95 == want95 and len(e95) == 11

# 1996-b-69: fork/join -> 4 edges (official key), 32 schedules
CODE_1996 = [
    ("", ("set", "N", 2)), ("", ("set", "M", 2)),
    ("", ("fork", "L3")), ("", ("fork", "L4")), ("", ("stmt", "S1")),
    ("L1", ("join", "N")), ("", ("stmt", "S3")),
    ("L2", ("join", "M")), ("", ("stmt", "S5")), ("", ("goto", "next")),
    ("L3", ("stmt", "S2")), ("", ("goto", "L1")),
    ("L4", ("stmt", "S4")), ("", ("goto", "L2")),
    ("next", ("end",)),
]
stmts96, hb96, runs96 = forkjoin_edges(CODE_1996, {})
tr96 = transitive_reduction(stmts96, hb96)
want96 = {("S1", "S3"), ("S2", "S3"), ("S3", "S5"), ("S4", "S5")}
assert tr96 == want96 and len(runs96) == 32

# 1998-b-76-b: graph -> parbegin program; TR of stored edges = program's edges
E98 = {("S1", "S2"), ("S1", "S3"), ("S1", "S4"), ("S1", "S5"), ("S2", "S4"),
       ("S4", "S5"), ("S3", "S5")}
tr98 = transitive_reduction(["S1", "S2", "S3", "S4", "S5"], E98)
_, e98b = parbegin_edges("S1; parbegin S3; begin S2; S4 end parend; S5")
assert tr98 == e98b == {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S5"), ("S4", "S5")}
assert "parbegin S3; begin S2; S4 end parend; S5" in QUESTIONS["cse-1998-b-76-b"]["answer"]

# ── 3. Practice answers ─────────────────────────────────────────────────────
P = {q["id"]: q for q in json.loads((CONTENT / "03-synchronisation" / "practice.json").read_text())}
for q in P.values():
    if not q["id"].startswith("nx-os-03-05-"):
        continue
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]

_, eq = parbegin_edges("S1; parbegin begin S2; S3 end; S4 parend; S5")
assert P["nx-os-03-05-q01"]["answer"] == "D" and ("S2", "S5") not in eq
assert P["nx-os-03-05-q02"]["answer"] == len(eq) == 5
_, e3 = parbegin_edges("S1; parbegin S2; S3 parend; S4; S5")
assert e3 == {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4"), ("S4", "S5")}
assert P["nx-os-03-05-q03"]["answer"] == "A"
assert P["nx-os-03-05-q04"]["answer"] == count_topo_orders(
    ["S1", "S2", "S3", "S4", "S5"], {("S1", "S3"), ("S2", "S3"), ("S3", "S5"), ("S4", "S5")}) == 8
assert P["nx-os-03-05-q05"]["answer"] == "B"
CODE_MINI = [("", ("set", "N", 2)), ("", ("fork", "L2")), ("", ("stmt", "S1")),
             ("L1", ("join", "N")), ("", ("stmt", "S3")), ("", ("goto", "end")),
             ("L2", ("stmt", "S2")), ("", ("goto", "L1")), ("end", ("end",))]
sm, hm, _ = forkjoin_edges(CODE_MINI, {})
assert P["nx-os-03-05-q06"]["answer"] == len(transitive_reduction(sm, hm)) == 2
assert P["nx-os-03-05-q07"]["answer"] == "D" and not is_series_parallel(
    ["a", "b", "c", "d"], {("a", "b"), ("c", "b"), ("c", "d")})
assert P["nx-os-03-05-q08"]["answer"] == len(transitive_reduction(
    ["S1", "S2", "S3", "S4"],
    {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4"), ("S1", "S4")})) == 4
assert P["nx-os-03-05-q09"]["answer"] == "C"
outs10, _, _ = explore_dag({"A": ("print", "a"), "B": ("print", "b"), "C": ("print", "c"),
                            "D": ("print", "d")}, {("A", "C"), ("B", "C")}, {})
assert P["nx-os-03-05-q10"]["answer"] == len(outs10) == 8
_, f11, _ = explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 2)}, set(), {"x": 0})
assert P["nx-os-03-05-q11"]["answer"] == len(f11) == 3
assert P["nx-os-03-05-q12"]["answer"] == ["A", "C"]
assert P["nx-os-03-05-q13"]["answer"] == "C"
assert P["nx-os-03-05-q14"]["answer"] == len(tr98) == 5
assert P["nx-os-03-05-q15"]["answer"] == ["A", "B", "C"]

# ── 4. The POSIX programs: compiled with gcc and run ────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 3 and len(outputs) == 3
assert blocks[0] == C_PRECEDENCE_CHAIN and blocks[1] == C_PRECEDENCE_DIAMOND and blocks[2] == C_FORK_WAIT
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d, "p.c")
        exe = pathlib.Path(d, "p")
        src.write_text(blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe), str(src)], check=True)
        assert subprocess.run([str(exe)], check=True, capture_output=True, text=True,
                              timeout=30).stdout == outputs[0] == "123\n"
        src.write_text(blocks[1])
        subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe), str(src)], check=True)
        got = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
        assert got in ("1234\n", "1324\n"), got
        src.write_text(blocks[2])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        assert subprocess.run([str(exe)], check=True, capture_output=True, text=True,
                              timeout=30).stdout == outputs[2] == "child\nparent\n"
else:
    print("ch3_l05_precedence-graphs: gcc not found, POSIX programs not compiled")

# ── 5. Scenes are current ───────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(st["caption"]) <= 400 for st in spec["steps"]), name
    assert spec.get("narrow"), name
    assert len(name) <= 40 and name.startswith("os-precedence-graphs-"), name
assert len(viz.SCENES) >= 12
used = set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)

# ── 6. Lesson shape ─────────────────────────────────────────────────────────
assert len(re.findall(r"::::example\{#", LESSON)) >= 15
assert len(re.findall(r":::viz\{#", LESSON)) >= 12
assert set(re.findall(r':::pyq\{id="([^"]+)"', LESSON)) == set(PYQS)
assert len(re.findall(r":::practice\{id=\"nx-os-03-05-", LESSON)) >= 12
body = re.sub(r"^---.*?^---", "", LESSON, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9$\\']+|-", body))
assert words >= 6000, words
print(f"ch3_l05_precedence-graphs: ok ({words} body words, {len(viz.SCENES)} scenes, "
      f"{len(PYQS)} PYQs, 15 practice)")
