"""Chapter 8: every worked example and every trick, worked out again and compared with what the lesson prints."""
import itertools
import random

from _lib08 import *  # noqa: F403
from _tricks import proves

rnd = random.Random(8)
AB = "abcdefg"


def grow(n, ops="+-*/", names=AB):
    """A random expression tree with n operators."""
    if n == 0:
        return rnd.choice(names)
    k = rnd.randrange(n)
    return (rnd.choice(ops), grow(k, ops, names), grow(n - 1 - k, ops, names))


def text(n):
    """With every bracket."""
    return n if leaf(n) else f"(-{text(n[1])})" if n[0] == "uminus" else f"(not {text(n[1])})" if n[0] == "not" else f"({text(n[1])} {n[0]} {text(n[2])})"


values = lambda names, k: [dict(zip(names, v)) for v in itertools.product(range(k), repeat=len(names))]

# ------------------------------------------------------------ lesson 1


@proves()
def the_open_examples_of_lesson_1():
    """`a + b * (c - d)` and `a - b * c + d`, and the statement about the thrown-away brackets."""
    n = tree("a + b * (c - d)")
    said("ex-draw", "+( a, *( b, -( c, d ) ) )", operators(n), len(operands(n)), nodes(n))
    said("ex-wait", P("a - b * c + d"))
    assert machine("8 3 2 * -")[0] == 2
    assert P("(a + b) * (a + b)") == "a b + a b + *"


@proves("ex-same-symbols", "trick-read-back")
def one_table_two_programs():
    """Same names, other tree and other postfix form."""
    for x, y in (("(a - b) * c", "a - b * c"), ("a - b", "b - a")):
        assert sorted(set(operands(tree(x)))) == sorted(set(operands(tree(y)))) and post(tree(x)) != post(tree(y)) and tree(x)[1:] != tree(y)[1:]
    said("ex-same-symbols", P("(a - b) * c"), P("a - b * c"))
    assert tree("(a - b) * c")[0] == "*" and tree("a - b * c")[0] == "-"


@proves("ex-front-back")
def pairs_and_parts():
    """5 languages, 4 machines."""
    pairs = len(list(itertools.product(range(5), range(4))))
    said("ex-front-back", pairs, 5 + 4)


@proves("ex-form-code")
def put_the_temporaries_back():
    """The code of (a - b) / (a + c) is what the example prints, and replacing gives the expression again."""
    n = tree("(a - b) / (a + c)")
    lines = code(n)
    said("ex-form-code", *map(show, lines))
    held = {}
    for t, op, *a in lines:
        held[t] = (op, *(held.get(x, x) for x in a))
    assert held["t3"] == n


@proves("ex-form-dag")
def tree_and_dag():
    """Nodes with and without sharing."""
    n = tree("a * b + a * b")
    said("ex-form-dag", nodes(n), len(parts(n)))
    assert (nodes(n), len(parts(n))) == (7, 4)


@proves("trick-last")
def the_last_operator():
    """Among the weakest operators outside brackets, the one nearest the end is the root, if they are left associative."""
    for _ in range(400):
        n, ops = rnd.randrange(1, 8), []
        flat = [rnd.choice(AB)]
        for _ in range(n):
            ops.append(rnd.choice("+-*/"))
            flat += [ops[-1], rnd.choice(AB)]
        low = min(USUAL[o][0] for o in ops)
        i = max(i for i, o in enumerate(ops) if USUAL[o][0] == low)
        root = tree(" ".join(flat))
        assert root[0] == ops[i] and len(operands(root[1])) == i + 1
    power = tree("a ^ b ^ c")
    assert power == ("^", "a", ("^", "b", "c")), "for ^ the first one is the root"
    assert tree("a - b * c + d")[0] == "+"


@proves("trick-tokens")
def nodes_are_tokens():
    """Tokens that are not brackets are nodes; the comma of a call is not one."""
    for _ in range(300):
        n = grow(rnd.randrange(0, 7))
        if rnd.random() < 0.5:
            n = ("*", "a", ("uminus", n))
        assert len([t for t in tokens(text(n)) if t not in "()"]) == nodes(n)
    assert nodes(tree("(a + b) * -c")) == 6
    said("trick-tokens", 6)
    assert len([t for t in tokens("f(a, b)") if t not in "()"]) == 4  # and the call has f, a, b: 3 nodes


@proves("ex-shed-minus")
def minus_one_child():
    """-(b) has two nodes."""
    n = tree("-(b)")
    assert n == ("uminus", "b") and nodes(n) == 2 and tree("a * -b") == ("*", "a", n)


def parse_tree(n, want="E"):
    """Nodes (variables, tokens) of the parse tree with E → E ± T | T, T → T * F | F, F → id."""
    level = {"+": "E", "-": "E", "*": "T"}
    if want == "F":
        assert leaf(n)
        return 1, 1
    if not leaf(n) and level[n[0]] == want:
        a, b = parse_tree(n[1], want), parse_tree(n[2], "T" if want == "E" else "F")
        return a[0] + b[0] + 1, a[1] + b[1] + 1
    v, t = parse_tree(n, "T" if want == "E" else "F")
    return v + 1, t


@proves("ex-shed-chain")
def variables_of_the_parse_tree():
    """a * b - c by the usual grammar."""
    n = tree("a * b - c")
    v, t = parse_tree(n)
    assert (v, t, v + t, nodes(n)) == (8, 5, 13, 5)
    said("ex-shed-chain", v, t, v + t, nodes(n))


@proves("ex-shed-brackets")
def same_tree():
    """a + (b) and (a) + b."""
    assert tree("a + (b)") == tree("(a) + b") and tokens("a + (b)") != tokens("(a) + b") and nodes(tree("a + b")) == 3


@proves("ex-make-nodes")
def order_of_making():
    """The nodes of (a + b) + c in the order they are made: the postfix order."""
    assert post(tree("(a + b) + c")) == ["a", "b", "+", "c", "+"]
    said("ex-make-nodes", "Order: a, b, first `+`, c, second `+`", nodes(tree("(a + b) + c")))


@proves("trick-order")
def operands_keep_their_order():
    """For all trees; and the first operator in postfix is the first one whose operands are ready."""
    for _ in range(300):
        n = grow(rnd.randrange(1, 7))
        assert [x for x in post(n) if x not in USUAL] == operands(n)
        first = next(i for i, x in enumerate(post(n)) if x in USUAL)
        assert machine(" ".join(post(n)).replace("/", "+"))[2][first] and all(x not in USUAL for x in post(n)[:first])
    assert P("a + b * c").split().index("*") == 3
    left = {**USUAL, "^": (8, "L")}
    assert P("d ^ e ^ f", strength=left) == "d e ^ f ^" and P("d ^ e ^ f") == "d e f ^ ^"


@proves("trick-brackets")
def bracket_and_drop():
    """Moving each operator to its closing bracket gives the postfix form; without a pair it can go wrong."""
    def drop(s):
        out, ops = [], []
        for t in tokens(s):
            if t in "+-*/^" and t != "(":
                ops.append(t)
            elif t == ")":
                out.append(ops.pop())
            elif t != "(":
                out.append(t)
        return " ".join(out + ops[::-1])
    for _ in range(300):
        n = grow(rnd.randrange(1, 7))
        assert drop(text(n)) == " ".join(post(n))
    assert drop("((a + b) * c)") == "a b + c *"
    wrong = "a b c - -"
    assert back(wrong) == tree("a - (b - c)") != tree("a - b - c")


@proves("ex-evaluate")
def work_out():
    """8 3 2 * -"""
    v, _, seen = machine("8 3 2 * -")
    assert v == 2 and seen[3] == [8, 6]


@proves("ex-postfix-left")
def equal_strength():
    """a - b - c and a ^ b ^ c"""
    said("ex-postfix-left", P("a - b - c"), P("a ^ b ^ c"))
    assert machine("9 4 - 2 -")[0] == 9 - 4 - 2 and machine("2 3 2 ^ ^")[0] == 2 ** 3 ** 2


@proves("ex-postfix-minus")
def unary_in_postfix():
    """a * -b and -a + b"""
    said("ex-postfix-minus", P("a * -b"), P("-a + b"))


@proves("ex-postfix-prefix")
def prefix_too():
    """Both walks, and the postfix form read from the end is another string."""
    n = tree("a * b - c / d")
    said("ex-postfix-prefix", " ".join(post(n)), " ".join(pre(n)), " ".join(post(n)[::-1]))
    assert post(n)[::-1] != pre(n)


@proves("ex-postfix-strange")
def strange_strength():
    """+ above *, * above -."""
    odd = {**USUAL, "+": (7, "L"), "*": (6, "L"), "-": (5, "L")}
    said("ex-postfix-strange", P("a - b * c + d", strength=odd), P("a - b * c + d"))


@proves("ex-stack-size")
def stack_height():
    """Both groupings, for many n."""
    assert [len(s) for s in machine("a b + c +")[2]] == [1, 2, 1, 2, 1] and [len(s) for s in machine("a b c + +")[2]] == [1, 2, 3, 2, 1]
    for n in range(2, 12):
        assert machine(" ".join(["1"] * n + ["+"] * (n - 1)))[1] == n
        assert machine("1 " + " ".join(["1 +"] * (n - 1)))[1] == 2


@proves()
def postfix_is_read_in_one_way():
    """The proof of lesson 1: every form with a good count has exactly one tree, and no two trees share a form."""
    seen = {}
    def all_trees(k):
        if k == 0:
            yield from "ab"
            return
        for i in range(k):
            for x in all_trees(i):
                for y in all_trees(k - 1 - i):
                    for o in "+*":
                        yield (o, x, y)
    for k in range(4):
        for n in all_trees(k):
            f = " ".join(post(n))
            assert f not in seen and back(f) == n
            seen[f] = n
    for size in range(1, 6):
        for f in itertools.product("ab+*", repeat=size):
            counts = list(itertools.accumulate(1 if x in "ab" else -1 for x in f))
            good = counts[-1] == 1 and min(counts) >= 1
            assert good == (" ".join(f) in seen or back(" ".join(f)) is not None)


# ------------------------------------------------------------ lesson 2


@proves()
def the_open_examples_of_lesson_2():
    """position, the triples of x = a * (b - c), and A[i][j]."""
    n = ("+", "initial", ("*", "rate", ("inttoreal", "60")))
    lines = [("t1", "inttoreal", "60")] + [(t, op, *a) for t, op, *a in code(n, "position")[1:]]
    said("ex-position", "`t1 = inttoreal 60`", "`t2 = rate * t1`", "`t3 = initial + t2`", "`position = t3`", len(lines), "3 temporaries")
    assert [show(x) for x in code(n, "position")[1:]] == ["t2 = rate * t1", "t3 = initial + t2", "position = t3"]
    assert triples(tree("a * (b - c)"), "x") == ["- b c", "* a (0)", "= x (1)"]
    said("ex-write-triples", "`- b c`", "`* a (0)`", "`= x (1)`")
    i, j = multipliers((10, 20), 4)
    said("ex-two-index", f"`t1 = i * {i}`", f"`t2 = j * {j}`")
    i, j, k = multipliers((5, 6, 7), 3)
    assert (i, j, k) == (6 * 7 * 3, 7 * 3, 3), "the rule"


@proves("trick-count-lines")
def lines_and_temporaries():
    """Temporaries = operators for every tree; a chain of + needs one when names are used again."""
    for _ in range(200):
        n = grow(rnd.randrange(0, 7))
        assert len({t for t, *_ in code(n)}) == operators(n) and len(code(n, "x")) == operators(n) + 1
    said("trick-count-lines", operators(tree("a * b - c / d")))
    assert code(tree("a * b - c / d"), "x")[-1] == ("x", "=", "t3")
    assert fewest(tree("a + b + c + d")) == 1 and operators(tree("a + b + c + d")) == 3


@proves("trick-number")
def numbers_over_the_operators():
    """Operator n of the postfix form is tn; in a + b - c * d the + is number 1."""
    for _ in range(200):
        n = grow(rnd.randrange(1, 7))
        assert [op for _, op, *_ in code(n)] == [x for x in post(n) if x in USUAL]
    assert code(tree("a + b - c * d"))[0][1] == "+" and code(tree("a * (b + c)"))[1] == ("t2", "*", "a", "t1")


@proves("ex-copy")
def one_plus():
    """X = Y + Z and X = Y"""
    assert [show(x) for x in code(tree("Y + Z"), "X")] == ["t1 = Y + Z", "X = t1"] and [show(x) for x in code("Y", "X")] == ["X = Y"]
    said("ex-copy", "t1 = Y + Z", "X = t1", "X = Y")


@proves("ex-kinds")
def one_line_or_more():
    """Operators and uses of memory through an index or a pointer, counted for each statement."""
    cost = lambda s: len(re.findall(r"\[|[-+/]|(?<!^)\*|^\*|<|&", s))
    said("ex-kinds", *(f"`{s}`" for s in ("x = &y", "*p = x", "if a < b goto L")))
    assert [cost(s) for s in ("x = y + z * w", "a[i] = b[j]", "x = &y", "*p = x", "if a < b goto L")] == [2, 2, 1, 1, 1]


@proves("ex-call")
def call_lines():
    """One line for each operator, one param for each argument, the call and the copy."""
    args = ["a + b", "c"]
    n = sum(operators(tree(a)) for a in args) + len(args) + 1 + 1
    said("ex-call", n, "`param t1`", "`param c`", f"call f, {len(args)}")


@proves("ex-reuse")
def names_again():
    """2 by search over every order, and the printed lines give the right value."""
    n = tree("(a + b) * (c + d) - e")
    assert fewest(n) == 2 and operators(n) == 4
    lines = [read(x) for x in ("t1 = a + b", "t2 = c + d", "t1 = t1 * t2", "t1 = t1 - e")]
    said("ex-reuse", *map(show, lines), 2, 4)
    for env in values("abcde", 3):
        assert run(lines, env)["t1"] == value(n, env)


def accumulator(lines, env):
    """A machine with one register."""
    env, r = dict(env), None
    for op, x in (l.split() for l in lines):
        if op == "LOAD":
            r = env[x]
        elif op == "ADD":
            r += env[x]
        else:
            env[x] = r
    return env


def one_register(n, to, keep=False):
    out = []
    for t, op, *a in code(n, to):
        out += [f"LOAD {a[0]}", f"STORE {t}"] if op == "=" else [f"LOAD {a[0]}", f"ADD {a[1]}", f"STORE {t}"]
    return [x for i, x in enumerate(out) if not (keep and i and x[:4] == "LOAD" and out[i - 1] == "STORE" + x[4:])]


@proves("ex-register")
def register_code():
    """8 lines, 7 without the load of what is there, and both are right."""
    n = tree("a + (b + c)")
    full, kept = one_register(n, "x"), one_register(n, "x", True)
    assert (len(full), len(kept)) == (8, 7)
    said("ex-register", ", ".join(full[:6]), ", ".join(full[6:]), 8, 7)
    for env in values("abc", 4):
        assert accumulator(full, env)["x"] == accumulator(kept, env)["x"] == sum(env.values())


@proves("trick-brackets-equal")
def read_or_write():
    """=[] for every read, also inside an index of the left side."""
    assert triples("y", tree("a[b[i]]")) == ["=[] b i", "[]= a (0)", "= (1) y"]
    assert triples(tree("x[i]"), "y") == ["=[] x i", "= y (0)"] and triples("y", tree("x[i]")) == ["[]= x i", "= (0) y"]
    assert triples(tree("-s[i]")) == ["=[] s i", "uminus (0)"]
    said("trick-brackets-equal", "=[] b i", "=[] s i")


@proves("trick-gap")
def who_uses_it():
    """Every triple but the last is used by exactly one later line, and the last by none."""
    for _ in range(200):
        t = triples(grow(rnd.randrange(1, 7)), rnd.choice(["x", ("[]", "x", "i")]))
        for i in range(len(t)):
            users = [j for j, l in enumerate(t) if f"({i})" in l]
            assert (users == [] and i == len(t) - 1) or (len(users) == 1 and users[0] > i)
    assert triples(tree("a + -s[i]"))[1] == "uminus (0)"


@proves("ex-fields")
def empty_fields():
    """x = -b * c"""
    q = code(tree("-b * c"), "x")
    assert q == [("t1", "uminus", "b"), ("t2", "*", "t1", "c"), ("x", "=", "t2")] and sum(len(l) == 3 for l in q) == 2
    said("ex-fields", "`minus b _ t1`", "`* t1 c t2`", "`= t2 _ x`", 3)


def run_triples(rows, order, env):
    got = {}
    for i in order:
        op, *a = rows[i].split()
        got[i] = calc(op, *(got[int(x[1:-1])] if x[0] == "(" else env[x] for x in a))
    return got[order[-1]]


@proves("ex-move")
def move_a_line():
    """The list may change; the plain triples may not."""
    rows = triples(tree("(a + b) - c * d"))
    said("ex-move", *(f"`{r}`" for r in rows), "from (0), (1), (2) to (1), (0), (2)")
    env = dict(a=1, b=2, c=3, d=5)
    assert run_triples(rows, [0, 1, 2], env) == run_triples(rows, [1, 0, 2], env) == -12
    assert run_triples([rows[1], rows[0], rows[2]], [0, 1, 2], env) == 12, "in the other order"


@proves("ex-common")
def equal_triples():
    """5 lines, 3 different values."""
    n = tree("b * -c + b * -c")
    assert (len(triples(n)), len(inner(n))) == (5, 3)
    said("ex-common", 5, 3, "`+ (1) (1)`")


@proves("ex-space")
def words_of_a_table():
    """100 lines."""
    q, t = 100 * 4, 100 * 3
    said("ex-space", q, t, "400, 300, 400")
    # one triple that runs at k places: k list entries, one triple
    assert all(3 + k < 4 * k for k in range(2, 9)) and 3 + 1 == 4


@proves("ex-indexed")
def store_and_read():
    """x[i] = -s[j]"""
    t = triples(tree("-s[j]"), tree("x[i]"))
    assert t == ["=[] s j", "uminus (0)", "[]= x i", "= (2) (1)"]
    said("ex-indexed", "`=[] s j`", "`minus (0)`", "`[]= x i`", "`= (2) (1)`", len(t))


@proves("trick-divide")
def neighbours():
    """Row by row every quotient is the next size; by columns it is the other size."""
    for sizes in itertools.product((2, 3, 5), repeat=3):
        for w in (1, 4, 8):
            m = multipliers(sizes, w)
            assert m == sorted(m, reverse=True) and m[2] == w and [m[1] // m[2], m[0] // m[1]] == [sizes[2], sizes[1]]
    assert multipliers((4, 3, 5), 4) == [60, 20, 4]
    # by columns A[10][20] is laid out like B[20][10] with the indexes exchanged
    j, i = multipliers((20, 10), 4)
    assert j > i and j // i == 10


@proves("ex-access")
def three_indexes():
    """X[4][3][5] and X[9][3][5]"""
    assert multipliers((4, 3, 5), 4) == multipliers((9, 3, 5), 4) == [60, 20, 4]
    said("ex-access", 60, 20, 4)


@proves("ex-low")
def lower_bounds():
    """A[1..3][1..4], 4 bytes, from 1000."""
    row = [(i, j) for i in range(1, 4) for j in range(1, 5)]
    said("ex-low", row.index((2, 3)), 1000 + 4 * row.index((2, 3)))


@proves("ex-constant")
def one_constant():
    """980 + 16i + 4j for every element."""
    row = [(i, j) for i in range(1, 4) for j in range(1, 5)]
    assert all(1000 + 4 * n == 980 + 16 * i + 4 * j for n, (i, j) in enumerate(row))
    said("ex-constant", "$980 + 16i + 4j$", 1024)


@proves("ex-column")
def by_columns():
    """3 rows, 4 columns, 2 bytes, from 100."""
    col, row = [(i, j) for j in range(4) for i in range(3)], [(i, j) for i in range(3) for j in range(4)]
    said("ex-column", col.index((1, 2)), 100 + 2 * col.index((1, 2)), 100 + 2 * row.index((1, 2)))


@proves("ex-sizes")
def back_to_sizes():
    """240, 24, 8: every declaration with small sizes that fits."""
    fit = {(w, s[1], s[2]) for w in (1, 2, 4, 8) for s in itertools.product((1,), range(1, 41), range(1, 41)) if [s[1] * s[2] * w, s[2] * w, w] == [240, 24, 8]}
    assert fit == {(8, 10, 3)}
    said("ex-sizes", "X[?][10][3]")


# ------------------------------------------------------------ lesson 3


@proves()
def the_open_examples_of_lesson_3():
    """The full evaluation, the while loop and the two lists."""
    assert [show(x) for x in code(tree("x < y + 1 and z > 0"))] == ["t1 = y + 1", "t2 = x < t1", "t3 = z > 0", "t4 = t2 and t3"]
    said("ex-full", "t1 = y + 1", "t2 = x < t1", "t3 = z > 0", "t4 = t2 and t3")
    loop = "L1: if i >= n goto L2\ns = s + i\ni = i + 1\ngoto L1\nL2: next"
    for n in range(6):
        env, _, trace = execute(loop, dict(i=0, s=0, n=n))
        assert env["s"] == sum(range(n)) and trace.count(0) == n + 1
    said("ex-while-code", "L1: if i >= n goto L2", "`goto L1`", "4 lines and 2 labels")
    lines, t, f = backpatch(tree("p < q and r < s"))
    assert (t, f, lines[0][1]) == ([102], [101, 103], 102)
    said("ex-lists", "True list {102}, false list {101, 103}", "Fill line 100 with 102")
    assert all(calc(r, a, b) != calc(OPPOSITE[r], a, b) for r in RELS for a in range(3) for b in range(3))


@proves("trick-all-operators")
def every_operator():
    """Lines = operators for all conditions, and the last line is the root."""
    for c in ("a < b or c < d and e < f", "not a < b and c < d", "a + b > c or not d == e"):
        n = tree(c)
        assert len(code(n)) == operators(n) and code(n)[-1][1] == n[0]
    assert operators(tree("a < b or c < d and e < f")) == 5 and tree("a < b or c < d and e < f")[0] == "or"
    # a comparison in four lines gives the same number
    for a, b in itertools.product(range(3), repeat=2):
        assert execute("if a < b goto X\nt1 = 0\ngoto Y\nX: t1 = 1\nY: next", dict(a=a, b=b))[0]["t1"] == int(a < b)


@proves("ex-mixed")
def mixed():
    """a + b > c and d < e"""
    said("ex-mixed", *(show(x) for x in code(tree("a + b > c and d < e"))))


@proves("ex-not")
def how_far_not_reaches():
    """The two readings on the two sets of values."""
    x, y = tree("not a < b and c < d"), tree("not (a < b and c < d)")
    assert x == ("and", ("not", ("<", "a", "b")), ("<", "c", "d"))
    got = [(value(x, e), value(y, e)) for e in (dict(a=1, b=2, c=1, d=2), dict(a=2, b=1, c=2, d=1))]
    assert got == [(0, 0), (0, 1)]


@proves("ex-guard")
def guard():
    """With short circuit the element outside is never read."""
    x, reads = [1] * 10, []
    look = lambda i: reads.append(i) or 0
    assert not (10 < 10 and look(10) > 0) and reads == []
    first, second = 10 < 10, look(10) > 0  # both parts
    assert reads == [10] and len(x) == 10 and not (first and second)


@proves("ex-early")
def fewest_and_most():
    """Over all values: 1 to 3 comparisons."""
    n = tree("a < b and c < d and e < f")
    ran = {patched_value(n, e)[1] for e in values("abcdef", 2)}
    assert (min(ran), max(ran)) == (1, 3) and patched_value(n, dict(a=1, b=0, c=0, d=1, e=0, f=1))[1] == 1


@proves("ex-four-lines")
def four_lines_each():
    """3 comparisons in 4 lines each, 2 logical operators."""
    n = tree("a < b or c < d and e < f")
    k = sum(p[0] in RELS for p in inner(n))
    said("ex-four-lines", 4 * k + operators(n) - k, 100 + 4 * k + operators(n) - k, "$3 \\times 4 + 2 = 14$")


def pairs(n):
    return values("abcd", n)


@proves("trick-turn-round")
def opposite_tests():
    """The opposite of < is >=; > is wrong for equal values."""
    for a, b in itertools.product(range(3), repeat=2):
        assert execute("if a >= b goto L1\nx = 1\nL1: next", dict(a=a, b=b, x=0))[0]["x"] == int(a < b)
    assert execute("if a > b goto L1\nx = 1\nL1: next", dict(a=1, b=1, x=0))[0]["x"] == 1 != int(1 < 1)


@proves("trick-dry-run")
def no_turn_and_one_turn():
    """A loop with its test at the end is found by no turn, a loop without its jump back only by two turns."""
    good = "L1: if i >= n goto L2\ns = s + 5\ni = i + 1\ngoto L1\nL2: next"
    late = "L1: s = s + 5\ni = i + 1\nif i < n goto L1\nnext"
    once = "L1: if i >= n goto L2\ns = s + 5\ni = i + 1\nL2: next"
    s = lambda c, n: execute(c, dict(i=0, n=n, s=0))[0]["s"]
    assert s(late, 0) != s(good, 0) and all(s(late, n) == s(good, n) for n in (1, 2, 3))
    assert all(s(once, n) == s(good, n) for n in (0, 1)) and s(once, 2) != s(good, 2)


@proves("ex-repeat")
def repeat_and_while():
    """From x = 7."""
    assert execute("L1: x = x + 1\nif x <= 2 goto L1\nnext", dict(x=7))[0]["x"] == 8 and execute("L1: if x > 2 goto L2\nx = x + 1\ngoto L1\nL2: next", dict(x=7))[0]["x"] == 7


@proves("ex-for")
def unfolded():
    """5 lines, 2 labels, and the right sum."""
    c = "i = 0\nL1: if i >= n goto L2\ns = s + i\ni = i + 1\ngoto L1\nL2: next"
    said("ex-for", *(f"`{x}`" for x in c.split("\n")[:5]), "5 lines and 2 labels")
    for n in range(6):
        assert execute(c, dict(n=n, s=0))[0]["s"] == sum(range(n))


@proves("ex-and-or")
def two_tests():
    """Both codes, for all values."""
    a = "if a >= b goto L1\nif c >= d goto L1\nx = 1\nL1: next"
    o = "if a < b goto L1\nif c >= d goto L2\nL1: x = 1\nL2: next"
    said("ex-and-or", "`if a >= b goto L1`, `if c >= d goto L1`, `x = 1`", "`if a < b goto L1`, `if c >= d goto L2`, `L1: x = 1`")
    for e in values("abcd", 3):
        assert execute(a, {**e, "x": 0})[0]["x"] == int(e["a"] < e["b"] and e["c"] < e["d"]) and execute(o, {**e, "x": 0})[0]["x"] == int(e["a"] < e["b"] or e["c"] < e["d"])


@proves("ex-while")
def if_in_while():
    """4 jumps, 4 labels, and the same end as the program."""
    c = "L1: if a <= b goto L4\nif a <= c goto L2\na = a - c\ngoto L3\nL2: a = a - 1\nL3: goto L1\nL4: next"
    said("ex-while", "L1: if a <= b goto L4", "`if a <= c goto L2`, `a = a - c`, `goto L3`, `L2: a = a - 1`, `L3: goto L1`", "4 jumps and 4 labels")
    assert c.count("goto") == 4 and sum(l is not None for l, _ in labelled(c)) == 4
    short = c.replace("goto L3\n", "goto L1\n").replace("L3: ", "")
    for a, b, k in itertools.product(range(9), range(4), range(1, 4)):
        x = a
        while x > b:
            x = x - k if x > k else x - 1
        assert execute(c, dict(a=a, b=b, c=k))[0]["a"] == execute(short, dict(a=a, b=b, c=k))[0]["a"] == x


@proves("ex-labels-down")
def labels_of_while():
    """The layout with begin, B.true and S.next runs like the loop."""
    c = "begin: if a < b goto true\ngoto snext\ntrue: a = a + c\ngoto begin\nsnext: next"
    for a, b, k in itertools.product(range(4), range(5), (1, 2)):
        x = a
        while x < b:
            x += k
        assert execute(c, dict(a=a, b=b, c=k))[0]["a"] == x


@proves("ex-switch")
def cases():
    """Tests in a row: the last case needs all of them."""
    tests = lambda v: next((i for i, c in enumerate(range(1, 51), 1) if c == v), 50)
    said("ex-switch", max(map(tests, range(0, 60))))


CONDITIONS = ["a < b and c < d", "a < b or c < d", "not (a < b or c < d)", "not a < b and c < d", "a < b or c < d and b < c", "a < b and (c < d or b < c)", "(a < b and c < d) or b < c", "not (a < b and not c < d) or b < d"]


@proves("trick-who-waits")
def filled_lists():
    """The patched code has the value of the condition for every condition and all values."""
    for c in CONDITIONS:
        n = tree(c)
        for e in values("abcd", 3):
            assert patched_value(n, e)[0] == value(n, e), (c, e)
    assert backpatch(tree("a < b or c < d"))[0][1][1] == 102
    # with a not in front the other line is filled
    assert backpatch(tree("not a < b or c < d"))[0][0][1] == 102


@proves("trick-exits")
def exits():
    """2n lines; filled and waiting lines add up; an or can fill two."""
    for c in CONDITIONS:
        lines, t, f = backpatch(tree(c))
        assert len(lines) == 2 * sum(x[0] in RELS for x in [("<",)] * c.count("<")) and len(t) + len(f) + sum(l[1] is not None for l in lines) == len(lines)
    lines, t, f = backpatch(tree("a < b and c < d and e < f"))
    assert (len(lines), sum(l[1] is not None for l in lines), len(t), len(f)) == (6, 2, 1, 3)
    said("trick-exits", "6 lines, 2 filled, true list 1, false list 3")
    lines, *_ = backpatch(tree("(a < b and c < d) or e < f"))
    assert [l[1] for l in lines].count(104) == 2


@proves("ex-patch-or", "ex-patch-not")
def or_and_not():
    """The lists of a or, and exchanged by not."""
    a, t, f = backpatch(tree("a < b or c < d"))
    b, t2, f2 = backpatch(tree("not (a < b or c < d)"))
    assert (t, f, a[1][1]) == ([100, 102], [103], 102) and (t2, f2) == (f, t) and len(a) == len(b)
    said("ex-patch-or", "True list {100, 102}, false list {103}", "Line 101 is filled with 102")
    said("ex-patch-not", "true {103}, false {100, 102}")


@proves("ex-patch-if", "ex-patch-while", "ex-patch-else")
def lists_of_statements():
    """Whole statements, with S as counting lines, run for all values."""
    lines, t, f = backpatch(tree("a < b and c < d"))
    assert (len(lines) + 100, t, f) == (104, [102], [101, 103])
    said("ex-patch-if", "The true list {102} is filled with 104", "false list {101, 103}")
    lines, t, f = backpatch(tree("a < b or c < d"))
    assert (len(lines) + 100, t, f) == (104, [100, 102], [103])
    said("ex-patch-while", "The true list {100, 102} is filled with 104", "The false list {103}", "`goto 100`")
    code_ = "if a < b goto L102\ngoto L104\nL102: x = 1\ngoto L105\nL104: x = 2\nL105: next"
    for a, b in itertools.product(range(3), repeat=2):
        assert execute(code_, dict(a=a, b=b))[0]["x"] == (1 if a < b else 2)
    said("ex-patch-else", "Line 100 is filled with 102", "written at 103", "101 is filled with 104", "filled with 105")


# ------------------------------------------------------------ lesson 4

B = lambda s: [read(x) for x in s.split(";")]


@proves()
def the_open_examples_of_lesson_4():
    """Four lines, six names, and the value that may change."""
    block_ = B("p = a + b; q = p - c; p = q * p; q = p + q")
    said("ex-rename", *(f"`{show(x)}`" for x in rename(block_)))
    assert total(B("x = a - b; y = x * a; x = y + c")) == 6
    for a, b in itertools.product(range(4), repeat=2):
        assert execute("x1 = a - b\nif x1 >= z goto L\nx2 = b - a\nx3 = x2\ngoto M\nL: x3 = x1\nM: y1 = x3", dict(a=a, b=b, z=0))[0]["y1"] == abs(a - b)
    assert phis([("in", "S"), ("in", "J"), ("S", "J")], {"in": ["x"], "S": ["x"], "J": ["y"]}) == {"J": {"x"}}


def random_block(n, names="abcd"):
    return [(rnd.choice(names), rnd.choice("+-*"), rnd.choice(names), rnd.choice(names)) for _ in range(n)]


@proves()
def renaming_changes_no_value():
    """The SSA form gives every variable the same last value; it passes the definition; and total() is lines plus strangers."""
    for _ in range(300):
        b = random_block(rnd.randrange(1, 8))
        new = rename(b)
        assert is_ssa_of(new, b, lambda x: re.sub(r"\d+$", "", x))
        env = {x: rnd.randrange(1, 9) for x in "abcd"}
        end, out = run(b, env), run(new, {**env, **{f"{x}0": v for x, v in env.items()}})
        for x in {t for t, *_ in b}:
            assert end[x] == out[max((t for t, *_ in new if t[0] == x), key=lambda t: int(t[1:]))]


@proves("trick-two-looks")
def looks():
    """The strange numbers pass, the double write and the old version fail."""
    old = B("p = a - b; q = p * c; p = u * v; q = p + q")
    assert is_ssa_of(B("p3 = a - b; q4 = p3 * c; p4 = u * v; q5 = p4 + q4"), old)
    assert not is_ssa_of(B("x1 = a; x2 = b; y1 = x1"), B("x = a; x = b; y = x")) and is_ssa_of(B("x1 = a; x2 = b; y1 = x2"), B("x = a; x = b; y = x"))


@proves("ex-self")
def counter():
    """i = i + 1 twice"""
    said("ex-self", *(f"`{show(x)}`" for x in rename(B("i = i + 1; i = i + 1"))))


@proves("ex-numbers")
def strange_numbers():
    """p7, q2, p3"""
    assert is_ssa_of(B("p7 = a * b; q2 = p7 + c; p3 = q2 * q2"), B("p = a * b; q = p + c; p = q * q"))


@proves("ex-dead")
def dead_line():
    """x1 is read nowhere."""
    new = rename(B("x = a + b; x = c * d; y = x + a"))
    said("ex-dead", *(f"`{show(x)}`" for x in new))
    read_ = {x for _, _, *a in new for x in a}
    assert [t for t, *_ in new if t not in read_] == ["x1", "y1"]


@proves("ex-same-right")
def equal_text():
    """Lines 2 and 4 are equal in SSA, 1 and 3 are not; and for random blocks equal text is equal value."""
    new = rename(B("a = b + c; b = a - d; c = b + c; d = a - d"))
    said("ex-same-right", *(f"`{show(x)}`" for x in new))
    assert new[1][1:] == new[3][1:] and new[0][1:] != new[2][1:]
    for _ in range(300):
        new = rename(random_block(6))
        end = run(new, {**{x: rnd.randrange(9) for x in "abcd"}, **{f"{x}0": rnd.randrange(9) for x in "abcd"}})
        for x, y in itertools.combinations(new, 2):
            assert x[1:] != y[1:] or end[x[0]] == end[y[0]]


@proves("trick-left-right")
def lines_plus_strangers():
    """For random blocks the count agrees with the names of the renamed block."""
    for _ in range(400):
        b = random_block(rnd.randrange(1, 8), "abcde")
        strangers = {x for i, (_, _, *a) in enumerate(b) for x in a if x not in {t for t, *_ in b[:i]}}
        assert total(b) == len(b) + len(strangers)
    assert total(B("x = a - b; x = x * a")) == 4
    n = tree("a + b * c")
    assert operators(n) == 2 and len(code(n, "x", direct=True)) == 2, "one more name for the product"


@proves("trick-operators")
def one_for_each_operator():
    """Different operator nodes are the least number; for a * b + a * b it is 2."""
    n = tree("a * b + a * b")
    assert operators(n) == 3 and len(inner(n)) == 2
    for e in values("ab", 5):
        assert run(B("t1 = a * b; t2 = t1 + t1"), e)["t2"] == value(n, e)
    m = tree("a / b - c * d + e")
    assert operators(m) == len(inner(m)) == 4


@proves("ex-operators")
def constants():
    """a + b * 2 - c / 4"""
    n = tree("a + b * 2 - c / 4")
    assert operators(n) == len(inner(n)) == 4 and [x for x in post(n) if x in USUAL] == ["*", "+", "/", "-"]


@proves("ex-repeat-name", "ex-came-in")
def two_counts():
    """5 and 6 names."""
    assert total(B("x = a * a; y = x + a; x = y * a; y = x + y")) == 5
    new = rename(B("s = s + a; s = s * b; a = s - 1"))
    assert total(B("s = s + a; s = s * b; a = s - 1")) == 6 and [t for t, *_ in new] == ["s1", "s2", "a1"] and new[0][2:] == ("s0", "a0")
    said("ex-repeat-name", 5)
    said("ex-came-in", 6)


@proves("ex-named-result")
def with_and_without_a_name():
    """3 temporaries, or 2 when the last line writes x."""
    n = tree("a * b - c / d")
    count = lambda lines: len({t for t, *_ in lines if re.fullmatch(r"t\d", t)})
    assert (count(code(n)), count(code(n, "x", direct=True))) == (3, 2) and code(n, "x", direct=True)[-1] == ("x", "-", "t1", "t2")


@proves("trick-walk-back")
def different_writes():
    """One write for both edges: no φ. A φ can make another one necessary: nested ifs."""
    assert phis([("in", "S"), ("in", "J"), ("S", "J")], {"in": ["x"]}) == {}
    nested = [("in", "A"), ("in", "K"), ("A", "B"), ("A", "J"), ("B", "J"), ("J", "K")]
    assert phis(nested, {"in": ["x"], "B": ["x"]}) == {"J": {"x"}, "K": {"x"}}


@proves("ex-phi-if")
def one_phi():
    """x needs one, y none."""
    assert phis([("in", "S"), ("in", "J"), ("S", "J")], {"in": ["x", "y"], "S": ["x"], "J": ["z"]}) == {"J": {"x"}}
    said("ex-phi-if", "x3 = φ(x2, x1)")


@proves("ex-phi-turns")
def turns():
    """The values of i2 turn by turn."""
    seen, last = [], None
    for _ in range(4):
        i2 = 0 if last is None else last
        seen.append(i2)
        last = i2 + 1
    assert seen[:2] == [0, 1]


@proves("ex-phi-copy")
def copies():
    """A copy at the end of each branch gives the value of φ."""
    c = "if a <= b goto L1\nm1 = a\nm3 = m1\ngoto L2\nL1: m2 = b\nm3 = m2\nL2: next"
    for a, b in itertools.product(range(4), repeat=2):
        assert execute(c, dict(a=a, b=b))[0]["m3"] == max(a, b)


@proves("ex-phi-loop")
def loop_head():
    """Two φ, both at the head."""
    edges = [("in", "head"), ("head", "body"), ("body", "head"), ("head", "out")]
    assert phis(edges, {"in": ["i", "s"], "body": ["s", "i"], "out": ["r"]}) == {"head": {"i", "s"}}
    said("ex-phi-loop", "`s2 = φ(s1, s3)`, `i2 = φ(i1, i3)`", "r reads s2")
