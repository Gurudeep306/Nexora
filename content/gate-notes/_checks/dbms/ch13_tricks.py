"""Chapter 13: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random
import re

from _figs13 import FIGS
from _lib_locks import MODES, can_finish, circle, compatible, judge, legal, meet, parse, queue, rigorous, stuck, two_phase
from _lib_schedule import mixes, orders, recoverable, strict, view_orders
from _lib_schedule import parse as plain
from _lib_stamps import fates, same_as_serial
from _lib_versions import passes, serial_like, snapshot_run, troubles
from _tricks import finish, proves
from dbmslib import BANK, options, pick

rnd = random.Random(13)


def locked(text):
    return list(parse(text))


# ──────────────────────────────────────────────────────────────── 1  locks
@proves("trick-one-writer", "ex-readers", "ex-queue", "ex-stronger")
def one_writer():
    """Without an X everybody gets in; with one, two different transactions never share. The queue can keep an S out."""
    for a, b in itertools.product("SX", repeat=2):
        assert compatible(a, b) == ("X" not in (a, b)) == (not queue(f"{a.lower()}1(A) {b.lower()}2(A)")[0])
    assert queue("s1(A) s2(A) s3(A)")[0] == []
    assert queue("s1(A) s2(A) x3(A)")[1] == {("3", "1"), ("3", "2")} and FIGS["ex-readers"]["run"].startswith("r1(A) r2(A) w3(A)")
    assert queue("s1(A) x2(A) s3(A)")[0] == ["2", "3"] and compatible("S", "S")
    assert queue("s1(A) x1(A)")[0] == [] and queue("s1(A) s2(A) x1(A)")[0] == ["1"]


@proves("trick-finest", "ex-same-page", "ex-other-page", "ex-chance")
def sizes():
    """Two rows meet under one lock more often the larger it is; the number of locks goes the other way."""
    rows, page = range(1, 9), lambda r: (r - 1) // 4
    same = dict(table=lambda a, b: True, page=lambda a, b: page(a) == page(b), row=lambda a, b: a == b)
    meets = {k: sum(f(a, b) for a in rows for b in rows) for k, f in same.items()}
    keep = dict(table=1, page=len({page(r) for r in rows}), row=len(rows))
    assert meets["table"] > meets["page"] > meets["row"] and keep["table"] < keep["page"] < keep["row"]
    f, g = FIGS["ex-same-page"], FIGS["ex-other-page"]
    assert page(f["one"]) == page(f["two"]) and page(g["one"]) == 0 and page(g["two"]) == 1
    assert 1 / 100 == 0.01 and round(100 / (100 * 50), 4) == 0.02


@proves("it-2004-it-21")
def finest_of_three():
    """The smallest object of the list."""
    size = {"Page": 50, "Table": 5000, "Row": 1}
    pick("it-2004-it-21", {o: size.get(t) == 1 for o, t in options("it-2004-it-21").items()})


# ──────────────────────────────────────────────────── 2  two-phase-locking
def programs():
    """Every program of one transaction with locks and accesses on A and B that is legal, up to seven steps."""
    pool = [("1", a, x) for a in "sxurw" for x in "AB"]
    for _ in range(4000):
        p, held = [], {}
        for _ in range(rnd.randint(3, 8)):
            ok = [o for o in pool if (o[1] in "sx" and o[2] not in held) or (o[1] == "u" and o[2] in held) or (o[1] == "r" and o[2] in held) or (o[1] == "w" and held.get(o[2]) == "x")]
            o = rnd.choice(ok)
            if o[1] in "sx":
                held[o[2]] = o[1]
            if o[1] == "u":
                del held[o[2]]
            p.append(o)
        yield p + [("1", "c", "")] + [("1", "u", x) for x in held]


@proves("trick-two-marks", "ex-twice", "ex-reader", "ex-all-first")
def two_marks():
    """Last lock above first unlock, then the unlocks above the commit: the same as the definitions say."""
    for p in programs():
        locks, frees = [i for i, o in enumerate(p) if o[1] in "sx"], [i for i, o in enumerate(p) if o[1] == "u"]
        two = not locks or not frees or locks[-1] < frees[0]
        end = p.index(("1", "c", ""))
        kinds = {next(q[1] for q in reversed(p[:i]) if q[2] == p[i][2] and q[1] in "sx") for i in frees if i < end}
        j = judge(p)
        assert (j["twoPhase"], j["strict"], j["rigorous"]) == (two, two and "x" not in kinds, two and not kinds)
    assert not two_phase(locked("s1(A) w1(A) c1 u1(A)"))  # a write under S: no mark shows it
    run = lambda name: judge(locked(FIGS[name]["runs"][0]["run"]))  # noqa: E731
    assert not run("ex-twice")["twoPhase"]
    assert run("ex-reader") == dict(twoPhase=True, strict=True, rigorous=False, conservative=False)
    assert run("ex-all-first") == dict(twoPhase=True, strict=False, rigorous=False, conservative=True)


@proves("it-2007-cs-66")
def which_is_strict():
    """The printed programs, read from the options. As printed, no option is strict in both; C is the only one whose first program is and whose
    second needs nothing but its last two unlocks changed over."""
    faults = {}
    for letter, text in options("it-2007-cs-66").items():
        both = []
        for t, part in enumerate(re.split(r"S2:", text), 1):
            steps = []
            for m in re.finditer(r"(lockS|lockX|read|write|unlock)\((\w)\)|commit", part):
                steps.append((str(t), {"lockS": "s", "lockX": "x", "read": "r", "write": "w", "unlock": "u", None: "c"}[m[1]], m[2] or ""))
            assert len(steps) == 8, (letter, steps)
            both.append(steps)
        faults[letter] = both
    strict_ = {k: [judge(p)["strict"] for p in v] for k, v in faults.items()}
    assert strict_ == dict(A=[False, False], B=[False, False], C=[True, False], D=[False, False]), strict_
    turned = faults["C"][1][:5] + [("2", "u", "B"), ("2", "c", ""), ("2", "u", "A")]
    assert faults["C"][1][5:] == [("2", "u", "A"), ("2", "c", ""), ("2", "u", "B")] and judge(turned)["strict"]
    assert not legal(tuple(faults["A"][0]))  # writes B with a shared lock
    pick("it-2007-cs-66", {k: v[0] for k, v in strict_.items()})


def two_phase_ways(s):
    """Can the steps of s stand in this order under basic 2PL? Every lock point is tried: at a lock point a transaction holds all its later items."""
    names = sorted({o[0] for o in s})
    n = len(s)
    mode = {(t, x): "x" if (t, "w", x) in s else "s" for t, _, x in s if x}
    uses = {k: [i for i, o in enumerate(s) if (o[0], o[2]) == k] for k in mode}
    for points, rank in itertools.product(itertools.product(range(n + 1), repeat=len(names)), itertools.permutations(range(len(names)))):
        # A moment between two steps, and no two transactions at the same one.
        at = {t: p - 0.5 + 0.1 * r for t, p, r in zip(names, points, rank)}
        # Held from the first use, or from the lock point if that comes first, to the last use, or to the lock point if that comes later.
        span = {k: (min(u[0], at[k[0]]), max(u[-1], at[k[0]])) for k, u in uses.items()}
        if all(k[1] != q[1] or "x" not in (mode[k], mode[q]) or span[k][1] < span[q][0] or span[q][1] < span[k][0] for k, q in itertools.combinations(span, 2) if k[0] != q[0]):
            return True
    return False


@proves("trick-three-words", "ex-standstill", "ex-both-upgrade", "ex-not-all")
def three_words():
    """Phases: every 2PL schedule is conflict serializable. End: strict and recoverable. Start: no deadlock. And none of it the other way round."""
    pairs = [("r1(A) w1(B) c1", "r2(B) w2(A) c2"), ("w1(A) r1(B) c1", "r2(A) w2(B) c2"), ("r1(A) w1(A) c1", "w2(A) r2(B) c2")]
    let = 0
    for a, b in pairs:
        for s in mixes(plain(a), plain(b)):
            if two_phase_ways(s):
                let += 1
                assert orders(s)
    assert let > 10
    # Kept to the end: every order that the locks allow is strict.
    p, q = rigorous("w1(A) r1(B) c1"), rigorous("r2(A) w2(B) c2")
    good = [m for m in mixes(tuple(p), tuple(q)) if legal(m)]
    data = [tuple(o for o in m if o[1] in "rwc") for m in good]
    assert good and all(strict(d) and recoverable(d) and orders(d) for d in data)
    # Basic: T1 gives A back before its commit, and T2 commits first.
    early = parse("x1(A) w1(A) u1(A) s2(A) r2(A) c2 u2(A) c1")
    assert legal(early) and two_phase([o for o in early if o[0] == "1"]) and not recoverable(tuple(o for o in early if o[1] in "rwc"))
    # A deadlock under rigorous 2PL, none when all locks are taken in one go.
    assert stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2"))
    assert FIGS["ex-standstill"]["run"].startswith("w1(A) w2(B) w1(B) w2(A)")
    assert stuck(locked("s1(A) r1(A) x1(A) w1(A) c1 u1(A)"), locked("s2(A) r2(A) x2(A) w2(A) c2 u2(A)")) and not stuck(rigorous("r1(A) w1(A) c1"), rigorous("r2(A) w2(A) c2"))
    s = plain("r1(A) w2(A) c2 r3(B) c3 w1(B) c1")
    assert orders(s) == ["312"] and not two_phase_ways(s)


@proves("cse-2024-2-cs-17")
def four_statements():
    """B: a program that keeps 2PL and does not unlock right after each step."""
    keeps = judge(locked(FIGS["phases"]["runs"][0]["run"]))["twoPhase"]
    around = judge(locked("x1(A) w1(A) u1(A) x1(B) w1(B) u1(B) c1"))["twoPhase"]
    assert "just after the operation" in options("cse-2024-2-cs-17")["B"]
    pick("cse-2024-2-cs-17", dict(A=True, B=not keeps or around, C=not around, D=stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2"))))


# ──────────────────────────────────────────────────────────── 3  deadlocks
@proves("trick-strike-free", "ex-three", "ex-chain", "ex-readers-circle")
def strike():
    """Striking out who does not wait leaves something exactly when there is a circle."""
    for _ in range(500):
        n = rnd.randint(2, 5)
        g = {(a, b) for a in range(n) for b in range(n) if a != b and rnd.random() < 0.3}
        left = set(range(n))
        while True:
            free = {a for a in left if not any(x == a and y in left for x, y in g)}
            if not free:
                break
            left -= free
        assert bool(left) == bool(circle(g)) and set(circle(g)) <= left
    assert circle(queue("x1(A) x2(B) x3(C) x1(B) x2(C) x3(A)")[1]) == ["1", "2", "3"]
    waits = queue("x1(A) x2(B) x2(A) x3(B)")[1]
    assert waits == {("2", "1"), ("3", "2")} and not circle(waits)
    waits = queue("s1(A) s2(A) x3(B) x3(A) x1(B)")[1]
    assert waits == {("3", "1"), ("3", "2"), ("1", "3")} and circle(waits) == ["1", "3"]


def play(rule, asks, keep=True):
    """One item, everybody needs it for one round. New transactions keep coming; who is rolled back tries again. After how many rounds is
    the first one through? None: not within 200."""
    now, mine = 100, 7
    for round_ in range(200):
        now += 1
        holder = now  # a new one got the lock first
        if meet(rule, mine, holder) != "dies":
            return round_
        if not keep:
            mine = now + 0.5  # begins again as the youngest of all
    return None


@proves("trick-name-older", "trick-same-stamp", "ex-die", "ex-wound", "ex-needless")
def ages():
    """The two words of each name, the direction of all waits, and what a new timestamp does."""
    for rule, (old, young) in {"wait-die": ("waits", "dies"), "wound-wait": ("wounds", "waits")}.items():
        assert (meet(rule, 1, 2), meet(rule, 2, 1)) == (old, young)
        waits = {(a, b) for a in range(5) for b in range(5) if a != b and meet(rule, a, b) == "waits"}
        assert not circle(waits)
    assert play("wait-die", 7) == 0 and play("wait-die", 7, keep=False) == 0
    # With a new number it is the youngest whenever it comes back, and everyone it meets is older.
    assert all(meet("wait-die", new, holder) == "dies" for new, holder in ((21.5, 21), (30.5, 30)))
    assert FIGS["ex-die"]["cure"] == "wait-die" and meet("wait-die", 2, 1) == "dies"
    assert FIGS["ex-wound"]["cure"] == "wound-wait" and meet("wound-wait", 1, 2) == "wounds"
    assert not stuck(rigorous("w1(A) c1"), rigorous("w2(A) c2")) and meet("wait-die", 2, 1) == "dies"


@proves("cse-2017-1-cs-42")
def killed():
    """The algorithm of the question: T2 asks, T1 holds."""
    text = BANK["cse-2017-1-cs-42"]["text"]
    assert "if TS(T2) < TS(T1) then\n    T1 is killed" in text and "restarted with the same timestamp" in text
    act = lambda asks, holds: "wounds" if asks < holds else "waits"  # noqa: E731
    assert all(act(a, b) == meet("wound-wait", a, b) for a in range(5) for b in range(5) if a != b)
    free = not circle({(a, b) for a in range(5) for b in range(5) if a != b and act(a, b) == "waits"})
    fair = all(act(a, 0) != "wounds" for a in range(1, 5))  # nobody kills the oldest, and with its old number everyone becomes the oldest
    pick("cse-2017-1-cs-42", dict(A=free and fair, B=free and not fair, C=fair and not free, D=not free and not fair))


@proves("trick-any-order", "ex-ladder", "ex-off-order", "ex-need-phases")
def ladders():
    """Every set of programs that follows one order can always finish; one that does not may stop all."""
    for order in itertools.permutations("ABC"):
        ps = [rigorous(" ".join(f"w{t}({x})" for x in order if x in need) + f" c{t}") for t, need in ((1, "AB"), (2, "BC"), (3, "AC"))]
        assert not stuck(*ps)
    assert not stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(C) c2"), rigorous("w3(C) w3(D) c3"))
    assert stuck(rigorous("w1(A) w1(B) w1(C) c1"), rigorous("w2(C) w2(A) c2"))
    assert stuck(locked("s1(A) x1(A) c1 u1(A)"), locked("s2(A) x2(A) c2 u2(A)"))  # one order, and S is raised to X
    a, b = locked("x1(A) w1(A) u1(A) x1(B) w1(B) u1(B) c1"), locked("x2(A) w2(A) u2(A) x2(B) w2(B) u2(B) c2")
    assert not stuck(a, b)
    bad = [m for m in mixes(tuple(a), tuple(b)) if legal(m) and not orders(tuple(o for o in m if o[1] in "rwc"))]
    assert bad


@proves("cse-2016-1-cs-51")
def by_address():
    """All X locks in rising order, then the work, then all unlocks."""
    p, q = locked("x1(A) x1(B) w1(A) w1(B) u1(A) u1(B)"), locked("x2(A) x2(B) w2(B) w2(A) u2(B) u2(A)")
    free = not stuck(p, q)
    ser = two_phase(p) and two_phase(q) and all(orders(tuple(o for o in m if o[1] in "rw")) for m in mixes(tuple(p), tuple(q)) if legal(m))
    pick("cse-2016-1-cs-51", dict(A=ser and free, B=not ser and not free, C=ser and not free, D=free and not ser))


# ────────────────────────────────────────────────────────── 4  granularity
TREE, NODE = FIGS["signs"]["tree"], {v: k for k, v in FIGS["signs"]["names"].items()}


def leaves(x):
    return {x} if not TREE[x] else set().union(*(leaves(c) for c in TREE[x]))


def path(x):
    up = [p for p in TREE if x in TREE[p]]
    return (path(up[0]) if up else []) + [x]


def stops(first, second):
    """Two wishes (mode, object), one after the other: where the second is stopped, or None."""
    signs = lambda m, x: {n: (m if n == x else "IS" if m == "S" else "IX") for n in path(x)}  # noqa: E731
    a, b = signs(*first), signs(*second)
    return next((n for n in path(second[1]) if n in a and not compatible(a[n], b[n])), None)


@proves("trick-without-asking", "trick-only-is", "ex-two-rows", "ex-page-row", "ex-six", "ex-many")
def trees():
    """The signs stop exactly those that share a row of which one is written. The trick gives the whole matrix."""
    for a, b in itertools.product(MODES, repeat=2):
        clash = "X" in (a, b) or any(p in ("S", "SIX") and q in ("IX", "SIX") for p, q in ((a, b), (b, a)))
        assert compatible(a, b) == (not clash)
    assert [sum(compatible(a, b) for b in MODES) for a in MODES] == [4, 2, 2, 1, 0]
    for (m, x), (k, y) in itertools.product(itertools.product("SX", TREE), repeat=2):
        share = bool(leaves(x) & leaves(y)) and "X" in (m, k)
        assert (stops((m, x), (k, y)) is not None) == share, (m, x, k, y)
    assert stops(("X", "r1"), ("X", "r2")) is None and stops(("S", "p1"), ("X", "r2")) == "p1"
    assert stops(("SIX", "st"), ("S", "r6")) is None and stops(("X", "st"), ("S", "r6")) == "st"
    assert 1 + 1 + 200 + 200 * 40 == 8202


# ─────────────────────────────────────────────────── 5  timestamp-ordering
def of(name, thomas=None):
    f = FIGS[name]
    ts = {k[1:]: v for k, v in f.get("ts", {}).items()}
    s = plain(f["run"])
    return s, fates(s, ts, f.get("thomas") is True if thomas is None else thomas)


@proves("trick-two-largest", "ex-read-late", "ex-other-stamps", "ex-left-out")
def too_late():
    """Two numbers for each item decide the same as a look at every earlier step that was let through."""
    for _ in range(600):
        s = tuple((str(rnd.randint(1, 4)), rnd.choice("rw"), rnd.choice("AB")) for _ in range(rnd.randint(2, 9)))
        read, wrote, dead, out = {}, {}, set(), []
        for t, act, x in s:
            me = int(t)
            if t in dead:
                out.append("gone")
            elif me < wrote.get(x, 0) or (act == "w" and me < read.get(x, 0)):
                dead.add(t)
                out.append("late")
            else:
                (read if act == "r" else wrote)[x] = max(me, (read if act == "r" else wrote).get(x, 0))
                out.append("ok")
        assert out == fates(s)
    assert fates(plain("r2(A) w1(A)")) == ["ok", "late"] and fates(plain("r2(A) r1(A)")) == ["ok", "ok"]
    # Where the short look fails: the write of 2 was refused because of 3, so it is no reason to refuse 1.
    assert fates(plain("r3(A) w2(A) r1(A)")) == ["ok", "late", "ok"]
    assert of("ex-read-late", False)[1][1] == of("ex-read-late", True)[1][1] == "late"
    assert of("ex-other-stamps")[1] == ["ok", "late", "ok"]
    assert of("ex-left-out")[1][:3] == ["ok", "skip", "skip"] and of("ex-left-out", False)[1][:3] == ["ok", "late", "late"]
    f = FIGS["ex-left-out"]
    assert f["writes"]["w3A"] == 530


@proves("trick-wait-or-restart", "ex-too-soon", "ex-no-order", "ex-starve")
def promises():
    """What gets through is conflict serializable, with Thomas equal to the serial order of the stamps; neither looks at commits."""
    pairs = [("r1(A) w1(B) c1", "r2(B) w2(A) c2"), ("w1(A) w1(B) c1", "r2(A) w2(B) c2"), ("r1(A) w1(A) c1", "w2(A) c2")]
    circles = 0
    for a, b in pairs:
        for s in mixes(plain(a), plain(b)):
            f = fates(s)
            assert orders(tuple(o for o, how in zip(s, f) if how == "ok"))
            g = fates(s, thomas=True)
            if "late" not in g:
                assert same_as_serial(s, thomas=True)
                circles += not orders(s)
    assert circles
    s, f = of("ex-too-soon")
    assert f == ["ok", "ok", "ok", "ok", "late"] and not recoverable(tuple(o for o, how in zip(s, f) if how == "ok") + (("1", "a", ""),))
    s, f = of("ex-no-order")
    assert f[2] == "skip" and not orders(s) and same_as_serial(s, thomas=True)
    # The report has number k and ends 60 steps later; by then a younger one has written.
    assert all(fates(((str(k), "r", "B"), (str(k + 30), "w", "A"), (str(k), "r", "A"))) == ["ok", "ok", "late"] for k in (1, 61, 121))
    assert stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2")) and not stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(A) w2(B) c2"))


@proves("cse-2019-cs-11")
def strict_and_thomas():
    """I: strict 2PL, all orders that its locks allow. II: a run under Thomas' rule that is view but not conflict serializable."""
    p, q = rigorous("w1(A) r1(B) c1"), rigorous("r2(A) w2(B) c2")
    one = all(orders(d) and recoverable(d) for m in mixes(tuple(p), tuple(q)) if legal(m) for d in [tuple(o for o in m if o[1] in "rwc")])
    # The classic one: blind writes, and a last writer that covers them.
    s = plain("r1(A) w2(A) w1(A) w3(A)")
    two = fates(s, thomas=True) == ["ok", "ok", "skip", "ok"] and not orders(s) and bool(view_orders(s))
    pick("cse-2019-cs-11", dict(A=one and not two, B=two and not one, C=one and two, D=not one and not two))


@proves("cse-2010-cs-20")
def both_wanted():
    """2PL can stand still. Timestamp ordering has no waiting at all."""
    lock = not stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2"))
    stamp = set(fates(plain("w1(A) w2(B) w1(B) w2(A)"))) <= {"ok", "late", "gone"}  # done or refused, never waiting
    pick("cse-2010-cs-20", dict(A=lock and not stamp, B=stamp and not lock, C=lock and stamp, D=not lock and not stamp))


# ────────────────────────────────────────────────────────────────── 6  mvcc
def snap(name):
    """What each read of a figure sees, as numbers, the committed state at the end, and who was refused."""
    f = FIGS[name]
    s = plain(f["run"])
    got = snapshot_run(s, f["start"])
    value = lambda t, x: f["start"][x] if t == "0" else f["writes"][f"w{t}{x}"]  # noqa: E731
    return [(t, x, value(u, x)) for t, x, u in got["seen"]], {x: value(u, x) for x, u in got["last"].items()}, got["lost"]


def some_run(k=3, items="AB"):
    """A random schedule in which everybody commits."""
    todo = [[(str(t), rnd.choice("rw"), rnd.choice(items)) for _ in range(rnd.randint(1, 3))] + [(str(t), "c", "")] for t in range(1, k + 1)]
    out = []
    while any(todo):
        out.append(rnd.choice([p for p in todo if p]).pop(0))
    return tuple(out)


@proves("trick-start-line", "ex-between", "ex-own", "ex-no-loss")
def line_at_the_start():
    """The last commit above the start, against snapshot_run, over random schedules; an own write comes before it."""
    for _ in range(500):
        s = some_run()
        got = snapshot_run(s, dict(A=0, B=0))
        said = []
        for i, (t, act, x) in enumerate(s):
            if act == "r":
                begin = next(j for j, o in enumerate(s) if o[0] == t)
                above = [o[0] for o in s[:begin] if o[1] == "c" and o[0] not in got["lost"] and (o[0], "w", x) in s]
                said.append((t, x, t if (t, "w", x) in s[:i] else above[-1] if above else "0"))
        assert said == got["seen"]
    # Where it fails: the own write comes first.
    assert snapshot_run(plain("w1(A) r1(A) c1"), dict(A=0))["seen"] == [("1", "A", "1")]
    assert snap("ex-between")[0] == [("2", "A", 12), ("3", "A", 10)] and snap("ex-own")[0] == [("1", "A", 10), ("2", "A", 12)]
    seen, now, lost = snap("wins")
    assert [v for *_, v in seen] == [12, 12] and lost == ["2"] and now["A"] - 3 == 7


@proves("trick-crossed", "ex-one-by-one", "ex-touch", "ex-which-pair")
def skew():
    """Two that overlap, over all read and write sets of three items: not serial exactly when reads cross and writes are apart."""
    sets = [c for n in range(3) for c in itertools.combinations("ABC", n)]
    n = 0
    for r1, w1, r2, w2 in itertools.product(sets, repeat=4):
        if not (r1 or w1) or not (r2 or w2):
            continue
        ops = [("1", "r", x) for x in r1] + [("2", "r", x) for x in r2] + [("1", "w", x) for x in w1] + [("2", "w", x) for x in w2] + [("1", "c", ""), ("2", "c", "")]
        # Both begin before either commits, so every such mix sees the same; one is enough.
        trick = bool(set(r1) & set(w2)) and bool(set(r2) & set(w1)) and not set(w1) & set(w2)
        assert trick == (not serial_like(tuple(ops), dict(A=0, B=0, C=0))), ops
        n += trick
    assert n
    assert snap("skew")[1] == dict(M=0, A=0) and not snap("skew")[2]
    assert snap("ex-one-by-one")[0][1] == ("2", "M", 0)
    assert snap("ex-touch")[1:] == (dict(M=0, A=1), ["2"])
    T = {"1": ("AB", "A"), "2": ("AB", "B"), "3": ("C", "B")}
    hit = [a + b for a, b in itertools.combinations(T, 2) if set(T[a][0]) & set(T[b][1]) and set(T[b][0]) & set(T[a][1]) and not set(T[a][1]) & set(T[b][1])]
    assert hit == ["12"]


@proves("trick-writes-reads", "ex-before", "ex-writes-only", "ex-failed-one")
def reads_against_writes():
    """What passes gives the serial order of the checks: play it on copies and compare. The own write set alone never refuses."""
    for _ in range(1500):
        all_ = []
        for t in "123":
            a = rnd.randint(0, 6)
            c = a + rnd.randint(1, 5) + int(t) / 10
            all_.append(dict(t=t, start=a, check=c, end=c + rnd.randint(1, 2) - 0.05, reads=[x for x in "ABC" if rnd.random() < 0.4], writes=[x for x in "ABC" if rnd.random() < 0.4]))
        all_.sort(key=lambda o: o["check"])
        good = [o for o in all_ if passes(all_, o)]
        for i, me in enumerate(good):
            for x in me["reads"]:  # the last write before me in the order of the checks was there when I began to read
                assert all(o["end"] <= me["start"] for o in good[:i] if x in o["writes"])
            assert all(o["end"] <= me["check"] for o in good[:i])
        bare = [dict(o, writes=[]) if o is all_[-1] else o for o in all_]
        assert passes(all_, all_[-1]) == passes(bare, bare[-1])
    who = lambda name: [o["t"] for o in FIGS[name]["all"] if passes(FIGS[name]["all"], o)]  # noqa: E731
    assert who("ex-before") == who("ex-writes-only") == ["T1", "T2"] and who("ex-failed-one") == ["T1", "T3"]
    # Where it fails: nothing in common, but the earlier one is still writing.
    late = [dict(t="1", start=0, check=2, end=6, reads=[], writes=["A"]), dict(t="2", start=1, check=4, end=7, reads=["B"], writes=["A"])]
    assert not passes(late, late[1])


# ────────────────────────────────────────────────────── 7  isolation-levels
@proves("trick-three-questions", "ex-short-lock", "ex-update-lost", "ex-in-one-step", "ex-snapshot-phantom")
def which_trouble():
    """The three questions against the definition, over all mixes of two short programs. A row that goes counts like one that comes."""
    for a, b, end in (("r1(A) r1(A) c1", "w2(A)", "c"), ("r1(A) r1(A) c1", "w2(A)", "a"), ("r1(cs) r1(cs) c1", "w2(cs)", "c")):
        for s in mixes(plain(a), plain(f"{b} {end}2")):
            at = [i for i, o in enumerate(s) if o[1] == "r"]
            w, done = s.index(("2", "w", s[at[0]][2])), s.index(("2", end, ""))
            rows = a.startswith("r1(cs")
            said = set()
            if not rows and any(w < i < done for i in at):
                said.add("dirty read")
            if at[0] < w < at[1] and not (end == "a" and done < at[1]) or (end == "a" and w < at[0] < done < at[1]):
                said.add("phantom" if rows else "non-repeatable read")
            assert set(troubles(s)) == said, s
    assert troubles(plain("w1(A) c1 r2(A) c2")) == []
    # Read, then write: with short locks 9 is left, with long ones they stand still and one runs again.
    m = FIGS["ex-update-lost"]["money"]
    know, a = {}, m["start"]["A"]
    for t, act, _ in plain(FIGS["ex-update-lost"]["run"]):
        if act == "r":
            know[t] = a
        elif act == "w":
            a = know[t] + m["add"][f"w{t}A"]
    assert a == 9 and stuck(locked("s1(A) r1(A) x1(A) w1(A) c1 u1(A)"), locked("s2(A) r2(A) x2(A) w2(A) c2 u2(A)")) and 12 - 2 - 3 == 7
    # The statement in one step and the second count are run on PostgreSQL by _pg13.py; here: a snapshot sees no new row, and skew stays.
    assert snapshot_run(plain("r1(cs) w2(cs) c2 r1(cs) c1"), dict(cs=0))["seen"] == [("1", "cs", "0")] * 2
    assert not serial_like(plain("r1(A) r2(B) w1(B) w2(A) c1 c2"), dict(A=0, B=0))


def blocked(keys, low, high, top):
    """Which new whole numbers have to wait: those whose next key at the right belongs to the scan of the range."""
    keys = sorted(keys)
    scan = [k for k in keys if low <= k <= high]
    scan.append(next((k for k in keys if k > high), top))  # the scan ends at the first key after the range
    return [n for n in range(1, top) if n not in keys and next((k for k in keys if k > n), top) in scan]


@proves("trick-neighbours", "ex-outside", "ex-empty")
def neighbours():
    """From neighbour to neighbour, against a scan that locks each key it meets with the gap in front, over random indexes."""
    for _ in range(400):
        keys = sorted(rnd.sample(range(2, 39), rnd.randint(1, 7)))
        low = rnd.randint(1, 38)
        high = rnd.randint(low, 39)
        a, b = max([k for k in keys if k < low], default=0), min([k for k in keys if k > high], default=40)
        assert blocked(keys, low, high, 40) == [n for n in range(a + 1, b) if n not in keys]
        assert {n for n in range(low, high + 1) if n not in keys} <= set(blocked(keys, low, high, 40))  # no phantom gets in
    for name in ("ex-outside", "ex-empty"):
        f = FIGS[name]
        assert f["insert"] in blocked(f["keys"], f["from"], f["to"], f["max"])
    assert not 12 <= FIGS["ex-outside"]["insert"] <= 20 and not [k for k in FIGS["ex-empty"]["keys"] if 19 <= k <= 24]


if __name__ == "__main__":
    finish("13-concurrency-control", "18-crashes-many-users")
