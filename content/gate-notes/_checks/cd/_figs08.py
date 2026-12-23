"""The figure files of chapter 8. Run it to write them; ch08_lessons.py checks that they are current.

    python3 content/gate-notes/_checks/cd/_figs08.py
"""
import json
import os

from cdlib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/cd/machines")
FIGS = {}


def fig(name, view, title, hint, **data):
    # At rest (reduced motion, print) a figure shows its finished picture; the shrinking tree shows the parse tree.
    rest = None if view == "shed" or view.startswith("ask-") else "last"
    assert name not in FIGS, name
    FIGS[f"cd-08-{name}"] = {"kind": "compiler", "view": f"code/{view}", "title": title, "hint": hint, **({"rest": rest} if rest else {}), "data": data}


def prog(name, *lines):
    return {"name": name, "lines": list(lines)}


# ------------------------------------------------------------ 1 trees and postfix
fig("forms", "forms", "One expression in five forms", "Ask of each form: could you write the program again from it alone?", tries=["(a + b) * -(a + b)", "a * b + c"], form="tree")
fig("ex-same-symbols", "forms", "Two programs, one symbol table", "Change the expression: the tree changes, the symbol table does not.", tries=["(a - b) * c", "a - b * c"], form="symbols")
fig("ex-form-code", "forms", "Three-address code gives the program back", "Put each right side in the place of its temporary.", tries=["(a - b) / (a + c)"], form="code")
fig("ex-form-dag", "forms", "The tree and the DAG of one expression", "Compare the number of nodes in Tree and in DAG.", tries=["a * b + a * b", "a + a * b"], form="dag")
fig("shed", "shed", "A parse tree becomes a syntax tree", "Brackets go, operators move up, chains disappear.", tries=["( a + b )", "a + b", "a * b + c"])
fig("ex-shed-chain", "shed", "Eight variables for two operators", "Count the nodes before and after.", tries=["a * b - c"])
fig("ex-shed-minus", "shed", "A minus with one child", "The unary minus keeps one operand under it.", tries=["- ( b )", "a * - b"])
fig("ex-shed-brackets", "shed", "Brackets that change nothing", "Both parse trees end as the same syntax tree.", tries=["a + ( b )", "( a ) + b", "a + b"])
fig("postfix", "postfix", "Infix to postfix with one stack", "Operands go straight out. Operators wait for a weaker one.", tries=["a + b * c", "a * b + c", "a - b - c", "a ^ b ^ c", "(a + b) * c"])
fig("ex-postfix-left", "postfix", "Equal strength: the one in front goes first", "Compare the minus signs with the powers.", tries=["a - b - c", "a ^ b ^ c", "a - (b - c)"])
fig("ex-postfix-minus", "postfix", "A unary minus in postfix", "The unary minus waits like any operator, but it takes one operand.", tries=["a * - b", "- a + b", "- (a + b)"])
fig("ex-postfix-prefix", "walk", "Postfix and prefix from one tree", "Change the order: the operands stay, the operators move.", tries=["a * b - c / d", "a - (b + c)"], order="prefix")
fig("ex-postfix-strange", "postfix", "Plus is stronger than times here", "In this language + binds tighter than *, and * tighter than -.", tries=["a * b + c", "a - b * c + d"], strength=[[["^"], "R"], [["+"], "L"], [["*", "/"], "L"], [["-"], "L"]])
fig("ex-evaluate", "evaluate", "Work out a postfix form", "The top of the stack is the second operand.", tries=["8 3 2 * -", "7 2 - 3 -", "2 3 2 ^ ^"])
fig("ex-stack-size", "evaluate", "How high does the stack get?", "Watch the largest number of values that wait.", tries=["a b + c +", "a b c + +"])
fig("ex-make-nodes", "walk", "The nodes in the order they are made", "Children first, so the root is the last one.", tries=["a + b + c"], order="postfix")
fig("try-postfix", "ask-postfix", "Write the postfix form", "A wrong answer is read back to you as the expression it means.", expr="a - (b + c) * d")

# ------------------------------------------------------------ 2 three-address code
fig("translate", "translate", "The tree writes the code", "Each operator writes one line when its operands have names.", tries=["x = a + b * c", "x = (a + b) * c", "a * b + c * d"])
fig("ex-copy", "translate", "One plus, one temporary, one copy", "The = writes a line of its own.", tries=["X = Y + Z", "X = Y"])
fig("ex-call", "translate", "Arguments before the call", "Each param line hands over one value. The call line says how many.", tries=["x = f(a + b, c)", "x = f(a) + g(b)"])
fig("ex-register", "register", "One register", "Three lines for each operator, two for the assignment.", tries=["x = a + (b + c)", "x = a + b + c"], keep=True)
fig("ex-reuse", "translate", "New names or old ones", "Switch to new names and compare how many temporaries there are.", tries=["(a + b) * (c + d) - e", "a + b + c + d"], reuse=True)
fig("tables", "tables", "Three tables for one program", "Two lines change places at the end. Which tables survive it?", tries=["(a + b) - c * d", "a * b + a * b"], swap=[0, 1], form="triples")
fig("ex-fields", "tables", "A minus with an empty field", "A unary operator leaves the second argument empty.", tries=["x = -b * c"], form="quads")
fig("ex-indexed", "tables", "Array read, array write", "Reading takes one triple, writing takes two.", tries=["x[i] = y", "y = x[i]", "x[i] = -s[j]"], form="triples")
fig("ex-move", "tables", "Move a line in the indirect table", "Only the order list changes.", tries=["(a + b) - c * d"], swap=[0, 1], form="indirect")
fig("ex-common", "tables", "The same value twice", "Look at the numbers in the last line.", tries=["b * -c + b * -c"], form="triples")
fig("place", "place", "Skip rows, then skip columns", "Move the element and change how the array is stored.", rows=3, cols=4, bytes=4, at=[2, 1])
fig("ex-access", "access", "The compiler works out the multipliers", "Change the sizes. The first one never appears.", tries=["X[4][3][5]", "X[9][3][5]", "A[10][20]"], bytes="4")
fig("ex-sizes", "sizes", "Read the sizes from the multipliers", "Start at the last index. Divide each number by the next.", tries=["240 24 8", "40 4"])
fig("ex-column", "place", "The same element by columns", "By columns, the row length is not used.", rows=3, cols=4, bytes=2, base=100, at=[1, 2], order="column")
fig("ex-low", "place", "Indexes that start at 1", "Take the first index away before you multiply.", rows=3, cols=4, bytes=4, base=1000, low=[1, 1], at=[2, 3])
fig("ex-constant", "place", "One constant, two products", "Move the element: the address is always 980 + 16i + 4j.", rows=3, cols=4, bytes=4, base=1000, low=[1, 1], at=[3, 2])
fig("try-triples", "ask-triples", "Fill the triples", "Later lines tell you what a gap must give.", expr="a[i] = b * -c + d", gaps=[
    {"row": 1, "options": ["* b (0)", "* b c", "- b (0)"]},
    {"row": 3, "options": ["[]= a i", "=[] a i", "[]= a (2)"]},
    {"row": 4, "options": ["= (3) (2)", "= (2) (3)", "= a (2)"]}])

# ------------------------------------------------------------ 3 conditions, loops, backpatching
fig("condition", "condition", "Every part, or stop early", "Compare how many comparisons run in the two ways.", tries=["a < b or c < d and e < f", "a < b and c < d"], values=["a=1 b=2 c=5 d=3 e=1 f=4", "a=3 b=2 c=1 d=3 e=1 f=4"], mode="full")
fig("ex-not", "condition", "Where does not go?", "not is stronger than and, and weaker than a comparison.", tries=["not a < b and c < d", "not (a < b and c < d)"], values=["a=1 b=2 c=1 d=2", "a=2 b=1 c=1 d=2"], mode="full")
fig("ex-mixed", "condition", "Arithmetic, then comparison, then logic", "Every operator gives one line.", tries=["a + b > c and d < e"], values=["a=1 b=2 c=2 d=5 e=3"], mode="full")
fig("ex-guard", "condition", "The guard comes first", "v stands for the element x[i]. Stop early never reads it here.", tries=["i < n and v > 0"], values=["i=10 n=10 v=7", "i=2 n=10 v=7"], mode="short")
fig("ex-early", "condition", "The first part decides", "Change the values so that every comparison is needed.", tries=["a < b and c < d and e < f"], values=["a=2 b=1 c=1 d=2 e=1 f=2", "a=1 b=2 c=1 d=2 e=1 f=2"], mode="short")
fig("shapes", "shape", "The shape of every statement", "An arrow to the next line is free. Every other arrow is a jump.", kinds=["while", "if", "if-else", "do-while", "repeat-until", "for"])
fig("ex-while", "statement", "Write it, then run it", "Switch to Run it and watch the jumps.", programs=[prog("while", "while (i < n) {", "  s = s + i;", "  i = i + 1;", "}"), prog("if in while", "while (a > b) {", "  if (a > c) a = a - c;", "  else a = a - 1;", "}")], values="i=1 n=3 s=0 a=5 b=1 c=3")
fig("ex-repeat", "statement", "Repeat runs before it asks", "The start values make the test true at once, and the body still runs.", programs=[prog("repeat", "repeat x = x + 1; until (x > 2);"), prog("while", "while (x <= 2) x = x + 1;")], values="x=7", mode="run")
fig("ex-for", "statement", "A for loop, unfolded", "Find the step of the loop in the code: it stands after the body.", programs=[prog("for", "for (i = 0; i < n; i = i + 1)", "  s = s + i;")], values="n=2 s=0", mode="write")
fig("ex-and-or", "statement", "Tests with and, or", "Each comparison is one jump.", programs=[prog("and", "if (a < b and c < d) x = 1;"), prog("or", "if (a < b or c < d) x = 1;")], values="a=1 b=2 c=4 d=3 x=0")
fig("ex-labels-down", "statement", "The labels of a while loop", "L1 is begin, L2 is S.next.", programs=[prog("while", "while (a < b) a = a + c;")], values="a=0 b=2 c=1", mode="run")
fig("backpatch", "backpatch", "Blanks that are filled later", "Each list holds the lines that still need the same target.", tries=["a < b or c < d and e < f", "a < b and c < d", "not a < b"], use="alone")
fig("ex-patch-or", "backpatch", "One or", "The false list of the first part is filled with the start of the second.", tries=["a < b or c < d"], use="alone")
fig("ex-patch-if", "backpatch", "The body gives true its place", "The false list waits until the statement is over.", tries=["a < b and c < d"], use="if")
fig("ex-patch-while", "backpatch", "A while loop in one pass", "The jump back needs no blank: its target is already known.", tries=["a < b or c < d"], use="while")
fig("ex-patch-not", "backpatch", "not writes nothing", "Only the two lists change places.", tries=["not (a < b or c < d)"], use="alone")
fig("ex-patch-else", "statement", "The jump over the else", "Change the values and see which jump is used.", programs=[prog("if else", "if (a < b) x = 1;", "else x = 2;")], values="a=1 b=2 x=0", mode="run")
fig("try-targets", "ask-targets", "Send every jump home", "A wrong target is answered with the right code running.", program="while (i < n) { if (a > b) s = s + a; else s = s + b; i = i + 1; }", values="i=0 n=2 a=1 b=2 s=0")

# ------------------------------------------------------------ 4 SSA
SSA_MAIN = [prog("four lines", "x = a + b", "y = x * c", "x = y - a", "y = x + y"), prog("reads itself", "s = s + a", "s = s * s")]
fig("rename", "ssa", "Every write is a new name", "Read the right side first, then make the new name.", programs=SSA_MAIN)
fig("ex-self", "ssa", "A line that reads what it writes", "The right side takes the old version, the left side a new one.", programs=[prog("counter", "i = i + 1", "i = i + 1"), prog("swap", "t = a", "a = b", "b = t")])
fig("ex-numbers", "ssa", "The numbers are only names", "Any numbers do, as long as no name is written twice.", programs=[prog("three writes", "p = a * b", "q = p + c", "p = q * q")])
fig("ex-dead", "ssa", "A value nobody reads", "One name on the left never appears on a right side.", programs=[prog("block", "x = a + b", "x = c * d", "y = x + a")])
fig("ex-same-right", "ssa", "Equal text, equal value", "Compare line 1 with 3, and line 2 with 4, before and after.", programs=[prog("block", "a = b + c", "b = a - d", "c = b + c", "d = a - d")])
fig("count", "count", "Written here, or came in", "Two rows of names. The question says which rows to count.", programs=[prog("a block", "x = a + b", "y = x * c", "x = y - a"), prog("an expression", "a * b + c / d - e")])
fig("ex-operators", "count", "One temporary for each operator", "The constants need no names.", programs=[prog("expression", "a + b * 2 - c / 4")])
fig("ex-came-in", "count", "A variable that came in", "s is read before it is written, so version 0 counts too.", programs=[prog("block", "s = s + a", "s = s * b", "a = s - 1")])
fig("ex-repeat-name", "count", "The same input twice", "A name that is read many times is counted once.", programs=[prog("block", "x = a * a", "y = x + a", "x = y * a", "y = x + y")])
fig("ex-named-result", "count", "Three operators", "The expression has no name for its result, so t3 is needed.", programs=[prog("expression", "a * b - c / d"), prog("statement", "t = a * b", "u = c / d", "x = t - u")])
fig("meet", "meet", "φ takes the edge that was used", "Change the way of the test.", test="if a > b", yes="m1 = a", no="m2 = b", phi="m3 = φ", **{"from": ["m1", "m2"]})
fig("ex-phi-if", "phis", "One φ after the if", "Only a variable that arrives in two versions needs φ.", programs=[prog("if", "x = 1;", "y = 2;", "if (a > b) x = x + 1;", "z = x + y;"), prog("both", "x = 1;", "if (a > b) x = 2; else x = 3;", "z = x;")])
fig("ex-phi-turns", "turns", "φ in a loop", "Only the first turn takes the value from before.", turns=3)
fig("ex-phi-loop", "phis", "Two φ at the head of a loop", "Every variable the body writes needs one.", programs=[prog("sum", "i = 0;", "s = 0;", "while (i < n) {", "  s = s + i;", "  i = i + 1;", "}", "r = s;")])
fig("ex-phi-copy", "statement", "A copy in each branch", "Both branches write m3 before they meet.", programs=[prog("copies", "if (a > b) m3 = a;", "else m3 = b;")], values="a=5 b=2", mode="run")
fig("try-ssa", "ask-ssa", "Rename the block", "One line reads the variable it writes.", lines=["a = b + c", "b = a - b", "a = a * b"], options=[
    ["a1 = b0 + c", "a1 = b1 + c", "a0 = b0 + c"], ["b1 = a1 - b0", "b1 = a1 - b1", "b1 = a0 - b0"], ["a2 = a1 * b1", "a2 = a2 * b1", "a1 = a1 * b1"]])


def stale():
    """Names of figure files that differ from what this script writes, or that it does not know."""
    here = {f[:-5] for f in os.listdir(DIR) if f.startswith("cd-08-")}
    return sorted((here ^ set(FIGS)) | {n for n in here & set(FIGS) if json.load(open(os.path.join(DIR, f"{n}.json"), encoding="utf-8")) != FIGS[n]})


if __name__ == "__main__":
    for name, spec in FIGS.items():
        with open(os.path.join(DIR, f"{name}.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(spec, ensure_ascii=False, indent=1) + "\n")
    left = [n for n in stale() if n not in FIGS]
    print(f"{len(FIGS)} figures written" + (f"; no longer used: {left}" if left else ""))
