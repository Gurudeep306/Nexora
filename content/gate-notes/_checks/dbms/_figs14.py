"""The figures of chapter 14. Run `python3 content/gate-notes/_checks/dbms/_figs14.py` after a change."""
from _figs import Figures

FIGS = Figures("14")
add = FIGS.add

# The payment that runs through the chapter: Asha pays a fee of 500 (A her account, C the college), Ravi pays 200 (R) and is caught by the crash.
MONEY = dict(A=1000, C=200, R=700)
PAY = "start T1; T1 A 1000 500; T1 C 200 700; commit T1"
STORY = "start T1; T1 A 1000 500; start T2; T2 R 700 500; T1 C 200 700; commit T1; T2 C 700 900"

# ── write-ahead-log ─────────────────────────────────────────────────────────
add("half", "story/tell", "Half a payment", "Which of the two pages was written?", nodes=[
    dict(id="you", part="person", name="Asha", at=[0, 0]), dict(id="mem", part="server", name="Memory", at=[1, 0]), dict(id="disk", part="database", name="Disk", at=[2, 0])],
    links=[dict(a="you", b="mem"), dict(a="mem", b="disk")], steps=[
    dict(title="Asha pays a fee of 500", why="Two numbers must change: her account A and the college’s account C. They stand in two pages.", notes=dict(mem="A 1000, C 200", disk="A 1000, C 200"), packets=[dict(id="p", at=["you", "mem", 0.5], name="pay", tone="now")]),
    dict(title="Memory changes both", why="Work happens in memory, because it is about a thousand times faster than the disk.", notes=dict(mem="A 500, C 700"), tones=dict(mem="now")),
    dict(title="The first page is written", why="A disk writes one page after the other. A is on its way, C comes next.", notes=dict(disk="A 500, C 200"), packets=[dict(id="a", at="disk", name="A", tone="now")]),
    dict(title="The power fails", why="Memory is empty. On the disk A has been paid from, and C never got the money: 500 have vanished.", notes=dict(mem="empty", disk="A 500, C 200"), tones=dict(mem="gone", disk="bad"), links={"mem>disk": dict(state="cut")}, result="500 are gone"),
    dict(title="Nobody can repair it", why="The two numbers on the disk do not say what was going on. Was it a payment? How much? That knowledge stood only in memory.", tones=dict(disk="now")),
])
add("rule", "recovery/run", "Page first or log first?", "Choose “Log first” and play it again.", wide=True, start=dict(A=1000, C=200), do="start T1; T1 A 1000 500; page A", crash=3, rule=True)
add("crash", "recovery/run", "One payment, any crash", "Move the crash to every step. Is it ever half a payment?", wide=True, start=dict(A=1000, C=200), do="start T1; T1 A 1000 500; page A; T1 C 200 700; commit T1; page C", crash=4)
add("ex-told-too-late", "recovery/run", "One line too short", start=dict(X=5), do="start T1; T1 X 5 8; log; log", crash=3)
add("ex-page-out", "recovery/run", "The page was out already", start=dict(X=5), do="start T1; T1 X 5 8; page X", crash=3)
add("ex-three", "recovery/run", "Three transactions", wide=True, start=dict(X=5, Y=6, Z=7), do="start T1; start T2; T1 X 5 8; T2 Y 6 9; commit T1; start T3; T3 Z 7 1; page Y", crash=8)
add("told", "recovery/told", "Your turn: who is committed?", start=dict(X=5, Y=6), do="start T1; T1 X 5 8; start T2; T2 Y 6 9; commit T2; T1 X 8 3", ask="The power fails now. Which transactions are committed?", options=["T1", "T2", "T1, T2", "none"])
add("order", "recovery/run", "May page X go out?", "Follow the column “Where” before page X moves.", wide=True, start=dict(X=5, Y=6), do="start T1; T1 X 5 8; log; T1 Y 6 9; page X; T1 X 8 2; page X", calm=True)
add("ex-other-page", "recovery/run", "The tail holds another page's record", start=dict(X=5, Y=6), do="start T1; T1 X 5 8; log; T1 Y 6 9; page X", calm=True)
add("ex-commit-last", "recovery/run", "Pages first, commit last", start=dict(X=5, Y=6), do="start T1; T1 X 5 8; T1 Y 6 9; page X; page Y; commit T1", calm=True)
add("ex-one-write", "recovery/run", "One write for two commits", start=dict(X=5, Y=6), do="start T1; start T2; T1 X 5 8; T2 Y 6 9; log", calm=True)

# ── undo-redo ───────────────────────────────────────────────────────────────
add("restart", "recovery/restart", "The restart, step by step", "Change what had reached the disk. Do the last values change?", wide=True, log="start T1; T1 A 1000 500; start T2; T2 R 700 500; T1 C 200 700; commit T1; T2 C 700 900", any=True)
add("lists", "recovery/pick", "Your turn: undo or redo?", log="start T1; T1 X 5 8; start T2; T2 Y 6 9; commit T2; start T3; T3 Z 1 2; T1 X 8 3; commit T1", ask="The crash comes after record 9. Which transactions are in which list?", undo=["T1", "T3", "T1, T3", "none"], redo=["T2", "T1, T2", "T1, T2, T3", "none"])
add("ex-none", "recovery/restart", "No commit at all", log="start T1; T1 X 5 8; T1 X 8 2")
add("ex-twice", "recovery/restart", "One item, two writers", log="start T1; T1 X 5 8; commit T1; start T2; T2 X 8 3; T2 X 3 4")
add("ex-abort", "recovery/restart", "Undo first, or redo first?", order=True, log="start T1; T1 X 5 8; abort T1; start T2; T2 X 5 9; commit T2")
add("again", "recovery/again", "Crashed twice", "Move the second crash. The end stays the same.", wide=True, log="start T1; T1 X 5 8; commit T1; start T2; T2 Y 6 9; T2 Y 9 4", disk=dict(X=5, Y=4), stop=2)
add("ex-at-once", "recovery/again", "Stopped before the first repair", log="start T1; T1 X 5 8; commit T1", disk=dict(X=5), stop=0)
add("ex-all-done", "recovery/again", "Stopped after the last repair", log="start T1; T1 X 5 8; commit T1; start T2; T2 X 8 1", disk=dict(X=1), stop=2)
add("policy", "recovery/policy", "Four worlds, one crash", "Try all four. Which of them needs nothing?", wide=True, start=dict(X=5, Y=6), one=dict(x="X", new=8), two=dict(x="Y", new=9))
add("ex-late-pages", "recovery/run", "No-steal and no-force", start=dict(X=5, Y=6), do="start T1; start T2; T1 X 5 8; T2 Y 6 9; commit T1", crash=5)
add("ex-early-page", "recovery/run", "A stolen page", start=dict(X=5, Y=6), do="start T1; start T2; T1 X 5 8; T2 Y 6 9; page Y; page X; commit T1", crash=7)
add("lab", "recovery/lab", "Your own log", "One record on each line: start T1, then T1 X 5 8 for “T1 changes X from 5 to 8”, then commit T1.", tries=[
    dict(name="A payment and a loser", log=STORY),
    dict(name="With a checkpoint", log="start T1; T1 X 5 8; start T2; commit T1; checkpoint; T2 Y 6 9; start T3; T3 X 8 1; commit T3"),
    dict(name="Taken back", log="start T1; T1 X 5 8; abort T1; start T2; T2 X 5 9; commit T2"),
])

# ── checkpoints ─────────────────────────────────────────────────────────────
FIVE = "start T1; T1 A 1 2; start T2; commit T1; T2 B 3 4; start T3; T3 C 5 6; commit T2; T3 D 7 8; start T4; T4 A 2 9; commit T4"
add("long-log", "recovery/range", "Why read all of it?", "Set the checkpoint to 0: then there is none.", wide=True, log="start T1; T1 A 1 2; commit T1; start T2; T2 B 3 4; commit T2; start T3; T3 C 5 6; T3 A 2 7", at=6)
add("bars", "recovery/bars", "Undo, redo or nothing?", "Move the checkpoint. Which bars change their list?", wide=True, log=FIVE, at=6)
add("ex-before", "recovery/bars", "All of it before the line", log="start T1; T1 X 5 8; commit T1; start T2; T2 Y 6 9", at=3, fixed=True)
add("ex-across", "recovery/bars", "Two bars across the line", log="start T1; T1 X 5 8; start T2; T2 Y 6 9; commit T1; T2 Y 9 1", at=4, fixed=True)
add("ex-four", "recovery/bars", "All kinds at once", log="start T1; start T2; T1 X 5 8; commit T1; start T3; T2 Y 6 9; T3 Z 1 2; commit T3; start T4; T4 X 8 3", at=5, fixed=True)
add("cp-lists", "recovery/pick", "Your turn: with a checkpoint", log="start T1; T1 X 5 8; start T2; commit T1; checkpoint; T2 Y 6 9; start T3; T3 X 8 1; commit T3", ask="The crash comes now. Which transactions are in which list?", undo=["T2", "T1, T2", "T2, T3", "none"], redo=["T3", "T1, T3", "T1", "none"])
add("range", "recovery/range", "How much of the log is read?", "Move the checkpoint later. What gets shorter, and what does not?", wide=True, log="start T1; T1 A 1 2; start T2; T2 B 3 4; commit T1; start T3; T3 C 5 6; commit T3; T2 D 7 8", at=5)
add("ex-short", "recovery/range", "Nobody at work at the checkpoint", log="start T1; T1 X 5 8; commit T1; start T2; T2 Y 6 9", at=3, fixed=True)
add("ex-far", "recovery/range", "An old transaction", log="start T1; T1 X 5 8; start T2; T2 Y 6 9; commit T2; T1 Z 1 2; start T3; commit T3", at=6, fixed=True)

# ── aries ───────────────────────────────────────────────────────────────────
RUN = "start T1; T1 P1 5 8; start T2; T2 P2 6 9; flush P1; checkpoint; T1 P3 1 4; commit T1; flush P2; T2 P1 8 2; T2 P2 9 7"
add("stamp", "recovery/pass2", "The stamp tells", "Look at the stamp of the page before each step.", wide=True, run="start T1; T1 P1 5 8; flush P1; T1 P1 8 3; T1 P2 6 7; commit T1")
add("pass1", "recovery/pass1", "First pass: analysis", "Follow the two small tables.", wide=True, run=RUN)
add("pass2", "recovery/pass2", "Second pass: redo", "Which changes are skipped, and by which test?", wide=True, run=RUN)
add("pass3", "recovery/pass3", "Third pass: undo", "Each CLR says where to go on.", wide=True, run=RUN)
add("ex-all-out", "recovery/pass2", "Every page was written", run="start T1; T1 P1 5 8; T1 P2 6 9; commit T1; flush P1; flush P2")
add("ex-loser-too", "recovery/pass2", "A loser is repeated", run="start T1; start T2; T1 P1 5 8; T2 P2 6 9; commit T1")
add("ex-two-losers", "recovery/pass3", "Two losers", run="start T1; start T2; T1 P1 5 8; T2 P2 6 9; T1 P3 1 2")
add("ex-half-undone", "recovery/pass3", "A crash during the undo", "Move the second crash.", wide=True, run="start T1; T1 P1 5 8; T1 P2 6 9; T1 P1 8 3", stop=1)
add("losers", "recovery/lost", "Your turn: the first pass", run="start T1; T1 P1 5 8; start T2; T2 P2 6 9; flush P1; checkpoint; commit T2; start T3; T3 P4 8 4; T1 P3 1 2", ask="The crash comes after the last record. What does the analysis find?", losers=["T1", "T1, T3", "T1, T2, T3", "T3"], **{"from": ["20", "40", "50", "80"]})

# ── backups ─────────────────────────────────────────────────────────────────
WEEK = [[0, "Sun"], [24, "Mon"], [48, "Tue"], [72, "Wed"], [96, "Thu"], [120, "Fri"]]
add("moment", "recovery/copies", "Back to the minute before", "Move the wanted hour. Which copies change, which stay?", wide=True, max=120, copies=[dict(at=0, kind="full"), dict(at=24, kind="inc"), dict(at=48, kind="inc"), dict(at=72, kind="inc")], log=102, want=90, days=WEEK, free=True)
add("replica", "story/tell", "A replica copies the mistake too", "What would a backup from last night hold?", nodes=[
    dict(id="you", part="person", name="Clerk", at=[0, 0]), dict(id="main", part="database", name="Main server", at=[1, 0]), dict(id="copy", part="database", name="Replica", at=[2, 0])],
    links=[dict(a="you", b="main"), dict(a="main", b="copy")], steps=[
    dict(title="Two servers hold the same rows", why="Every change goes to the replica within a moment. If one machine burns, the other goes on.", notes=dict(main="8 students", copy="8 students")),
    dict(title="A clerk deletes the wrong rows", why="The WHERE was forgotten. For the database it is a correct, committed change.", notes=dict(main="0 students"), tones=dict(main="bad"), packets=[dict(id="d", at="main", name="delete", tone="now")]),
    dict(title="The replica does its duty", why="It copies this change as fast as any other.", notes=dict(copy="0 students"), tones=dict(copy="bad"), packets=[dict(id="d", at=["main", "copy", 0.6], name="delete", tone="now")]),
    dict(title="Both are empty", why="A replica protects against a broken machine. Against a wrong command only an older copy helps: a backup, and the log up to the minute before.", result="8 rows are gone twice"),
])
add("ex-inc", "recovery/copies", "A copy every night", max=120, copies=[dict(at=0, kind="full"), dict(at=24, kind="inc"), dict(at=48, kind="inc"), dict(at=72, kind="inc")], want=80, days=WEEK)
add("ex-diff", "recovery/copies", "Differential copies", max=120, copies=[dict(at=0, kind="full"), dict(at=24, kind="diff"), dict(at=48, kind="diff"), dict(at=72, kind="diff")], want=80, days=WEEK)
add("ex-log", "recovery/copies", "The log archive helps", max=120, copies=[dict(at=0, kind="full"), dict(at=48, kind="full")], log=70, want=60, days=WEEK)
add("shadow", "recovery/shadow", "Two page tables, one root", "Let the power fail before and after the switch.", wide=True, pages=[5, 6, 7], change=[dict(page=2, value=9), dict(page=3, value=1)])
add("ex-one-page", "recovery/shadow", "One page changes", pages=[5, 6], change=[dict(page=1, value=8)])
add("ex-both-pages", "recovery/shadow", "Every page changes", pages=[5, 6], change=[dict(page=1, value=8), dict(page=2, value=9)])
FIGS.scene("whole", "A crash, from the first write to the restore", ["half", "rule", "crash", "restart", "again", "bars", "pass1", "pass2", "pass3", "moment"], "Each act is a figure of this chapter. Open the one you want to see again.")

if __name__ == "__main__":
    FIGS.write()
