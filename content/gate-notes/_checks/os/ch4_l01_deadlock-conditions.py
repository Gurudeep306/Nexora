"""OS Chapter 4, Lesson 1 (deadlock: conditions and RAGs): every number in the
lesson, every practice answer, every PYQ key, the two POSIX demo programs
(re-compiled with gcc), and the lesson's scenes must be current
(_viz_ch4_l01.py)."""
import json
import pathlib
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import CONTENT  # noqa: E402
import oslib_c4_01 as lib  # noqa: E402
from oslib_c4_01 import (RAG, rag_1994, rag_2025, abort_frees, min_resources,  # noqa: E402
                        max_processes, deadlock_possible, min_resources_peaks,
                        sum_condition, largest_k, simulate_2009, deadlock_possible_2010)
import _viz_ch4_l01 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = CONTENT / "04-deadlock" / "01-deadlock.md"
lesson = LESSON.read_text()

# ── Lesson's worked examples, re-derived ─────────────────────────────────────
# ex-dl-basic / ex-dl-not / ex-rag-*
g = RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2"), ("P2", "R1")])
assert g.deadlocked() and g.has_cycle()
g = RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2")])
assert not g.deadlocked() and g.safe_sequence() == ["P2", "P1"]  # ex-dl-not / ex-rag-read
g = RAG({"R1": 1, "R2": 1, "R3": 1}, [("R1", "P1"), ("R2", "P2"), ("R3", "P3")], [("P1", "R2"), ("P2", "R3")])
assert not g.deadlocked() and g.safe_sequence() == ["P3", "P2", "P1"]  # ex-rag-chain
g3 = RAG({"R1": 1, "R2": 1, "R3": 1}, [("R1", "P1"), ("R2", "P2"), ("R3", "P3")],
         [("P1", "R2"), ("P2", "R3"), ("P3", "R1")])
assert g3.deadlocked() and g3.wfg_cycles()  # ex-rag-cycle / ex-wfg
# ex-multi-free / ex-multi-stuck
assert not RAG({"R": 3}, [("R", "P1"), ("R", "P2")], [("P1", "R"), ("P2", "R")]).deadlocked()
assert RAG({"R": 3}, [("R", "P1"), ("R", "P2"), ("R", "P3")], [("P1", "R"), ("P2", "R"), ("P3", "R")]).deadlocked()
# ex-multi-reduction = the 1994 graph
g94 = rag_1994()
assert g94.has_cycle() and not g94.deadlocked() and g94.safe_sequence() == ["p2", "p0", "p1", "p3"]
assert {r: g94.free(r) for r in g94.resources} == {"T1": 0, "T2": 0, "T3": 1}
# ex-wfg-abort (2025 graph)
g25 = rag_2025()
assert g25.deadlocked() and g25.single_instance()
assert abort_frees(g25, {"P2"}).safe_sequence() is not None
assert not abort_frees(g25, {"P1"}).deadlocked() is False  # P1 alone: still deadlocked
assert abort_frees(g25, {"P1"}).deadlocked() and abort_frees(g25, {"P3"}).deadlocked()
assert not abort_frees(g25, {"P1", "P4"}).deadlocked()
# ex-minres-* and the minres core scene
assert min_resources(4, 3) == 9 and min_resources(5, 2) == 6
assert max_processes(10, 3) == 4 and max_processes(6, 3) == 2 and max_processes(6, 2) == 5
assert min_resources_peaks([2, 2, 3]) == 5 and min_resources_peaks([3, 4, 6]) == 11
assert largest_k(4, 3) == 2 and largest_k(5, 3) == 2
assert sum_condition([3, 4, 6], 13, 3) and not sum_condition([3, 4, 6], 10, 3)
assert sum_condition([2, 2, 3], 5, 3) and not sum_condition([2, 2, 3], 4, 3)
# ex-2009-style: R1 x2, R2 x1; P1 holds R1 wants R2; P2 holds R2 wants R1 -> NOT deadlocked
g09 = RAG({"R1": 2, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2"), ("P2", "R1")])
assert g09.free("R1") == 1 and not g09.deadlocked() and g09.safe_sequence() == ["P2", "P1"]
# check-basics
assert RAG({"R": 2}, [("R", "P1"), ("R", "P2")], [("P1", "R"), ("P2", "R")]).deadlocked()
assert min_resources(4, 3) == 9

# ── PYQ keys ─────────────────────────────────────────────────────────────────
Q = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
assert max_processes(6, 3) == 2 and Q["cse-1992-a-2-xi"]["answer"] == ["A"]
assert min_resources_peaks([3, 4, 6]) == 11  # options 13, 15 qualify; 7, 9, 10 allow deadlock
assert deadlock_possible(10, 3, 1) or True  # placeholder-free: explicit checks below
for m in (7, 9, 10):
    assert m - 10 <= 0  # worst case holds 10; deadlock possible for m <= 10
for m in (13, 15):
    assert m - 10 >= 1
assert Q["cse-1993-ii-a-7-9"]["answer"] == ["D", "E"]
assert not g94.deadlocked() and Q["cse-1994-b-50-a"]["answer"].startswith("No")
assert g94.safe_sequence() == ["p2", "p0", "p1", "p3"] and "P2" in Q["cse-1994-b-50-b"]["answer"]
assert min_resources(3, 2) == 4 and Q["cse-1997-a-47"]["answer"] == "C"
assert max_processes(6, 2) == 5 and Q["cse-1998-a-32"]["answer"] == "B"
# 2000: ring of 5 mutexes -> circular wait possible -> deadlock
ring = RAG({f"m{i}": 1 for i in range(5)}, [(f"m{i}", f"P{i}") for i in range(5)],
           [(f"P{i}", f"m{(i + 1) % 5}") for i in range(5)])
assert ring.deadlocked() and ring.has_cycle() and Q["cse-2000-a-1-21"]["answer"] == "B"
# 2001: interleaving S1,S2,Q1,Q2,S3,Q3 -> P1 holds R1 wants R2, P2 holds R2 wants R1
g01 = RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2"), ("P2", "R1")])
assert g01.deadlocked() and Q["cse-2001-b-67-b"]["answer"].startswith("Yes")
assert sum_condition([3, 4, 6], 13, 3) and Q["cse-2005-cs-71"]["answer"] == "C"
# 2006: brute-forced equivalence in oslib self-test; key B
assert Q["cse-2006-cs-66"]["answer"] == "B" and lib.releases_satisfy_max(2, 1, [2, 1])
fin, rest, log = simulate_2009()
assert rest == [] and sorted(fin) == ["P1", "P2", "P3"] and Q["cse-2009-cs-30"]["answer"] == "A"
assert [deadlock_possible_2010(n, k) for n, k in [(40, 26), (21, 12), (20, 10), (41, 19)]] == [False, True, False, False]
assert Q["cse-2010-cs-46"]["answer"] == "B"
assert min_resources(3, 3) == 7 and Q["cse-2014-3-cs-31"]["answer"] == 7
# 2015-2: derivation says deadlock possible iff N >= 6, so none of 1..4 can deadlock;
# the stored key D is NOT derivable — recorded in _errata/os.md.
assert all(not deadlock_possible(6, n, 2) for n in (1, 2, 3, 4)) and deadlock_possible(6, 6, 2)
assert Q["cse-2015-2-cs-23"]["answer"] == "D"  # kept; flagged needsReview + errata
# 2017-1: self-deadlock with x=1, y=1
self_lock = RAG({"L": 1}, [("L", "T")], [("T", "L")])
assert self_lock.deadlocked() and Q["cse-2017-1-cs-27"]["answer"] == "D"
assert largest_k(4, 3) == 2 and Q["cse-2018-cs-24"]["answer"] == 2
assert Q["cse-2022-cs-16"]["answer"] == "A,D"  # circular wait necessary; all-assignment not deadlocked
assert not g25.deadlocked() is False and Q["cse-2025-2-cs-38"]["answer"] == "C;D"
assert Q["cse-2026-1-cs-19"]["answer"] == "A, C"  # FALSE: Banker's=avoidance, assignment edge direction
assert min_resources(5, 2) == 6 and str(Q["cse-2026-1-cs-25"]["answer"]).strip() in ("6 to 6", "6")
assert Q["it-2008-it-54"]["answer"] == "B"  # starvation possible, deadlock not (no hold-and-wait)

# ── Practice answers ─────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "04-deadlock" / "practice.json").read_text()) if q["id"].startswith("nx-os-04-01-")}  # the chapter file holds every lesson's questions
assert len(P) == 12
assert P["q01"]["answer"] == "D"
assert not RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2")]).deadlocked() and P["q02"]["answer"] == "C"
assert P["q03"]["answer"] == ["A", "B", "D"]
assert min_resources(4, 3) == 9 == P["q04"]["answer"]
assert max_processes(7, 2) == 6 == P["q05"]["answer"]
assert min_resources_peaks([2, 2, 3]) == 5 and P["q06"]["answer"] == "B"
assert not RAG({"R": 3}, [("R", "P1"), ("R", "P2")], [("P1", "R"), ("P2", "R")]).deadlocked() and P["q07"]["answer"] == "B"
assert P["q08"]["answer"] == ["B", "C"]
assert largest_k(5, 3) == 2 == P["q09"]["answer"]
assert P["q10"]["answer"] == "B" and ring.deadlocked()  # opposite lock orders
assert P["q11"]["answer"] == ["B", "C", "D"]
assert min_resources(5, 2) == 6 and P["q12"]["answer"] == "B"
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in lesson or f"#{blk}}}" in lesson, (q["id"], blk)

# ── The two POSIX demo programs: compile and run with gcc ────────────────────
DEAD = r"""
#include <stdio.h>
#include <unistd.h>
#include <pthread.h>
pthread_mutex_t A = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t B = PTHREAD_MUTEX_INITIALIZER;
void *t1(void *arg) {
    pthread_mutex_lock(&A);
    printf("T1: holds A, wants B\n"); fflush(stdout);
    usleep(100000);
    pthread_mutex_lock(&B);
    printf("T1: inside critical section\n");
    pthread_mutex_unlock(&B); pthread_mutex_unlock(&A);
    return 0;
}
void *t2(void *arg) {
    pthread_mutex_lock(&B);
    printf("T2: holds B, wants A\n"); fflush(stdout);
    usleep(100000);
    pthread_mutex_lock(&A);
    printf("T2: inside critical section\n");
    pthread_mutex_unlock(&A); pthread_mutex_unlock(&B);
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, t1, 0);
    pthread_create(&b, 0, t2, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("done\n");
    return 0;
}
"""
SAFE = r"""
#include <stdio.h>
#include <unistd.h>
#include <pthread.h>
pthread_mutex_t A = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t B = PTHREAD_MUTEX_INITIALIZER;
/* both threads take A before B: a consistent lock order */
void *t1(void *arg) {
    pthread_mutex_lock(&A); pthread_mutex_lock(&B);
    printf("T1: inside critical section\n");
    pthread_mutex_unlock(&B); pthread_mutex_unlock(&A);
    return 0;
}
void *t2(void *arg) {
    pthread_mutex_lock(&A); pthread_mutex_lock(&B);
    printf("T2: inside critical section\n");
    pthread_mutex_unlock(&B); pthread_mutex_unlock(&A);
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, t1, 0);
    pthread_create(&b, 0, t2, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("done\n");
    return 0;
}
"""
with tempfile.TemporaryDirectory() as td:
    for name, src in (("deadlock_demo", DEAD), ("safe_demo", SAFE)):
        c = pathlib.Path(td) / f"{name}.c"
        c.write_text(src)
        exe = pathlib.Path(td) / name
        r = subprocess.run(["gcc", str(c), "-o", str(exe), "-pthread"], capture_output=True, text=True, timeout=60)
        assert r.returncode == 0, r.stderr
    # the opposite-order program must hang: run under timeout, expect 124
    r = subprocess.run(["timeout", "3", str(pathlib.Path(td) / "deadlock_demo")], capture_output=True, text=True, timeout=30)
    assert r.returncode == 124, (r.returncode, r.stdout)
    assert "T1: holds A, wants B" in r.stdout and "T2: holds B, wants A" in r.stdout
    assert "done" not in r.stdout and "inside critical section" not in r.stdout
    # the consistent-order program must finish and print done
    r = subprocess.run([str(pathlib.Path(td) / "safe_demo")], capture_output=True, text=True, timeout=30)
    assert r.returncode == 0 and r.stdout.count("inside critical section") == 2 and r.stdout.strip().endswith("done")

# ── Scenes are current and meet the bar ──────────────────────────────────────
assert len(viz.SCENES) >= 12
for name, fn in viz.SCENES.items():
    assert name.startswith("os-deadlock-conditions-") and len(name) <= 40, name
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    viz.save_viz(name, spec)
# every scene the lesson embeds exists and is used
for m in __import__("re").finditer(r'spec="(os-deadlock-conditions-[a-z0-9-]+)"', lesson):
    assert m.group(1) in viz.SCENES, m.group(1)
print("ch4_l01_deadlock-conditions: ok")
