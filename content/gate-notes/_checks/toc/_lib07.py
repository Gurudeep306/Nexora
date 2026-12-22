"""Pushdown automata: the reference code behind chapter 7 (lessons, figures, practice and past questions).

A machine is a list of moves (p, a, X, q, Y): in state p, read a ('' reads nothing), pop the string X from the
top of the stack, go to q and push Y. Stack strings are written with the top first, so Y = 'XZ' leaves X on top.
X = '' means "whatever is on top" (nothing is popped).

Every language claim is checked on all strings up to a length. A run is a search over configurations
(state, letters read, stack); the stack height is bounded, and `overflow` says when the bound was ever met.
"""
from collections import deque
from itertools import product


class PDA:
    def __init__(self, moves, start, bottom="Z", finals=(), by="final"):
        self.moves = [tuple(m) for m in moves]
        self.start, self.bottom, self.finals, self.by = start, bottom, frozenset(finals), by
        self.states = sorted({start, *finals, *(m[0] for m in moves), *(m[3] for m in moves)})
        self.sigma = sorted({m[1] for m in moves if m[1]})
        self.overflow = False

    def next(self, conf, w):
        """Every configuration one move away, with the index of the move used."""
        q, i, st = conf
        for k, (p, a, x, r, y) in enumerate(self.moves):
            if p == q and st.startswith(x) and (not a or (i < len(w) and w[i] == a)):
                yield k, (r, i + len(a), y + st[len(x):])

    def done(self, conf, w, by=None):
        q, i, st = conf
        by = by or self.by
        if i < len(w):
            return False
        return {"final": q in self.finals, "empty": not st, "both": q in self.finals and not st}[by]

    def search(self, w, by=None, height=None):
        """(accepting path of (move index, configuration) or None, every configuration reached)."""
        height = height or 3 * len(w) + 6
        first = (self.start, 0, self.bottom)
        came, todo = {first: None}, deque([first])
        while todo:
            c = todo.popleft()
            if self.done(c, w, by):
                path = []
                while came[c]:
                    k, prev = came[c]
                    path.append((k, c))
                    c = prev
                return path[::-1], came
            for k, d in self.next(c, w):
                if len(d[2]) > height:
                    self.overflow = True
                elif d not in came:
                    came[d] = (k, c)
                    todo.append(d)
        return None, came

    def accepts(self, w, by=None):
        return self.search(w, by)[0] is not None

    def language(self, n, sigma=None, by=None):
        return {w for w in words(sigma or self.sigma, n) if self.accepts(w, by)}

    def clashes(self):
        """Pairs of moves that can both be open in one configuration: none means deterministic."""
        out = []
        for i, (p, a, x, _, _) in enumerate(self.moves):
            for p2, a2, x2, *_ in self.moves[i + 1:]:
                if p == p2 and (a == a2 or not a or not a2) and (x.startswith(x2) or x2.startswith(x)):
                    out.append(((p, a, x), (p2, a2, x2)))
        return out

    def deterministic(self):
        return not self.clashes()


def words(sigma, n):
    for k in range(n + 1):
        for t in product(sigma, repeat=k):
            yield "".join(t)


def same(machine, rule, sigma, n, by=None):
    """The machine accepts exactly the strings the rule picks, for every string up to length n."""
    for w in words(sigma, n):
        got, want = machine.accepts(w, by), bool(rule(w))
        assert got == want, f"{w!r}: machine {got}, description {want}"


def counts(w, order):
    """The block lengths of w if it is order[0]* order[1]* ..., else None."""
    out, i = [], 0
    for c in order:
        j = i
        while j < len(w) and w[j] == c:
            j += 1
        out.append(j - i)
        i = j
    return out if i == len(w) else None


# Turning one way of accepting into the other --------------------------------------------------------------------

def to_empty(m, bottom="$"):
    """Final state to empty stack: a marker under the old bottom, and a drain state."""
    gamma = stack_symbols(m) | {bottom}
    mv = [("start", "", bottom, m.start, m.bottom + bottom), *m.moves]
    for x in sorted(gamma):
        mv += [(f, "", x, "drain", "") for f in sorted(m.finals)] + [("drain", "", x, "drain", "")]
    return PDA(mv, "start", bottom, (), "empty")


def to_final(m, bottom="$"):
    """Empty stack to final state: when the marker shows, the old stack is empty."""
    mv = [("new", "", bottom, m.start, m.bottom + bottom), *m.moves]
    mv += [(q, "", bottom, "yes", bottom) for q in m.states]
    return PDA(mv, "new", bottom, ("yes",), "final")


def stack_symbols(m):
    return set(m.bottom) | {c for _, _, x, _, y in m.moves for c in x + y}


# Grammars ----------------------------------------------------------------------------------------------------------

def min_lengths(g):
    """Shortest terminal string of each variable. g maps a one-character variable to its right-hand sides."""
    best = {v: 10**9 for v in g}
    while True:
        new = {v: min([best[v], *(sum(best.get(s, 1) for s in r) for r in rs)]) for v, rs in g.items()}
        if new == best:
            return best
        best = new


def generates(g, start, w):
    """Is w derived from start? Leftmost derivations, cut off when they are already too long."""
    best = min_lengths(g)
    seen, todo = {(start,)}, [tuple([start])]
    while todo:
        form = todo.pop()
        i = 0
        while i < len(form) and form[i] not in g:
            i += 1
        if "".join(form[:i]) != w[:i]:
            continue
        if i == len(form):
            if i == len(w):
                return True
            continue
        for r in g[form[i]]:
            f = form[:i] + tuple(r) + form[i + 1:]
            if sum(best.get(s, 1) for s in f) <= len(w) and len(f) <= 2 * len(w) + 4 and f not in seen:
                seen.add(f)
                todo.append(f)
    return False


def tree_counts(g, n, start="S"):
    """{string: number of parse trees} up to length n: every leftmost derivation is one tree. No variable may derive itself."""
    best, out, todo = min_lengths(g), {}, [start]
    while todo:
        form = todo.pop()
        v = next((c for c in form if c in g), None)
        if v is None:
            out[form] = out.get(form, 0) + 1
            continue
        for r in g[v]:
            f = form.replace(v, r, 1)
            if sum(best.get(c, 1) for c in f) <= n:
                todo.append(f)
    return out


def pumps(ok, w, p, most=3):
    """A split of w into u v x y z, with v y not empty and |vxy| <= p, that stays in the language when pumped; or None."""
    for i in range(len(w)):
        for l in range(i + 1, min(len(w), i + p) + 1):
            for j in range(i, l + 1):
                for k in range(j, l + 1):
                    if (j > i or l > k) and all(ok(w[:i] + w[i:j] * t + w[j:k] + w[k:l] * t + w[l:]) for t in (0, *range(2, most + 1))):
                        return w[:i], w[i:j], w[j:k], w[k:l], w[l:]
    return None


def cfg_to_pda(g, start):
    """The one-working-state machine: expand a variable on top, match a terminal on top. Empty stack."""
    terms = sorted({s for rs in g.values() for r in rs for s in r if s not in g})
    return PDA([("q", "", v, "q", r) for v, rs in g.items() for r in rs] + [("q", t, t, "q", "") for t in terms],
               "q", start, (), "empty")


def triples(m):
    """PDA (empty stack, pops exactly one symbol) to CFG. Variables are (p, X, q); the start is 'S'."""
    g = {"S": [((m.start, m.bottom, q),) for q in m.states]}
    for p, a, x, r, y in m.moves:
        assert len(x) == 1
        for ends in product(m.states, repeat=len(y)):
            froms = (r, *ends[:-1])
            body = tuple(([a] if a else []) + [(f, s, e) for f, s, e in zip(froms, y, ends)])
            g.setdefault((p, x, ends[-1] if y else r), []).append(body)
    return g


def useful(g, start="S"):
    """Drop variables that derive no string, then those never reached."""
    is_var = lambda s: s in g or isinstance(s, tuple)
    good = set()
    while True:
        new = {v for v, rs in g.items() if any(all(not is_var(s) or s in good for s in r) for r in rs)}
        if new == good:
            break
        good = new
    g = {v: [r for r in rs if all(not is_var(s) or s in good for s in r)] for v, rs in g.items() if v in good}
    seen, todo = {start}, [start]
    while todo:
        for r in g.get(todo.pop(), []):
            for s in r:
                if s in g and s not in seen:
                    seen.add(s)
                    todo.append(s)
    return {v: rs for v, rs in g.items() if v in seen}


# A stack with a limit ----------------------------------------------------------------------------------------------

def unfold(m, limit):
    """Every (state, stack) with at most `limit` symbols: the states of a finite automaton with ε-moves."""
    first = (m.start, m.bottom)
    seen, todo, arrows = {first}, [first], []
    while todo:
        q, st = todo.pop()
        for p, a, x, r, y in m.moves:
            if p == q and st.startswith(x):
                d = (r, y + st[len(x):])
                if len(d[1]) <= limit:
                    arrows.append(((q, st), a, d))
                    if d not in seen:
                        seen.add(d)
                        todo.append(d)
    return seen, arrows


def nfa_accepts(first, arrows, final, w):
    def close(s):
        s, todo = set(s), list(s)
        while todo:
            c = todo.pop()
            for p, a, q in arrows:
                if p == c and not a and q not in s:
                    s.add(q)
                    todo.append(q)
        return s
    live = close({first})
    for c in w:
        live = close({q for p, a, q in arrows if a == c and p in live})
    return any(final(c) for c in live)
