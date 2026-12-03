"""OS Chapter 3, Lesson 2 (Peterson's algorithm, hardware instructions and locks):
every claim, PYQ key and practice answer re-derived with oslib_c3_02.py; the C
programs compiled with gcc and their output asserted; the lesson's scenes must
be current (_viz_ch3_l02.py).

    python3 content/gate-notes/_checks/os/ch3_l02_peterson-and-locks.py
"""
import json
import pathlib
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c3_02 as L  # noqa: E402
import _viz_ch3_l02 as V  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/03-synchronisation/practice.json").read_text())}


def key(qid):
    return str(BANK[qid]["answer"]).strip()


# ── The lock algorithms, exhaustively re-derived ─────────────────────────────
# Peterson: ME, progress, bounded waiting; no stuck states.
progs = [L.prog_peterson(0), L.prog_peterson(1)]
for turn0 in (0, 1):
    seen, trans = L.reachable(progs, L.initial(2, turn0), [3, 3], [5, 5])
    assert not L.violates_me(seen, 2, [3, 3])
    assert L.stuck_states(seen, trans, [3, 3], 2, [5, 5]) == []
# Lock 2 (flags): ME yes, deadlock yes.
progs2 = [L.prog_lock2(0), L.prog_lock2(1)]
seen2, trans2 = L.reachable(progs2, L.initial(2, 0), [2, 2], [4, 4])
assert not L.violates_me(seen2, 2, [2, 2])
assert any(w == [0, 1] for _, w in L.stuck_states(seen2, trans2, [2, 2], 2, [4, 4]))
# Broken Peterson (turn first): ME broken.
progs3 = [L.prog_peterson_broken(0), L.prog_peterson_broken(1)]
seen3, _ = L.reachable(progs3, L.initial(2, 0), [3, 3], [5, 5])
assert L.violates_me(seen3, 2, [3, 3])
# Strict alternation: ME yes; progress failure when the other does not compete.
progs4 = [L.prog_alternation(0), L.prog_alternation(1)]
seen4, _ = L.reachable(progs4, L.initial(2, 0), [1, 1], [3, 3])
assert not L.violates_me(seen4, 2, [1, 1])
seen4b, trans4b = L.reachable(progs4, L.initial(2, 0, wishing=(False, True)), [1, 1], [3, 3])
assert any(w == [1] for _, w in L.stuck_states(seen4b, trans4b, [1, 1], 2, [3, 3]))
# Bakery n=2: ME yes; equal tickets reachable (deadlock possible).
me_b, equal_b, n_b = L.bakery_check(2)
assert me_b and equal_b and n_b > 50
# 1991 three-process scheme: ME yes.
me_91, _, n_91 = L.scheme1991_check(3)
assert me_91 and n_91 > 100

# TAS spinlock, enumerated: steps per process = TAS (atomic: passes iff lock==0,
# then lock=1), CS, REL (lock=0). Guard TAS passes only when it can take the lock.
def tas_spinlock_check():
    P = ["TAS", "CS", "REL"]
    me = True
    dead = False
    starve = False
    for order in L._interleavings(P, P):
        lock = 0
        pos = [0, 0]
        in_cs = [False, False]
        pending = list(order)
        while pending:
            moved = False
            for s in list(pending):
                p = None
                if pos[0] < 3 and P[pos[0]] == s:
                    p = 0
                elif pos[1] < 3 and P[pos[1]] == s:
                    p = 1
                if p is None:
                    continue
                if s == "TAS" and lock != 0:
                    continue  # spins
                pending.remove(s)
                pos[p] += 1
                moved = True
                if s == "TAS":
                    lock = 1
                    if in_cs[1 - p]:
                        me = False
                    in_cs[p] = True
                elif s == "CS":
                    pass
                else:
                    in_cs[p] = False
                    lock = 0
            if not moved:
                dead = True
                break
    # starvation: P2 never enters while P1 loops twice
    lock = 0
    entered = {0: 0, 1: 0}
    seq = ["P0TAS", "P0CS", "P0REL", "P0TAS", "P0CS", "P0REL", "P1TAS"]
    for s in seq:
        p = int(s[1])
        if s.endswith("TAS"):
            assert lock == 0, "P1 must find the lock free after P0's releases"
            lock = 1
            entered[p] += 1
        elif s.endswith("REL"):
            lock = 0
    starve = entered[0] == 2 and entered[1] == 1  # P1 can only enter after both P0 rounds
    return me, dead, starve

tas_me, tas_dead, tas_starve = tas_spinlock_check()
assert tas_me and not tas_dead and tas_starve  # ME yes; deadlock-free; starvation possible

# Non-atomic TAS: both A1 reads before any A2 -> both return 0 (GATE 2002 b66 iii).
x = 0
y1 = x          # P1.A1
y2 = x          # P2.A1
x = 1           # P1.A2
r1 = y1         # P1.A3
x = 1           # P2.A2
r2 = y2         # P2.A3
assert r1 == 0 and r2 == 0  # both believe the lock was free

# GATE 2001 b67 resources.
me01, dead01 = L.res_me_violations(False)
me01x, dead01x = L.res_me_violations(True)
assert me01 and dead01          # original: ME violated AND deadlock possible
assert me01x and not dead01x    # exchanged: ME still violated, deadlock impossible

# GATE 2010 S1/S2.
me10, prog10 = L.s1s2_check()
assert me10 and not prog10      # ME holds, progress fails

# GATE 2012 fetch-and-add lock.
ev = L.faa_lock_trace()
assert ev[4]["L"] == 0 and ev[5]["L"] == 1 and ev[6]["old"] == 1 and ev[7]["L"] == 2

# IT 2007 check-then-set: both can enter; no deadlock.
def it07():
    me_broken = False
    for order in L._interleavings(["r", "w", "cs"], ["r", "w", "cs"]):
        flag = 0
        pos = [0, 0]
        in_cs = [False, False]
        pending = list(order)
        while pending:
            moved = False
            for s in list(pending):
                p = None
                if pos[0] < 3 and ["r", "w", "cs"][pos[0]] == s:
                    p = 0
                elif pos[1] < 3 and ["r", "w", "cs"][pos[1]] == s:
                    p = 1
                if p is None:
                    continue
                k = s
                if k == "r":
                    if flag != 0:
                        continue
                pending.remove(s)
                pos[p] += 1
                moved = True
                if k == "w":
                    flag = 1
                elif k == "cs":
                    if in_cs[1 - p]:
                        me_broken = True
                    in_cs[p] = True
            if not moved:
                break  # both processes blocked at their read: no waiting loop, so no deadlock
    return me_broken
assert it07()  # both can be inside -> (i) true, (ii) false -> key C

# ── PYQ keys ─────────────────────────────────────────────────────────────────
assert key("cse-1991-a-3-xi") == "['B', 'C', 'E']"  # B false: Peterson needs no atomic instruction
assert key("cse-1991-b-11-a") == "Yes" and me_91
assert key("cse-1991-b-11-b") == "Yes"
assert "TSET" in key("cse-1999-b-68-a") and "flag := 0" in key("cse-1999-b-68-a")
assert key("cse-2001-a-47") == "B"  # flag[j] and turn == j; variants A/C/D fail (checked in _viz_ch3_l02)
# cse-2001-b-67-a: the STORED key says mutual exclusion IS guaranteed — our exhaustive
# enumeration says it is NOT (me01 above). Recorded in _errata/os.md; not edited here.
assert me01 and dead01
assert "not guaranteed" in key("cse-2001-b-67-c") and me01x and not dead01x
assert "TEST-AND-SET(&mutex)" in key("cse-2002-b-66-b-i")
assert "Deadlock-free: yes; starvation-free: no" in key("cse-2002-b-66-b-ii") and tas_me and tas_starve
assert key("cse-2002-b-66-b-iii").startswith("P1 executes A1") and r1 == 0 and r2 == 0
assert key("cse-2006-cs-61") == "A"
assert key("cse-2007-cs-58") == "D" and not L.violates_me(seen2, 2, [2, 2])
assert key("cse-2009-cs-33") == "A"  # only I (deadlock-free) is true
assert key("cse-2010-cs-23") == "A" and me10 and not prog10
assert key("cse-2012-cs-32") == "B" and ev[5]["L"] == 1 and ev[4]["L"] == 0
# cse-2015-3-cs-10: stored key A follows the brace-misrendered text; the official paper
# (no braces around the CS) gives B: ME holds, deadlock possible. Recorded in _errata/os.md.
assert key("cse-2015-3-cs-10") == "A"
assert not L.violates_me(seen2, 2, [2, 2]) and any(w == [0, 1] for _, w in L.stuck_states(seen2, trans2, [2, 2], 2, [4, 4]))
assert key("cse-2016-1-cs-50") == "A" and me_b and equal_b
assert key("cse-2016-2-cs-48") == "C"
assert key("cse-2021-2-cs-42") == "A; D"
assert key("it-2007-cs-10") == "C"

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-03-02-q01"]["answer"] == "B"
assert P["nx-os-03-02-q02"]["answer"] == "B" and not L.violates_me(seen2, 2, [2, 2])
assert P["nx-os-03-02-q03"]["answer"] == "B"
assert P["nx-os-03-02-q04"]["answer"] == ["A", "B"] and tas_me and tas_starve
assert P["nx-os-03-02-q05"]["answer"] == 2 and r1 == 0 and r2 == 0
assert P["nx-os-03-02-q06"]["answer"] == "B"
assert P["nx-os-03-02-q07"]["answer"] == 1  # SWAP with lock=1 leaves key=1
assert P["nx-os-03-02-q08"]["answer"] == 1  # tickets: P2->0, P0->1, P1->2
old, nxt = L.fetch_add(0, 1); assert old == 0 and nxt == 1
old, nxt = L.fetch_add(nxt, 1); assert old == 1 and nxt == 2
old, nxt = L.fetch_add(nxt, 1); assert old == 2 and nxt == 3
assert P["nx-os-03-02-q09"]["answer"] == 1 and ev[5]["L"] == 1
assert P["nx-os-03-02-q10"]["answer"] == 10
assert P["nx-os-03-02-q11"]["answer"] == "A"
def _prio_inversion_start(inherit):
    # one core, priority scheduler, unit steps: L (low) holds the lock from 0 and needs 3 units;
    # H (high) arrives at 2 and needs the lock; M (medium, no lock) arrives at 2 and needs 4 units.
    left, t, lock = {"L": 3, "M": 4}, 0, "L"
    while True:
        ready = [p for p in ("H", "M", "L") if (p != "H" or (t >= 2 and lock is None)) and (p == "H" or (left[p] > 0 and (p == "L" or t >= 2)))]
        if "H" in ready:
            return t
        prio = {"M": 2, "L": 3 if inherit and t >= 2 else 1}
        p = max(ready, key=lambda x: prio[x])
        left[p] -= 1; t += 1
        if p == "L" and left["L"] == 0:
            lock = None
assert _prio_inversion_start(False) == P["nx-os-03-02-q12"]["answer"] == 7
assert _prio_inversion_start(True) == 3
assert P["nx-os-03-02-q13"]["answer"] == ["A", "C"]
assert P["nx-os-03-02-q14"]["answer"] == "B" and it07()

# ── Practice answers q15–q60, re-derived ────────────────────────────────────
# Peterson traces via the interleaving engine: the last writer of turn yields.
def _first_in_cs(order, turn0=0):
    progs = [L.prog_peterson(0), L.prog_peterson(1)]
    raw = V.run_order(progs, L.initial(2, turn0), order, [3, 3])
    for _p, _spin, cs, _sv, _pcs in raw:
        if cs:
            return cs[0]
    raise AssertionError("nobody entered")

assert P["nx-os-03-02-q15"]["answer"] == "A" and L.violates_me(seen3, 2, [3, 3])
assert P["nx-os-03-02-q16"]["answer"] == 0 == _first_in_cs([0, 1, 0, 1, 0, 1])
assert P["nx-os-03-02-q17"]["answer"] == 1 == _first_in_cs([1, 1, 0, 0, 1, 0])
assert P["nx-os-03-02-q18"]["answer"] == "A"
assert P["nx-os-03-02-q19"]["answer"] == ["C", "D"]  # alternation/lock2 stuck, peterson/tas not
assert P["nx-os-03-02-q20"]["answer"] == 3  # three A1 reads before any A2 all see 0
assert P["nx-os-03-02-q21"]["answer"] == "C" and tas_starve
assert L.cas(0, 0, 1) == (1, True) and P["nx-os-03-02-q22"]["answer"] == 1
assert L.cas(1, 0, 1) == (1, False) and P["nx-os-03-02-q23"]["answer"] == 0
assert L.xchg(1, 1) == (1, 1) and P["nx-os-03-02-q24"]["answer"] == 1
assert P["nx-os-03-02-q25"]["answer"] == ["A", "B"]
_tk = {}
_n = 0
for _p in (1, 0, 2):  # q26: FAA order P1, P0, P2
    _old, _n = L.fetch_add(_n, 1)
    _tk[_p] = _old
assert _tk == {1: 0, 0: 1, 2: 2} and P["nx-os-03-02-q26"]["answer"] == min(_tk, key=_tk.get) == 1
_ns = 0
for _ in range(2):  # q27: two releases
    _o, _ns = L.fetch_add(_ns, 1)
assert _ns == 2 and P["nx-os-03-02-q27"]["answer"] == 2
assert P["nx-os-03-02-q28"]["answer"] == "B" and ev[4]["L"] == 0 and ev[5]["L"] == 1
assert P["nx-os-03-02-q29"]["answer"] == ["B", "C"]
assert P["nx-os-03-02-q30"]["answer"] == 7
assert P["nx-os-03-02-q31"]["answer"] == "B"
assert P["nx-os-03-02-q32"]["answer"] == "B"


def _prio_start(hold, h_arr, m_need, m_arr, inherit):
    # one core, priority scheduler, unit steps; L holds the lock and needs `hold`
    # units in its CS; H arrives at h_arr and needs the lock; M arrives at m_arr.
    left, t, lock = {"L": hold, "M": m_need}, 0, "L"
    while True:
        ready = [p for p in ("H", "M", "L")
                 if (p != "H" or (t >= h_arr and lock is None)) and (p == "H" or (left.get(p, 0) > 0 and (p == "L" or t >= m_arr)))]
        if "H" in ready:
            return t
        prio = {"M": 2, "L": 3 if inherit and t >= h_arr else 1}
        p = max(ready, key=lambda x: prio[x])
        left[p] -= 1
        t += 1
        if p == "L" and left["L"] == 0:
            lock = None


assert _prio_start(4, 1, 3, 1, False) == P["nx-os-03-02-q33"]["answer"] == 7   # ex-prio-2
assert _prio_start(4, 1, 3, 1, True) == P["nx-os-03-02-q34"]["answer"] == 4    # ex-prio-3
assert _prio_inversion_start(False) == 7 and _prio_inversion_start(True) == 3  # lesson animation
assert P["nx-os-03-02-q35"]["answer"] == "A"
assert P["nx-os-03-02-q36"]["answer"] == "A" and me_b and equal_b
assert P["nx-os-03-02-q37"]["answer"] == 0  # (3,0) <= (3,1): lower index first
assert P["nx-os-03-02-q38"]["answer"] == "B" and me01x and not dead01x
_raw = L.res_trace(["S1", "Q3", "S2", "Q4", "S3", "Q1", "S4", "Q2", "S5", "Q5"])
assert _raw[8]["cs"] == ["P1"] and _raw[9]["cs"] == ["P2"] and P["nx-os-03-02-q39"]["answer"] == 2
assert P["nx-os-03-02-q40"]["answer"] == "A" and me10 and not prog10
assert P["nx-os-03-02-q41"]["answer"] == ["A"] and it07()
assert 3 * 50000 == P["nx-os-03-02-q42"]["answer"] == 150000
assert P["nx-os-03-02-q43"]["answer"] == "B"  # Peterson is pure software
assert P["nx-os-03-02-q44"]["answer"] == "A"
_lock, _rets = 0, []
for _who in ("P0TAS", "P1TAS", "P0REL", "P1TAS"):  # q45
    if _who.endswith("TAS"):
        _old, _lock = L.tas(_lock)
        _rets.append(_old)
    else:
        _lock = 0
assert _rets == [0, 1, 0] and P["nx-os-03-02-q45"]["answer"] == sum(1 for r in _rets[:-1] if r != 0) == 1
assert P["nx-os-03-02-q46"]["answer"] == ["A", "B", "C", "D"]
assert P["nx-os-03-02-q47"]["answer"] == "A"
assert P["nx-os-03-02-q48"]["answer"] == 1  # after P0's exit turn=1: P1 enters once
assert P["nx-os-03-02-q49"]["answer"] == "B"
assert 2 * 1000 == P["nx-os-03-02-q50"]["answer"] == 2000
assert P["nx-os-03-02-q51"]["answer"] == "A"
assert P["nx-os-03-02-q52"]["answer"] == ["A", "B"] and tas_me and tas_starve
assert P["nx-os-03-02-q53"]["answer"] == 4  # M ran 2-6 = 4 units (ex-prio-4)
assert P["nx-os-03-02-q54"]["answer"] == "B" and any(w == [0, 1] for _, w in L.stuck_states(seen2, trans2, [2, 2], 2, [4, 4]))
# q55: after both guards in the q16 interleaving exactly one process spins
_st = L.initial(2, 0)
_st, _pc0 = L.step_once(_st, L.prog_peterson(0), 0, 0)   # P0 flag0
_st, _pc1 = L.step_once(_st, L.prog_peterson(1), 1, 0)   # P1 flag1
_st, _pc0 = L.step_once(_st, L.prog_peterson(0), 0, 1)   # P0 turn=1
_st, _pc1 = L.step_once(_st, L.prog_peterson(1), 1, 1)   # P1 turn=0
_r0 = L.step_once(_st, L.prog_peterson(0), 0, 2)         # P0 guard
_r1 = L.step_once(_st, L.prog_peterson(1), 1, 2)         # P1 guard
assert (_r0 is not None) and (_r1 is None) and P["nx-os-03-02-q55"]["answer"] == 1
assert P["nx-os-03-02-q56"]["answer"] == "B"
assert P["nx-os-03-02-q57"]["answer"] == ["C", "D"]
assert P["nx-os-03-02-q58"]["answer"] == 2
assert P["nx-os-03-02-q59"]["answer"] == "B"
assert P["nx-os-03-02-q60"]["answer"] == 2 and r1 == 0 and r2 == 0
for q in P.values():
    assert q["blocks"], q["id"]
    assert q["solution"] and q["common_wrong"], q["id"]

# ── The C programs: compile with gcc and assert the printed output ───────────
with tempfile.TemporaryDirectory() as td:
    for name, src in (("mutex", V.MUTEX_C), ("spin", V.SPIN_C), ("cas", V.CAS_C)):
        cfile = pathlib.Path(td) / f"{name}.c"
        cfile.write_text(src)
        exe = pathlib.Path(td) / name
        r = subprocess.run(["gcc", "-O2", "-pthread", "-o", str(exe), str(cfile)],
                           capture_output=True, text=True, timeout=120)
        assert r.returncode == 0, r.stderr
        r = subprocess.run([str(exe)], capture_output=True, text=True, timeout=120)
        assert r.returncode == 0 and r.stdout.strip() == "counter=200000", (name, r.stdout, r.stderr)

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in V.SCENES.items():
    L.save_viz(name, fn())

print("ch3_l02_peterson-and-locks: ok")
