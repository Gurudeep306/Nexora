"""Shared tools of the Compiler Design checks: grammars and every parsing method GATE asks about.

    from cdlib import Grammar
    g = Grammar("S -> A a | b A c | d c | b d a", "A -> d")
    g.first("S"), g.follow("A"), g.ll1_conflicts()
    g.states("lr0" | "lr1" | "lalr")          # list of frozensets of items
    g.conflicts("lr0" | "slr" | "lalr" | "lr1")
    g.is_a("ll1"), g.is_a("slr") ...; g.trees(["d", "c"])

A right side is written with spaces between symbols; without spaces it is cut into known names (`id`, `num`, a left
side such as E') and single characters. `ε` (or nothing) is the empty string; `$` ends the input. The variables are the
left sides. The same engine for the figures is client/src/motion/compiler/grammar.ts, and
tests/compiler-figures.test.js compares the two.

An item is (rule number, dot) for LR(0) and (rule number, dot, lookahead) for LR(1). Rule 0 is S' -> S.

Tools that only one chapter needs go in that chapter's own `_libNN.py`. This file is shared: add, never change.
"""
import itertools
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
END = "$"
WORDS = ("id", "num", "int", "float", "if", "then", "else")


def cut(text, names=()):
    """The symbols of one right side."""
    text = text.strip()
    if text in ("", "ε", "eps", "epsilon"):
        return ()
    if " " in text:
        return tuple(text.split())
    known = sorted({*names, *WORDS}, key=lambda w: (-len(w), w))
    out = []
    while text:
        w = next((k for k in known if text.startswith(k)), text[0])
        out.append(w)
        text = text[len(w):]
    return tuple(out)


class Grammar:
    def __init__(self, *lines):
        parts = [line.replace("→", "->").split("->") for line in lines]
        assert all(len(p) == 2 for p in parts), "write each line as S -> a S b | ε"
        self.vars = list(dict.fromkeys(p[0].strip() for p in parts))
        self.start = self.vars[0]
        self.rules = []
        for left, right in parts:
            for alt in right.split("|"):
                rule = (left.strip(), cut(alt, self.vars))
                if rule not in self.rules:
                    self.rules.append(rule)
        self.terminals = sorted({s for _, r in self.rules for s in r if s not in self.vars})
        self._sets()

    # ------------------------------------------------------------ FIRST, FOLLOW

    def _sets(self):
        self.nullable, self._first = set(), {v: set() for v in self.vars}
        self._follow = {v: set() for v in self.vars}
        self._follow[self.start].add(END)
        changed = True
        while changed:
            changed = False
            for a, right in self.rules:
                if a not in self.nullable and all(s in self.nullable for s in right):
                    self.nullable.add(a)
                    changed = True
                new = self._start(right) - self._first[a]
                if new:
                    self._first[a] |= new
                    changed = True
        changed = True
        while changed:
            changed = False
            for a, right in self.rules:
                for i, b in enumerate(right):
                    if b not in self._first:
                        continue
                    rest = right[i + 1:]
                    new = self._start(rest) | (self._follow[a] if all(s in self.nullable for s in rest) else set())
                    if new - self._follow[b]:
                        self._follow[b] |= new
                        changed = True

    def _start(self, symbols):
        """The terminals that can start a string made from these symbols (without ε)."""
        out = set()
        for s in symbols:
            out |= self._first[s] if s in self._first else {s}
            if s not in self.nullable:
                break
        return out

    def first(self, symbols):
        """FIRST of a variable or of a right side; holds 'ε' when everything can vanish."""
        symbols = cut(symbols, self.vars) if isinstance(symbols, str) else tuple(symbols)
        return self._start(symbols) | ({"ε"} if all(s in self.nullable for s in symbols) else set())

    def follow(self, variable):
        return set(self._follow[variable])

    # ------------------------------------------------------------ LL(1)

    def ll1_table(self):
        """(variable, terminal) -> list of rule numbers (from 1, as printed)."""
        table = {}
        for n, (a, right) in enumerate(self.rules, 1):
            f = self.first(right)
            for t in (f - {"ε"}) | (self._follow[a] if "ε" in f else set()):
                table.setdefault((a, t), []).append(n)
        return table

    def ll1_conflicts(self):
        return {k: v for k, v in self.ll1_table().items() if len(v) > 1}

    # ------------------------------------------------------------ LR

    def _rule(self, n):
        return ("S'", (self.start,)) if n == 0 else self.rules[n - 1]

    def closure(self, items):
        """Of LR(0) items (rule, dot) or LR(1) items (rule, dot, lookahead)."""
        out, todo = set(items), list(items)
        while todo:
            n, dot, *look = todo.pop()
            right = self._rule(n)[1]
            if dot == len(right) or right[dot] not in self._first:
                continue
            ahead = []
            if look:
                rest = right[dot + 1:]
                ahead = self._start(rest) | (set(look) if all(s in self.nullable for s in rest) else set())
            for k, (a, _) in enumerate(self.rules, 1):
                if a == right[dot]:
                    for item in ([(k, 0, t) for t in ahead] if look else [(k, 0)]):
                        if item not in out:
                            out.add(item)
                            todo.append(item)
        return frozenset(out)

    def goto(self, state, symbol):
        return self.closure([(n, d + 1, *look) for n, d, *look in state if d < len(self._rule(n)[1]) and self._rule(n)[1][d] == symbol])

    def item(self, text, look=None):
        """'S -> A . a' as an item."""
        left, right = text.replace("→", "->").split("->")
        a, b = right.split(".")
        a, b = cut(a, self.vars), cut(b, self.vars)
        rule = (left.strip(), a + b)
        n = 0 if rule == ("S'", (self.start,)) else self.rules.index(rule) + 1
        return (n, len(a)) if look is None else (n, len(a), look)

    def states(self, method="lr0"):
        """All item sets, the start first: 'lr0' (also SLR), 'lr1' (canonical) or 'lalr' (LR(1) sets with one core united)."""
        if method == "lalr":
            united = {}
            for s in self.states("lr1"):
                united.setdefault(frozenset((n, d) for n, d, _ in s), set()).update(s)
            return [frozenset(s) for s in united.values()]
        start = self.closure([(0, 0)] if method in ("lr0", "slr") else [(0, 0, END)])
        out, i = [start], 0
        while i < len(out):
            for x in dict.fromkeys(self._rule(n)[1][d] for n, d, *_ in sorted(out[i]) if d < len(self._rule(n)[1])):
                to = self.goto(out[i], x)
                if to not in out:
                    out.append(to)
            i += 1
        return out

    def actions(self, state, method):
        """terminal -> set of actions ('shift', a rule number, or 'accept') in one state."""
        out = {}
        for n, d, *look in state:
            a, right = self._rule(n)
            if d < len(right):
                if right[d] not in self._first:
                    out.setdefault(right[d], set()).add("shift")
            elif n == 0:
                out.setdefault(END, set()).add("accept")
            else:
                on = look or (self._follow[a] if method == "slr" else [*self.terminals, END])
                for t in on:
                    out.setdefault(t, set()).add(n)
        return out

    def conflicts(self, method):
        """List of (state, terminal, 'SR' or 'RR', actions). A cell with a shift and two reduces gives both kinds."""
        out = []
        for s in self.states({"slr": "lr0"}.get(method, method)):
            for t, acts in sorted(self.actions(s, method).items()):
                reduces = [x for x in acts if x != "shift"]
                if "shift" in acts and reduces:
                    out.append((s, t, "SR", acts))
                if len(reduces) > 1:
                    out.append((s, t, "RR", acts))
        return out

    def is_a(self, method):
        """'ll1', 'lr0', 'slr', 'lalr' or 'lr1' (CLR)."""
        return not (self.ll1_conflicts() if method == "ll1" else self.conflicts(method))

    # ------------------------------------------------------------ strings and trees

    def trees(self, word, limit=50):
        """Parse trees of a list of tokens as nested tuples (variable, child, …), at most `limit`. Not for A =>+ A cycles."""
        word = tuple(word)

        def of(symbol, i, j, busy):
            if symbol not in self._first:
                if j == i + 1 and word[i] == symbol:
                    yield symbol
                return
            if (symbol, i, j) in busy:
                return
            for a, right in self.rules:
                if a == symbol:
                    for kids in split(right, i, j, busy | {(symbol, i, j)}):
                        yield (symbol, *kids)

        def split(right, i, j, busy):
            if not right:
                if i == j:
                    yield ()
                return
            for k in range(i, j + 1) if len(right) > 1 else [j]:
                same = busy if (i, k) == (i, j) else frozenset()
                for head in of(right[0], i, k, same):
                    for tail in split(right[1:], k, j, busy if k == i else frozenset()):
                        yield (head, *tail)

        return list(itertools.islice(of(self.start, 0, len(word), frozenset()), limit))

    def makes(self, word):
        return bool(self.trees(word, 1))

    def words(self, longest):
        """Every string of the language with at most `longest` tokens (as tuples), shortest first."""
        return [w for n in range(longest + 1) for w in itertools.product(self.terminals, repeat=n) if self.makes(w)]

    def two_trees(self, longest):
        """The shortest string with two parse trees, or None up to that length."""
        return next((w for n in range(longest + 1) for w in itertools.product(self.terminals, repeat=n) if len(self.trees(w, 2)) > 1), None)

    def ll_parse(self, word):
        """The LL(1) run: list of (stack top first, input left, action); raises on a conflict."""
        table = self.ll1_table()
        assert not self.ll1_conflicts(), "not LL(1)"
        stack, rest, rows = [self.start, END], [*word, END], []
        while stack:
            top, t = stack[0], rest[0]
            if top not in self._first:
                ok = top == t
                rows.append((tuple(stack), tuple(rest), ("accept" if t == END else "match") if ok else "error"))
                if not ok:
                    return rows
                stack, rest = stack[1:], rest[1:]
                continue
            n = table.get((top, t), [None])[0]
            rows.append((tuple(stack), tuple(rest), n or "error"))
            if n is None:
                return rows
            stack = [*self.rules[n - 1][1], *stack[1:]]
        return rows

    def lr_parse(self, word, method="lr1"):
        """The shift-reduce run: list of (symbols on the stack, input left, action); raises on a conflict."""
        assert self.is_a(method), f"not {method}"
        states = self.states({"slr": "lr0"}.get(method, method))
        core = {frozenset((n, d) for n, d, *_ in s): s for s in states} if method != "lr1" else None
        at, symbols, rest, rows = [states[0]], [], [*word, END], []
        while True:
            act = next(iter(self.actions(at[-1], method).get(rest[0], {"error"})))
            rows.append((tuple(symbols), tuple(rest), act))
            if act in ("accept", "error"):
                return rows
            if act == "shift":
                x = rest.pop(0)
            else:
                x, right = self.rules[act - 1]
                if right:
                    del at[-len(right):], symbols[-len(right):]
            symbols.append(x)
            to = self.goto(at[-1], x)
            at.append(core[frozenset((n, d) for n, d, *_ in to)] if core else to)
