"""Chapter 10: the key of every past question worked out again with _lib09.py and compared with the bank.

Each program is written from the printed question in the small language of _lib09.py: same names, same order."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib09 import Bad, bank, key, option, out, run

nums = lambda text: " ".join(text.replace(",", " ").split())


def sees(program, name):
    """Can the place marked HERE use this name? The program is run with only that print."""
    try:
        return out(program.replace("HERE", f"print({name});"))
    except Bad:
        return None


# ── Scoping ─────────────────────────────────────────────────────────────────
Q33 = """
void main() {
  int x = 1; int y = 2;
  void B() { int x = 3; int z = 4; S1 }
  void C() { int i = 5; S2 }
  B(); C();
}
"""
OWNER = {"1": "x of A", "2": "y", "3": "x of B", "4": "z", "5": "i"}
at = {s: {OWNER[v] for n in ("x", "y", "z", "i") if (v := sees(Q33.replace(s, "HERE").replace("S1", "").replace("S2", ""), n))} for s in ("S1", "S2")}
assert at == {"S1": {"x of B", "z", "y"}, "S2": {"x of A", "i", "y"}}
assert "z and y in S1 and x of A" in option("cse-1997-a-33", "C")
key("cse-1997-a-33", "C")


def with_block(fields, outer, name):
    """The rule of Pascal's with: the fields first, then one box out."""
    return f"{outer}.{name}" if name in fields else name


assert [with_block("AB", "A", n) for n in ("A", "B", "V")] == ["A.A", "A.B", "V"]
assert [with_block("BA", "B", n) for n in ("A", "B", "X", "Y")] == ["B.A", "B.B", "X", "Y"]
assert bank("cse-1995-b-58-a")["answer"].startswith("In `with A do`, A and B denote the fields A.A and A.B of record variable A; in `with B do`, A and B denote the fields B.A and B.B")

Q44 = """
int r;
void two() { print(r); }
void one() { int r; r = 5; two(); }
void main() { r = 2; two(); one(); two(); }
"""
key("cse-1994-b-44-i", nums(out(Q44)))
key("cse-1994-b-44-ii", nums(out(Q44, "dynamic")))

Q38 = """
int x;
void show() { print(x); }
void small() { int x; x = 125; show(); }
void main() { x = 250; show(); small(); }
"""
thousandths = lambda text: " ".join(str(int(v) / 1000) for v in nums(text).split())
key("cse-1999-a-38", next(l for l in "ABCD" if option("cse-1999-a-38", l) == thousandths(out(Q38, "dynamic"))))

Q34 = """
int i;
void main() { i = 10; f(); }
void f() { int i = 20; g(); }
void g() { print(i); }
"""
line = f"x = {out(Q34)}, y = {out(Q34, 'dynamic')}"
key("it-2007-cs-34", next(l for l in "ABCD" if option("it-2007-cs-34", l) == line))
key("it-2007-cs-35", next(l for l in "ABCD" if option("it-2007-cs-35", l).lower() == "early, late, increase, decrease"))

Q9 = """
int a, b;
void P() { a = 5; b = 10; }
void Q() { int a, b; P(); }
void main() { a = 1; b = 2; Q(); print(a, b); }
"""
two = [out(Q9, s).split() for s in ("static", "dynamic")]
key("cse-1991-b-9-b", "(i) a = {}, b = {}; (ii) a = {}, b = {}".format(*two[0], *two[1]))

Q48 = """
int a, b;
int c = 0;
void main() {
  static int a = 1;
  prtFun();
  a += 1;
  prtFun();
  print(a, b);
}
void prtFun() {
  static int a = 2;
  int b = 1;
  b++;
  a += b;
  print(a, b);
}
"""
lines = "\n".join(run(Q48).out)
key("cse-2012-cs-48", next(l for l in "ABCD" if option("cse-2012-cs-48", l) == lines))

# ── Parameter passing ───────────────────────────────────────────────────────
# 1992: the printed steps are value-result, and storing to A[i] with the i of the end hits another element.
STEPS = """
int i = 1;
int A[4] = {5, 6, 7, 8};
void main() {
  int z = A[i];
  z = z * 10; i = 2;
  A[i] = z;
  print(A[1], A[2]);
}
"""
P10 = "int i = 1; int A[4] = {5, 6, 7, 8}; void P(z) { z = z * 10; i = 2; } void main() { P(A[i]); print(A[1], A[2]); }"
assert out(STEPS) == "6 60" and out(P10, by="result") == "60 7"
assert out(STEPS.replace("int z = A[i];", "int j = i; int z = A[j];").replace("A[i] = z", "A[j] = z")) == "60 7"
assert bank("cse-1992-b-10-a")["answer"].startswith("Call-by-value-result; incorrect if i changes inside P")

# 1993: an address and a value. In C the same thing written out: x is reached through the address.
assert out("void P(int &x, y) { x = x + y; y = 0; } void main() { int a = 1; int b = 2; P(a, b); print(a, b); }") == "3 2"
assert out("void P(x, y) { *x = *x + y; y = 0; } void main() { int a = 1; int b = 2; P(&a, b); print(a, b); }") == "3 2"
assert bank("cse-1993-ii-c-26")["answer"].startswith("(a) The address of a (reference) and the value of b are pushed")

Q56 = """
void swap(ix, iy) { int it = ix; ix = iy; iy = it; }
void main() { int ia = 3; int ib = 8; swap(ia, ib + 5); print(ia, ib); }
"""
assert out(Q56, by="reference") == "13 8"
key("cse-2006-cs-56", next(l for l in "ABCD" if option("cse-2006-cs-56", l) == "S1 and S4"))

Q33 = """
int i;
void main() { int j = 60; i = 50; f(i, j); print(i, j); }
void f(x, y) { i = 100; x = 10; y = y + i; }
"""
v, r = (out(Q33, by=b).split() for b in ("value", "reference"))
line = f"Call by value: i = {v[0]}, j = {v[1]}; Call by reference: i = {r[0]}, j = {r[1]}"
key("it-2007-cs-33", next(l for l in "ABCD" if option("it-2007-cs-33", l) == line))

Q67 = """
int b;
void test2() { b = 10; }
void test1(a) { a = 5; print(a, b); test2(); print(a, b); }
void main() { b = 3; test1(b); print(b); }
"""
r, v = (run(Q67, by=b).out for b in ("reference", "result"))
key("cse-1996-b-67", "(i) point 1: {}, point 2: {}, point3: {}. (ii) point 1: {}, point 2: {}, point3: {}".format(*r, *v))

Q63 = """
int a, b;
void P(x, y, z) { y = y + 1; z = z + x; }
void main() { a = 2; b = 3; P(a + b, a, a); print(a); }
"""
key("cse-1999-b-63", "(i) {} (ii) {} (iii) {}".format(*(out(Q63, by=b) for b in ("value", "reference", "result"))))

# 2002: equal in one program, different in another; what a program sees when the callee stops before its return.
same = "void f(x) { while (x < 9) x = x + 1; } void main() { int a = 1; f(a); print(a); }"
half = "int g = 1; void f(x) { x = 5; print(g); } void main() { f(g); }"
assert out(same, by="reference") == out(same, by="result") == "9"
assert (out(half, by="reference"), out(half, by="result")) == ("5", "1")
key("cse-2002-a-18", "D")

# 1994: an element can become another one; a constant, an address and an array as a whole cannot.
ELEMENT = "int i = 0; int A[2] = {1, 2}; void f(x) { i = 1; x = 9; } void main() { f(A[i]); print(A[0], A[1]); }"
assert out(ELEMENT, by="reference") != out(ELEMENT, by="name")
assert out(ELEMENT.replace("A[i]", "A[0]"), by="reference") == out(ELEMENT.replace("A[i]", "A[0]"), by="name")
key("cse-1994-a-20", "D")

Q73 = """
int i = 100, j = 5;
void P(x) { int i = 10; print(x + 10); i = 200; j = 20; print(x); }
void main() { P(i + j); }
"""
pick = lambda q, text: next(l for l in "ABCD" if option(q, l) == text)
key("cse-2003-cs-73", pick("cse-2003-cs-73", out(Q73, by="need")))
key("cse-2003-cs-74", pick("cse-2003-cs-74", out(Q73, "dynamic", "name")))

Q18 = """
int x;
void Q(z) { z = z + x; print(z); }
void P(y) { int x; x = y + 2; Q(x); print(x); }
void main() { x = 5; P(x); Q(x); print(x); }
"""
key("cse-2000-b-18-a", nums(out(Q18)))
key("cse-2000-b-18-b", nums(out(Q18, "dynamic", "reference")))

Q36 = """
int a = 3;
void n(x) { x = x * a; print(x); }
void m(y) { int a = 1; a = y - a; n(a); print(a); }
void main() { m(a); }
"""
key("cse-2016-1-cs-36", pick("cse-2016-1-cs-36", out(Q36, "dynamic", "reference")))
STORE = Q36.replace("int a = 1;", "a = 1;")
assert out(STORE, "dynamic", "reference") == "0, 0" and "0, 0" not in [option("cse-2016-1-cs-36", l) for l in "ABCD"]

Q42 = """
int x, y;
void main() { x = 10; y = 3; func1(y, x, x); print(x, y); }
void func1(x, y, z) { y = y + 4; z = x + y + z; }
"""
key("cse-2001-a-42", pick("cse-2001-a-42", ", ".join(out(Q42, by="reference").split())))

Q2 = """
int n;
void W(x) { x = x + 1; print(x); }
void D() { int n; n = 3; W(n); }
void main() { n = 10; D(); }
"""
assert out(Q2, "dynamic", "reference") == "4"
assert "4" not in [option("cse-2001-a-44", l) for l in "ABC"] and option("cse-2001-a-44", "D") == "None of the above"
key("cse-2001-a-44", "D")

assert out("void swap(a, b) { int temp; temp = a; a = b; b = temp; } void main() { int x = 1; int y = 2; swap(x, y); print(x, y); }") == "1 2"
key("cse-2004-cs-2", "D")

Q42B = """
int f(int &x, c) {
  c = c - 1;
  if (c == 0) return 1;
  x = x + 1;
  int before = x;
  int back = f(x, c);
  return back * READ;
}
void main() { int p = 5; print(f(p, p)); }
"""
assert out(Q42B.replace("READ", "x")) == option("cse-2013-cs-42", "B") == "6561"
assert out(Q42B.replace("READ", "before")) == option("cse-2013-cs-42", "A") == "3024"  # x read first
key("cse-2013-cs-42", "MTA")

Q54 = """
int z;
void recur(x) { if (x <= 40) { x = x + z; recur(x); z = x + 10; } }
void main() { z = 10; recur(z); print(z); }
"""
key("cse-1997-a-54-a-i", out(Q54))
key("cse-1997-a-54-a-ii", sum(c.name == "recur" for c in run(Q54).calls))
key("cse-1997-a-54-b", out(Q54, by="reference"))
print("chapter 10: 29 past questions agree")
