"""Relational calculus from its definition: every variable tries every row or every value, and nothing is clever.

    answer("{ s.name | s ∈ student ∧ ∃e ∈ enrolled (e.roll = s.roll) }")          tuple calculus, on the college
    answer("{ ⟨a⟩ | ∃b (⟨a, b⟩ ∈ r) }", r=("A B", [(1, 2)]))                      domain calculus, on tables of its own
    grows("{ t | t ∉ r }", r=...)                                                 does the answer change when the world has more values?

The text is the one that client/src/motion/database/rules/calculus.ts reads; `python3 _lib_rc.py --json` answers for tests/database-queries.test.js.
"""
import itertools
import json
import re
import sys

from _lib_ra import COLLEGE

SIGN = re.compile(r"\s*(?:'([^']*)'|(\d+(?:\.\d+)?)|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)|(<>|!=|<=|>=|=>|[{}|:⟨⟩∈∉∃∀∧∨¬⇒→()\[\],=≠<≤>≥]))")
WORDS = {"exists": "∃", "forall": "∀", "in": "∈", "notin": "∉", "and": "∧", "or": "∨", "not": "¬", "implies": "⇒"}
SAME = {"<>": "≠", "!=": "≠", "<=": "≤", ">=": "≥", "=>": "⇒", "→": "⇒", ":": "|"}
TESTS = {"=": lambda a, b: a == b, "≠": lambda a, b: a != b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b, ">": lambda a, b: a > b, "≥": lambda a, b: a >= b}


def read(text):
    out, at = [], 0
    while text[at:].strip():
        m = SIGN.match(text, at)
        assert m, f"cannot read {text[at:at + 12]}"
        s, n, w, g = m.groups()
        out.append(("v", s) if s is not None else ("v", float(n) if "." in n else int(n)) if n else (WORDS[w.lower()], None) if w and w.lower() in WORDS else ("n", w) if w else (SAME.get(g, g), None))
        at = m.end()
    return out


class Query:
    """head | formula. A formula is a function of the values of its variables: {"s": {"roll": 1, …}} or {"a": 1}."""

    def __init__(self, text, db, world):
        self.t, self.i, self.db, self.values = read(text), 0, db, world
        self.about = {}  # variable: its tables and its columns, found by a first reading
        self.domain = "⟨" in text.split("|")[0] or ("." not in text and "[" not in text and ("⟨" in text or "," in text))
        self.need("{")
        self.need("⟨", soft=True)
        self.head = [self.name()]
        while self.need(",", soft=True):
            self.head.append(self.name())
        self.need("⟩", soft=True)
        self.need("|")
        start = self.i
        self.first = self.ranges()
        self.formula()
        self.i = start
        self.f = self.formula()
        self.need("}")

    def ranges(self):
        """Variables that the formula begins with: “s ∈ student ∧ …” and “student(s) ∧ …” need no other rows than those."""
        out, k = {}, self.i
        while [x for x, _ in self.t[k:k + 3]] == ["n", "∈", "n"] or [x for x, _ in self.t[k:k + 4]] == ["n", "(", "n", ")"]:
            of = self.t[k + 1][0] == "∈"
            x, rel, k = (self.t[k][1], self.t[k + 2][1], k + 3) if of else (self.t[k + 2][1], self.t[k][1], k + 4)
            if self.t[k][0] not in ("∧", "}"):
                break
            out[x], k = rel, k + 1
            if self.t[k - 1][0] == "}":
                break
        return {} if self.domain else out

    def need(self, sign, soft=False):
        ok = self.i < len(self.t) and self.t[self.i][0] == sign
        assert ok or soft, f"{sign} is missing"
        self.i += ok
        return ok

    def name(self):
        kind, v = self.t[self.i]
        assert kind == "n", "a name is missing"
        self.i += 1
        if self.i < len(self.t) and self.t[self.i][0] == "[" and "." not in v and self.t[self.i + 1][0] == "n":
            v, self.i = f"{v}.{self.t[self.i + 1][1]}", self.i + 3
        if "." in v:
            x, c = v.split(".")
            self.note(x, col=c)
        return v

    def note(self, x, rel=None, col=None):
        rels, cols = self.about.setdefault(x, ([], []))
        if rel and rel not in rels:
            rels.append(rel)
        if col and col not in cols:
            cols.append(col)

    def term(self):
        if self.t[self.i][0] == "v":
            v = self.t[self.i][1]
            self.i += 1
            return lambda env: v
        n = self.name()
        if "." in n:
            x, c = n.split(".")
            return lambda env: env[x][c]
        return lambda env: env[n]

    def chain(self, sign, part, how):
        fs = [part()]
        while self.need(sign, soft=True):
            fs.append(part())
        return fs[0] if len(fs) == 1 else lambda env: how(f(env) for f in fs)

    def formula(self):
        a = self.chain("∨", lambda: self.chain("∧", self.one, all), any)
        if self.need("⇒", soft=True):
            b = self.formula()
            return lambda env: not a(env) or b(env)
        return a

    def table(self, name):
        assert name in self.db, f"no table {name}"
        return self.db[name]

    def rows(self, x, rel=None):
        """What a tuple variable can be: the rows of its table, or every combination of values for the columns that are read."""
        if rel:
            cols, rows = self.table(rel)
            return [dict(zip(cols, r)) for r in rows]
        rels, cols = self.about[x]
        cols = list(self.table(rels[0])[0]) if rels else cols
        return [dict(zip(cols, vs)) for vs in itertools.product(self.values, repeat=len(cols))]

    def one(self):
        if self.need("¬", soft=True):
            f = self.one()
            return lambda env: not f(env)
        sign = self.t[self.i][0]
        if sign in "∃∀":
            self.i += 1
            vs = []
            while True:
                x, rel, out = self.name(), None, None
                if self.need("∈", soft=True):
                    rel = self.name()
                elif self.need("∉", soft=True):
                    out = self.name()
                    self.note(x, rel=out)
                if rel:
                    self.note(x, rel=rel)
                vs.append((x, rel, out))
                if not self.need(",", soft=True):
                    break
            f = self.one() if self.t[self.i][0] in "([∃∀¬" else self.chain("∧", self.one, all)
            for x, rel, out in reversed(vs):
                f = self.quantify(sign, x, rel, out, f)
            return f
        if sign in "([":
            self.i += 1
            f = self.formula()
            self.need(")" if sign == "(" else "]")
            return f
        if self.need("⟨", soft=True):
            args = self.args("⟩")
            no = self.need("∉", soft=True) or not self.need("∈")
            return self.row_in(args, self.name(), no)
        if sign == "n" and self.t[self.i + 1][0] == "(":
            rel = self.name()
            self.i += 1
            if not self.domain and self.t[self.i + 1][0] == ")":
                x = self.name()
                self.i += 1
                return self.tuple_in(x, rel, False)
            return self.row_in(self.args(")"), rel, False)
        if sign == "n" and self.t[self.i + 1][0] in "∈∉":
            x, no = self.name(), self.t[self.i][0] == "∉"
            self.i += 1
            if self.domain:
                return self.row_in([lambda env: env[x]], self.name(), no)
            return self.tuple_in(x, self.name(), no)
        a = self.term()
        test = TESTS[self.t[self.i][0]]
        self.i += 1
        b = self.term()

        def compare(env):
            x, y = a(env), b(env)
            if isinstance(x, str) != isinstance(y, str):  # numbers stand before texts
                x, y = isinstance(x, str), isinstance(y, str)
            return test(x, y)
        return compare

    def args(self, close):
        out = [self.term()]
        while self.need(",", soft=True):
            out.append(self.term())
        self.need(close)
        return out

    def row_in(self, args, rel, no):
        rows = {tuple(r) for r in self.table(rel)[1]}
        return lambda env: (tuple(a(env) for a in args) in rows) != no

    def tuple_in(self, x, rel, no):
        self.note(x, rel=rel)
        cols, rows = self.table(rel)
        rows = {tuple(r) for r in rows}
        return lambda env: (tuple(env[x][c] for c in cols) in rows) != no

    def quantify(self, sign, x, rel, out, f):
        def value(env):
            all_ = self.values if self.domain else self.rows(x, rel)
            if out:
                cols, rows = self.table(out)
                all_ = [r for r in all_ if tuple(r[c] for c in cols) not in {tuple(q) for q in rows}]
            return (any if sign == "∃" else all)(f({**env, x: v}) for v in all_)
        return value

    def answer(self):
        names = list(dict.fromkeys(h.split(".")[0] for h in self.head))
        out = set()
        for vs in itertools.product(*(self.values if self.domain else self.rows(x, self.first.get(x)) for x in names)):
            env = dict(zip(names, vs))
            if self.f(env):
                out.add(tuple(v for h in self.head for v in ([env[h]] if self.domain else [env[h.split(".")[0]][h.split(".")[1]]] if "." in h else env[h].values())))
        return out


def constants(text):
    return [v for k, v in read(text) if k == "v"]


def answer(text, outside=(), db=None, **own):
    """The set of rows. Values from `outside` stand in no table."""
    db = db or own or COLLEGE
    db = {n: (c.replace("*", "").split() if isinstance(c, str) else c, rows) for n, (c, rows) in db.items()}
    world = list(dict.fromkeys([v for _, rows in db.values() for r in rows for v in r if v is not None] + constants(text) + list(outside)))
    return Query(text, db, world).answer()


def one(text, **own):
    return {r[0] for r in answer(text, **own)}


def grows(text, db=None, **own):
    """Is the answer another one in a larger world? Then the query is not safe."""
    db = db or own
    return len({frozenset(answer(text, outside=extra, db=db)) for extra in ((), ("new 1",), ("new 1", "new 2", 10 ** 6, -10 ** 6))}) > 1


if __name__ == "__main__" and "--json" in sys.argv:
    said = []
    for c in json.load(sys.stdin):
        try:
            said.append({"rows": [list(r) for r in answer(c["text"], outside=c.get("outside", ()), db={n: (cols, rows) for n, (cols, rows) in c["tables"].items()})]})
        except Exception as e:  # the test says which query
            said.append({"error": repr(e)})
    json.dump(said, sys.stdout)
