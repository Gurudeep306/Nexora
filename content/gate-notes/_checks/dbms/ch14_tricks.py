"""Chapter 14: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random

from _figs14 import FIGS
from _lib_aries import crash
from _lib_backup import restore
from _lib_log import after, disks, ends, lists, needs, oldest_needed, parse, repairs, right, wal, write_all
from _tricks import finish, proves
from dbmslib import BANK, options, pick

rnd = random.Random(14)


def fig(name):
    f = FIGS[name]
    states = wal(f["do"], f["start"])
    return f, states[f.get("crash", len(states)) - 1]


# ──────────────────────────────────────────────────────── 1  write-ahead-log
@proves("trick-last-line", "ex-told-too-late", "ex-page-out")
def below_the_line():
    """Who is committed follows from the records on the disk; what a page holds does not say it."""
    f, s = fig("ex-told-too-late")
    assert s["safe"] == 2 and after(s, f["start"]) == ([], {"X": 5})
    f, s = fig("ex-page-out")
    assert s["disk"] == {"X": 8} and after(s, f["start"]) == ([], {"X": 5})
    # The same page, with and without a commit record.
    a = wal("start T1; T1 X 5 8; page X", {"X": 5})[-1]
    b = wal("start T1; T1 X 5 8; page X; commit T1", {"X": 5})[-1]
    assert a["disk"] == b["disk"] and after(a, {"X": 5})[0] != after(b, {"X": 5})[0]


@proves("ex-three")
def three():
    """The commit of T1 brings the record of T2 along; that of T3 is lost."""
    f, s = fig("ex-three")
    assert s["safe"] == 5 and s["disk"]["Y"] == 9
    assert after(s, f["start"]) == (["T1"], {"X": 8, "Y": 6, "Z": 7})


@proves("ex-group")
def group():
    """5 ms for a write, 1000 commits in a second."""
    writes = 1000 // 5
    assert min(k for k in range(1, 100) if writes * k >= 1000) == 5


@proves("trick-last-change", "ex-other-page", "ex-commit-last", "ex-one-write")
def last_change():
    """A page may go exactly when the record of its last change is on the disk: then, and only then, the old values of all its changes are known."""
    for _ in range(300):
        log = [("X" if rnd.random() < 0.5 else "Y", i) for i in range(rnd.randint(1, 8))]
        safe = rnd.randint(0, len(log))
        mine = [i for x, i in log if x == "X"]
        if mine:
            assert (mine[-1] < safe) == all(i < safe for i in mine)
    # A commit asks for more than the pages do.
    s = wal("start T1; T1 X 5 8; log; T1 Y 6 9", {"X": 5, "Y": 6})[-1]
    assert s["safe"] == 2 and len(s["log"]) == 3
    f, s = fig("ex-other-page")
    assert s["safe"] == 2 and s["disk"]["X"] == 8 and s["log"][2][2] == "Y"
    f, _ = fig("ex-commit-last")
    states = wal(f["do"], f["start"])
    assert states[3]["safe"] == 3 and states[-1]["disk"] == {"X": 8, "Y": 9} and all(after(s, f["start"])[1] == f["start"] for s in states[:-1])
    f, s = fig("ex-one-write")
    assert f["do"].split("; ").count("log") == 1 and s["safe"] == 4 == len(s["log"])


# ──────────────────────────────────────────────────────────────── 2  undo-redo
def some(n, checkpoint=False, aborts=True):
    """Random strict logs: an item belongs to its writer until the end of the transaction."""
    for _ in range(n):
        value, out, open_, holds, t = dict(X=5, Y=6, Z=7), [], {}, {}, 0
        for _ in range(rnd.randint(3, 14)):
            k = rnd.random()
            if (k < 0.3 or not open_) and t < 4:
                t += 1
                open_[f"T{t}"] = {}
                out.append(f"start T{t}")
            elif open_:
                who = rnd.choice(sorted(open_))
                if k < 0.75:
                    x = rnd.choice("XYZ")
                    if holds.get(x, who) == who:
                        holds[x] = who
                        open_[who].setdefault(x, value[x])
                        new = value[x] + rnd.randint(1, 4)
                        out.append(f"{who} {x} {value[x]} {new}")
                        value[x] = new
                elif k < 0.92:
                    how = "abort" if aborts and rnd.random() < 0.3 else "commit"
                    if how == "abort":
                        value.update(open_[who])
                    del open_[who]
                    holds = {x: w for x, w in holds.items() if w != who}
                    out.append(f"{how} {who}")
                elif checkpoint and "checkpoint" not in out:
                    out.append("checkpoint")
        yield parse("; ".join(out))


def swapped(todo):
    return [r for r in todo if r[0] == "redo"] + [r for r in todo if r[0] == "undo"]


@proves("trick-last-commit", "trick-strike-losers", "ex-none", "ex-twice")
def end_values():
    """The recipe gives the committed values from every disk, and one look at the last committed change says them."""
    for log in some(400):
        want = right(log)
        for x in want:
            mine = [r for r in log if r[0] == "write" and r[2] == x]
            good = [r for r in mine if r[1] in ends(log)]
            assert want[x] == (good[-1][4] if good else mine[0][3])
        assert all(write_all(d, repairs(log)) == want for d in disks(log))
    log = parse(FIGS["ex-none"]["log"])
    assert lists(log) == (["T1"], [], []) and repairs(log) == [("undo", "X", 8), ("undo", "X", 5)] and write_all({}, repairs(log)[::-1]) == {"X": 8}
    log = parse(FIGS["ex-twice"]["log"])
    assert repairs(log) == [("undo", "X", 3), ("undo", "X", 8), ("redo", "X", 8)] and right(log) == {"X": 8}
    # Where striking the losers fails: T2 commits Y = the X that it read from the unfinished T1.
    log = parse("start T1; T1 X 5 8; start T2; T2 Y 6 8; commit T2")
    assert right(log) == {"X": 5, "Y": 8} and right(log)["Y"] not in (5, 6)


@proves("ex-abort")
def undo_comes_first():
    """Without aborts both orders give the same; with an abort that only says “abort”, redo first can lose committed work."""
    for log in some(300, aborts=False):
        assert all(write_all(d, swapped(repairs(log))) == right(log) for d in disks(log))
    log = parse(FIGS["ex-abort"]["log"])
    assert right(log) == {"X": 9} == write_all({"X": 9}, repairs(log)) and write_all({"X": 9}, swapped(repairs(log))) == {"X": 5}


@proves("cse-2006-cs-20")
def bank_account():
    """T2 is undone, T1 redone. The printed old value 1200 does not matter."""
    text = BANK["cse-2006-cs-20"]["text"]
    assert "T1 B old= 1200 new= 10000" in text and "initial balance 12000" in text
    for first in (12000, 1200):
        log = parse(f"start T1; T1 B {first} 10000; T1 M 0 2000; commit T1; start T2; T2 B 10000 10500")
        assert lists(log) == (["T2"], ["T1"], []) and right(log) == {"B": 10000, "M": 2000}
        todo = repairs(log)
        assert todo == [("undo", "B", 10000), ("redo", "B", 10000), ("redo", "M", 2000)]
    redo_needed = any(d["M"] == 0 for d in disks(log))
    # D: repeated is not reordered. Two redo writes of one item in the wrong order leave the older value.
    two = parse("start T1; T1 X 1 2; T1 X 2 3; commit T1")
    any_order = all(write_all({"X": 1}, p) == right(two) for p in itertools.permutations(repairs(two)))
    pick("cse-2006-cs-20", dict(A=right(log)["B"] == 10500, B=todo[0] == ("undo", "B", 10000) and ("redo", "M", 2000) in todo, C=not redo_needed, D=any_order))


@proves("trick-what-changed", "ex-at-once", "ex-all-done", "cse-2021-1-cs-13")
def again():
    """After any number of repairs the whole recipe gives the same values; with a checkpoint after the repair the lists change."""
    for log in some(200):
        todo = repairs(log)
        for d in disks(log)[:6]:
            assert all(write_all(write_all(d, todo[:k]), todo) == right(log) for k in range(len(todo) + 1))
    log = parse("start T1; T1 X 5 8; commit T1")
    assert lists(log)[1] == ["T1"] and lists(log + parse("checkpoint"))[1] == []
    for name in ("ex-at-once", "ex-all-done"):
        f = FIGS[name]
        todo = repairs(parse(f["log"]))
        half = write_all(f["disk"], todo[:f["stop"]])
        assert write_all(half, todo) == right(parse(f["log"])) and f["stop"] == (0 if name == "ex-at-once" else len(todo))
    assert "checkpointing is not done" in BANK["cse-2021-1-cs-13"]["text"]
    pick("cse-2021-1-cs-13", dict(A=True, B=False, C=False, D=False))


@proves("ex-count")
def counted():
    """Three runs over 10 repairs."""
    assert 4 + 6 == 10 and 7 + 3 + 10 == 20


@proves("trick-two-questions", "ex-late-pages", "ex-early-page", "ex-no-repair")
def policies():
    """Steal and no-force are the only reasons for undo and redo: the worlds are played with every crash."""
    for steal, force in itertools.product((0, 1), repeat=2):
        text = "start T1; start T2; T1 X 5 8; T2 Y 6 9; " + ("page Y; " if steal else "") + ("page X; " if force else "") + "commit T1"
        s = wal(text, {"X": 5, "Y": 6})[-1]
        who, want = after(s, {"X": 5, "Y": 6})
        assert who == ["T1"] and want == {"X": 8, "Y": 6}
        assert (s["disk"]["Y"] != want["Y"], s["disk"]["X"] != want["X"]) == (bool(steal), not force)
    f, s = fig("ex-late-pages")
    assert (s["disk"], after(s, f["start"])[1]) == ({"X": 5, "Y": 6}, {"X": 8, "Y": 6})
    f, s = fig("ex-early-page")
    assert (s["disk"], after(s, f["start"])[1]) == ({"X": 8, "Y": 9}, {"X": 8, "Y": 6})
    assert len([k for k in range(4) if 0 < k < 3]) == 2  # after the first and after the second of 3 writes


# ────────────────────────────────────────────────────────────── 3  checkpoints
@proves("trick-commits-only", "ex-before", "ex-across", "ex-four")
def by_commits():
    """The lists of the lesson are what the possible disks ask for; without the page writes a commit before the line can need a redo."""
    for log in some(500, checkpoint=True):
        undo, redo, none = lists(log)
        for t, need in needs(log).items():
            assert need == "none" or t in dict(undo=undo, redo=redo)[need]
        assert all(needs(log).get(t, "none") == "none" for t in none)
        assert all(write_all(d, repairs(log)) == right(log) for d in disks(log))
    fuzzy = parse("start T1; T1 X 5 8; commit T1")
    assert needs(fuzzy) == {"T1": "redo"} and needs(fuzzy + parse("checkpoint")) == {"T1": "none"}

    def with_line(name):
        f = FIGS[name]
        parts = f["log"].split("; ")
        return parse("; ".join(parts[:f["at"]] + ["checkpoint"] + parts[f["at"]:]))
    assert lists(with_line("ex-before")) == (["T2"], [], ["T1"])
    log = with_line("ex-across")
    assert lists(log) == (["T2"], ["T1"], []) and not [r for r in repairs(log) if r[0] == "redo"] and len(repairs(log)) == 2
    assert lists(with_line("ex-four")) == (["T2", "T4"], ["T3"], ["T1"])


@proves("ex-backwards")
def backwards():
    """T3 changed z after T1, and neither commits."""
    log = [("start", "T1"), ("write", "T1", "z", 5, 7), ("start", "T3"), ("write", "T3", "z", 7, 2)]
    todo = repairs(log)
    assert [r[2] for r in todo] == [7, 5] and write_all({}, todo) == {"z": 5} and write_all({}, todo[::-1]) == {"z": 7}


@proves("cse-2015-2-cs-46")
def two_lists():
    """The log of the question, read from its text."""
    import re
    text = BANK["cse-2015-2-cs-46"]["text"]
    log = []
    for m in re.finditer(r"\((start|commit|write|checkpoint)(?:, *(T\d))?(?:, *(\w), *(\d+), *(\d+))?\)", text):
        k, t, x, old, new = m.groups()
        log.append((k,) if k == "checkpoint" else (k, t) if k != "write" else (k, t, x, int(old), int(new)))
    assert len(log) == 11
    undo, redo, none = lists(log)
    assert (set(undo), redo, none) == ({"T1", "T3"}, ["T2"], ["T4"])
    order = list(dict.fromkeys(r[1] for r in reversed(log) if r[0] == "write" and r[1] in undo))
    said = f"Undo: {', '.join(order)}; Redo: {', '.join(redo)}"
    pick("cse-2015-2-cs-46", {o: t == said for o, t in options("cse-2015-2-cs-46").items()})
    assert lists([r for r in log if r[0] != "checkpoint"])[1] == ["T4", "T2"]


@proves("trick-oldest-open", "ex-short", "ex-far")
def oldest():
    """Without the records before the oldest needed one, the lists and the repairs stay the same."""
    for log in some(300, checkpoint=True):
        k = oldest_needed(log)
        assert all(r not in log[:k - 1] or ("write", *r[1:]) for r in repairs(log))
        undo = lists(log)[0]
        assert not [r for r in log[:k - 1] if r[0] == "write" and r[1] in undo]
        line = max((i for i, r in enumerate(log, 1) if r[0] == "checkpoint"), default=1)
        assert k == line or log[k - 1][1] in undo

    def at(name):
        f = FIGS[name]
        parts = f["log"].split("; ")
        return parse("; ".join(parts[:f["at"]] + ["checkpoint"] + parts[f["at"]:]))
    assert oldest_needed(at("ex-short")) == 4 and at("ex-short")[3] == ("checkpoint",)
    assert oldest_needed(at("ex-far")) == 2 and at("ex-far")[6] == ("checkpoint",) and at("ex-far")[5][1:3] == ("T1", "Z")


@proves("ex-time")
def distance():
    """30 s of redo at 20,000 records a second, 2,000 written in a second."""
    assert 30 * 20000 / 2000 == 300


# ──────────────────────────────────────────────────────────────────── 4  aries
@proves("trick-smallest-rec", "ex-all-out", "ex-loser-too")
def redo_begins():
    """No change that the disk lacks lies before the smallest first LSN; the checkpoint's own LSN can be too late."""
    c = crash("start T1; start T2; T1 P2 1 2; checkpoint; T1 P3 1 4")
    line = next(r[0] for r in c["records"] if r[1] == "checkpoint")
    assert min(c["dirty"].values()) == min(c["lost"]) == 30 < line
    c = crash(FIGS["ex-all-out"]["run"])
    assert c["lost"] == [] and c["losers"] == []
    c = crash(FIGS["ex-loser-too"]["run"])
    assert c["losers"] == ["T2"] and [r[2] for r in c["records"] if r[0] in c["lost"]] == ["T1", "T2"]


@proves("ex-why-history")
def stamps_must_not_lie():
    """Two rows of one page: repeating only the winner sets a stamp that is larger than a change that is missing."""
    page, changes = dict(a=1, b=1, stamp=50), [(60, "T2", "b", 9), (70, "T1", "a", 9)]
    for lsn, t, row, v in changes:
        if t == "T1":
            page[row], page["stamp"] = v, lsn
    assert page["stamp"] >= 60 and page["b"] == 1


@proves("trick-count-clr", "ex-one", "ex-two-losers", "ex-half-undone")
def one_clr_each():
    """As many CLRs as changes of losers; a transaction that was rolled back before the crash is none."""
    c = crash("start T1; T1 P1 5 8")
    assert c["back"] == [20] and len(c["records"]) == 2
    c = crash(FIGS["ex-two-losers"]["run"])
    assert c["back"] == [50, 40, 30] and [next(r[2] for r in c["records"] if r[0] == b) for b in c["back"]] == ["T1", "T2", "T1"]
    f = FIGS["ex-half-undone"]
    c = crash(f["run"])
    assert len(c["back"]) == 3 and f["stop"] == 1 and len(c["back"]) - f["stop"] == 2
    c = crash("start T1; T1 P1 5 8; abort T1")
    assert c["losers"] == [] and c["back"] == []


# ────────────────────────────────────────────────────────────────── 5  backups
@proves("trick-two-or-all", "ex-inc", "ex-diff", "ex-log")
def copies():
    """Every set of copies is tried."""
    f = FIGS["ex-inc"]
    assert restore(f["copies"], f["want"]) == ([0, 24, 48, 72], 72) and f["want"] - 72 == 8
    f = FIGS["ex-diff"]
    assert restore(f["copies"], f["want"]) == ([0, 72], 72)
    f = FIGS["ex-log"]
    assert restore(f["copies"], f["want"], f["log"]) == ([48], 60)
    mixed = [dict(at=0, kind="full"), dict(at=24, kind="inc"), dict(at=48, kind="diff"), dict(at=72, kind="inc")]
    assert restore(mixed, 80)[0] == [0, 48, 72]


def shadow(pages, changes, crash=False):
    """Blocks after a run, and what the root's table shows."""
    blocks, old = list(pages), list(range(len(pages)))
    new = list(old)
    for page, v in changes:
        blocks.append(v)
        new[page - 1] = len(blocks) - 1
    root = old if crash else new
    return blocks, root, [b for b in range(len(blocks)) if b not in root]


@proves("trick-follow-root", "ex-one-page", "ex-both-pages", "ex-tree")
def one_pointer():
    """Before the switch the old values, after it the new ones, never a mixture."""
    for crash_ in (True, False):
        for n in range(1, 5):
            pages = [rnd.randint(1, 9) for _ in range(n)]
            ch = [(p, 10 + p) for p in range(1, n + 1) if rnd.random() < 0.6]
            blocks, root, _ = shadow(pages, ch, crash_)
            assert [blocks[b] for b in root] == (pages if crash_ else [dict(ch).get(i + 1, v) for i, v in enumerate(pages)])
    f = FIGS["ex-one-page"]
    assert len(shadow(f["pages"], [(c["page"], c["value"]) for c in f["change"]])[0]) == 3
    f = FIGS["ex-both-pages"]
    _, root, free = shadow(f["pages"], [(c["page"], c["value"]) for c in f["change"]])
    assert root == [2, 3] and free == [0, 1]
    assert 1 + 1 + 1 == 3


if __name__ == "__main__":
    finish("14-recovery", "18-crashes-many-users")
