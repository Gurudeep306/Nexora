"""Tools of chapter 5 (bottom-up parsing): handles, viable prefixes, and operator precedence, each from its definition."""
import json
import os

from cdlib import END, ROOT, Grammar

SUM = ("E -> E + T | T", "T -> n")
EXP = ("E -> E + T | T", "T -> T * n | n")
FULL = ("E -> E + T | T", "T -> T * F | F", "F -> n")
BOOK = ("E -> E + T | T", "T -> T * F | F", "F -> ( E ) | id")
NEST = ("S -> a S b | c",)
LIST = ("L -> L , n | n",)


def practice(folder="05-bottom-up-parsing"):
    """The chapter's practice questions by id."""
    with open(os.path.join(ROOT, "content/gate-notes/cd", folder, "practice.json"), encoding="utf-8") as f:
        return {q["id"]: q for q in json.load(f)}


def w(text):
    """The tokens of a string: 'a a b', or 'aab' for tokens of one character."""
    return tuple(text.split() if " " in text else text)


def strings(g, longest):
    """The same as g.words(longest), grown from the rules instead of tried one by one, so longer strings are cheap."""
    made = {v: set() for v in g.vars}
    changed = True
    while changed:
        changed = False
        for a, right in g.rules:
            rows = {()}
            for x in right:
                rows = {r + k for r in rows for k in (made[x] if x in made else [(x,)]) if len(r) + len(k) <= longest}
            if rows - made[a]:
                made[a] |= rows
                changed = True
    return sorted(made[g.start], key=lambda x: (len(x), x))


# -------------------------------------------------------------- the run from the parse tree

def size(tree):
    """Inner nodes of a tree. An ε-node is (variable,)."""
    return 0 if isinstance(tree, str) else 1 + sum(map(size, tree[1:]))


def the_tree(g, word):
    trees = g.trees(w(word))
    assert len(trees) == 1, (word, len(trees))
    return trees[0]


def lines(tree, last=True):
    """All lines of the rightmost (or leftmost) derivation of a tree, from the start symbol to the string."""
    line, out = [tree], []
    while True:
        out.append(tuple(x if isinstance(x, str) else x[0] for x in line))
        inner = [i for i, x in enumerate(line) if not isinstance(x, str)]
        if not inner:
            return out
        i = inner[-1 if last else 0]
        line[i:i + 1] = line[i][1:]


def handles(tree):
    """(right side, variable, where it starts, the line) for each reduction, in the order a bottom-up parser makes them. From the rightmost derivation only."""
    line, out = [tree], []
    while any(not isinstance(x, str) for x in line):
        i = max(k for k, x in enumerate(line) if not isinstance(x, str))
        node = line[i]
        line[i:i + 1] = node[1:]
        now = tuple(x if isinstance(x, str) else x[0] for x in line)
        out.append((tuple(x if isinstance(x, str) else x[0] for x in node[1:]), node[0], i, now))
    return out[::-1]


def stacks(tree):
    """Every content of the stack while the string of this tree is parsed."""
    seen, stack, read = [()], [], 0
    word = lines(tree)[-1]
    for right, left, at, now in handles(tree):
        end = at + len(right)
        while len(stack) < end:
            stack.append(word[read])
            read += 1
            seen.append(tuple(stack))
        assert tuple(stack) == now[:end]
        stack[at:] = [left]
        seen.append(tuple(stack))
    return seen


def viable(g, longest):
    """Viable prefixes that occur while a string of at most `longest` tokens is parsed: from the derivations, not from the automaton."""
    return {s for word in strings(g, longest) for t in g.trees(word) for s in stacks(t)}


def path(g, symbols):
    """The item set a stack leads to, or an empty set."""
    s = g.states("lr0")[0]
    for x in symbols:
        s = g.goto(s, x)
    return s


# --------------------------------------------------------------- conflicts of a printed set

def printed(*items):
    """Items as they are printed, 'A -> a . B', as (left, before, after)."""
    out = []
    for i in items:
        left, right = i.split("->")
        a, b = right.split(".")
        out.append((left.strip(), tuple(a.split()), tuple(b.split())))
    return out


def on(items, token, variables="ABCDEFLQRST", start="S'"):
    """The LR(0) actions of a printed set on one token: a set of 'shift', 'accept' and rules."""
    acts = set()
    for left, a, b in items:
        if b and b[0] == token and token not in variables:
            acts.add("shift")
        if not b and left == start and token == END:
            acts.add("accept")
        if not b and left != start:
            acts.add((left, a))
    return acts


def kinds(items, tokens):
    """{'SR', 'RR'} of a printed set over all these tokens and $."""
    out = set()
    for t in [*tokens, END]:
        acts = on(items, t)
        reduces = len([x for x in acts if x != "shift"])
        if "shift" in acts and reduces:
            out.add("SR")
        if reduces > 1:
            out.add("RR")
    return out


def bad_sets(g, kind="SR", method="lr0"):
    """The different sets with a conflict of this kind, and the number of table cells."""
    c = [x for x in g.conflicts(method) if x[2] == kind]
    return len({x[0] for x in c}), len(c)


# -------------------------------------------------------------------- operator precedence

def is_operator(g):
    """No ε on a right side, no two variables side by side."""
    return not [r for r in g.rules if bad_rule(g, r)]


def bad_rule(g, rule):
    r = rule[1]
    return not r or any(a in g.vars and b in g.vars for a, b in zip(r, r[1:]))


def ends(g, last=False):
    """LEADING of every variable (TRAILING with last=True): the first terminal, with at most one variable before it."""
    out = {v: set() for v in g.vars}
    changed = True
    while changed:
        changed = False
        for a, r in g.rules:
            r = r[::-1] if last else r
            new = {next((s for s in r if s not in g.vars), None)} - {None}
            if r and r[0] in g.vars:
                new |= out[r[0]]
            if new - out[a]:
                out[a] |= new
                changed = True
    return out


def relations(g):
    """{(a, b): set of '<', '=', '>'} for an operator grammar, by LEADING and TRAILING."""
    assert is_operator(g)
    lead, trail, out = ends(g), ends(g, True), {}
    for _, r in [*g.rules, ("", (END, g.start, END))]:
        for i, (x, y) in enumerate(zip(r, r[1:])):
            if x not in g.vars and y not in g.vars:
                out.setdefault((x, y), set()).add("=")
            if x not in g.vars and y in g.vars:
                for b in lead[y]:
                    out.setdefault((x, b), set()).add("<")
                if i + 2 < len(r) and r[i + 2] not in g.vars and (x, r[i + 2]) != (END, END):
                    out.setdefault((x, r[i + 2]), set()).add("=")
            if x in g.vars and y not in g.vars:
                for a in trail[x]:
                    out.setdefault((a, y), set()).add(">")
    return out


def neighbours(g, longest):
    """The same relations read off the parse trees of all short strings, straight from their meaning:
    in every line of a derivation, neighbouring terminals a, b are in one right side (=), or b's is the deeper one (<), or a's (>)."""
    out = {}

    def leaves(t, where=()):
        """(terminal, path of the node that owns it) of a tree, and the lines made by cutting it are covered by looking at every pair with one subtree between."""
        for i, k in enumerate(t[1:]):
            if isinstance(k, str):
                yield k, where, i
            else:
                yield from leaves(k, (*where, i))

    for word in strings(g, longest):
        for t in g.trees(word):
            for line in cuts(t):
                row = [(END, (), -1), *line, (END, (), 99)]
                row = [x for x in row if x[0] not in g.vars]
                for (a, p, _), (b, q, _) in zip(row, row[1:]):
                    if a == b == END:
                        continue
                    if END in (a, b):
                        rel = "<" if a == END else ">"
                    else:
                        rel = "=" if p == q else "<" if q[:len(p)] == p else ">" if p[:len(q)] == q else None
                    # neither owns the other: a's right side is complete before b's begins, so a is done first
                    out.setdefault((a, b), set()).add(rel or ">")
    return out


def cuts(tree):
    """Every line of every derivation of a tree, each symbol with the path of its parent: any set of nodes may still be unexpanded."""
    def of(t, where):
        if isinstance(t, str):
            return [[]]
        rows = [[]]
        for i, k in enumerate(t[1:]):
            here = [[(k, where, i)]] if isinstance(k, str) else [[(k[0], where, i)], *of(k, (*where, i))]
            rows = [r + h for r in rows for h in here]
        return rows
    return [[(tree[0], (), 0)], *of(tree, ())]


def prec_parse(rel, word):
    """The operator precedence run: the terminals of each handle, in order; None when two terminals have no relation or two."""
    stack, rest, out = [END], [*word, END], []
    while not (stack == [END] and rest == [END]):
        r = rel.get((stack[-1], rest[0]), set())
        if len(r) != 1:
            return None
        if r != {">"}:
            stack.append(rest.pop(0))
            continue
        handle = [stack.pop()]
        while rel[(stack[-1], handle[0])] != {"<"}:
            handle.insert(0, stack.pop())
        out.append(tuple(handle))
    return out


def functions(rel, terminals):
    """The smallest f and g with f(a) < g(b) for a <. b, equal for =, greater for >; None if there are none."""
    t = [*terminals, END]
    f, g = {a: 0 for a in t}, {a: 0 for a in t}
    for _ in range(4 * len(t) ** 2):
        old = (dict(f), dict(g))
        for (a, b), r in rel.items():
            (x,) = r
            if x == "<":
                g[b] = max(g[b], f[a] + 1)
            elif x == ">":
                f[a] = max(f[a], g[b] + 1)
            else:
                f[a] = g[b] = max(f[a], g[b])
        if old == (f, g):
            return f, g
    return None
