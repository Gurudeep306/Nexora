"""Chapter 8's own tools: expressions, their forms, three-address code that really runs, jumps, backpatching and SSA.

Written apart from the figures' engine (client/src/motion/compiler/icg/lang.ts), with other methods where there are
some: a tree comes from two stacks and not from climbing the levels, and code is judged by running it.
A tree is a string (a leaf) or a tuple (operator, child, …).
"""
import functools
import itertools
import json
import os
import re

from cdlib import ROOT

FOLDER = "08-intermediate-code"
RELS = ("<", ">", "<=", ">=", "==", "!=")
OPPOSITE = {"<": ">=", ">=": "<", ">": "<=", "<=": ">", "==": "!=", "!=": "=="}
USUAL = {"or": (1, "L"), "and": (2, "L"), "not": (3, "R"), **{r: (4, "L") for r in RELS}, "+": (5, "L"), "-": (5, "L"), "*": (6, "L"), "/": (6, "L"), "uminus": (7, "R"), "log": (7, "R"), "^": (8, "R")}
UNARY = ("uminus", "not", "log")


# ------------------------------------------------------------ the lessons and the bank

@functools.cache
def lessons():
    d = os.path.join(ROOT, "content/gate-notes/cd", FOLDER)
    return "\n".join(open(os.path.join(d, f), encoding="utf-8").read() for f in sorted(os.listdir(d)) if f.endswith(".md"))


def block(name):
    """The text of one block of a lesson, by its id."""
    text = lessons()
    m = re.search(r"^(:{3,})\w+\{#" + re.escape(name) + r"[ }].*?^\1$", text, re.M | re.S)
    assert m, f"no block {name}"
    return m[0]


def said(name, *parts):
    """The block prints exactly this (a number is looked for as a whole number).
    Lines written as `x`, `y` may stand one under the other in a code block."""
    text = block(name)
    lines = " ⏎ ".join(l.strip() for l in text.split("\n"))
    for p in parts:
        ok = re.search(rf"(?<![\d.]){p}(?![\d.]*\d)", text) if isinstance(p, int) else p in text or " ⏎ ".join(p.strip("`").split("`, `")) in lines
        assert ok, f"{name} does not say {p!r}"


@functools.cache
def practice():
    with open(os.path.join(ROOT, "content/gate-notes/cd", FOLDER, "practice.json"), encoding="utf-8") as f:
        return {q["id"]: q for q in json.load(f)}


@functools.cache
def bank():
    with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
        return {q["id"]: q for q in json.load(f)["questions"]}


def options(q):
    return {o["l"]: o["t"] for o in q["options"]}


# ------------------------------------------------------------ expressions

def tokens(text):
    out = re.findall(r"[A-Za-z]\w*|\d+|<=|>=|==|!=|[-+*/^<>()\[\],]", text)
    assert "".join(out) == re.sub(r"\s", "", text), text
    return out


def tree(text, strength=USUAL):
    """Two stacks: operands and operators. An index `x[i]` is ('[]', x, i)."""
    done, wait, operand = [], [], True

    def use():
        op = wait.pop()
        n = 1 if op in UNARY else 2
        kids = done[-n:]
        assert len(kids) == n, text
        del done[-n:]
        done.append((op, *kids))

    for t in tokens(text):
        if t in ("(", "["):
            wait.append(t)
            operand = True
        elif t in (")", "]"):
            while wait[-1] not in ("(", "["):
                use()
            if wait.pop() == "[":
                i = done.pop()
                done.append(("[]", done.pop(), i))
            operand = False
        elif t in strength or t == "-" or t in UNARY:
            op = "uminus" if t == "-" and operand else t
            if op not in UNARY:
                level, side = strength[op]
                while wait and wait[-1] not in ("(", "[") and (strength[wait[-1]][0] > level or (strength[wait[-1]][0] == level and side == "L")):
                    use()
            wait.append(op)
            operand = True
        else:
            done.append(t)
            operand = False
    while wait:
        use()
    assert len(done) == 1, text
    return done[0]


leaf = lambda n: isinstance(n, str)
post = lambda n: [n] if leaf(n) else [x for k in n[1:] for x in post(k)] + [n[0]]
pre = lambda n: [n] if leaf(n) else [n[0]] + [x for k in n[1:] for x in pre(k)]
operands = lambda n: [n] if leaf(n) else [x for k in n[1:] for x in operands(k)]
operators = lambda n: 0 if leaf(n) else 1 + sum(map(operators, n[1:]))
nodes = lambda n: 1 if leaf(n) else 1 + sum(map(nodes, n[1:]))
parts = lambda n: {n} if leaf(n) else {n}.union(*map(parts, n[1:]))
inner = lambda n: {p for p in parts(n) if not leaf(p)}
P = lambda text, **k: " ".join(post(tree(text, **k)))


def back(form):
    """The tree of a postfix form."""
    stack = []
    for t in form.split():
        n = 1 if t in UNARY else 2 if t in USUAL or t == "x*" else 0
        if len(stack) < n:
            return None
        kids = stack[len(stack) - n:]
        del stack[len(stack) - n:]
        stack.append((t, *kids) if n else t)
    return stack[0] if len(stack) == 1 else None


def calc(op, *v):
    return {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b, "/": lambda a, b: a / b if a % b else a // b, "^": lambda a, b: a ** b,
            "uminus": lambda a: -a, "not": lambda a: int(not a), "and": lambda a, b: int(bool(a and b)), "or": lambda a, b: int(bool(a or b)),
            **{r: (lambda a, b, r=r: int(eval(f"a {r} b"))) for r in RELS}}[op](*v)  # noqa: S307 - our own six operators


def value(n, env):
    return (int(n) if n.isdigit() else env[n]) if leaf(n) else calc(n[0], *(value(k, env) for k in n[1:]))


def machine(form):
    """(value, largest stack, every stack) of a postfix form of numbers; letters count as 1."""
    stack, seen = [], []
    for t in form.split():
        if t in USUAL:
            b, a = stack.pop(), stack.pop()
            stack.append(calc(t, a, b))
        else:
            stack.append(int(t) if t.isdigit() else 1)
        seen.append(list(stack))
    assert len(stack) == 1
    return stack[0], max(map(len, seen)), seen


# ------------------------------------------------------------ three-address code

def code(n, to=None, direct=False):
    """The usual rules: one new temporary for each operator, children from the front, then the copy."""
    out, new = [], itertools.count(1)

    def go(n):
        if leaf(n):
            return n
        at = [go(k) for k in n[1:]]
        t = f"t{next(new)}"
        out.append((t, n[0], *at))
        return t

    place = go(n)
    if to and direct and out:
        out[-1] = (to, *out[-1][1:])
    elif to:
        out.append((to, "=", place))
    return out


def show(line):
    t, op, *a = line
    return f"{t} = " + {1: a[0] if op == "=" else ("-" if op == "uminus" else "not ") + a[0], 2: f"{a[0]} {op} {a[-1]}"}[len(a)]


def read(line):
    """One printed line `x = a + b` as a tuple."""
    to, right = (s.strip() for s in line.rstrip(";").split("=", 1))
    n = tree(right)
    return (to, "=", n) if leaf(n) else (to, *n)


def run(lines, env):
    """Straight code. The values at the end."""
    env = dict(env)
    for t, op, *a in lines:
        v = [value(x, env) for x in a]
        env[t] = v[0] if op == "=" else calc(op, *v)
    return env


def triples(n, to=None):
    """Triples of an expression or an assignment; `to` may be a tree ('[]', x, i)."""
    out = []

    def add(*t):
        out.append(" ".join(t))
        return f"({len(out) - 1})"

    def go(n):
        if leaf(n):
            return n
        if n[0] == "[]":
            return add("=[]", n[1], go(n[2]))
        return add(n[0], *[go(k) for k in n[1:]])

    v = go(n)
    if to:
        add("=", to if leaf(to) else add("[]=", to[1], go(to[2])), v)
    return out


def fewest(n):
    """The least number of temporaries when a name may be used again: tried by search over all orders of work."""
    ops = [n0 for n0 in walk(n)]
    best = len(ops)
    root = ops[-1][0]

    def go(done, live, top):
        nonlocal best
        if top >= best:
            return
        if root in done:
            best = top
            return
        for me, op, kids in ops:
            if me in done or any(k not in done for k in kids):
                continue
            rest = live - set(kids)
            go(done | {me}, rest | {me}, max(top, len(rest) + 1))

    go(frozenset(), frozenset(), 0)
    return best


def walk(n, at=()):
    """Every operator place once: (place, operator, places of the children that are operators)."""
    if leaf(n):
        return
    kids = []
    for i, k in enumerate(n[1:]):
        yield from walk(k, (*at, i))
        if not leaf(k):
            kids.append((*at, i))
    yield at, n[0], kids


# ------------------------------------------------------------ arrays

def multipliers(sizes, width):
    """By laying the array out row by row and measuring how far one step in each index moves."""
    where = {ix: i * width for i, ix in enumerate(itertools.product(*map(range, sizes)))}
    zero = (0,) * len(sizes)
    return [where[tuple(int(i == j) for j in range(len(sizes)))] - where[zero] for i in range(len(sizes))]


# ------------------------------------------------------------ code with labels

def labelled(text):
    """[(label or None, line)] from printed code such as `L1: if i >= n goto L2`."""
    out = []
    for line in filter(None, (x.strip() for x in text.strip().split("\n"))):
        m = re.match(r"(?:(\w+):)?\s*(.*)", line)
        out.append((m[1], m[2]))
    return out


def execute(text, env, most=500):
    """Runs labelled code. Returns (values, how many lines ran, the lines that ran)."""
    lines, env, at, trace = labelled(text), dict(env), 0, []
    place = {l: i for i, (l, _) in enumerate(lines) if l}
    while at < len(lines):
        _, line = lines[at]
        if line in ("next", ""):
            break
        trace.append(at)
        assert len(trace) < most, "runs for ever"
        if m := re.fullmatch(r"if (\w+) (\S+) (\w+) goto (\w+)", line):
            go = calc(m[2], value(m[1], env), value(m[3], env))
            at = place[m[4]] if go else at + 1
        elif m := re.fullmatch(r"goto (\w+)", line):
            at = place[m[1]]
        else:
            env = run([read(line)], env)
            at += 1
    return env, len(trace), trace


def backpatch(n, first=100):
    """(lines, true list, false list). A line is [test or None, target or None]."""
    lines = []

    def go(n):
        at = first + len(lines)
        if n[0] == "not":
            t, f = go(n[1])
            return f, t
        if n[0] in ("and", "or"):
            t1, f1 = go(n[1])
            m = first + len(lines)
            t2, f2 = go(n[2])
            for x in t1 if n[0] == "and" else f1:
                assert lines[x - first][1] is None
                lines[x - first][1] = m
            return (t2, f1 + f2) if n[0] == "and" else (t1 + t2, f2)
        lines.extend([[n, None], [None, None]])
        return [at], [at + 1]

    t, f = go(n)
    return lines, t, f


def patched_value(n, env, first=100):
    """Runs the patched code until it leaves by a blank: 1 for the true list. Also how many comparisons ran."""
    lines, t, f = backpatch(n, first)
    at, compared = first, 0
    while True:
        test, to = lines[at - first]
        if test is not None:
            compared += 1
            if not value(test, env):
                at += 1
                continue
        if to is None:
            assert (at in t) != (at in f)
            return int(at in t), compared
        at = to


# ------------------------------------------------------------ single assignment

def rename(lines):
    """SSA of a straight block. Names from outside get version 0 if the block writes them later, else keep their name."""
    writes = {t for t, *_ in lines}
    now, out = {}, []
    name = lambda x: x if x.isdigit() else f"{x}{now[x]}" if x in now else f"{x}0" if x in writes else x
    for t, op, *a in lines:
        a = [name(x) for x in a]
        now[t] = now.get(t, 0) + 1
        out.append((f"{t}{now[t]}", op, *a))
    return out


def is_ssa_of(new, old, outside=lambda x: re.sub(r"(?<=[a-z])\d+$", "", x)):
    """Is `new` an SSA form of the block `old`, whatever numbers it uses? By the definition: single writes, and every
    read names the write that reaches it."""
    if len(new) != len(old) or len({t for t, *_ in new}) != len(new):
        return False
    here = {}
    for (t, op, *a), (t0, op0, *a0) in zip(new, old):
        if op != op0 or outside(t) != t0:
            return False
        for x, x0 in zip(a, a0):
            if here.get(x0, None) is None:
                if x in {t for t, *_ in new} or outside(x) != x0:
                    return False
            elif x != here[x0]:
                return False
        here[t0] = t
    return True


def total(lines):
    """Every name of the SSA form."""
    out = rename(lines)
    return len({t for t, *_ in out} | {x for _, _, *a in out for x in a if not x.isdigit()})


def phis(edges, writes, entry="in"):
    """{block: variables that need φ} by the definition: put φ where different writes arrive, and repeat, since φ is a write."""
    blocks = {b for e in edges for b in e}
    names = {v for w in writes.values() for v in w}
    need = {b: set() for b in blocks}
    for v in names:
        while True:
            last = {b: (f"{b}" if v in writes.get(b, ()) or v in need[b] else None) for b in blocks}
            into = {b: set() for b in blocks}
            into[entry] = {"outside"}
            changed = True
            while changed:
                changed = False
                for a, b in edges:
                    new = {last[a]} if last[a] else into[a]
                    if not new <= into[b]:
                        into[b] |= new
                        changed = True
            more = next((b for b in sorted(blocks) if len(into[b]) > 1 and v not in need[b] and len({frozenset([last[a]] if last[a] else into[a]) for a, x in edges if x == b}) > 1), None)
            if more is None:
                break
            # Only the first meeting points: every incoming edge brings exactly one write.
            ready = [b for b in sorted(blocks) if len(into[b]) > 1 and v not in need[b] and all(len({last[a]} if last[a] else into[a]) == 1 for a, x in edges if x == b)]
            need[(ready or [more])[0]].add(v)
    return {b: s for b, s in need.items() if s}
