"""Chapter 13's own tools: registers for one expression and for a straight piece of code.

    label("(a + b) * (c - d)", "load")          the Sethi-Ullman number of the root
    cheapest("a / (b + c)", "right", 1)         the fewest lines, by trying every order (Dijkstra)
    fewest("a - b * c", "load")                 the fewest registers without a store, by trying every order
    most_held(lines), orders(lines), colours(edges)

Machines: "load" has both operands in registers, or a number in the instruction; "right" is OP R, m (the second operand
may stay in memory); "left" is OP m, R (the first may). swap=True lets + and * exchange their operands.
"""
import ast
import heapq
import itertools

from _lib12 import names_live, read

OPS = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.Div: "/", ast.Pow: "^"}


def tree(text):
    """(op, left, right), a name, or a number as text."""
    def go(n):
        if isinstance(n, ast.BinOp):
            return (OPS[type(n.op)], go(n.left), go(n.right))
        return n.id if isinstance(n, ast.Name) else str(n.value)
    return go(ast.parse(text.replace("^", "**"), mode="eval").body) if isinstance(text, str) else text


number = lambda t: isinstance(t, str) and t.isdigit()
leaf = lambda t: isinstance(t, str)
leaves = lambda t: [t] if leaf(t) else leaves(t[1]) + leaves(t[2])
inner = lambda t: [] if leaf(t) else inner(t[1]) + inner(t[2]) + [t]


def in_place(t, side, machine):
    """May this operand be used without a register?"""
    return leaf(t) and (number(t) if machine == "load" else side == (1 if machine == "right" else 0))


def label(t, machine="load", first=None):
    """Registers without a store. first=0 or 1 always does that operand first; None does the needier one first."""
    t = tree(t)
    if leaf(t):
        return 1
    need = [0 if in_place(x, i, machine) else label(x, machine, first) for i, x in enumerate(t[1:])]
    if 0 in need:
        return max(1, *need)
    if first is not None:
        return max(need[first], need[1 - first] + 1)
    return need[0] + 1 if need[0] == need[1] else max(need)


def cheapest(t, machine="load", k=2, swap=False, stores=True, cost=lambda kind: 1, save=False):
    """The smallest total cost of any program that leaves the value in a register (in memory with save=True), or None.
    Kinds of line: load (a variable or number), store, reload, op, op-m (an op that reads a variable), op-t (one that reads
    a stored value). Every operand is used once, so a register or a stored value is given up when it is read."""
    root = tree(t)
    assert len(set(leaves(root))) == len(leaves(root)), "write each variable once"
    start, done = (frozenset(), frozenset()), set()
    queue, tick = [(0, 0, start)], itertools.count(1)
    while queue:
        d, _, (regs, mem) = heapq.heappop(queue)
        if (regs, mem) in done:
            continue
        done.add((regs, mem))
        if root in (mem if save else regs):
            return d
        out = []
        have = regs | mem
        parts = lambda x: {x} | (set() if leaf(x) else parts(x[1]) | parts(x[2]))
        made = set().union(*map(parts, have)) if have else set()
        if len(regs) < k:
            out += [("load", regs | {x}, mem) for x in leaves(root) if x not in made]
            out += [("reload", regs | {x}, mem - {x}) for x in mem]
        if stores or save:
            out += [("store", regs - {x}, mem | {x}) for x in regs if stores or x == root]
        for n in inner(root):
            if n in made:
                continue
            for flip in (False, True) if swap and n[0] in "+*" else (False,):
                x, y = (n[2], n[1]) if flip else (n[1], n[2])
                if x in regs and y in regs:
                    out.append(("op", regs - {x, y} | {n}, mem))
                for side, (r, m) in ((1, (x, y)), (0, (y, x))):  # which of the two is not in a register
                    if r not in regs:
                        continue
                    if leaf(m) and m not in made and (number(m) if machine == "load" else side == (1 if machine == "right" else 0)):
                        out.append(("op" if number(m) else "op-m", regs - {r} | {n}, mem))
                    if m in mem and machine != "load" and side == (1 if machine == "right" else 0):
                        out.append(("op-t", regs - {r} | {n}, mem - {m}))
        for kind, a, b in out:
            if (a, b) not in done:
                heapq.heappush(queue, (d + cost(kind), next(tick), (frozenset(a), frozenset(b))))
    return None


def fewest(t, machine="load", swap=False):
    """The fewest registers without a store, found by trying every program."""
    return next(k for k in range(1, 9) if cheapest(t, machine, k, swap, stores=False) is not None)


reads = lambda kind: kind in ("load", "op-m", "op-t", "reload")
accesses = lambda kind: kind in ("load", "op-m", "op-t", "reload", "store")
moves = lambda kind: kind in ("load", "store", "reload")


def trees(n, ops="+-", numbers=False):
    """Every tree shape with n different variables (operators chosen in turn)."""
    def shapes(xs):
        if len(xs) == 1:
            yield xs[0]
            return
        for i in range(1, len(xs)):
            for l in shapes(xs[:i]):
                for r in shapes(xs[i:]):
                    yield (l, r)
    def fill(s, c):
        return s if leaf(s) else (ops[next(c) % len(ops)], fill(s[0], c), fill(s[1], c))
    for s in shapes("abcdefgh"[:n]):
        yield fill(s, itertools.count())


# ── A straight piece of code ────────────────────────────────────────────────
def held(lines, end=()):
    """The names that occupy a register after line 0 (the start), 1, …: the live ones, and what the line has just written."""
    lines = [read(x) if isinstance(x, str) else x for x in lines]
    live = names_live(lines, end)
    return [set(live[0])] + [live[i + 1] | ({x.target} if x.target else set()) for i, x in enumerate(lines)]


most_held = lambda lines, end=(): max(map(len, held(lines, end)))


def registers(lines, end=()):
    """The fewest registers for this order of the lines, by trying every register for every value."""
    code = [read(x) for x in lines]
    live = names_live(code, end)
    def go(i, where, k):
        if i == len(code):
            return True
        x = code[i]
        stay = {n: r for n, r in where.items() if n in live[i + 1] and n != x.target}
        if not x.target:
            return go(i + 1, stay, k)
        return any(r not in stay.values() and go(i + 1, {**{n: s for n, s in stay.items()}, x.target: r} if x.target in live[i + 1] else stay, k) for r in range(k))
    entry = sorted(live[0])
    return next(k for k in range(max(1, len(entry)), 9) if go(0, {n: i for i, n in enumerate(entry)}, k))


def edges(lines, end=()):
    """The interference graph: who is held together."""
    return {frozenset(p) for now in held(lines, end) for p in itertools.combinations(sorted(now), 2)}


def allowed(code, order):
    """Does this order of the lines keep every read of every write? (dependences between each pair)"""
    at = {i: k for k, i in enumerate(order)}
    for i, x in enumerate(code):
        for j in range(i):
            y = code[j]
            tied = (y.target and y.target in x.reads) or (x.target and x.target in y.reads) or (x.target and x.target == y.target) or (not x.target and not y.target)
            if tied and at[j] > at[i]:
                return False
    return True


def orders(lines):
    code = [read(x) for x in lines]
    return [[lines[i] for i in o] for o in itertools.permutations(range(len(lines))) if allowed(code, o)]


def pairs(text):
    return [tuple(e.split("-")) for e in text.split()]


def colours(es):
    """The fewest colours, by trying them all."""
    es = pairs(es) if isinstance(es, str) else [tuple(e) for e in es]
    nodes = sorted({x for e in es for x in e})
    for k in range(1, len(nodes) + 1):
        for c in itertools.product(range(k), repeat=len(nodes)):
            at = dict(zip(nodes, c))
            if all(at[a] != at[b] for a, b in es):
                return k
    return 1


def spills(es, k):
    """The fewest nodes to take out so that k colours are enough for the rest."""
    es = pairs(es) if isinstance(es, str) else list(es)
    nodes = sorted({x for e in es for x in e})
    return next(n for n in range(len(nodes) + 1) for out in itertools.combinations(nodes, n) if (lambda rest: not rest or colours(rest) <= k)([e for e in es if not set(e) & set(out)]))


def strikes_out(es, k):
    """Do all nodes go when one with fewer than k neighbours is taken off again and again?"""
    es = pairs(es) if isinstance(es, str) else list(es)
    left = {x for e in es for x in e}
    while left:
        x = next((x for x in sorted(left) if sum(x in e and set(e) <= left for e in es) < k), None)
        if x is None:
            return False
        left.remove(x)
    return True
