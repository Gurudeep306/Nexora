"""The figures of chapter 9, written to cd/machines/cd-09-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cd/_figs09.py

Every program stands here once: the check scripts run the same text with _lib09.py.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from cdlib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/cd/machines")


def program(text):
    """A program written between triple quotes, as lines."""
    return text.strip("\n").split("\n")


class Figures(dict):
    def __init__(self, chapter):
        self.chapter = chapter

    def add(self, name, view, title, hint=None, rest=None, /, **data):
        assert name not in self, name
        self[name] = {"kind": "compiler", "view": view, "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    def path(self, name):
        return os.path.join(OUT, f"cd-{self.chapter}-{name}.json")

    def write(self):
        for f in os.listdir(OUT):
            if f.startswith(f"cd-{self.chapter}-"):
                os.remove(os.path.join(OUT, f))
        for name, spec in self.items():
            with open(self.path(name), "w", encoding="utf-8") as f:
                f.write(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")
        print(f"{len(self)} figures written")

    def check(self):
        """The files are what this script writes, and no other file is there."""
        for name, spec in self.items():
            with open(self.path(name), encoding="utf-8") as f:
                assert json.load(f) == spec, f"cd-{self.chapter}-{name}.json was changed by hand"
        there = {f for f in os.listdir(OUT) if f.startswith(f"cd-{self.chapter}-")}
        assert there == {os.path.basename(self.path(n)) for n in self}, there

    def program(self, name, i=0, **swap):
        """The program of a figure as text; N=3 puts a number in place of a name."""
        d = self[name]["data"]
        text = "\n".join(d["tries"][i]["lines"] if "tries" in d else d["program"])
        for a, b in swap.items():
            text = text.replace(a, str(b))
        return text


FIGS = Figures("09")
add = FIGS.add
one = lambda name, text: {"name": name, "lines": program(text)}
thing = lambda name, size, copies, dies: {"name": name, "size": size, "copies": copies, "dies": dies}

# ── Lesson 1: storage ───────────────────────────────────────────────────────
add("areas", "runtime/run", "Three areas of one running program", "Change the program and watch where each new variable goes.", focus="memory", areas=True, tries=[
    one("All three", """
int total = 0;
void add(n) {
  static int calls;
  int twice = n * 2;
  calls++;
  total += twice;
}
void main() {
  int *p = new(7);
  add(3);
  print(total, *p);
}
"""),
    one("Recursion", """
int total = 0;
void add(n) {
  int next = n - 1;
  total += n;
  if (next > 0) add(next);
}
void main() {
  add(3);
  print(total);
}
"""),
])
add("one", "runtime/one", "Recursion with one record, and with many", "Run it with one record first. Then give each call its own.", max=4, value=3)
FEATURES = [thing("global total", "known", "one", "end"), thing("n of fact(n)", "known", "many", "call"), thing("local row[n], n read in", "late", "many", "call"), thing("node of a linked list", "late", "many", "free")]
add("place", "runtime/place", "Static, then stack, then heap", "Each one goes to the first place that can hold it.", items=FEATURES)
add("own", "runtime/own", "Describe your data and place it", "Change one answer at a time, and see which place it rules out.", name="your data")
FIXED = [thing("global A[100]", "known", "one", "end"), thing("static local calls", "known", "one", "end")]
add("ex-global-array", "runtime/place", "A big array can still be static", items=FIXED)
VLA = [thing("local buf[n]", "late", "many", "call")]
add("ex-late-size", "runtime/place", "The size comes late, the end is sure", items=VLA)
add("ex-new-node", "runtime/run", "The cell outlives the call", focus="memory", areas=True, fixed=True, program=program("""
int *make(v) {
  return new(v);
}
void main() {
  int *a = make(4);
  int *b = make(9);
  print(*a, *b);
}
"""))
add("ex-dangling", "runtime/run", "The address of a local variable", focus="memory", fixed=True, program=program("""
int *make(v) {
  int x = v + 1;
  return &x;
}
void main() {
  int *p = make(4);
  print(*p);
}
"""))
add("closure", "runtime/run", "A function that comes back needs its old record", "next uses n, and n was in the record of make. Is that record still there?", focus="memory", tries=[
    one("Returned", """
fn make() {
  int n = 0;
  void next() {
    n++;
    print(n);
  }
  return next;
}
void main() {
  fn f = make();
  f();
}
"""),
    one("Used inside", """
fn make() {
  int n = 0;
  void next() {
    n++;
    print(n);
  }
  next();
  next();
}
void main() {
  make();
}
"""),
])
add("ex-no-recursion", "runtime/run", "Never two records of one procedure", focus="calls", fixed=True, program=program("""
void main() {
  int x = 1;
  void inner() {
    print(x);
  }
  void outer() {
    inner();
  }
  inner();
  outer();
}
"""))
add("ex-pass-down", "runtime/run", "A function passed down finds its record", focus="calls", links=["access"], fixed=True, program=program("""
void twice(f) {
  f();
  f();
}
void main() {
  int n = 5;
  void show() {
    n++;
    print(n);
  }
  twice(show);
}
"""))
add("ex-plain-return", "runtime/run", "A returned function with nothing around it", focus="memory", fixed=True, program=program("""
int k = 10;
int add(v) {
  return v + k;
}
fn pick() {
  return add;
}
void main() {
  fn f = pick();
  print(f(5));
}
"""))
CYCLE = program("""
a = new
b = new
a.next = b
b.next = a
a = null
b = null
""")
CHAIN = program("""
a = new
b = new
a.next = b
b.next = new
b = null
a = null
""".replace("b.next = new\n", "c = new\nb.next = c\nc = null\n"))
SHARE = program("""
a = new
b = a
a = null
a = new
b = a
""")
HALF = program("""
a = new
b = new
a.next = b
b.next = a
b = null
c = new
c = a
a = null
""")
add("gc", "runtime/gc", "Which objects can be thrown away?", "Run the cycle with counts first, then with mark and sweep.", tries=[{"name": "A cycle", "lines": CYCLE}, {"name": "A list", "lines": CHAIN}])
add("ex-gc-share", "runtime/gc", "Two names, one object", tries=[{"name": "This program", "lines": SHARE}])
add("ex-gc-chain", "runtime/gc", "One arrow goes, a whole list falls", tries=[{"name": "This program", "lines": CHAIN}])
add("ex-gc-half", "runtime/gc", "A cycle that is still in use", tries=[{"name": "This program", "lines": HALF}], how="mark")
SORT = [thing("a table of 50 keywords", "known", "one", "end"), thing("i in a recursive search", "known", "many", "call"), thing("a string as long as the input", "late", "many", "free")]
add("try-sort", "runtime/sort", "Where does each one live?", items=SORT, ask="Give each one the first place that can hold it: static, stack or heap.")

# ── Lesson 2: activation records ────────────────────────────────────────────
F = """
int f(n) {
  if (n < 2) return n;
  return f(n - 1) + f(n - 2);
}
void main() {
  print(f(N));
}
"""
FACT = """
int fact(n) {
  if (n == 0) return 1;
  return n * fact(n - 1);
}
void main() {
  print(fact(N));
}
"""
ABC = """
void c() { }
void b() { c(); }
void a() { b(); c(); }
void main() {
  a();
  b();
}
"""
N = lambda lo, hi, at: {"label": "N", "min": lo, "max": hi, "value": at}
add("record", "runtime/record", "One activation record, field by field", "Watch which side writes each field: main or add.", x=3, y=4)
add("tree", "runtime/tree", "The tree grows with the calls", "Change N, or write a program of your own.", tries=[one("f(N)", F), one("a, b and c", ABC)], n=N(1, 4, 3))
add("ex-tree-loop", "runtime/tree", "A loop makes brothers", tries=[one("This program", """
void g(i) { }
void main() {
  int i = 0;
  while (i < 3) {
    g(i);
    i++;
  }
}
""")])
add("ex-tree-if", "runtime/tree", "Only calls that run", tries=[one("This program", """
void q() { }
void p(n) {
  if (n > 1) q();
  else p(n + 1);
  q();
}
void main() {
  p(1);
}
""")])
add("ex-tree-orders", "runtime/tree", "One tree fits both lists", stack=True, tries=[one("This program", """
void d() { }
void c() { d(); }
void b() { }
void a() { b(); c(); }
void main() { a(); }
""")])
add("tree-stack", "runtime/tree", "The stack is one path of the tree", "Shaded calls are on the stack. The path ends at the running call.", stack=True, tries=[one("f(N)", F), one("a, b and c", ABC)], n=N(1, 4, 3))
add("ex-stack-fact", "runtime/tree", "At the bottom of the recursion", stack=True, tries=[one("This program", FACT)], n=N(0, 4, 2))
add("ex-stack-mutual", "runtime/tree", "Two procedures take turns", stack=True, tries=[one("This program", """
int even(n) {
  if (n == 0) return 1;
  return odd(n - 1);
}
int odd(n) {
  if (n == 0) return 0;
  return even(n - 1);
}
void main() {
  print(even(2));
}
""")])
add("ex-stack-tail", "runtime/tree", "Nothing left to do after the call", stack=True, tries=[one("This program", """
int sum(n, s) {
  if (n == 0) return s;
  return sum(n - 1, s + n);
}
void main() {
  print(sum(2, 0));
}
""")])
add("ex-stack-wide", "runtime/tree", "Many calls, few records", stack=True, tries=[one("This program", F)], n=N(2, 4, 3))
add("try-count", "runtime/count", "Count the calls and the records", program=program("""
void c() { }
void b(n) {
  c();
  if (n > 0) b(n - 1);
}
void a() {
  b(1);
  c();
}
void main() {
  a();
}
"""), at=5)

# ── Lesson 3: access links ──────────────────────────────────────────────────
QSORT = """
void main() {
  int a = 9;
  void swap() {
    print(a);
  }
  void sort(n) {
    void part() {
      print(n);
      swap();
    }
    part();
    if (n > 1) sort(n - 1);
  }
  sort(1);
}
"""
add("links", "runtime/run", "Two links from every record", "Full line: control link, to the caller. Broken line: access link, to the text around.", focus="calls", links=["control", "access"], tries=[one("sort", QSORT), one("Four procedures", """
void main() {
  void p() {
    q();
  }
  void q() {
    void r() {
      s();
    }
    r();
  }
  void s() {
    print(1);
  }
  p();
}
""")])
SIBLING = """
void main() {
  int x = 7;
  void b() {
    print(x);
  }
  void a() {
    int x = 3;
    b();
  }
  a();
}
"""
add("ex-links-brother", "runtime/run", "Called by a, written in main", focus="calls", links=["control", "access"], fixed=True, program=program(SIBLING))
add("ex-links-recursive", "runtime/run", "A chain of calls, no chain of access links", focus="calls", links=["control", "access"], fixed=True, program=program("""
void main() {
  int x = 5;
  void p(n) {
    if (n == 0) print(x);
    else p(n - 1);
  }
  p(2);
}
"""))
PASSED = """
void main() {
  void none() { }
  void a(k, f) {
    void b() {
      print(k);
    }
    if (k == 1) a(2, b);
    else f();
  }
  a(1, none);
}
"""
add("ex-links-passed", "runtime/run", "A procedure brings its own access link", focus="calls", links=["control", "access"], fixed=True, program=program(PASSED))
DISPLAY = """
void main() {
  int x = 1;
  void r() {
    print(x);
  }
  void q(n) {
    if (n == 0) r();
    else q(n - 1);
  }
  q(1);
}
"""
add("display", "runtime/display", "One pointer for each level", "d[1] is for main, d[2] for procedures written in main, and so on.", tries=[one("Same level", DISPLAY), one("Three levels", """
void main() {
  int x = 1;
  void p() {
    int y = 2;
    void q() {
      print(x, y);
    }
    q();
  }
  p();
}
""")])
add("ex-display-size", "runtime/display", "Two entries for any depth of recursion", tries=[one("This program", """
void main() {
  int x = 5;
  void p(n) {
    if (n == 0) print(x);
    else p(n - 1);
  }
  p(2);
}
""")])
add("ex-display-jump", "runtime/display", "A call that goes out one level", tries=[one("This program", """
void main() {
  int x = 1;
  void s() {
    print(x);
  }
  void p() {
    void q() {
      s();
    }
    q();
  }
  p();
}
""")])
add("ex-display-same-name", "runtime/display", "Save it, change it, put it back", tries=[one("This program", """
void main() {
  void p(n) {
    void q() {
      if (n > 1) p(n - 1);
      print(n);
    }
    q();
  }
  p(2);
}
""")])
TRY_LINKS = """
void main() {
  void c() { }
  void a(n) {
    void b() {
      if (n > 1)
        a(n - 1);
      else c();
    }
    b();
  }
  a(1);
}
"""
add("try-links", "runtime/links", "Draw the links of the last record", program=program(TRY_LINKS), at=4)

if __name__ == "__main__":
    FIGS.write()
