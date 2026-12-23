"""The figures of chapter 10, written to cd/machines/cd-10-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cd/_figs10.py

Every program stands here once: the check scripts run the same text with _lib09.py.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs09 import Figures, one, program

FIGS = Figures("10")
add = FIGS.add

# ── Lesson 1: scoping ───────────────────────────────────────────────────────
NEST = """
int x = 1;
int y = 2;
void outer(n) {
  int x = 3;
  void inner() {
    int z = 4;
    print(x, y, z);
  }
  inner();
  print(x, n);
}
void main() {
  outer(5);
  print(x);
}
"""
add("boxes", "scope/boxes", "Search outwards from the use", "Pick a name and a line, or a line alone for every name it can use.", program=program(NEST), at=["x at line 7", "y at line 7", "x at line 14", "line 7", "z at line 10"])
PARAM = """
int n = 9;
void f(n) {
  void g() {
    print(n);
  }
  g();
}
void main() {
  f(4);
  print(n);
}
"""
add("ex-box-param", "scope/boxes", "A parameter hides a global", program=program(PARAM), at=["n at line 4", "n at line 10"])
BLOCKS = """
void main() {
  int a = 1;
  {
    int a = 2;
    int b = a;
    {
      int b = 3;
      print(a, b);
    }
    print(a, b);
  }
  print(a);
}
"""
add("ex-box-blocks", "scope/boxes", "Braces are boxes too", program=program(BLOCKS), at=["b at line 8", "b at line 10", "a at line 12"])
LATE = """
int x = 1;
void f() {
  print(x);
  int x = 2;
  print(x);
}
void main() {
  f();
}
"""
add("ex-box-late", "scope/boxes", "Before and after the declaration", program=program(LATE), at=["x at line 3", "x at line 5"])
TWO = """
int x = 1;
void show() {
  print(x);
}
void middle() {
  int x = 2;
  show();
}
void main() {
  show();
  middle();
}
"""
SETS = """
int x = 1;
void change() {
  x = x + 10;
}
void middle() {
  int x = 2;
  change();
  print(x);
}
void main() {
  middle();
  print(x);
}
"""
add("scopes", "scope/run", "One program, two rules", "Switch the scope rule and look where the missing name is found.", focus="names", choose=["scoping"], compare="scoping", tries=[one("Read x", TWO), one("Change x", SETS)])
FIRST = """
int x = 5;
void show() {
  print(x);
}
void main() {
  int x = 6;
  show();
}
"""
add("ex-scope-main", "scope/run", "main has an x of its own", focus="names", choose=["scoping"], compare="scoping", fixed=True, program=program(FIRST))
KEEPS = """
int b;
void next() {
  static int a = 5;
  int b = 1;
  a += b;
  b++;
  print(a, b);
}
void main() {
  static int a = 3;
  next();
  a += 1;
  next();
  print(a, b);
}
"""
add("ex-scope-static-local", "scope/run", "Two called a, two called b, four cells", focus="names", fixed=True, program=program(KEEPS))
CHAIN = """
int x = 1;
void c() {
  print(x);
}
void b() {
  c();
  x = 7;
}
void a() {
  int x = 2;
  b();
  c();
}
void main() {
  a();
  c();
}
"""
add("ex-scope-chain", "scope/run", "Three procedures deep", focus="names", choose=["scoping"], compare="scoping", scoping="dynamic", fixed=True, program=program(CHAIN))
TIMES = ["Language designed", "Program compiled", "Program loaded", "Program running"]
at = lambda what, when, why: {"what": what, "when": TIMES.index(when), "why": why}
WHEN = [
    at("the word while", "Language designed", "The meaning of the keywords is the same for every program."),
    at("the type of int x", "Program compiled", "The declaration says it, so the compiler can check every use of x."),
    at("x under static scope", "Program compiled", "The boxes of the text do not change, so each name leads to its declaration before the program runs."),
    at("address of a global", "Program loaded", "The place is fixed when the program is put into memory."),
    at("x under dynamic scope", "Program running", "It depends on who called, and that is known only during the run."),
    at("the value of x", "Program running", "Each assignment binds a new value."),
]
add("when", "scope/when", "Early on the way, or late", "Everything above the last heading is early binding.", items=WHEN)
add("ex-when-array", "scope/when", "The same array, two answers", items=[
    at("int A[100]", "Program compiled", "The size stands in the text."),
    at("int A[n], n is read", "Program running", "n has a value only after the input has been read."),
])
add("ex-when-call", "scope/when", "Which procedure is called?", items=[
    at("f(3), f declared", "Program compiled", "The name f leads to one procedure of the text."),
    at("g(3), g a parameter", "Program running", "g is whatever procedure the caller has handed over."),
])
add("try-scopes", "scope/predict", "Predict both outputs", focus="names", under=[{"label": "Static", "scoping": "static"}, {"label": "Dynamic", "scoping": "dynamic"}], program=program("""
int x = 1;
void show() {
  print(x);
}
void p() {
  int x = 5;
  show();
  q();
}
void q() {
  x = x + 1;
  show();
}
void main() {
  p();
  show();
}
"""))

# ── Lesson 2: parameter passing ─────────────────────────────────────────────
FIVE = """
int a = 1;
void f(x) {
  x = x + 1;
  a = a + 10;
  print(x);
}
void main() {
  f(a);
  print(a);
}
"""
add("five", "scope/run", "One call, five rules", "Switch the rule. Look at what stands in the record of f, and what happens when f ends.", focus="passing", choose=["passing"], compare="passing", tries=[one("f(a)", FIVE)])
POINTER = """
void swap(p, q) {
  int t = *p;
  *p = *q;
  *q = t;
}
void main() {
  int a = 3;
  int b = 8;
  swap(&a, &b);
  print(a, b);
}
"""
add("ex-c-pointer", "scope/run", "C copies the addresses", focus="passing", fixed=True, program=program(POINTER))
SHARED = """
void change(p) {
  *p = 9;
  p = new(5);
  print(*p);
}
void main() {
  int *a = new(1);
  change(a);
  print(*a);
}
"""
add("ex-shared-object", "runtime/run", "The arrow is copied, the object is not", focus="memory", areas=True, fixed=True, program=program(SHARED))
ELEMENT = """
int i = 1;
int A[4] = {5, 6, 7, 8};
void p(x) {
  i = 3;
  x = 0;
}
void main() {
  p(A[i]);
  print(A[1], A[3]);
}
"""
add("ex-element", "scope/run", "Which element gets the value back?", focus="passing", choose=["passing"], passing="result", compare="passing", fixed=True, program=program(ELEMENT))
SWAP = """
void swap(x, y) {
  int t = x;
  x = y;
  y = t;
}
void main() {
  int a = 3;
  int b = 8;
  swap(a, b);
  print(a, b);
}
"""
BYBY = """
int g = 2;
void f(x) {
  x = x * 5;
  g = g + 1;
  print(x);
}
void main() {
  f(g);
  print(g);
}
"""
add("ref", "scope/run", "Two names for one cell", "Every arrow from a parameter ends at the one cell it names.", focus="passing", passing="reference", tries=[one("Swap", SWAP), one("A global", BYBY)])
add("ex-ref-swap", "scope/run", "The swap that works, and the one that does not", focus="passing", passing="reference", choose=["passing"], fixed=True, program=program(SWAP))
TEMP = """
void addone(x) {
  x = x + 1;
  print(x);
}
void main() {
  int a = 4;
  addone(a * 2);
  print(a);
}
"""
add("ex-ref-temp", "scope/run", "An expression gets a cell without a name", focus="passing", passing="reference", fixed=True, program=program(TEMP))
SAME = """
void f(x, y, z) {
  x = x + 2;
  z = x + y;
}
void main() {
  int a = 1;
  int b = 5;
  f(a, b, a);
  print(a, b);
}
"""
add("ex-ref-same", "scope/run", "Three parameters, two cells", focus="passing", passing="reference", fixed=True, program=program(SAME))
ALIAS = """
int b = 3;
void f(a) {
  a = 5;
  print(b);
  b = 9;
}
void main() {
  f(b);
  print(b);
}
"""
SAMEPAIR = """
void f(x, y) {
  x = x + 1;
  y = y + x;
}
void main() {
  int a = 4;
  f(a, a);
  print(a);
}
"""
add("pair", "scope/pair", "Reference beside value-result", "Both runs take the same step. Look for the first step in which a number differs.", tries=[one("A global", ALIAS), one("Same argument twice", SAMEPAIR)])
CLEAN = """
void f(x, y) {
  x = x + y;
  y = 0;
}
void main() {
  int a = 4;
  int b = 6;
  f(a, b);
  print(a, b);
}
"""
add("ex-pair-clean", "scope/pair", "No cell has two names", tries=[one("This program", CLEAN)])
ORDER = """
void f(x, y) {
  x = 1;
  y = 2;
}
void main() {
  int a = 0;
  f(a, a);
  print(a);
}
"""
add("ex-pair-order", "scope/run", "Two copies go back to one cell", focus="passing", passing="result", fixed=True, program=program(ORDER))
GLOBAL = """
int g = 1;
void f(x) {
  x = x + 1;
  g = g * 3;
  x = x + g;
}
void main() {
  f(g);
  print(g);
}
"""
add("ex-pair-global", "scope/pair", "A parameter and a global", tries=[one("This program", GLOBAL)])
NAME = """
int i = 1;
int j = 10;
void f(x) {
  print(x);
  i = 5;
  print(x);
}
void main() {
  f(i + j);
}
"""
add("name", "scope/run", "The argument travels as text", "By name it is worked out at every use. By need, only at the first.", focus="passing", passing="name", choose=["passing"], compare="passing", tries=[one("i + j", NAME)])
UNUSED = """
int n = 0;
void pick(c, x) {
  if (c > 0) print(x);
  else print(100);
}
void main() {
  pick(n, 8 / n);
}
"""
add("ex-name-unused", "scope/run", "An argument that is never worked out", focus="passing", passing="name", fixed=True, program=program(UNUSED))
SWAPNAME = """
int i = 1;
int A[4] = {0, 3, 7, 9};
void swap(x, y) {
  int t = x;
  x = y;
  y = t;
}
void main() {
  swap(i, A[i]);
  print(i, A[1], A[3]);
}
"""
add("ex-name-swap", "scope/run", "swap(i, A[i]) by name", focus="passing", passing="name", fixed=True, program=program(SWAPNAME))
JENSEN = """
int k;
int A[4] = {0, 2, 4, 6};
int sum(x) {
  int s = 0;
  k = 1;
  while (k < 4) {
    s += x;
    k++;
  }
  return s;
}
void main() {
  print(sum(A[k]));
}
"""
add("ex-name-sum", "scope/run", "One argument, three elements", focus="passing", passing="name", choose=["passing"], fixed=True, program=program(JENSEN))
BOTH = """
int x = 1;
void q(z) {
  z = z + x;
  print(z);
}
void p(y) {
  int x = 5;
  q(y);
  print(x);
}
void main() {
  p(x);
  print(x);
}
"""
add("both", "scope/run", "Scope rule and passing rule", "Change one rule at a time. Two choices give up to ten different runs.", focus="passing", choose=["scoping", "passing"], tries=[one("p and q", BOTH)])
EASYBOTH = """
int a = 2;
void f(x) {
  x = x + a;
  print(x);
}
void main() {
  int a = 7;
  f(a);
  print(a);
}
"""
add("ex-both-main", "scope/run", "The argument first, then the body", focus="passing", scoping="dynamic", passing="reference", choose=["scoping", "passing"], fixed=True, program=program(EASYBOTH))
MOVED = """
int a = 1;
void g(x) {
  x = x + a;
}
void f(y) {
  int a = 10;
  g(y);
  g(a);
  print(a);
}
void main() {
  f(a);
  print(a);
}
"""
add("ex-both-chain", "scope/run", "A reference handed on", focus="passing", scoping="static", passing="reference", choose=["scoping", "passing"], fixed=True, program=program(MOVED))
CAPTURE = """
int a = 3;
void f(x) {
  int a = 20;
  print(x + 1);
  a = 40;
  print(x);
}
void main() {
  f(a * 2);
}
"""
add("ex-both-name", "scope/run", "Name under dynamic scope", focus="passing", scoping="dynamic", passing="name", choose=["scoping"], compare="scoping", fixed=True, program=program(CAPTURE))
add("try-predict", "scope/predict", "Predict three outputs", under=[{"label": "Value", "passing": "value"}, {"label": "Reference", "passing": "reference"}, {"label": "Value-result", "passing": "result"}], program=program("""
int g = 4;
void f(x, y) {
  x = x + 1;
  y = y + x;
  g = g + 1;
}
void main() {
  int b = 2;
  f(g, b);
  print(g, b);
}
"""))

if __name__ == "__main__":
    FIGS.write()
