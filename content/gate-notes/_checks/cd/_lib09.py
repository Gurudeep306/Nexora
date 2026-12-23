"""Chapters 9 and 10: the lessons' small language, run a second time and written on its own.

The figures run the same programs in client/src/motion/compiler/runtime/. tests/compiler-runtime.test.js holds the
two against each other, so a printed number in a lesson rests on two interpreters.

    r = run(PROGRAM, scope="dynamic", by="name")
    r.out            # ["25", "220"]: one string for each print
    r.calls          # every record in the order of the calls: .label .name .caller .around .level
    r.returns        # labels in the order of the returns
    r.most           # the most records on the stack at one time (main counts, the globals do not)
    r.stack(4)       # labels on the stack when the 4th call starts, oldest first
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from cdlib import ROOT

RULES = ("value", "reference", "result", "name", "need")
SCOPES = ("static", "dynamic")
TYPES = ("int", "void", "fn", "real", "float")


class Bad(Exception):
    """The program cannot be read or run."""


class Gone(Exception):
    """A record was needed after its call had ended."""


class Cell:
    def __init__(self, value=None, home=None, name=""):
        self.value, self.home, self.name = value, home, name


class Array(list):
    pass


class Proc:
    def __init__(self, name, params, body, level):
        self.name, self.params, self.body, self.level = name, params, body, level


class Closure:
    def __init__(self, proc, scopes, record):
        self.proc, self.scopes, self.record = proc, scopes, record


class Later:
    """An argument by name or by need: its text, and where it was written."""

    def __init__(self, tree, scopes, record, once):
        self.tree, self.scopes, self.record, self.once = tree, scopes, record, once
        self.kept, self.open = None, False


class Record:
    def __init__(self, name, caller, around, level):
        self.name = self.label = name
        self.caller, self.around, self.level = caller, around, level
        self.scopes, self.live = [], True


# ── Reading ──

def _tokens(text):
    out = re.findall(r"[A-Za-z_]\w*|\d+|&&|\|\||[=!<>+-]=|\+\+|--|[-+*/%<>=!&(){}\[\],;]|\S", re.sub(r"//.*", "", text))
    return out + ["END"]


class _Reader:
    def __init__(self, text):
        self.t, self.i = _tokens(text), 0

    def take(self, want=None):
        got = self.t[self.i]
        if want and got != want:
            raise Bad(f"expected {want}, found {got}")
        self.i += 1
        return got

    def has(self, *any_of):
        return self.t[self.i] in any_of

    def expr(self, floor=0):
        levels = {"||": 1, "&&": 2, "==": 3, "!=": 3, "<": 4, ">": 4, "<=": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6}
        a = self.atom()
        while levels.get(self.t[self.i], 0) > floor:
            op = self.take()
            a = ("op", op, a, self.expr(levels[op]))
        return a

    def many(self, end):
        out = []
        while not self.has(end):
            if out:
                self.take(",")
            out.append(self.expr())
        self.take(end)
        return out

    def atom(self):
        t = self.take()
        if t.isdigit():
            return ("num", int(t))
        if t == "(":
            e = self.expr()
            self.take(")")
            return e
        if t in "-!*&":
            return ({"-": "neg", "!": "not", "*": "at", "&": "addr"}[t], self.atom())
        if t == "new":
            self.take("(")
            return ("new", self.many(")")[0])
        if not re.match(r"[A-Za-z_]", t):
            raise Bad(f"unexpected {t}")
        if self.has("("):
            self.take()
            return ("call", t, self.many(")"))
        if self.has("["):
            self.take()
            return ("item", t, self.many("]")[0])
        return ("var", t)

    def body(self, level):
        if not self.has("{"):
            return self.statement(level)
        self.take("{")
        out = []
        while not self.has("}"):
            out += self.statement(level)
        self.take("}")
        return out

    def statement(self, level):
        if self.has(";"):
            self.take()
            return []
        if self.has("{"):
            return [("block", self.body(level))]
        static = self.has("static")
        if static:
            self.take()
        if self.t[self.i] in TYPES:
            star = self.t[self.i + 1] == "*"
            if not static and self.t[self.i + 2 + star] == "(":
                self.take()
                if star:
                    self.take("*")
                name, params = self.take(), []
                self.take("(")
                while not self.has(")"):
                    if params:
                        self.take(",")
                    if self.t[self.i] in TYPES:
                        self.take()
                    if self.has("*"):
                        self.take()
                    ref = self.has("&")
                    if ref:
                        self.take()
                    params.append((self.take(), ref))
                self.take(")")
                return [("proc", Proc(name, params, self.body(level + 1), level))]
            self.take()
            out = []
            while True:
                if self.has("*"):
                    self.take()
                name, size, first = self.take(), None, None
                if self.has("["):
                    self.take()
                    size = self.many("]")[0]
                if self.has("="):
                    self.take()
                    if self.has("{"):
                        self.take()
                        first = self.many("}")
                    else:
                        first = self.expr()
                # The tuple itself is the key of a static local, so it must be one object.
                out.append(["let", name, size, first, static])
                if not self.has(","):
                    break
                self.take()
            self.take(";")
            return out
        if self.has("if", "while"):
            word = self.take()
            self.take("(")
            c = self.expr()
            self.take(")")
            then, other = self.body(level), []
            if word == "if" and self.has("else"):
                self.take()
                other = self.body(level)
            return [(word, c, then, other)]
        if self.has("return"):
            self.take()
            e = None if self.has(";") else self.expr()
            self.take(";")
            return [("return", e)]
        if self.has("print"):
            self.take()
            self.take("(")
            args = self.many(")")
            self.take(";")
            return [("print", args)]
        to = self.atom()
        if to[0] == "call":
            self.take(";")
            return [("do", to)]
        op = self.take()
        if op == "=":
            e = self.expr()
        elif op in ("+=", "-="):
            e = ("op", op[0], to, self.expr())
        elif op in ("++", "--"):
            e = ("op", op[0], to, ("num", 1))
        else:
            raise Bad(f"unexpected {op}")
        self.take(";")
        return [("set", to, e)]


class _Return(Exception):
    pass


class run:
    def __init__(self, program, scope="static", by="value", keep=False):
        assert scope in SCOPES and by in RULES
        text = "\n".join(program) if isinstance(program, (list, tuple)) else program
        r = _Reader(text)
        tree = []
        while not r.has("END"):
            tree += r.statement(1)
        self.scope, self.by, self.keep = scope, by, keep
        self.out, self.calls, self.returns, self.stacks = [], [], [], []
        self.most, self.steps, self.gone = 0, 0, False
        self.fixed, self.now = {}, []
        world = Record("globals", None, None, 0)
        self.now.append(world)
        try:
            self.block(tree, world, [])
        except Gone:
            self.gone = True

    def stack(self, n):
        return self.stacks[n - 1]

    # ── Names ──

    def find(self, name, scopes, record):
        """The thing a name stands for. A scope is (names, record)."""
        if self.scope == "static":
            for names, home in reversed(scopes):
                if name in names and not (isinstance(names[name], Later) and names[name].open):
                    if not home.live and not self.keep:
                        raise Gone(name)
                    return names[name]
        else:
            while record:
                for names, _ in reversed(record.scopes):
                    if name in names and not (isinstance(names[name], Later) and names[name].open):
                        return names[name]
                record = record.caller
        raise Bad(f"no {name}")

    def cell(self, e, scopes, record):
        """The cell an expression names, or None when it is only a value."""
        if e[0] == "at":
            return self.follow(e, scopes, record)
        if e[0] == "item":
            row = self.array(e[1], scopes, record)
            i = self.value(e[2], scopes, record)
            if not 0 <= i < len(row):
                raise Bad(f"{e[1]}[{i}]")
            return row[i]
        if e[0] != "var":
            return None
        got = self.find(e[1], scopes, record)
        if not isinstance(got, Later):
            return None if isinstance(got, Array) else got
        if got.once and got.kept is not None:
            return None
        got.open = True
        c = self.cell(got.tree, *self.where(got, scopes, record))
        got.open = False
        return c

    def where(self, late, scopes, record):
        """Static scope looks where the argument was written, dynamic scope where it is used."""
        return (late.scopes, late.record) if self.scope == "static" else (scopes, record)

    def array(self, name, scopes, record):
        got = self.find(name, scopes, record)
        if isinstance(got, Later) and got.tree[0] == "var":
            got.open = True
            row = self.array(got.tree[1], *self.where(got, scopes, record))
            got.open = False
            return row
        if not isinstance(got, Array):
            raise Bad(f"{name} is not an array")
        return got

    def follow(self, e, scopes, record):
        c = self.value(e[1], scopes, record)
        if not isinstance(c, Cell):
            raise Bad("not an address")
        if c.home and not c.home.live:
            raise Gone(c.name)
        return c

    # ── Values ──

    def value(self, e, scopes, record):
        self.steps += 1
        if self.steps > 20000:
            raise Bad("too long")
        k = e[0]
        if k == "num":
            return e[1]
        if k == "neg":
            return -self.value(e[1], scopes, record)
        if k == "not":
            return int(not self.value(e[1], scopes, record))
        if k == "op":
            a = self.value(e[2], scopes, record)
            if e[1] == "&&" and not a:
                return 0
            if e[1] == "||" and a:
                return 1
            b = self.value(e[3], scopes, record)
            if e[1] in "/%":
                if not b:
                    raise Bad("division by zero")
                q = abs(a) // abs(b) * (1 if (a < 0) == (b < 0) else -1)
                return q if e[1] == "/" else a - q * b
            if e[1] in "+-*" and abs({"+": a + b, "-": a - b, "*": a * b}[e[1]]) >= 10**9:
                raise Bad("too large")
            return {"+": lambda: a + b, "-": lambda: a - b, "*": lambda: a * b, "<": lambda: int(a < b), ">": lambda: int(a > b), "<=": lambda: int(a <= b),
                    ">=": lambda: int(a >= b), "==": lambda: int(a == b), "!=": lambda: int(a != b), "&&": lambda: int(bool(b)), "||": lambda: int(bool(b))}[e[1]]()
        if k == "call":
            v = self.call(e, scopes, record)
            if v is None:
                raise Bad(f"{e[1]} returns nothing")
            return v
        if k == "new":
            return Cell(self.value(e[1], scopes, record), None, "heap")
        if k == "addr":
            c = self.cell(e[1], scopes, record)
            if c is None:
                raise Bad("no address")
            return c
        if k == "at":
            v = self.follow(e, scopes, record).value
        elif k == "item":
            v = self.cell(e, scopes, record).value
        else:
            got = self.find(e[1], scopes, record)
            if isinstance(got, Later):
                if got.once and got.kept is not None:
                    return got.kept
                got.open = True
                v = self.value(got.tree, *self.where(got, scopes, record))
                got.open = False
                if got.once:
                    got.kept = v
                return v
            if isinstance(got, Array):
                raise Bad(f"{e[1]} is an array")
            v = got.value
        if v is None:
            raise Bad(f"{e[1]} has no value yet")
        return v

    # ── Calls ──

    def call(self, e, scopes, record):
        target = self.value(("var", e[1]), scopes, record)
        if not isinstance(target, Closure):
            raise Bad(f"{e[1]} is not a procedure")
        p = target.proc
        if len(p.params) != len(e[2]):
            raise Bad(f"{p.name}: wrong number of arguments")
        if len(self.now) > 60:
            raise Bad("the stack overflows")
        new = Record(p.name, self.now[-1], target.record, p.level)
        names, shown, back = {}, [], []
        for (name, ref), a in zip(p.params, e[2]):
            by = "reference" if ref else self.by
            if by in ("name", "need"):
                names[name] = Later(a, scopes, record, by == "need")
                shown.append(None)
                continue
            if by == "reference":
                whole = self.find(a[1], scopes, record) if a[0] == "var" else None
                names[name] = whole if isinstance(whole, Array) else (self.cell(a, scopes, record) or Cell(self.value(a, scopes, record), new, "temp"))
            else:
                c = self.cell(a, scopes, record) if by == "result" and a[0] != "at" else None
                names[name] = Cell(c.value if c else self.value(a, scopes, record), new, name)
                if c:
                    back.append((c, names[name]))
            shown.append(names[name])
        if shown:
            new.label = f"{p.name}({', '.join('?' if s is None or isinstance(s, Array) else _show(s.value) for s in shown)})"
        self.calls.append(new)
        self.now.append(new)
        self.most = max(self.most, len(self.now) - 1)
        self.stacks.append([r.label for r in self.now[1:]])
        result = None
        try:
            self.block(p.body, new, list(target.scopes), names)
        except _Return as x:
            result = x.args[0]
        for to, own in back:
            to.value = own.value
        new.live = False
        self.now.pop()
        self.returns.append(new.label)
        return result

    def block(self, body, record, scopes, names=None):
        names = {} if names is None else names
        mine = (names, record)
        scopes = scopes + [mine]
        record.scopes.append(mine)
        for s in body:
            if s[0] == "proc":
                names[s[1].name] = Cell(Closure(s[1], scopes, record), record, s[1].name)
        try:
            for s in body:
                self.statement(s, scopes, record, names)
            if record.caller is None and record.level == 0 and len(record.scopes) == 1:
                self.call(("call", "main", []), scopes, record)
        finally:
            record.scopes.pop()

    def statement(self, s, scopes, record, names):
        self.steps += 1
        if self.steps > 20000:
            raise Bad("too long")
        k = s[0]
        if k == "let":
            _, name, size, first, static = s
            if static and id(s) in self.fixed:
                names[name] = self.fixed[id(s)]
                return
            zero = 0 if static or record.level == 0 else None
            if size is not None:
                got = [self.value(x, scopes, record) for x in first or []]
                n = self.value(size, scopes, record)
                made = Array(Cell(got[i] if i < len(got) else 0 if first else zero, record, name) for i in range(n))
            else:
                made = Cell(zero if first is None else self.value(first, scopes, record), record, name)
            if name in names:
                raise Bad(f"{name} is declared twice")
            names[name] = made
            if static:
                self.fixed[id(s)] = made
        elif k == "set":
            v = self.value(s[2], scopes, record)
            if s[1][0] == "var":
                got = self.find(s[1][1], scopes, record)
                if isinstance(got, Later) and got.once:
                    got.kept = v
                    return
            c = self.cell(s[1], scopes, record)
            if c is None:
                raise Bad("not a variable")
            c.value = v
        elif k == "do":
            self.call(s[1], scopes, record)
        elif k == "print":
            self.out.append(" ".join(_show(self.value(a, scopes, record)) for a in s[1]))
        elif k == "if":
            self.block(s[2] if self.value(s[1], scopes, record) else s[3], record, scopes)
        elif k == "while":
            while self.value(s[1], scopes, record):
                self.block(s[2], record, scopes)
        elif k == "return":
            raise _Return(None if s[1] is None else self.value(s[1], scopes, record))
        elif k == "block":
            self.block(s[1], record, scopes)


def _show(v):
    return "?" if v is None else str(v) if isinstance(v, int) else v.proc.name if isinstance(v, Closure) else "address"


def out(program, scope="static", by="value", **k):
    """What a program prints, on one line: "2, 5, 2"."""
    return ", ".join(run(program, scope, by, **k).out)


def one_record_is_enough(program, **k):
    """Static memory can do it: no procedure is ever open twice."""
    return all(len({r.split("(")[0] for r in stack}) == len(stack) for stack in run(program, **k).stacks)


def a_stack_is_enough(program, **k):
    """Every record that is needed is still there."""
    return not run(program, **k).gone


class Objects:
    """Lines such as a = new, a = b, a = null, a.next = b: what is reached, and what each collector frees."""

    def __init__(self, lines, counting=False):
        self.vars, self.next, self.freed, self.after = {}, {}, [], []
        for line in lines.split("\n") if isinstance(lines, str) else lines:
            to, what = [x.strip() for x in line.split("=")]
            if what == "new":
                value = len(self.next) + 1
                self.next[value] = None
            else:
                value = None if what == "null" else self.vars[what]
            if "." in to:
                self.next[self.vars[to.split(".")[0]]] = value
            else:
                self.vars[to] = value
            while counting and (dead := [o for o in self.next if o not in self.freed and not self.count(o)]):
                self.freed.append(dead[0])
            self.after.append((self.garbage(), list(self.freed)))

    def count(self, o):
        """The arrows into an object: from variables and from objects that are still there."""
        return sum(v == o for v in self.vars.values()) + sum(v == o for k, v in self.next.items() if k not in self.freed)

    def garbage(self):
        """The objects no variable leads to: what mark and sweep frees."""
        reached = set()
        for o in self.vars.values():
            while o and o not in reached:
                reached.add(o)
                o = self.next[o]
        return sorted(set(self.next) - reached)


class Display:
    """Runs the calls of a program with a display that is saved and restored, and keeps it at every call."""

    def __init__(self, r):
        self.d, self.saved, self.at, open_ = {}, {}, [], []
        for c in r.calls:
            while open_ and open_[-1] is not c.caller:
                self.back(open_.pop())
            self.saved[c] = self.d.get(c.level)
            self.d[c.level] = c
            open_.append(c)
            self.at.append(dict(self.d))
        self.end = []
        while open_:
            self.back(open_.pop())
            self.end.append(dict(self.d))

    def back(self, c):
        self.d[c.level] = self.saved[c]


def nested(rng, size=6):
    """A program of nested procedures that call one another at random. Every call is legal; n counts down."""
    parent = {"main": None}
    for i in range(1, size):
        parent[f"p{i}"] = rng.choice(list(parent))
    kids = lambda p: [k for k in parent if parent[k] == p]

    def seen(p):
        found = []
        while p:
            found += kids(p)
            p = parent[p]
        return found

    def write(p):
        inner = " ".join(write(k) for k in kids(p))
        calls = " ".join(f"{rng.choice(seen(p))}(n - 1);" for _ in range(rng.randint(1, 2)))
        if p == "main":
            return f"void main() {{ int n = 5; {inner} {calls} }}"
        return f"void {p}(n) {{ {inner} if (n > 0) {{ {calls} }} }}"
    return write("main")


# ── The lessons and the question bank ──

def _read(*path):
    with open(os.path.join(ROOT, *path), encoding="utf-8") as f:
        return f.read()


def bank(qid):
    """A past question."""
    global _BANK
    if _BANK is None:
        data = json.loads(_read("src/gate/questions.json"))
        _BANK = {q["id"]: q for q in (data if isinstance(data, list) else data["questions"])}
    return _BANK[qid]


_BANK = None


def key(qid, answer):
    """The key of a past question is what was worked out here."""
    want = bank(qid)["answer"]
    want = want[0] if isinstance(want, list) and len(want) == 1 else want
    assert str(want) == str(answer), (qid, want, answer)


def option(qid, letter):
    return next(o["t"] for o in bank(qid)["options"] if o["l"] == letter)


def code(text):
    """The first program in a text."""
    return re.search(r"```c\n(.*?)\n```", text, re.S).group(1)


def practice(folder):
    """The practice questions of a chapter, by the end of their id: "01-q02"."""
    return {q["id"][-6:]: q for q in json.loads(_read("content/gate-notes/cd", folder, "practice.json"))}


def answers(folder, got):
    """Every practice answer agrees with `got`, and no answer that is said to be wrong is right."""
    P = practice(folder)
    assert set(got) == set(P), set(got) ^ set(P)
    for k, v in got.items():
        right = P[k]["answer"]
        assert right == v, (k, v, right)
        for w in P[k]["common_wrong"]:
            # Under an MSQ a reason may also explain an option that is right.
            assert w["answer"] != right, (k, "a common wrong answer is the right one")
    print(f"{len(got)} practice answers agree")


def example(folder, block):
    """The program written in an example."""
    text = "".join(_read("content/gate-notes/cd", folder, f) for f in sorted(os.listdir(os.path.join(ROOT, "content/gate-notes/cd", folder))) if f.endswith(".md"))
    return code(re.search(r"^::::example\{#" + block + r" .*?^::::$", text, re.S | re.M).group(0))


def same_programs(folder, figs, numbers=()):
    """An example that prints its program prints the one its figure runs. `numbers`: figure name -> what N is."""
    text = "".join(_read("content/gate-notes/cd", folder, f) for f in sorted(os.listdir(os.path.join(ROOT, "content/gate-notes/cd", folder))) if f.endswith(".md"))
    seen = 0
    for ex in re.findall(r"^::::example\{.*?^::::$", text, re.S | re.M):
        name = re.search(r'spec="cd-\d\d-([\w-]+)"', ex)
        if name and "```c" in ex:
            n = figs[name.group(1)]["data"].get("n")
            want = figs.program(name.group(1))
            assert code(ex) == (re.sub(r"\bN\b", str(n["value"]), want) if n else want), name.group(1)
            seen += 1
    return seen


if __name__ == "__main__":
    for case in json.load(sys.stdin):
        try:
            r = run(case["program"], case["scope"], case["by"])
            got = {"out": r.out, "gone": r.gone, "calls": [[c.name, r.calls.index(c.caller) if c.caller in r.calls else -1, r.calls.index(c.around) if c.around in r.calls else -1, c.level] for c in r.calls], "most": r.most}
        except (Bad, RecursionError) as x:
            got = {"error": True}
        print(json.dumps(got))
