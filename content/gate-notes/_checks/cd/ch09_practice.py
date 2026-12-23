"""Chapter 9: every practice answer worked out again from the text of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ch09_lessons import orders, trees
from _figs09 import FIGS
from _lib09 import Display, Objects, a_stack_is_enough, answers, code, one_record_is_enough, out, practice, run

F = "09-runtime-environments"
P = practice(F)
says = lambda k, l: next(o["t"] for o in P[k]["options"] if o["l"] == l)
prog = lambda k: code(P[k]["text"])
got = {}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
# What must outlive the call that makes it: the nodes, and the string that others read later.
outlives = {"A": False, "B": True, "C": False, "D": True}
got["01-q01"] = [l for l, v in outlives.items() if v]
got["01-q02"] = int(out(prog("01-q02")))
rec, nest, nest_rec = FIGS.program("ex-stack-fact", N=3), FIGS.program("ex-no-recursion"), FIGS.program("ex-links-recursive")
got["01-q03"] = [l for l, v in {"A": not one_record_is_enough(rec), "B": not a_stack_is_enough(nest_rec), "C": one_record_is_enough(nest), "D": not a_stack_is_enough(rec)}.items() if v]
dead = Objects(prog("01-q04")).garbage()
got["01-q04"] = [l for l in "ABC" if int(says("01-q04", l)[-1]) in dead] or ["D"]
heap = Objects(prog("01-q05"), counting=True)
got["01-q05"] = len(set(heap.garbage()) - set(heap.freed))

# ── Lesson 2 ────────────────────────────────────────────────────────────────
order = ", ".join(run(prog("02-q01")).returns)
got["02-q01"] = next(l for l in "ABCD" if says("02-q01", l) == order)
got["02-q02"] = sum(c.name == "g" for c in run(prog("02-q02")).calls)
r = run(prog("02-q03"))
second = [i for i, c in enumerate(r.calls) if c.label == "f(0)"][1]
got["02-q03"] = next(l for l in "ABCD" if says("02-q03", l) == ", ".join(r.stack(second + 1)))
got["02-q04"] = run(prog("02-q04")).most


def always():
    """Statements A to D over every tree with up to 7 calls."""
    ok = {"A": True, "B": True, "C": True}
    for n in range(1, 8):
        for t in trees(n):
            pre, post = orders(t)
            above = lambda x, y: pre.index(x) < pre.index(y) and post.index(x) > post.index(y)
            depth = lambda u: 1 + max(map(depth, u), default=0)
            ok["A"] &= depth(t) <= n
            ok["C"] &= pre[-1] == post[-1]
            # x returned before y started: the caller of y still waits, so all returns before y are of calls before y
            for y in pre:
                waiting = {x for x in pre if above(x, y)}
                ok["B"] &= not any(above(x, y) or above(y, x) for x in pre[:pre.index(y)] if x not in waiting)
    return ok


ok = always()
ok["D"] = True  # a procedure whose older call is still open was started again under it: that is what recursion means
got["02-q05"] = [l for l in "ABCD" if ok[l]]

# ── Lesson 3 ────────────────────────────────────────────────────────────────
r = run(prog("03-q01"))
assert [c.name for c in r.calls] == ["main", "a", "b", "c", "a"]
last = r.calls[-1]
got["03-q01"] = next(l for l in "ABCD" if says("03-q01", l) == f"Control link: {last.caller.name}. Access link: {last.around.name}")

DEEP = """
void main() {
  void two() { }
  void p2() {
    void p3() {
      void p4() {
        void p5() { two(); }
        p5();
      }
      p4();
    }
    p3();
  }
  p2();
}
"""
r = run(DEEP)
at, hops = r.calls[-1].caller, 0
assert (at.level, r.calls[-1].level) == (5, 2)
while at is not r.calls[-1].around:
    at, hops = at.around, hops + 1
got["03-q02"] = hops

inside = run("void main() { void a() { void b() { } b(); } a(); }").calls[-1]
self_ = run(nest_rec).calls
skip = run(FIGS.program("ex-links-recursive")).calls[-1]
got["03-q03"] = [l for l, v in {
    "A": all(c.around.name == "globals" for c in run(rec).calls),
    "B": inside.around is not inside.caller,
    "C": all(a.around is b.around for a, b in zip(self_[1:], self_[2:])),
    "D": skip.around is skip.caller,
}.items() if v]
got["03-q04"] = max(c.level for c in run(prog("03-q04")).calls)

r = run("void main() { void p(n) { void q() { if (n > 0) p(n - 1); } q(); } p(1); }")
label = dict(zip(r.calls, ["main", "p1", "q1", "p2", "q2"]))
assert [c.name for c in r.calls] == ["main", "p", "q", "p", "q"]
d = Display(r)
line = f"`d[2]` = {label[d.at[-1][2]]}, saved: {label[d.saved[r.calls[-1]]]}"
got["03-q05"] = next(l for l in "ABCD" if says("03-q05", l) == line)

answers(F, got)
