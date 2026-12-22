"""Reference code for Chapter 10 (undecidability). Used by the ch10_*.py checks and
by the figure generator, so a figure can only show what a program worked out.

What is here:
  * shortlex listing and its position formula (countability)
  * the diagonal language of a finite table of languages
  * the 2003 prime-power encoding, decoded
  * a small Turing machine simulator with a step limit, and every tiny machine
  * the many-one reduction calculus over {R, RE only, co-RE only, neither}
  * context-free grammars: membership, emptiness, finiteness, brute-force language
  * finite automata: emptiness, finiteness, universality, equality, disjointness
  * Post's correspondence problem: bounded search, the one-letter case, two grammars
"""
import itertools
from collections import deque

# ── countability ─────────────────────────────────────────────────────────────


def shortlex(sigma, count):
    """The first `count` strings over sigma, by length and then alphabetically."""
    out, n = [], 0
    while len(out) < count:
        for t in itertools.product(sigma, repeat=n):
            out.append("".join(t))
            if len(out) == count:
                break
        n += 1
    return out


def shortlex_position(sigma, w):
    """0-based place of w in that list: read w as a number in bijective base |sigma|."""
    pos = 0
    for c in w:
        pos = pos * len(sigma) + sigma.index(c) + 1
    return pos


def diagonal(table):
    """Row i says which strings language i holds. The language that disagrees with row i at place i."""
    return [1 - table[i][i] for i in range(len(table))]


# ── the 2003 encoding ────────────────────────────────────────────────────────
G2003 = {"a": 3, "b": 5, "c": 7, "d": 9, "e": 11}


def primes(n):
    out, k = [], 2
    while len(out) < n:
        if all(k % p for p in out):
            out.append(k)
        k += 1
    return out


def prime_exponents(n):
    """Exponents of 2, 3, 5, … up to the largest prime that divides n."""
    exps, k = [], 0
    while n > 1:
        p = primes(k + 1)[k]
        e = 0
        while n % p == 0:
            n //= p
            e += 1
        exps.append(e)
        k += 1
    return exps


def f2003(s):
    out = 1
    for p, c in zip(primes(len(s)), s):
        out *= p ** G2003[c]
    return out


def decode_string(n):
    """The string s with f(s) = n, or None."""
    back = {v: k for k, v in G2003.items()}
    exps = prime_exponents(n)
    return "".join(back[e] for e in exps) if exps and all(e in back for e in exps) else None


def decode_sequence(exps):
    """exps: exponents of 2, 3, 5, … in h. The sequence of strings, or None."""
    out = [decode_string(e) if e else None for e in exps]
    return out if out and all(out) else None


# ── Turing machines ──────────────────────────────────────────────────────────
BLANK = "_"


class TM:
    """One-way-in, two-way-infinite tape. delta[(state, symbol)] = (state, symbol, 'L'|'R').
    A missing move halts. The machine accepts when it halts in `accept`."""

    def __init__(self, delta, start="q0", accept="yes"):
        self.delta, self.start, self.accept = delta, start, accept

    def trace(self, w, limit):
        """Configurations (state, tape dict, head), the first one included, at most limit moves."""
        tape, q, h = {i: c for i, c in enumerate(w)}, self.start, 0
        out = [(q, dict(tape), h)]
        for _ in range(limit):
            mv = self.delta.get((q, tape.get(h, BLANK)))
            if mv is None:
                break
            q, tape[h], d = mv
            h += 1 if d == "R" else -1
            out.append((q, dict(tape), h))
        return out

    def halts_within(self, w, limit):
        """Steps taken if it halts within limit, else None."""
        t = self.trace(w, limit + 1)
        return len(t) - 1 if len(t) - 1 <= limit else None

    def accepts_within(self, w, limit):
        t = self.trace(w, limit + 1)
        return len(t) - 1 <= limit and t[-1][0] == self.accept


def tiny_machines(states, symbols):
    """Every machine with these states whose table has a move, or a stop, in each place."""
    keys = [(q, s) for q in states for s in symbols]
    moves = [None] + [(q, s, d) for q in states for s in symbols for d in "LR"]
    for pick in itertools.product(moves, repeat=len(keys)):
        yield TM({k: m for k, m in zip(keys, pick) if m}, states[0])


# ── reductions ───────────────────────────────────────────────────────────────
# A language is in exactly one of these four places.
KINDS = ("recursive", "re-only", "core-only", "neither")
IS_RE = {"recursive": True, "re-only": True, "core-only": False, "neither": False}
IS_CORE = {"recursive": True, "re-only": False, "core-only": True, "neither": False}


def can_reduce(a, b):
    """Can some language of kind a be many-one reducible to some language of kind b
    (b neither empty nor everything)? A <= B carries 'RE' and 'co-RE' back from B to A, and
    nothing else is forced: HALT <= HALT + co-HALT shows re-only -> neither, and so on."""
    return (not IS_RE[b] or IS_RE[a]) and (not IS_CORE[b] or IS_CORE[a])


def complement(a):
    return {"re-only": "core-only", "core-only": "re-only"}.get(a, a)


# ── context-free grammars ────────────────────────────────────────────────────
class CFG:
    """rules: {'S': ['aSb', '']}. One character per symbol; the keys are the variables."""

    def __init__(self, rules, start="S"):
        self.rules, self.start = rules, start

    def productive(self):
        good, grew = set(), True
        while grew:
            grew = False
            for v, rhss in self.rules.items():
                if v not in good and any(all(c in good or c not in self.rules for c in r) for r in rhss):
                    good.add(v)
                    grew = True
        return good

    def is_empty(self):
        return self.start not in self.productive()

    def useful(self):
        good = self.productive()
        if self.start not in good:
            return set(), {}
        rules = {v: [r for r in rs if all(c in good or c not in self.rules for c in r)] for v, rs in self.rules.items() if v in good}
        seen, todo = {self.start}, [self.start]
        while todo:
            for r in rules[todo.pop()]:
                for c in r:
                    if c in rules and c not in seen:
                        seen.add(c)
                        todo.append(c)
        return seen, {v: rules[v] for v in seen}

    def nullable(self):
        out, grew = set(), True
        while grew:
            grew = False
            for v, rs in self.rules.items():
                if v not in out and any(all(c in out for c in r) for r in rs):
                    out.add(v)
                    grew = True
        return out

    def is_infinite(self):
        """A useful variable that can come back inside something that adds letters."""
        seen, rules = self.useful()
        null = self.nullable()
        g = CFG(rules, self.start)
        # Which variables can produce a non-empty string?
        fat, grew = set(), True
        while grew:
            grew = False
            for v, rs in rules.items():
                if v not in fat and any(any(c not in rules or c in fat for c in r) for r in rs):
                    fat.add(v)
                    grew = True
        edges = {v: set() for v in rules}
        for v, rs in rules.items():
            for r in rs:
                for i, c in enumerate(r):
                    if c in rules:
                        grows = any(x not in rules or x in fat for j, x in enumerate(r) if j != i)
                        edges[v].add((c, grows))
        del g, null
        for v in rules:
            # Is there a cycle v -> … -> v using at least one growing edge?
            todo, done = deque([(v, False)]), set()
            while todo:
                u, grew_ = todo.popleft()
                for c, grows in edges[u]:
                    st = (c, grew_ or grows)
                    if st == (v, True):
                        return True
                    if st not in done:
                        done.add(st)
                        todo.append(st)
        return False

    def language(self, n):
        """All strings of length <= n, by a fixed point over lengths (no search limit to trust)."""
        lang = {v: set() for v in self.rules}
        grew = True
        while grew:
            grew = False
            for v, rs in self.rules.items():
                for r in rs:
                    part = {""}
                    for c in r:
                        opts = lang[c] if c in self.rules else {c}
                        part = {x + y for x in part for y in opts if len(x) + len(y) <= n}
                    if not part <= lang[v]:
                        lang[v] |= part
                        grew = True
        return lang[self.start]

    def generates(self, w):
        """Membership, over the substrings of w only: always ends."""
        subs = {w[i:j] for i in range(len(w) + 1) for j in range(i, len(w) + 1)}
        lang = {v: set() for v in self.rules}
        grew = True
        while grew:
            grew = False
            for v, rs in self.rules.items():
                for r in rs:
                    part = {""}
                    for c in r:
                        opts = lang[c] if c in self.rules else {c}
                        part = {x + y for x in part for y in opts} & subs
                    if not part <= lang[v]:
                        lang[v] |= part
                        grew = True
        return w in lang[self.start]


# ── finite automata ──────────────────────────────────────────────────────────
class DFA:
    def __init__(self, delta, start, accept, sigma):
        self.delta, self.start, self.accept, self.sigma = delta, start, set(accept), sigma

    def run(self, w):
        q = self.start
        for c in w:
            q = self.delta[q, c]
        return q in self.accept

    def reachable(self, start=None):
        s = self.start if start is None else start
        seen, todo = {s}, [s]
        while todo:
            q = todo.pop()
            for c in self.sigma:
                t = self.delta[q, c]
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        return seen

    def is_empty(self):
        return not (self.reachable() & self.accept)

    def complement(self):
        qs = {q for q, _ in self.delta}
        return DFA(self.delta, self.start, qs - self.accept, self.sigma)

    def product(self, other, keep):
        d, todo, s = {}, [(self.start, other.start)], (self.start, other.start)
        seen = {s}
        while todo:
            p, q = todo.pop()
            for c in self.sigma:
                t = (self.delta[p, c], other.delta[q, c])
                d[(p, q), c] = t
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        return DFA(d, s, {(p, q) for p, q in seen if keep(p in self.accept, q in other.accept)}, self.sigma)

    def is_infinite(self):
        """A loop on a road from the start to an accepting state."""
        live = [q for q in self.reachable() if self.reachable(q) & self.accept]
        return any(q in {x for c in self.sigma for x in self.reachable(self.delta[q, c])} for q in live)


# ── Post's correspondence problem ────────────────────────────────────────────
def pcp_search(tiles, max_tiles):
    """Shortest sequence of tile numbers (0-based) whose top and bottom agree, up to max_tiles.
    Only the overhang matters, so equal overhangs are visited once: the search is exact up to the
    limit. Returns (match or None, closed) where closed means no overhang is left to extend."""
    todo, seen = deque(), set()

    def push(over, seq):
        if over is not None and over not in seen:
            seen.add(over)
            todo.append((over, seq))

    def join(over, t, b):
        side, s = over
        top, bot = (s + t, b) if side == "top" else (t, s + b)
        if top.startswith(bot):
            return ("top", top[len(bot):])
        if bot.startswith(top):
            return ("bottom", bot[len(top):])
        return None

    for i, (t, b) in enumerate(tiles):
        o = join(("top", ""), t, b)
        if o and not o[1]:
            return [i], False
        push(o, [i])
    while todo:
        over, seq = todo.popleft()
        if len(seq) >= max_tiles:
            return None, False
        for i, (t, b) in enumerate(tiles):
            o = join(over, t, b)
            if o and not o[1]:
                return seq + [i], False
            push(o, seq + [i])
    return None, True


def pcp_unary(tiles):
    """One-letter tiles: only the length differences matter, so this always answers."""
    d = [len(t) - len(b) for t, b in tiles]
    return 0 in d or (min(d) < 0 < max(d))


def pcp_grammars(tiles):
    """The two grammars of a set of tiles. Digits name the tiles, written in reverse."""
    top = [t + "S" + str(i + 1) for i, (t, _) in enumerate(tiles)] + [t + str(i + 1) for i, (t, _) in enumerate(tiles)]
    bot = [b + "S" + str(i + 1) for i, (_, b) in enumerate(tiles)] + [b + str(i + 1) for i, (_, b) in enumerate(tiles)]
    return CFG({"S": top}), CFG({"S": bot})
