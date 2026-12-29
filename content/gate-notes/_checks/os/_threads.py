"""Second engine for the live figures of chapter 3 (client/src/motion/system/rules/threads.ts).

Written on its own, with other methods: every order is played out one by one
instead of counted over states, and "passed over for ever" is found by counting
how often others get in, not by looking for a round. Same text format.
"""
import re


def expr(text):
    """The C condition as a Python one; checked token by token, so eval sees only names and numbers."""
    toks = re.findall(r"\d+|[A-Za-z_]\w*(?:\[\d\])?|&&|\|\||[=!<>]=|[-+*%()!<>]", text)
    out = []
    for t in toks:
        if t in ("true", "false"):
            out.append("1" if t == "true" else "0")
        elif re.match(r"[A-Za-z_]", t):
            out.append(f"v[{t!r}]")
        else:
            out.append({"&&": " and ", "||": " or ", "!": " not "}.get(t, t))
    return "".join(out)


def names(text):
    return [t for t in re.findall(r"[A-Za-z_]\w*(?:\[\d\])?", text) if t not in ("true", "false")]


def parse(text, cut):
    start, threads = {}, []
    for raw in filter(None, (x.strip() for x in text.split("\n"))):
        if raw.startswith("start"):
            for part in raw[5:].split(","):
                k, v = part.split("=")
                start[k.strip()] = int(v)
            continue
        m = re.match(r"(\w+)\s*:\s*(.*)", raw)
        if m:
            threads.append([m[1], [], False])
            raw = m[2]
        for s in filter(None, (x.strip() for x in raw.split(";"))):
            if s == "repeat":
                threads[-1][2] = True
            else:
                threads[-1][1].append(s)
    used = {}
    for i, (_, lines, _r) in enumerate(threads):
        for s in lines:
            m = re.match(r"([\w\[\]]+)\s*=(?!=)\s*(.+)", s)
            if m:
                for v in [m[1], *names(m[2])]:
                    used.setdefault(v, set()).add(i)
            elif s.startswith("while"):
                for v in names(s[5:].replace("TestAndSet", "")):
                    used.setdefault(v, set()).add(i)
    shared = {v for v, who in used.items() if v in start or len(who) > 1}
    progs = []
    for i, (_, lines, _r) in enumerate(threads):
        ops = []
        for s in lines:
            m = re.match(r"([\w\[\]]+)\s*=(?!=)\s*(.+)", s)
            if m:
                v, e = m[1], m[2]
                from_ = [n for n in names(e) if n in shared]
                if cut and from_ and len(from_) + (v in shared) > 1:
                    r = f"R{i + 1}"
                    ops.append(("set", r, expr(from_[0])))
                    if e.strip() != from_[0]:
                        ops.append(("set", r, expr(re.sub(rf"\b{re.escape(from_[0])}(?!\w)", r, e))))
                    ops.append(("set", v, expr(r)))
                else:
                    ops.append(("set", v, expr(e)))
            elif "TestAndSet" in s:
                ops.append(("tas", names(s)[-1]))
            elif s.startswith("while"):
                ops.append(("while", expr(s[5:].strip())))
            elif s[0] in "PV" and "(" in s:
                ops.append((s[0], s[2:-1].strip()))
            elif s.startswith("print"):
                ops.append(("print", s[5:].strip()))
            else:
                ops.append(({"critical section": "cs", "remainder section": "rest"}.get(s, s),))
        progs.append(ops)
    zero = {v: 0 for v in used} | {f"R{i + 1}": 0 for i in range(len(threads))}
    sems = {op[1] for ops in progs for op in ops if op[0] in "PV"}
    return progs, [t[2] for t in threads], zero | {s: 0 for s in sems} | start, shared, sems, start.get("buffer", 3)


class Machine:
    def __init__(self, text, cut=False):
        self.progs, self.again, self.v0, self.shared, self.sems, self.room = parse(text, cut)
        self.n = len(self.progs)

    def begin(self):
        return (tuple([0] * self.n), tuple(sorted(self.v0.items())), (), "", 0)

    def op(self, s, i):
        return self.progs[i][s[0][i]] if s[0][i] < len(self.progs[i]) else None

    def move(self, s, i):
        """The state after thread i's next line, with True when the buffer is misused; None when it cannot move."""
        pc, v, asleep, out, items = list(s[0]), dict(s[1]), list(s[2]), s[3], s[4]
        op = self.op(s, i)
        if op is None or any(w == i for w, _ in asleep):
            return None
        wrong = False

        def on(j):
            pc[j] += 1
            if self.again[j] and pc[j] == len(self.progs[j]):
                pc[j] = 0

        go = True
        if op[0] == "set":
            v[op[1]] = int(eval(op[2], {}, {"v": v}))  # noqa: S307  names and numbers only, see expr()
        elif op[0] == "while":
            go = not eval(op[1], {}, {"v": v})  # noqa: S307
        elif op[0] == "tas":
            go, v[op[1]] = v[op[1]] == 0, 1
        elif op[0] == "P":
            v[op[1]] -= 1
            if v[op[1]] < 0:
                asleep.append((i, op[1]))
                go = False
        elif op[0] == "V":
            v[op[1]] += 1
            first = next((w for w in asleep if w[1] == op[1]), None)
            if first:
                asleep.remove(first)
                on(first[0])
        elif op[0] == "print":
            out += "" if any(self.again) else op[1]
        elif op[0] == "put":
            wrong = items >= self.room
            items += not wrong
        elif op[0] == "take":
            wrong = items == 0
            items -= not wrong
        if go:
            on(i)
        return (tuple(pc), tuple(sorted(v.items())), tuple(sorted(asleep, key=lambda w: w[1])), out, items), wrong

    def inside(self, s):
        return [i for i in range(self.n) if (self.op(s, i) or ("",))[0] in ("cs", "put", "take")]

    def reach(self, s0, who=None):
        seen, line = {s0}, [s0]
        while line:
            s = line.pop()
            for i in who if who is not None else range(self.n):
                r = self.move(s, i)
                if r and r[0] not in seen:
                    seen.add(r[0])
                    line.append(r[0])
        return seen


def results(text, cut):
    """Every order played to its end: {end: how many orders}."""
    m = Machine(text, cut)
    got = {}

    def go(s):
        moved = False
        for i in range(m.n):
            r = m.move(s, i)
            if r and r[0] != s:
                moved = True
                go(r[0])
        if not moved:
            v = dict(s[1])
            k = " ".join([f"{x}={v[x]}" for x in sorted(m.shared)] + [s[3], "stuck" if any(m.op(s, i) for i in range(m.n)) else ""]).strip()
            got[k] = got.get(k, 0) + 1

    go(m.begin())
    return got


def demands(text):
    m = Machine(text)
    every = m.reach(m.begin())
    door = [next((k for k, op in enumerate(p) if op[0] in ("cs", "put", "take")), -1) for p in m.progs]
    gate = [next((k for k, op in enumerate(p) if op[0] in ("while", "tas", "P")), -1) for p in m.progs]
    two = any(len(m.inside(s)) > 1 for s in every)
    wrong = any(r and r[1] for s in every for r in (m.move(s, i) for i in range(m.n)))

    def stuck(s):
        rest = [i for i in range(m.n) if m.op(s, i) is None or m.op(s, i)[0] == "rest"]
        tries = [i for i in range(m.n) if i not in rest and s[0][i] < door[i]]
        if not tries or m.inside(s) or len(rest) + len(tries) < m.n:
            return False
        return not any(m.inside(x) for x in m.reach(s, tries))

    def passed(i, bound=8):
        """Others get in more than `bound` times while i stands between its first wait and its door."""
        if gate[i] < 0 or door[i] < gate[i] or m.progs[i][door[i]][0] != "cs":
            return False
        lines_up = m.progs[i][gate[i]][0] == "P"
        sleeps = lambda s: any(w == i for w, _ in s[2])
        here = lambda s: gate[i] <= s[0][i] < door[i] and (not lines_up or s[0][i] > gate[i] or sleeps(s))
        looks = lambda s: sleeps(s) or (m.op(s, i)[0] in ("while", "tas") and m.move(s, i)[0] == s)
        best = {s: 0 for s in every if here(s)}
        line = list(best)
        while line:
            s = line.pop()
            for j in range(m.n):
                r = m.move(s, j) if j != i else None
                if not r or not here(r[0]):
                    continue
                more = best[s] + (j in m.inside(r[0]) and j not in m.inside(s) and looks(r[0]))
                if more > bound:
                    return True
                if more > best[r[0]]:
                    best[r[0]] = more
                    line.append(r[0])
        return False

    return {"states": len(every), "two": two, "stuck": any(stuck(s) for s in every), "passed": any(passed(i) for i in range(m.n)), "wrong": wrong}
