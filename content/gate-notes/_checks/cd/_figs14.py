"""The figures of chapter 14, written to cd/machines/cd-14-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cd/_figs14.py

Every grammar, program and block stands here once: the check scripts work on the same text.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs09 import Figures, one, program

FIGS = Figures("14")
add = FIGS.add


def q(name, sign, lines, why, ask, move):
    return {"name": name, "lines": lines.strip().split("\n"), "sign": sign, "why": why, "ask": ask, "move": move}


# ── What does the question show? ────────────────────────────────────────────
SPOT = {
    "braces": q("Sums", 0, "E → E1 + T { E.v = E1.v + T.v }\nE → T { E.v = T.v }\nT → num { T.v = num.val }\ninput: 2 + 3 + 4", "Every rule ends in braces, so the question is about values on the tree.", "It asks for the value at the root", "Draw the tree of the input. Then fill in the values from the leaves."),
    "grammar": q("A grammar", 1, "S → A b | c\nA → a A | ε\nIs the grammar SLR(1)?", "Rules with arrows, and nothing in braces.", "It names a parser", "Find the sets that hold a finished item. Test only those."),
    "calls": q("Two procedures", 2, "int x = 1;\nvoid p() { print(x); }\nvoid q() { int x = 2; p(); }\nvoid main() { q(); }", "One procedure calls another, and a name has two declarations.", "It asks what is printed under two rules", "Draw one record for each call. Then ask where the missing name is looked up."),
    "jumps": q("Numbered lines", 3, "1  i = 1\n2  s = s + i\n3  i = i + 1\n4  if i < 9 goto 2\n5  print s", "There is a goto.", "It asks for the number of basic blocks", "Mark the leaders: line 1, each target, each line after a jump."),
    "lines": q("Three lines", 4, "t = a + b\nu = t * c\nv = a + b", "Straight lines without a jump: one block.", "It asks for the nodes of the DAG", "Count the start values, then the lines that make something new."),
    "words": q("A line of C", 5, "x1 = y+++z;", "No rule, no call, no jump, and nothing to translate yet: only characters.", "It asks for the number of tokens", "Cut from the front. Each token is as long as possible."),
}
add("spot", "revision/spot", "Six signs, one after the other", "Change the question and see where the list stops.", questions=list(SPOT.values()))
PRINT = q("Printing", 0, "E → T + E { print '+' }\nE → T\nT → id { print id }\ninput: a + b + c", "One rule in braces is enough.", "It asks for the output", "Write the reductions in order and print at each one.")
add("ex-braces", "revision/spot", "Braces come first", questions=[PRINT])
ONE = q("One expression", 4, "(a + b) * (c - d)\nminimum number of registers", "One expression and no jump.", "It asks for registers", "Label the tree. All four names are still in memory.")
SAME = q("Four lines", 4, "t1 = a + b\nt2 = c - d\nt3 = t1 * t2\nreturn t3\nminimum number of registers", "Straight lines and no jump.", "It asks for registers", "Count what is held at one moment. All four names sit in registers from the start.")
add("ex-registers", "revision/spot", "The same question in two dresses", "Switch between the two and compare the first move.", questions=[ONE, SAME])
add("name", "revision/name", "Three questions, three topics", questions=[
    q("1", 3, "x is read in B4. Is it live after B1?\nB1 → B2, B1 → B3, B2 → B4, B3 → B4", "Blocks with arrows between them.", "It asks about one place", "Walk forwards to the next read or write of x."),
    q("2", 1, "I0 holds S' → • S. How many items?\nS → A B, A → a | ε, B → b", "Rules and items, without braces.", "It asks for a closure", "Add the rules of every variable that stands behind a dot."),
    q("3", 2, "f(i, a[i]) with x and y by name", "A call with a passing rule.", "It asks what is printed", "Paste the arguments into the body."),
])

# ── One grammar, five methods ───────────────────────────────────────────────
LADDER = {
    "1": (["S → a S b | c"], "The next token always decides, and each finished item stands alone."),
    "2": (["S → A | B", "A → a A | b", "B → a B | c"], "Both choices of S can start with a. A bottom-up parser waits for the b or the c."),
    "3": (["L → n , L | n"], "After n the parser needs to look: a comma, or the end."),
    "4": (["S → x A y | x B z | w A z", "A → t", "B → t"], "z follows both A and B, but after x t it can only follow B."),
    "5": (["S → a A d | b B d | a B e | b A e", "A → c", "B → c"], "After a c and after b c the same items are finished, with the lookaheads the other way round."),
}
add("ladder", "lr/ladder", "One grammar for each border", methods=["ll1", "lr0", "slr", "lalr", "lr1"], grammars=[{"name": k, "rules": r, "why": w} for k, (r, w) in LADDER.items()], last="From LR(0) to CLR(1) a yes stays a yes. LL(1) stands beside them.")
named = lambda name, rules: [{"name": name, "rules": rules}]
add("ex-climb", "lr/place", "Climb until the clash is gone", grammars=named("Three choices", LADDER["4"][0]))
FEWER = LADDER["1"][0]
add("ex-reduces", "lr/fewer", "Fewer reduces in the same table", **{"from": "lr0", "to": "slr"}, grammars=named("Matched pairs", FEWER))
BESIDE = ["S → A x A y | B y B x", "A → ε", "B → ε"]
add("ex-beside", "lr/place", "LL(1) but not SLR(1)", grammars=named("Two empty variables", BESIDE))
add("ex-merge", "lr/merge", "The merge makes the clash", grammars=named("Crossed ends", LADDER["5"][0]))

# ── One block, every count ──────────────────────────────────────────────────
BLOCK = ["p = a * b", "q = p + a", "p = a * b", "r = p - q", "return r"]
AGAIN = ["t = a + b", "u = t * c", "v = a + b", "t = v - u", "return t"]
add("block", "revision/block", "One block, three counts", "Keep the block and change what is counted.", programs=[{"name": "First block", "lines": BLOCK}, {"name": "Second block", "lines": AGAIN}])
NUMBER = ["x = a + 1", "y = x * 2", "x = a + 1", "return x + y"]
add("ex-number", "revision/block", "Numbers are nodes, not names", programs=[{"name": "With numbers", "lines": NUMBER}])
KILL = ["d = b * c", "e = a + b", "b = b * c", "a = e - d", "return a + b"]
add("ex-kill", "revision/block", "The last lines need two results", programs=[{"name": "This block", "lines": KILL}])

# ── One program, every rule ─────────────────────────────────────────────────
ALL = """
int a = 1;
void f(x, y) {
  x = x + 2;
  a = a + y;
  y = y + x;
}
void main() {
  int b = 3;
  f(a, b);
  print(a, b);
}
"""
add("rules", "scope/all", "One program, five outputs", tries=[one("This program", ALL)])
READS = """
int g = 4;
void f(x) {
  print(x + 1);
  print(x * 2);
}
void main() {
  f(g + 1);
}
"""
add("ex-reads", "scope/all", "Nobody writes anything", tries=[one("This program", READS)])
SHOW = """
int x = 1;
void show() {
  print(x);
}
void f(y) {
  int x = 5;
  y = y + x;
  show();
}
void main() {
  f(x);
  show();
}
"""
add("ex-both", "scope/all", "Two rules at once", tries=[one("This program", SHOW)], rules=[{"scoping": s, "passing": p} for s in ("static", "dynamic") for p in ("value", "reference")])

# ── Mixed ───────────────────────────────────────────────────────────────────
SUMS = ["E → E + T | T", "T → n"]
add("ex-steps", "lr0/count", "Count the inner nodes", rules=SUMS, tries=["n + n + n"])
SAVE = ["B1: x = a + b -> B2 B3", "B2: a = 1 -> B4", "B3: y = 2 -> B4", "B4: z = a + b"]
add("ex-paths", "flow/follow", "One path is enough to spoil it", asks=["a+b"], graphs=[{"name": "Example", "lines": SAVE}])
POSTFIX = "a - b * (c + d)"
add("ex-postfix", "code/postfix", "From infix to postfix", rest="last", tries=[POSTFIX])

# ── Lesson 2: when a trick fails ────────────────────────────────────────────
CLEAN = """
void f(x, y) {
  x = x + 1;
  y = y + x;
}
void main() {
  int a = 2;
  int b = 5;
  f(a, b);
  print(a, b);
}
"""
SHARED = """
void f(x, y) {
  x = x + 1;
  y = y + x;
}
void main() {
  int a = 2;
  f(a, a);
  print(a);
}
"""
add("alias", "scope/pair", "The condition is gone", "In the second program both parameters lead to one cell.", tries=[{"name": "Two cells", "lines": program(CLEAN)}, {"name": "One cell", "lines": program(SHARED)}])
add("ex-two", "registers/label", "Two registers, always?", tries=["(a + b) * c", "(a + b) * (c - d)"])
STALE = ["x = a + b", "a = x * c", "y = a + b"]
add("ex-stale", "blocks/dag", "The same text, another value", tries=[{"name": "This block", "lines": STALE}])

if __name__ == "__main__":
    FIGS.write()
