"""Chapter 9: the key of every past question worked out again and compared with the bank. The storage questions are
settled by small programs: one that uses only the feature in question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs09 import FIGS
from _lib09 import a_stack_is_enough, bank, key, one_record_is_enough, option, out, run

FACT = FIGS.program("ex-stack-fact", N=3)
LIST = FIGS.program("ex-new-node")
DYNAMIC = "int x = 1; void show() { print(x); } void main() { int x = 2; show(); }"
GLOBAL = "int g = 1; void main() { g += 1; print(g); }"
NESTED = FIGS.program("ex-no-recursion")
NESTED_REC = FIGS.program("ex-links-recursive")
UP = FIGS.program("closure")
heap = lambda program: "new(" in program

# ── Storage ─────────────────────────────────────────────────────────────────
# Recursion and static memory exclude each other; nothing else here needs more than a stack, except cells made with new.
assert not one_record_is_enough(FACT) and a_stack_is_enough(FACT) and not heap(FACT)
assert run(DYNAMIC, "dynamic").out == ["2"] and a_stack_is_enough(DYNAMIC, scope="dynamic") and one_record_is_enough(DYNAMIC, scope="dynamic")
assert one_record_is_enough(GLOBAL)
# The cells of the list are read after the calls that made them: in a record they would be gone.
assert out(LIST) == "4 9" and not a_stack_is_enough(FIGS.program("ex-dangling"))
key("cse-1994-a-1", "A")
key("cse-1997-a-10", "B")
key("cse-2010-cs-14", "C")
key("cse-1997-a-8", "C")
# 1 true, 2 false (fact collects nothing), 3 true (a new record for each call), 4 false (fact has no heap).
true = {"1", "3"}
said = {l: set(option("cse-2014-3-cs-18", l).replace(" only", "").split(" and ")) for l in "ABCD"}
key("cse-2014-3-cs-18", next(l for l, s in said.items() if s == true))
# I: fact has no globals and no nesting, and one record is not enough. II: links are needed only with nesting.
# III: a stack is dynamic allocation. IV: nesting with recursion runs on a stack. V: a returned inner function does not.
facts = {
    "I": one_record_is_enough(FACT),
    "II": all(c.around.name == "globals" for c in run(FACT).calls) and any(c.around.name != "globals" for c in run(NESTED).calls),
    "III": not a_stack_is_enough(FACT),
    "IV": not a_stack_is_enough(NESTED_REC),
    "V": not a_stack_is_enough(UP) and run(UP, keep=True).out == ["1"],
}
holds = {k for k, v in facts.items() if v}
says = {l: set(option("cse-2008-cs-54", l).replace(" only", "").replace(" and", ",").replace(",,", ",").replace(" ", "").split(",")) for l in "ABCD"}
key("cse-2008-cs-54", next(l for l, s in says.items() if s == holds))

# ── Activation records ──────────────────────────────────────────────────────
key("cse-2021-1-cs-4", "C")  # both proved for every tree with up to 7 calls in ch09_lessons.py
TREE23 = """
void main() { f1(); f2(2); f3(); }
int f1() { return 1; }
int f2(X) { f3(); if (X == 1) return f1(); else return X * f2(X - 1); }
int f3() { return 5; }
"""


def shape(r, c):
    kids = [k for k in r.calls if k.caller is c]
    return c.name + (f"( {', '.join(shape(r, k) for k in kids)} )" if kids else "")


r = run(TREE23)
assert shape(r, r.calls[0]) == option("cse-2023-cs-26", "A").strip()
key("cse-2023-cs-26", "A")
between = lambda n: len(run(FIGS.program("ex-stack-fact", N=n)).stack(n + 2)) - 2
assert [between(n) for n in range(4)] == [0, 1, 2, 3]
key("cse-2002-a-17", "B")

# ── Links and displays ──────────────────────────────────────────────────────
# C is called only once five records are there: X counts the calls of B.
Q69 = """
void main() {
  int X = 0;
  void A() {
    int Y;
    void B() {
      int Z;
      void C() { int Z; }
      X++;
      C();
      if (X < 2) A();
    }
    B();
  }
  A();
}
"""
r = run(Q69)
five = max((r.stack(i + 1) for i in range(len(r.calls)) if len(r.stack(i + 1)) == 5), key=len)
assert five == ["main", "A", "B", "A", "B"]
on = [c for c in r.calls if c.name != "C"][:5]
assert [(c.name, on.index(c.around), on.index(c.caller)) for c in on[1:]] == [("A", 0, 0), ("B", 1, 1), ("A", 0, 2), ("B", 3, 3)]
# No other chain has five records: A calls only B, B calls C or A, C calls nobody.
NEXT = {"Main": "A", "A": "B", "B": "CA", "C": ""}
chains = [["Main"]]
for _ in range(4):
    chains = [c + [n] for c in chains for n in NEXT[c[-1]]]
assert chains == [["Main", "A", "B", "A", "B"]]
assert bank("cse-1997-b-69")["answer"].startswith("Bottom→top: Main(X) ; A(Y) [SL→Main, DL→Main] ; B(Z) [SL→A, DL→A] ; A(Y) [SL→Main, DL→B] ; B(Z) [SL→second A, DL→second A]")

Q64 = """
void main() {
  void exchange() { }
  void qsort(m, n) {
    void partition(m, n) { exchange(); }
    if (n == 9) qsort(1, 3);
    else partition(m, n);
  }
  qsort(1, 9);
}
"""
r = run(Q64)
assert [(c.label, c.around.label) for c in r.calls[1:]] == [("qsort(1, 9)", "main"), ("qsort(1, 3)", "main"), ("partition(1, 3)", "qsort(1, 3)"), ("exchange", "main")]
assert bank("cse-1999-b-64")["answer"] == "Access links: qsort(1,9)→sort, qsort(1,3)→sort, partition(1,3)→qsort(1,3), exchange(1,3)→sort."

Q36 = """
void main() {
  int n = 0;
  void A1() { n++; if (n == 1) A2(); }
  void A2() {
    void A21() { A1(); }
    A21();
  }
  A1();
}
"""
r = run(Q36)
assert [c.name for c in r.calls] == ["main", "A1", "A2", "A21", "A1"]
assert [c.around.name for c in r.calls[1:]] == ["main", "main", "A2", "main"]
key("cse-2012-cs-36", "D")

Q10 = """
void main() {
  void A() {
    void B() {
      void A() { }
      A();
    }
    B();
  }
  A();
}
"""


def display(r, n):
    """The display when the nth call starts: the access chain, outermost first."""
    c, chain = r.calls[n - 1], []
    while c.level:
        chain.append(c)
        c = c.around
    return chain[::-1]


r = run(Q10)
assert r.stack(2) == ["main", "A"] and display(r, 2) == r.calls[:2]
assert r.stack(4) == ["main", "A", "B", "A"] and display(r, 4) == r.calls and [c.level for c in r.calls] == [1, 2, 3, 4]
assert bank("cse-1992-b-10-b")["answer"].endswith("At y: stack Test, A(outer), B, A(inner); display d[1]=Test, d[2]=A(outer), d[3]=B, d[4]=A(inner)")
assert option("cse-1998-a-50", "C") == "display"
key("cse-1998-a-50", "C")
print("chapter 9: 14 past questions agree")
