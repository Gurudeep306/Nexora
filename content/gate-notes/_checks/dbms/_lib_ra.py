"""Relational algebra from its definitions: a relation is a list of columns and a set (or bag) of tuples, and every operator is written
as the sentence that defines it. It reads the same text as client/src/motion/database/rules/algebra.ts, which was written apart from it;
tests/database-queries.test.js compares the two on random tables.

    ask("π[name](σ[year = 2](student))")            -> {("Asha",), ("Ravi",), ("Kiran",)}   on the college tables
    ask("r ⋈ s", r=("A B", [(1, 2)]), s=...)        -> on tables given here
    rel("r − s", ...)                               -> (columns, list of rows), for column names and bags
"""
import collections
import functools
import itertools
import json
import random
import re
import sys

import college
import railway

TOKEN = re.compile(r"\s*('[^']*'|\d+(?:\.\d+)?|(?:left|right|full)\s+join\b|[A-Za-z_][\w#]*(?:\.[A-Za-z_][\w#]*)?|->|<>|!=|<=|>=|\S)")
SIGNS = {"select": "σ", "project": "π", "rename": "ρ", "group": "γ", "distinct": "δ", "join": "⋈", "times": "×", "divide": "÷", "union": "∪", "intersect": "∩", "minus": "−", "semijoin": "⋉",
         "antijoin": "▷", "and": "∧", "or": "∨", "not": "¬", "-": "−", "/": "÷", "<>": "≠", "!=": "≠", "<=": "≤", ">=": "≥", "->": "→", "left join": "⟕", "right join": "⟖", "full join": "⟗"}
ALLOWED = set("σπργδ×⋈⟕⟖⟗⋉▷÷∪∩−=≠<≤>≥∧∨¬→()[],;*")


def day_text(v):
    """A day as the figures write it (client/src/motion/database/railway.ts): "2027-01-15" is "15 Jan"."""
    m = re.fullmatch(r"\d{4}-(\d\d)-(\d\d)", v) if isinstance(v, str) else None
    return f"{int(m[2])} {'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[int(m[1]) - 1]}" if m else v


# The train bookings and the college: no table name stands in both.
COLLEGE = {t: (list(college.COLUMNS[t]), list(college.ROWS[t])) for t in college.COLUMNS}
COLLEGE |= {t: ([c["name"] for c in d["cols"]], [tuple(day_text(v) for v in r) for r in d["rows"]]) for t, d in railway.DB.items()}
KEYS = dict(college.KEYS) | {t: railway.key(t) for t in railway.DB}


def given(tables):
    """{"r": ("A B", [(1, 2)])} as the library keeps it."""
    return {n: (c.split() if isinstance(c, str) else list(c), [tuple(r) for r in rows]) for n, (c, rows) in tables.items()}


class Rel:
    """cols: [(relation, name)]. rows: tuples; no two are equal unless bags were asked for."""

    def __init__(self, cols, rows, bag=False):
        self.cols, self.rows = cols, list(rows) if bag else list(dict.fromkeys(rows))

    def at(self, ref):
        of, _, name = ref.rpartition(".")
        found = [i for i, (o, n) in enumerate(self.cols) if n == name and of in ("", o)]
        if len(found) != 1:
            raise ValueError(f"{ref}: {len(found)} columns among {self.cols}")
        return found[0]


class Reader:
    def __init__(self, text, db, bag):
        self.words = [SIGNS.get(re.sub(r"\s+", " ", w).lower(), w) for w in TOKEN.findall(text)]
        self.db, self.bag, self.i = db, bag, 0

    def peek(self):
        return self.words[self.i] if self.i < len(self.words) else ""

    def next(self, wanted=None):
        w = self.peek()
        if wanted and w != wanted:
            raise ValueError(f"wanted {wanted}, found {w or 'the end'}")
        self.i += 1
        return w

    def name(self):
        w = self.next()
        if not re.match(r"[A-Za-z_]", w):
            raise ValueError(f"wanted a name, found {w}")
        return w

    def names(self):
        out = [self.name()]
        while self.peek() == ",":
            self.next()
            out.append(self.name())
        return out

    # conditions become functions of (value of a column) -> True, False or None for unknown
    def cond(self):
        a = self.conj()
        while self.peek() == "∨":
            self.next()
            a = (lambda p, q: lambda v: True if p(v) or q(v) else None if None in (p(v), q(v)) else False)(a, self.conj())
        return a

    def conj(self):
        a = self.atom()
        while self.peek() == "∧":
            self.next()
            a = (lambda p, q: lambda v: False if False in (p(v), q(v)) else None if None in (p(v), q(v)) else True)(a, self.atom())
        return a

    def value(self):
        w = self.next()
        if w[0] == "'":
            return lambda v: w[1:-1]
        if w[0].isdigit():
            return lambda v: float(w) if "." in w else int(w)
        return lambda v: v(w)

    def atom(self):
        if self.peek() == "¬":
            self.next()
            p = self.atom()
            return lambda v: None if p(v) is None else not p(v)
        if self.peek() == "(":
            self.next()
            p = self.cond()
            self.next(")")
            return p
        x = self.value()
        if self.peek() == "is":
            self.next()
            self.next("null")
            return lambda v: x(v) is None
        op, y = self.next(), self.value()
        test = {"=": lambda a, b: a == b, "≠": lambda a, b: a != b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b, ">": lambda a, b: a > b, "≥": lambda a, b: a >= b}[op]
        return lambda v: None if x(v) is None or y(v) is None else test(x(v), y(v))

    # expressions
    def expr(self):
        a = self.meet()
        while self.peek() in ("∪", "−"):
            op, b = self.next(), None
            b = self.meet()
            a = self.sets(op, a, b)
        return a

    def meet(self):
        a = self.join()
        while self.peek() == "∩":
            self.next()
            a = self.sets("∩", a, self.join())
        return a

    def sets(self, op, a, b):
        if len(a.cols) != len(b.cols):
            raise ValueError("not union compatible")
        if self.bag:
            x, y = collections.Counter(a.rows), collections.Counter(b.rows)
            return Rel(a.cols, {"∪": x + y, "∩": x & y, "−": x - y}[op].elements(), True)
        x, y = set(a.rows), set(b.rows)
        return Rel(a.cols, {"∪": x | y, "∩": x & y, "−": x - y}[op])

    def join(self):
        a = self.one()
        while self.peek() and self.peek() in "×⋈⟕⟖⟗⋉▷÷":
            op, on = self.next(), None
            if op not in "×÷" and self.peek() == "[":
                self.next()
                on = self.cond()
                self.next("]")
            a = self.product(op, a, self.one(), on)
        return a

    def product(self, op, a, b, on):
        if op == "÷":
            by = [a.at(n) for _, n in b.cols]
            keep = [i for i in range(len(a.cols)) if i not in by]
            if not keep:
                raise ValueError("nothing is left")
            pairs = {(tuple(r[i] for i in keep), tuple(r[i] for i in by)) for r in a.rows}
            return Rel([a.cols[i] for i in keep], {t for t, _ in pairs if all((t, s) in pairs for s in b.rows)}, self.bag)
        both = Rel(a.cols + b.cols, [])
        if on:
            on(lambda ref: both.at(ref) and None)
        shared = [] if on or op == "×" else [n for _, n in a.cols if n in {m for _, m in b.cols}]

        at = functools.lru_cache(None)(both.at)
        same = [(a.at(n), b.at(n)) for n in shared]
        heaps = collections.defaultdict(list)  # rows of b by their values in the common columns
        for s in b.rows:
            heaps[tuple(s[j] for _, j in same)].append(s)

        def fits(r, s):
            if on:
                return on(lambda ref: (r + s)[at(ref)]) is True
            return all(r[i] is not None and r[i] == s[j] for i, j in same)

        if op in "⋉▷":
            return Rel(a.cols, [r for r in a.rows if any(fits(r, s) for s in b.rows) == (op == "⋉")], self.bag)
        rest = [i for i, (_, n) in enumerate(b.cols) if n not in shared]
        cols = a.cols + [b.cols[i] for i in rest]
        if len(set(cols)) < len(cols):
            raise ValueError("a column twice")
        out = [r + tuple(s[i] for i in rest) for r in a.rows for s in (b.rows if on else heaps[tuple(r[i] for i, _ in same)]) if fits(r, s)]
        if op in "⟕⟗":
            out += [r + (None,) * len(rest) for r in a.rows if not any(fits(r, s) for s in b.rows)]
        if op in "⟖⟗":
            out += [tuple(s[b.at(n)] if n in shared else None for _, n in a.cols) + tuple(s[i] for i in rest) for s in b.rows if not any(fits(r, s) for r in a.rows)]
        return Rel(cols, out, self.bag)

    def one(self):
        op = self.next()
        if op == "(":
            e = self.expr()
            self.next(")")
            return e
        if op == "δ":
            e = self.inner()
            return Rel(e.cols, e.rows)
        if op not in "σπργ":
            if op not in self.db:
                raise ValueError(f"no table {op}")
            cols, rows = self.db[op]
            return Rel([(op, c) for c in cols], rows, self.bag)
        self.next("[")
        if op == "σ":
            c = self.cond()
            self.next("]")
            e = self.inner()
            c(lambda ref: e.at(ref) and None)  # every named column is there, also when there is no row
            return Rel(e.cols, [r for r in e.rows if c(lambda ref: r[e.at(ref)]) is True], self.bag)
        if op == "π":
            names = self.names()
            self.next("]")
            e = self.inner()
            at = [e.at(n) for n in names]
            if len(set(at)) < len(at):
                raise ValueError("a column twice")
            return Rel([e.cols[i] for i in at], [tuple(r[i] for i in at) for r in e.rows], self.bag)
        if op == "ρ":
            new, names, swaps = self.name(), None, []
            if self.peek() == "→":
                self.next()
                swaps.append((new, self.name()))
                while self.peek() == ",":
                    self.next()
                    old = self.name()
                    self.next("→")
                    swaps.append((old, self.name()))
            elif self.peek() == "(":
                self.next()
                names = self.names()
                self.next(")")
            self.next("]")
            e = self.inner()
            if swaps:
                to = {e.at(o): n for o, n in swaps}
                return Rel([(of, to.get(i, n)) for i, (of, n) in enumerate(e.cols)], e.rows, self.bag)
            if names and len(names) != len(e.cols):
                raise ValueError("names")
            return Rel([(new, n) for n in names or [n for _, n in e.cols]], e.rows, self.bag)
        by = [] if self.peek() == ";" else self.names()
        self.next(";")
        aggs = [self.agg()]
        while self.peek() == ",":
            self.next()
            aggs.append(self.agg())
        self.next("]")
        e = self.inner()
        piles = {}
        for r in e.rows:
            piles.setdefault(tuple(r[e.at(n)] for n in by), []).append(r)
        if not by:
            piles.setdefault((), [])

        def work(fn, col, pile):
            vs = [1 if col == "*" else r[e.at(col)] for r in pile]
            vs = [v for v in vs if v is not None]
            if fn == "count":
                return len(vs)
            if not vs:
                return None
            return min(vs) if fn == "min" else max(vs) if fn == "max" else round(sum(vs), 2) if fn == "sum" else round(sum(vs) / len(vs), 2)

        return Rel([e.cols[e.at(n)] for n in by] + [("", as_) for _, _, as_ in aggs], [g + tuple(work(f, c, p) for f, c, _ in aggs) for g, p in piles.items()], True)

    def agg(self):
        fn = self.name()
        self.next("(")
        col = self.next()
        self.next(")")
        if self.peek() == "→":
            self.next()
            return fn, col, self.name()
        return fn, col, f"{fn}_{'all' if col == '*' else col}"

    def inner(self):
        self.next("(")
        e = self.expr()
        self.next(")")
        return e


def rel(text, bag=False, db=None, **tables):
    """The columns and rows of the answer."""
    reader = Reader(text, db or (given(tables) if tables else COLLEGE), bag)
    e = reader.expr()
    if reader.i < len(reader.words):
        raise ValueError(f"left over: {reader.words[reader.i:]}")
    return [n for _, n in e.cols], e.rows


def ask(text, db=None, **tables):
    """The answer as a set of rows."""
    return set(rel(text, db=db, **tables)[1])


def one(text, **tables):
    """The answer of a query with one column, as a set of values."""
    rows = ask(text, **tables)
    assert all(len(r) == 1 for r in rows), text
    return {r[0] for r in rows}


def tables(rnd, schemas, most=5, values=3):
    """Random rows for {"r": "A* B"}; a column with a star is (part of) the key, so its values do not repeat."""
    out = {}
    for name, text in schemas.items():
        cols = text.split()
        key = [i for i, c in enumerate(cols) if c.endswith("*")]
        rows = {}
        for _ in range(rnd.randint(0, most)):
            row = tuple(rnd.randint(1, values + 2 if i in key else values) for i in range(len(cols)))
            rows.setdefault(tuple(row[i] for i in key) or row, row)
        out[name] = ([c.rstrip("*") for c in cols], list(rows.values()))
    return out


def differ(a, b, schemas, n=400, seed=3, only=lambda db: True, **sizes):
    """Tables on which two expressions give different rows, or None when none of n random ones does."""
    rnd = random.Random(seed)
    tried = 0
    while tried < n:
        db = tables(rnd, schemas, **sizes)
        if not only(db):
            continue
        tried += 1
        if ask(a, db=db) != ask(b, db=db):
            return db
    return None


def of_figure(tables_):
    """The tables of a figure file (client/src/motion/database/algebra/tables.ts) for this library."""
    out = {}
    for name, g in tables_.items():
        if isinstance(g, dict) and "rows" in g:
            out[name] = ([c.rstrip("*") for c in g["cols"].split()], [tuple(r) for r in g["rows"]])
            continue
        if isinstance(g, dict) and "ask" in g:
            out[name] = rel(g["ask"])
            continue
        g = {"of": g} if isinstance(g, str) else g
        cols, rows = COLLEGE[g["of"]]
        want = g["cols"].split() if g.get("cols") else cols
        keys = KEYS[g["of"]]
        ids = ["-".join(str(r[cols.index(k)]) for k in keys).replace(" ", "") for r in rows]
        out[name] = (want, [tuple(r[cols.index(c)] for c in want) for i, r in zip(ids, rows) if i in g.get("keep", ids)])
    return out


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for case in json.load(sys.stdin):
        try:
            cols, rows_ = rel(case["text"], bag=case.get("bag", False), db=given(case["tables"]) if "tables" in case else None)
            out.append({"cols": cols, "rows": rows_})
        except ValueError as e:
            out.append({"error": str(e)})
    print(json.dumps(out))
