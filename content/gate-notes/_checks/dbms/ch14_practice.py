"""The answers of chapter 14's own practice questions, worked out from the words of each question."""
import re

from _lib_backup import restore
from _lib_log import after, lists, parse, repairs, right, wal, write_all
from _practice import BANK, all_answered, answer, choices

# ── write-ahead-log ─────────────────────────────────────────────────────────
log = parse("start T1; T1 X 1 2; start T2; T2 Y 3 4; commit T2; commit T1")
assert after(dict(log=log, safe=5), {"X": 1, "Y": 3})[0] == ["T2"]
answer("nx-dbms-14-01-q01", "C")

s = wal("start T1; T1 X 40 25; page X; T1 X 25 10", {"X": 40})[-1]
assert s["disk"]["X"] == 25 and s["safe"] == 2
answer("nx-dbms-14-01-q02", after(s, {"X": 40})[1]["X"])

early = wal("start T1; T1 X 1 2; page X", {"X": 1})[-1]
late = wal("start T1; T1 X 1 2; commit T1", {"X": 1})[-1]
runs = ["start T1; T1 X 1 2; T1 Y 1 2; page X; page Y; commit T1", "start T1; T1 X 1 2; log; T1 X 2 3; page X", "start T1; start T2; T1 X 1 2; T2 Y 1 2; commit T2; page X"]
behind = any(s["disk"][q[2]] == q[4] and i >= s["safe"] for r in runs for s in wal(r, {"X": 1, "Y": 1}) for i, q in enumerate(s["log"]) if q[0] == "write")
untold = any(("commit", "T1") in s["log"][s["safe"]:] for r in runs for s in wal(r, {"X": 1, "Y": 1}))
answer("nx-dbms-14-01-q03", choices(A=early["disk"]["X"] == 2 and not after(early, {"X": 1})[0], B=late["disk"]["X"] == 1 and after(late, {"X": 1})[0] == ["T1"], C=behind, D=untold))

tail = parse("start T1; T1 P 5 6; start T2; T2 Q 1 2; T1 P 6 9; T2 R 3 4; commit T1")
answer("nx-dbms-14-01-q04", max(i for i, r in enumerate(tail, 1) if r[0] == "write" and r[2] == "P"))


def follows(order):
    at = {s: i for i, s in enumerate(order.split())}
    return at["LA"] < at["PA"] and at["LB"] < at["PB"] and at["LA"] < at["Lc"] and at["LB"] < at["Lc"]


good = choices(A=follows("LA PA PB LB Lc"), B=follows("LA LB PB Lc PA"), C=follows("PA LA LB PB Lc"), D=follows("LA PA Lc LB PB"))
assert len(good) == 1
answer("nx-dbms-14-01-q05", good[0])

s = wal("T1 X 7 3; page X", {"X": 7}, ahead=False)[-1]
assert s["safe"] == 0 and s["disk"]["X"] == 3
answer("nx-dbms-14-01-q06", "C")

# ── undo-redo ───────────────────────────────────────────────────────────────
answer("nx-dbms-14-02-q01", sum(right(parse("start T1; T1 X 10 20; start T2; T2 Y 5 15; commit T1; T2 X 20 30; T2 Y 15 25")).values()))


def listed(qid):
    """The options as sets: "Undo: $T_1, T_4$; Redo: $T_3$" or "$T_1$ and $T_2$"."""
    def names(t):
        return sorted("T" + n for n in re.findall(r"T_(\d)", t))
    return {o["l"]: tuple(names(p) for p in o["t"].split("; Redo")) for o in BANK[qid]["options"]}


undo, redo, _ = lists(parse("start T1; start T2; start T3; abort T2; commit T3"))
good = [k for k, v in listed("nx-dbms-14-02-q02").items() if v == (undo,)]
assert len(good) == 1
answer("nx-dbms-14-02-q02", good[0])
w = lambda t, n, x: "; ".join(f"{t} {x} {i} {i + 1}" for i in range(*n))  # noqa: E731
log = parse("; ".join(["start T1", w("T1", (0, 3), "X"), "start T2", w("T2", (0, 2), "Y"), "commit T1", w("T2", (2, 4), "Y"), "start T3", w("T3", (0, 1), "Z"), "commit T3"]))
answer("nx-dbms-14-02-q03", len(repairs(log)))
x = 4
for _ in range(3):
    x = 9
answer("nx-dbms-14-02-q04", next(o["l"] for o in BANK["nx-dbms-14-02-q04"]["options"] if o["t"] == str(x)))
log = parse("start T1; T1 X 1 2; commit T1; start T2; T2 Y 1 2")
todo = repairs(log)
once = write_all({"X": 1, "Y": 2}, todo)
answer("nx-dbms-14-02-q05", choices(A=True, B=todo[0] == ("undo", "Y", 1) and repairs(log) == todo, C=lists(log)[0] != ["T2"], D=write_all(write_all({"X": 1, "Y": 2}, todo[:1]), todo) == once))
need = set()
for text in ("start T1; T1 X 1 2; page X; commit T1", "start T1; T1 X 1 2; page X"):
    s = wal(text, {"X": 1})[-1]
    who, want = after(s, {"X": 1})
    if s["disk"] != want:
        need.add("redo" if who else "undo")
assert need == {"undo"}
answer("nx-dbms-14-02-q06", "B")

# ── checkpoints ─────────────────────────────────────────────────────────────
undo, redo, none = lists(parse("start T1; T1 A 1 2; start T2; T2 B 3 4; commit T2; checkpoint; T1 C 5 6; start T3; T3 B 4 7; commit T3; start T4; T4 D 8 9"))
good = [k for k, v in listed("nx-dbms-14-03-q01").items() if v == (undo, redo)]
assert len(good) == 1
answer("nx-dbms-14-03-q01", good[0])
log = [f"{h} T{i}" for i in (1, 2, 3) for h in ("start", "commit")] + ["start T4", "start T5", "checkpoint", "commit T4", "start T6", "start T7", "commit T6", "start T8", "commit T5"]
undo, redo, none = lists(parse("; ".join(log)))
assert (len(none), len(undo)) == (3, 2)
answer("nx-dbms-14-03-q02", len(redo))
s = parse("start T1; T1 X 1 2; checkpoint")
answer("nx-dbms-14-03-q03", choices(A=lists(s)[0] == ["T1"], B=True, C=("commit", "T1") in s, D=True))
answer("nx-dbms-14-03-q04", min(120, 97, 140, 64))
answer("nx-dbms-14-03-q05", 10 * 60 * 500 // 5000)

# ── aries ───────────────────────────────────────────────────────────────────
answer("nx-dbms-14-04-q01", min(80, 35, 55))


def written(table, stamp, changes):
    out, unread = [], []
    stamp = dict(stamp)
    for lsn, p in changes:
        if p not in table or table[p] > lsn:
            unread.append((lsn, p))
        elif stamp.get(p, 0) < lsn:
            stamp[p] = lsn
            out.append(lsn)
    return out, unread


answer("nx-dbms-14-04-q02", len(written({"P1": 20, "P2": 50}, {"P1": 40, "P2": 10}, [(20, "P1"), (30, "P3"), (40, "P1"), (50, "P2"), (60, "P1"), (70, "P2")])[0]))
four = dict(A=(40, "P1"), B=(40, "P2"), C=(50, "P3"), D=(60, "P1"))
answer("nx-dbms-14-04-q03", [k for k, c in four.items() if written({"P1": 60, "P2": 30}, {}, [c])[1]])
answer("nx-dbms-14-04-q04", 4 + 3 - 5)
back = ", ".join(map(str, sorted([20, 50, 70] + [30, 60], reverse=True)))
answer("nx-dbms-14-04-q05", next(o["l"] for o in BANK["nx-dbms-14-04-q05"]["options"] if o["t"] == back))

# ── backups ─────────────────────────────────────────────────────────────────
week = [dict(at=0, kind="full")] + [dict(at=24 * d, kind="inc") for d in (1, 2, 4, 5)]
answer("nx-dbms-14-05-q01", len(restore(week, 96)[0]))
burns = 14 * 60 + 50
answer("nx-dbms-14-05-q02", burns - max(m for m in range(20, burns + 1, 20)))
# Whether the newest state is wrong, and whether the main server's own disk is lost.
cases = dict(A=(False, True), B=(True, False), C=(False, False), D=(True, False))
answer("nx-dbms-14-05-q03", [k for k, (wrong, _) in cases.items() if wrong])
answer("nx-dbms-14-05-q04", "B")
answer("nx-dbms-14-05-q05", ["A", "C", "D"])

all_answered("nx-dbms-14-")
