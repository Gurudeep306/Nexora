"""Chapter 12's own tools: programs as blocks and arrows, and the four analyses, each worked out twice.

    p = Flow({"B1": ["i = 1"], "B2": ["i = i + 1"]}, "B1-B2 B2-B2", end=())
    p.live()       {block: (IN, OUT)} by the equations        p.live_by_paths()       the same by walking paths
    p.available(), p.reaching()    the same two ways          p.constants()           by the equations

The first block is the start; a block without an arrow out leads to the end of the program, where only the names in `end`
are still needed. Expressions are written as in the line, `a + b`; a definition is (block, number of the line).
"""
import glob
import json
import os
import re
from collections import namedtuple

from cdlib import ROOT

Line = namedtuple("Line", "text target reads expr rhs")
WORDS = {"if", "goto", "return", "print", "read", "while", "then", "else", "nop"}


def read(text):
    """One line: the name it writes, the names it reads, and the operation it computes."""
    text = " ".join(text.strip().rstrip(";").split())
    names = lambda s: frozenset(w for w in re.findall(r"[A-Za-z_]\w*", s) if w not in WORDS)
    m = re.fullmatch(r"([A-Za-z_]\w*) ?=(?!=) ?(.+)", text)
    if m:
        op = re.fullmatch(r"(\w+) ?([-+*/%]) ?(\w+)", m[2])
        rhs = " ".join(op.groups()) if op else m[2]
        return Line(text, m[1], names(m[2]), rhs if op and names(m[2]) else None, rhs)
    m = re.fullmatch(r"read ([A-Za-z_]\w*)", text)
    if m:
        return Line(text, m[1], frozenset(), None, "read()")
    assert re.match(r"(if|return|print|goto|while)\b", text), text
    return Line(text, None, names(re.sub(r"goto .*$", "", text)), None, None)


def names_live(code, end=()):
    """Straight code: the names live before line 1, after line 1, …"""
    out = [set(end)]
    for x in reversed(code):
        out.append((out[-1] - {x.target}) | x.reads)
    return out[::-1]


class Flow:
    def __init__(self, blocks, arrows="", end=()):
        self.blocks = {b: [read(x) for x in xs] for b, xs in blocks.items()}
        arrows = arrows.split() if isinstance(arrows, str) else [a.replace(" ", "-") for a in arrows]
        self.arrows = [tuple(a.split("-")) for a in arrows]
        assert all(x in self.blocks for a in self.arrows for x in a), self.arrows
        self.start, self.end = next(iter(self.blocks)), set(end)
        self.succ = {b: [y for x, y in self.arrows if x == b] for b in self.blocks}
        self.pred = {b: [x for x, y in self.arrows if y == b] for b in self.blocks}
        self.lines = [(b, i) for b, xs in self.blocks.items() for i in range(len(xs))]
        self.exprs = {x.expr for xs in self.blocks.values() for x in xs if x.expr}
        self.names = {n for xs in self.blocks.values() for x in xs for n in x.reads | ({x.target} if x.target else set())} | self.end

    # ── The equations ───────────────────────────────────────────────────────
    def use_def(self, b):
        use, made = set(), set()
        for x in self.blocks[b]:
            use |= x.reads - made
            made |= {x.target} if x.target else set()
        return use, made

    def live(self, rounds=None):
        IN, OUT = {b: set() for b in self.blocks}, {b: set() for b in self.blocks}
        n, changed = 0, True
        while changed and n != rounds:
            changed, n = False, n + 1
            for b in reversed(list(self.blocks)):
                use, made = self.use_def(b)
                OUT[b] = set(self.end) if not self.succ[b] else set().union(*(IN[s] for s in self.succ[b]))
                new = use | (OUT[b] - made)
                changed |= new != IN[b]
                IN[b] = new
        self.rounds = n
        return {b: (IN[b], OUT[b]) for b in self.blocks}

    def gen_kill(self, b):
        """Expressions: made here and still good at the end; and every one whose operand is written here."""
        gen, kill = set(), set()
        for x in self.blocks[b]:
            if x.expr:
                gen.add(x.expr)
            dead = {e for e in self.exprs if x.target in read("t = " + e).reads}
            gen -= dead
            kill |= dead
        return gen, kill

    def available(self):
        full = set(self.exprs)
        IN, OUT = {b: set(full) for b in self.blocks}, {b: set(full) for b in self.blocks}
        n, changed = 0, True
        while changed:
            changed, n = False, n + 1
            for b in self.blocks:
                before = [OUT[p] for p in self.pred[b]] + ([set()] if b == self.start else [])
                IN[b] = set.intersection(*before) if before else set(full)
                gen, kill = self.gen_kill(b)
                new = gen | (IN[b] - kill)
                changed |= new != OUT[b]
                OUT[b] = new
        self.rounds = n
        return {b: (IN[b], OUT[b]) for b in self.blocks}

    def redundant(self, b):
        """The expressions of block b that need not be computed again (each line, in order)."""
        now, out = set(self.available()[b][0]), []
        for x in self.blocks[b]:
            if x.expr in now:
                out.append(x.expr)
            now |= {x.expr} if x.expr else set()
            now -= {e for e in self.exprs if x.target in read("t = " + e).reads}
        return out

    def defs(self, name=None):
        return {(b, i) for b, i in self.lines if self.blocks[b][i].target and name in (None, self.blocks[b][i].target)}

    def reaching(self):
        IN, OUT = {b: set() for b in self.blocks}, {b: set() for b in self.blocks}
        n, changed = 0, True
        while changed:
            changed, n = False, n + 1
            for b in self.blocks:
                IN[b] = set().union(*(OUT[p] for p in self.pred[b]))
                now = set(IN[b])
                for i, x in enumerate(self.blocks[b]):
                    if x.target:
                        now = (now - self.defs(x.target)) | {(b, i)}
                changed |= now != OUT[b]
                OUT[b] = now
        self.rounds = n
        return {b: (IN[b], OUT[b]) for b in self.blocks}

    # A value is None (no path has come yet), a number, or "NAC" (not a constant).
    @staticmethod
    def meet(x, y):
        return y if x is None else x if y is None else x if x == y else "NAC"

    @staticmethod
    def value(x, env):
        """What the line writes, given the values before it."""
        if x.rhs == "read()":
            return "NAC"
        parts = x.rhs.split()
        v = [int(p) if re.fullmatch(r"-?\d+", p) else env.get(p, "NAC") for p in parts[::2]]
        if "NAC" in v:
            return "NAC"
        if None in v:
            return None
        if len(v) == 1:
            return v[0]
        a, b = v
        if parts[1] in "/%" and b == 0:
            return "NAC"
        return {"+": a + b, "-": a - b, "*": a * b, "/": a // b if b else 0, "%": a % b if b else 0}[parts[1]]

    def constants(self):
        """At the start of the program every name is unknown to us, so it is not a constant."""
        top = lambda: {n: None for n in self.names}
        IN, OUT = {b: top() for b in self.blocks}, {b: top() for b in self.blocks}
        n, changed = 0, True
        while changed:
            changed, n = False, n + 1
            for b in self.blocks:
                env = {x: "NAC" for x in self.names} if b == self.start else top()
                for p in self.pred[b]:
                    env = {x: self.meet(env[x], OUT[p][x]) for x in env}
                IN[b], now = dict(env), dict(env)
                for x in self.blocks[b]:
                    if x.target:
                        now[x.target] = self.value(x, now)
                changed |= now != OUT[b]
                OUT[b] = now
        self.rounds = n
        return {b: (IN[b], OUT[b]) for b in self.blocks}

    # ── The same facts from paths, without any equation ─────────────────────
    def after(self, p):
        """The points that can follow point p = (block, i): just before line i, or the end of the block."""
        b, i = p
        return [(b, i + 1)] if i < len(self.blocks[b]) else [(s, 0) for s in self.succ[b]]

    def is_live(self, name, p):
        """Walk forward from p: some path reads the name before it writes it."""
        todo, seen = [p], set()
        while todo:
            q = todo.pop()
            if q in seen:
                continue
            seen.add(q)
            b, i = q
            if i < len(self.blocks[b]):
                x = self.blocks[b][i]
                if name in x.reads:
                    return True
                if name == x.target:
                    continue
            elif not self.succ[b] and name in self.end:
                return True
            todo += self.after(q)
        return False

    def live_by_paths(self):
        return {b: tuple({n for n in self.names if self.is_live(n, (b, i))} for i in (0, len(xs))) for b, xs in self.blocks.items()}

    def available_by_paths(self):
        """An expression is NOT available at a point when some path arrives without it: search those paths."""
        out = {b: [set(self.exprs), set(self.exprs)] for b in self.blocks}
        for e in self.exprs:
            parts = read("t = " + e).reads
            todo, seen = [((self.start, 0), False)], set()
            while todo:
                q, has = todo.pop()
                if (q, has) in seen:
                    continue
                seen.add((q, has))
                b, i = q
                if not has and i == 0:
                    out[b][0].discard(e)
                if not has and i == len(self.blocks[b]):
                    out[b][1].discard(e)
                if i < len(self.blocks[b]):
                    x = self.blocks[b][i]
                    has = (has or x.expr == e) and x.target not in parts
                todo += [(r, has) for r in self.after(q)]
        return {b: tuple(v) for b, v in out.items()}

    def reaching_by_paths(self):
        out = {b: (set(), set()) for b in self.blocks}
        for d in self.defs():
            name = self.blocks[d[0]][d[1]].target
            todo, seen = [(d[0], d[1] + 1)], set()
            while todo:
                b, i = todo.pop()
                if (b, i) in seen:
                    continue
                seen.add((b, i))
                if i == 0:
                    out[b][0].add(d)
                if i == len(self.blocks[b]):
                    out[b][1].add(d)
                elif self.blocks[b][i].target == name:
                    continue
                todo += self.after((b, i))
        return out


    def busy(self):
        """Very busy expressions: backward, every path. Nothing is very busy at the end of the program."""
        full = set(self.exprs)
        IN, OUT = {b: set(full) for b in self.blocks}, {b: set(full) for b in self.blocks}
        n, changed = 0, True
        while changed:
            changed, n = False, n + 1
            for b in reversed(list(self.blocks)):
                now = set.intersection(*(IN[s] for s in self.succ[b])) if self.succ[b] else set()
                OUT[b] = set(now)
                for x in reversed(self.blocks[b]):
                    now -= {e for e in self.exprs if x.target in read("t = " + e).reads}
                    now |= {x.expr} if x.expr else set()
                changed |= now != IN[b]
                IN[b] = now
        self.rounds = n
        return {b: (IN[b], OUT[b]) for b in self.blocks}

    def is_busy(self, e, p):
        """No path from p ends, or writes an operand, before it has computed e."""
        parts, todo, seen = read("t = " + e).reads, [p], set()
        while todo:
            q = todo.pop()
            if q in seen:
                continue
            seen.add(q)
            b, i = q
            if i < len(self.blocks[b]):
                x = self.blocks[b][i]
                if x.expr == e:
                    continue
                if x.target in parts:
                    return False
            elif not self.succ[b]:
                return False
            todo += self.after(q)
        return True

    def busy_by_paths(self):
        return {b: tuple({e for e in self.exprs if self.is_busy(e, (b, i))} for i in (0, len(xs))) for b, xs in self.blocks.items()}


def flow(rows, end=()):
    """Rows as in the figures, the lessons and the questions: `B1: a = 1; b = a -> B2 B3`. Numbers such as d1 are left out."""
    rows = rows.split("\n") if isinstance(rows, str) else rows
    blocks, arrows = {}, []
    for row in rows:
        m = re.fullmatch(r"(\w+): ?(.*?)(?:\s*(?:->|→)\s*(.*))?", re.sub(r"\bd\d+:? |[`$]", "", row).strip())
        if not m:
            continue
        blocks[m[1]] = [x for x in re.split(r"\s*[;·]\s*", m[2]) if x]
        arrows += [f"{m[1]}-{t}" for t in re.findall(r"\w+", m[3] or "")]
    return Flow(blocks, arrows, end)


def drawn(name, n=0):
    """The flow graph of a figure file."""
    d = figure(name)
    return flow(d["graph"] if "graph" in d else d["graphs"][n]["lines"])


def graphs(r, n, names="abc", blocks=4):
    """Random programs: every block can be reached, and there is a way to the end."""
    while n:
        names_ = [f"B{i + 1}" for i in range(blocks)]
        rows = {b: [f"{r.choice(names)} = " + r.choice([str(r.randint(1, 3)), r.choice(names), f"{r.choice(names)} + {r.choice(names)}"]) for _ in range(r.randint(1, 3))] for b in names_}
        arrows = {f"{b}-{r.choice(names_[1:])}" for b in names_[:-1] for _ in range(2)}
        g = Flow(rows, sorted(arrows))
        seen, todo = set(), ["B1"]
        while todo:
            b = todo.pop()
            if b not in seen:
                seen.add(b)
                todo += g.succ[b]
        if len(seen) == blocks:
            n -= 1
            yield g


def tight(names):
    return {x.replace(" ", "") for x in names}


def asked(qid):
    """The flow graph in the words of a practice question."""
    with open(os.path.join(ROOT, "content/gate-notes/cd/12-data-flow-analysis/practice.json"), encoding="utf-8") as f:
        return flow(next(q["text"] for q in json.load(f) if q["id"].endswith(qid)))


def printed(folder):
    """The flow graphs that a chapter prints in code blocks, in order. A short code without arrows is not one."""
    text = "".join(open(p, encoding="utf-8").read() for p in sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/cd", folder, "*.md"))))
    return [flow(x) for x in re.findall(r"^```\n(.*?)^```", text, re.M | re.S) if "→" in x]


def practice(folder):
    """{question id without "nx-cd-NN-": answer} of one chapter."""
    with open(os.path.join(ROOT, "content/gate-notes/cd", folder, "practice.json"), encoding="utf-8") as f:
        return {q["id"][9:]: q["answer"] for q in json.load(f)}


def figure(name):
    """The data of a figure file."""
    with open(os.path.join(ROOT, "content/gate-notes/cd/machines", name + ".json"), encoding="utf-8") as f:
        return json.load(f)["data"]


def bank(*ids):
    """The keys of past questions, as they stand in the bank."""
    with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
        qs = {q["id"]: q for q in json.load(f)["questions"]}
    return [qs[i]["answer"] for i in ids]
