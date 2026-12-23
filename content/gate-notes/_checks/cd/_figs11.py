"""Chapter 11: the programs of the lessons, and the figure files made from them.

    python3 content/gate-notes/_checks/cd/_figs11.py    # writes machines/cd-11-*.json

A program is written once, here: the figures, the check scripts and the text's numbers all come from it.
"""
import json
import os

from cdlib import ROOT

# ── Programs with jumps (a line number is its place, from 1) ────────────────
SUM = ["i = 0", "s = 0", "if i >= n goto 8", "t = a[i]", "s = s + t", "i = i + 1", "goto 3", "return s"]
TWO_LOOPS = ["i = 1", "j = 1", "t1 = 5 * i", "t2 = t1 + j", "a[t2] = 0", "j = j + 1", "if j <= 5 goto 3", "i = i + 1", "if i < 5 goto 2"]
IF_ELSE = ["if a < b goto 4", "m = a", "goto 5", "m = b", "print m"]
STRAIGHT = ["a = b + c", "d = a * 2", "e = d - b", "print e"]
SAME_LINE = ["x = 1", "if a < b goto 3", "x = x + 1", "print x"]
UNREACHED = ["x = 1", "goto 4", "x = 2", "print x"]
TWO_IN_LOOP = ["i = 0", "m = a[0]", "i = i + 1", "if i >= n goto 9", "t = a[i]", "if t <= m goto 3", "m = t", "goto 3", "print m"]
COUNTDOWN = ["n = 10", "f = 1", "if n < 2 goto 8", "f = f * n", "n = n - 1", "if n > 1 goto 4", "print n", "print f"]
TWO_RETURNS = ["if x < 0 goto 3", "return x", "y = 0 - x", "return y"]
# ── Programs without loops, for counting paths ──────────────────────────────
TWO_IFS = ["if a < b goto 4", "x = 1", "goto 5", "x = 2", "if c < d goto 8", "y = 1", "goto 9", "y = 2", "print y"]
NO_ELSE = ["if a < b goto 3", "x = 1", "print x"]
ELSE_THEN_IF = ["if a < b goto 4", "x = 1", "goto 5", "x = 2", "if c < d goto 7", "y = 1", "print y"]
NESTED = ["if a < b goto 6", "if c < d goto 5", "x = 1", "goto 7", "x = 2", "x = 3", "print x"]
THREE_WAY = ["if k == 1 goto 5", "if k == 2 goto 7", "x = 3", "goto 8", "x = 1", "goto 8", "x = 2", "if a < b goto 10", "y = 1", "print y"]
# ── Small C programs ────────────────────────────────────────────────────────
WHILE = ["while (s < n) {", "  t = t + s;", "  s = s + 1;", "}", "r = t;"]
C_IF = ["if (a < b) {", "  m = a;", "} else {", "  m = b;", "}", "r = m;"]
SWITCH = ["switch (k) {", "  case 1: x = 1; break;", "  case 2: x = 2; break;", "}", "y = x;"]
TOGETHER = ["x = 1;", "y = 2;", "z = x;"]
# ── One basic block ─────────────────────────────────────────────────────────
FOUND = ["p = q + r", "q = p * s", "t = q + r", "r = p * s"]
TWINS = ["x = a + b", "y = a + b", "z = x * y"]
SQUARE = ["x = a * a", "y = x + a"]
REWRITTEN = ["a = b + c", "b = a + 1", "d = b + c"]
ORDER = ["x = a + b", "y = b + a", "z = a - b", "w = b - a"]
DISGUISE = ["x = a + b", "y = x - b", "z = y + b"]
STORE = ["x = a[i]", "a[j] = y", "z = a[i]"]
SHARED = ["t1 = a + b", "t2 = a + b", "t3 = t1 * t2", "x = t3 - c"]
CHAIN_DEAD = ["t = a * b", "u = t + c", "x = a - c"]
BUSY = ["t = a", "a = b + c", "d = t + 1"]
MANY = ["n = 4 * 5", "t = n + x", "u = t * 2", "v = n + x"]
RUNNING = ["t1 = 60", "t2 = rate * t1", "t3 = initial + t2", "position = t3"]
PROP_FOLD = ["a = 3", "b = a + 4"]
OVERWRITE = ["x = a + b", "x = a - b"]
STALE_COPY = ["x = y", "y = z + 1", "w = x + y"]
CHAIN = ["b = 2 * 3", "c = b - 6", "y = c * x"]
OTHER_ARRAY = ["x = a[i]", "b[j] = x", "y = a[i]"]
OPERAND = ["x = a + b", "a = a + 1", "y = a + b"]
# ── Loops ───────────────────────────────────────────────────────────────────
MOVES = ["i = 0", "k = n - 1", "t = k * 4", "s = s + t", "i = i + 1", "if i < 10 goto 2"]
STAYS = ["i = 0", "t = i * 4", "s = s + t", "i = i + 1", "if i < 10 goto 2"]
REDUCE = ["i = 0", "t = 4 * i", "x = a[t]", "s = s + x", "i = i + 1", "if i < n goto 2"]
REDUCE_TWO = ["i = 1", "t = 8 * i", "s = s + t", "i = i + 2", "if i < n goto 2"]
PEEP = ["x = y", "y = x", "goto L1", "z = 1", "L1: goto L2", "w = 0", "L2: x = x + 0", "print x"]
PEEP_JUMP = ["if a < b goto L1", "x = 1", "goto L2", "L1: goto L2", "L2: print x"]
# ── Counting ────────────────────────────────────────────────────────────────
line = lambda code, runs="turn": {"code": code, "runs": runs}
once = lambda code: line(code, "once")
other = lambda code: line(code, "other")
MULT, ADD, LOAD = ({"name": n, "sign": s} for n, s in (("multiplications", "*"), ("additions", "+"), ("loads", "->")))
PRODUCT = {"before": [once("s = 0"), line("t = x * y"), line("s = s + t"), line("i = i + 1")],
           "after": [once("s = 0"), once("t = x * y"), line("s = s + t"), line("i = i + 1")], "count": [MULT, ADD]}
BRANCH = {"before": [line("if i < k"), line("p = p + a + b"), line("else", "other"), other("q = q + a + b"), line("i = i + 1")],
          "after": [once("t = a + b"), line("if i < k"), line("p = p + t"), line("else", "other"), other("q = q + t"), line("i = i + 1")], "count": [ADD]}
FIELDS = {"before": [once("z = r->w + 1"), line("s = s + r->w"), line("s = s + r->h"), line("i = i + 1")],
          "after": [once("a = r->w"), once("b = r->h"), once("z = a + 1"), line("s = s + a"), line("s = s + b"), line("i = i + 1")], "count": [ADD, LOAD]}

T = lambda **k: [{"name": n.replace("_", " "), "lines": v} for n, v in k.items()]


def files():
    f = {}

    def add(name, view, title, hint="", rest=None, **data):
        f[f"cd-11-{name}"] = {"kind": "compiler", "view": f"blocks/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    # Lesson 1
    add("cut", "cut", "Leaders, then the cut", "One leader, one block.", tries=T(Two_loops=TWO_LOOPS, Test_first=SUM, If_and_else=IF_ELSE))
    add("cut-straight", "cut", "No jump at all", tries=T(No_jump=STRAIGHT))
    add("cut-same", "cut", "A jump to the very next line", tries=T(To_the_next_line=SAME_LINE))
    add("cut-unreached", "cut", "A line nobody reaches", tries=T(After_a_goto=UNREACHED))
    add("cut-max", "cut", "Find the largest element", tries=T(Largest_element=TWO_IN_LOOP))
    add("leaders", "leaders", "Name the leaders", lines=COUNTDOWN)
    add("graph", "graph", "From blocks to a flow graph", "Only the last line of a block decides its arrows.", tries=T(Test_first=SUM, Two_loops=TWO_LOOPS, If_and_else=IF_ELSE))
    add("graph-diamond", "graph", "A branch that closes again", tries=T(If_and_else=IF_ELSE))
    add("graph-same", "graph", "Two ways to one block", tries=T(To_the_next_line=SAME_LINE))
    add("graph-returns", "graph", "Two ways out of the program", ends=True, tries=T(Two_returns=TWO_RETURNS))
    add("paths", "paths", "Count the paths", "Where arrows meet, add.", tries=T(Two_ifs_in_a_row=TWO_IFS, One_inside_the_other=NESTED, No_else=NO_ELSE))
    add("paths-row", "paths", "An else, then no else", tries=T(In_a_row=ELSE_THEN_IF))
    add("paths-noelse", "paths", "An if without an else", tries=T(No_else=NO_ELSE))
    add("paths-nested", "paths", "One if inside another", tries=T(Nested=NESTED))
    add("paths-three", "paths", "Three ways, then two", tries=T(Three_ways=THREE_WAY))
    add("tree", "tree", "One program as a tree and as a graph", "The same statements, joined for two different reasons.", tries=T(A_loop=WHILE, If_and_else=C_IF, Switch=SWITCH))
    add("tree-together", "tree", "Three statements, one block", tries=T(No_branch=TOGETHER))
    add("tree-switch", "tree", "A switch with two cases", tries=T(Switch=SWITCH))
    # Lesson 2
    add("dag", "dag", "The DAG grows line by line", "Look first. Draw only what is not there.", tries=T(Names_change=FOUND, Twins=TWINS, In_disguise=DISGUISE))
    add("dag-square", "dag", "Two edges to one child", tries=T(A_square=SQUARE))
    add("dag-rewritten", "dag", "The same words, another value", tries=T(b_is_written_again=REWRITTEN))
    add("dag-order", "dag", "Does the order matter?", tries=T(Plus_and_minus=ORDER))
    add("dag-disguise", "dag", "The smallest DAG", smallest=True, tries=T(In_disguise=DISGUISE))
    add("dag-store", "dag", "A store between two reads", tries=T(Array=STORE))
    add("count", "count", "Count the nodes and edges", lines=["u = a + b", "v = u * c", "b = v - a", "w = a + b", "x = u * c"])
    add("rebuild", "rebuild", "Write the block back", "Children first. One line for each operator that is still needed.", tries=T(Shared=SHARED, Two_uses=TWINS), need=["x"])
    add("rebuild-copy", "rebuild", "One value, two names", tries=T(Same_sum=["x = a + b", "y = a + b"]), need=["x, y", "y"])
    add("rebuild-running", "rebuild", "position = initial + rate * 60", tries=T(Running_example=RUNNING), need=["position"])
    add("rebuild-dead", "rebuild", "Nodes that nobody needs", tries=T(A_dead_chain=CHAIN_DEAD), need=["x", "u, x"])
    add("rebuild-busy", "rebuild", "A name that is still in use", tries=T(a_is_still_read=BUSY), need=["a, d", "d"])
    # Lesson 3
    add("optimise", "optimise", "One change at a time", "Each step has a name. GATE asks for the name.", tries=T(A_block=MANY), need=["u, v", "u"])
    add("optimise-two", "optimise", "Propagation, then folding", tries=T(Two_steps=PROP_FOLD), need=["b"])
    add("optimise-overwrite", "optimise", "Dead although x is needed", tries=T(Written_twice=OVERWRITE), need=["x"])
    add("optimise-stale", "optimise", "A copy that has gone stale", tries=T(y_changes=STALE_COPY), need=["w"])
    add("optimise-chain", "optimise", "One change opens the next", tries=T(A_chain=CHAIN), need=["y"])
    add("name", "name", "Name the change", before=["k = 8", "t = k * x", "u = t + y"], after=["k = 8", "t = 8 * x", "u = t + y"], need=["u"])
    add("alias", "alias", "A store between two reads", "Slide i and j together.", cells=[5, 2, 7, 4], read="x = a[i]", store="a[j] = x + 1", again="y = a[i]", i="i", j="j", at=[1, 3], plus=1)
    add("alias-pointers", "alias", "Two pointers", cells=[3, 8, 6], names=["a", "b", "c"], read="x = *p", store="*q = x + 2", again="y = *p", i="p", j="q", at=[0, 0], plus=2)
    add("alias-same", "alias", "Storing what was read", cells=[5, 2, 7, 4], read="x = a[i]", store="a[j] = x", again="y = a[i]", i="i", j="j", at=[2, 2], plus=0)
    add("safe-arrays", "optimise", "Two different arrays", tries=T(Another_array=OTHER_ARRAY), need=["x, y"])
    add("safe-operand", "optimise", "An operand changes in between", tries=T(a_changes=OPERAND), need=["x, y"])
    add("saved", "saved", "Count before and after", "Once, plus the turns.", turns=["100", "10", "1"], **PRODUCT)
    add("saved-branch", "saved", "Only one branch runs", turns=["50", "8"], **BRANCH)
    add("saved-fields", "saved", "Loads of two fields", turns=["20", "100"], **FIELDS)
    add("motion", "motion", "Move it out of the loop", "Look for operands the loop never writes.", tries=T(Two_can_move=MOVES, It_uses_i=STAYS))
    add("motion-stays", "motion", "A line that must stay", tries=T(It_uses_i=STAYS))
    add("reduce", "reduce", "A multiplication becomes an addition", tries=T(Steps_of_1=REDUCE))
    add("reduce-two", "reduce", "The counter goes up by 2", tries=T(Steps_of_2=REDUCE_TWO))
    add("peephole", "peephole", "A small window over the code", tries=T(Leftovers=PEEP, Jump_to_a_jump=PEEP_JUMP))
    return f


if __name__ == "__main__":
    folder = os.path.join(ROOT, "content/gate-notes/cd/machines")
    made = files()
    for old in os.listdir(folder):
        if old.startswith("cd-11-") and old[:-5] not in made:
            os.remove(os.path.join(folder, old))
    for name, spec in made.items():
        with open(os.path.join(folder, name + ".json"), "w", encoding="utf-8") as h:
            json.dump(spec, h, ensure_ascii=False, indent=1)
            h.write("\n")
    print(len(made), "figures")
