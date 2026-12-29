"""Second engine for the live circuits (docs/ui/chip-figures.md): reads formulas with Python's own operators, and
runs a circuit in time by asking, for every gate and every moment, what its inputs were one gate time before.
Input: a JSON list of cases on stdin; output: the answers. Used by tests/chip-figures.test.js."""
import functools, itertools, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import minlib


def value(expr, env):
    """AND by standing side by side, ' for NOT, ^ for XOR, + for OR."""
    s = re.sub(r"\s", "", expr)
    s = re.sub(r"(?<=[A-Z')])(?=[A-Z(])", "&", s)
    while "'" in s:  # the shortest thing before the first '
        i = s.index("'")
        j = i - 1
        if s[j] == ")":
            deep = 1
            while deep:
                j -= 1
                deep += {")": 1, "(": -1}.get(s[j], 0)
        s = f"{s[:j]}(1-{s[j:i]}){s[i + 1:]}"
    return eval(s.replace("+", "|"), {}, env) & 1  # Python: & before ^ before |


GATE = {"not": lambda v: 1 - v[0], "buf": lambda v: v[0], "and": min, "or": max, "nand": lambda v: 1 - min(v),
        "nor": lambda v: 1 - max(v), "xor": lambda v: sum(v) % 2, "xnor": lambda v: 1 - sum(v) % 2}


def film(gates, was, flips, until):
    """flips: [time, input, bit]. The value of every gate at half past every unit."""
    @functools.cache
    def signal(name, t):
        if name not in made:
            now = was[name]
            for at, n, bit in flips:
                if n == name and at <= t:
                    now = bit
            return now
        if t < 0 and name in was:  # a circuit with loops: what it held before anything moved
            return was[name]
        # Long ago everything was at rest: a delay deeper than the circuit cannot matter.
        return GATE[made[name][0]]([signal(n, t - 1) for n in made[name][1]])
    made = {g["id"]: (g["op"], g["in"]) for g in gates}
    return {g: [signal(g, t + 0.5) for t in range(until)] for g in made}


def bits(v, n):
    return "".join(str(v >> k & 1) for k in reversed(range(n)))


def board(name, w):
    """The lamps of a board (client/src/motion/chip/parts.ts) from whole-number arithmetic. w: its switches, as a string."""
    a, b, rest = (int(w[:4], 2), int(w[4:8], 2), [int(x) for x in w[8:]]) if len(w) > 7 else (0, 0, [])
    if name == "full-adder":
        return bits(w.count("1"), 2)
    if name in ("ripple4", "cla4"):
        return bits(a + b + rest[0], 5)
    if name in ("addsub4", "control4"):
        k, c = rest[0], rest[-1]
        y = 15 - b if k else b
        sign = lambda v: v - 16 if v > 7 else v
        return bits((a + y + c) % 16, 4) + bits((a + y + c) // 16, 1) + str(int(not -8 <= sign(a) + sign(y) + c <= 7))
    if name == "array4":
        return bits(a * b, 8)
    if name == "bcd":  # promised only for two decimal digits
        return bits((a + b + rest[0]) // 10, 1) + bits((a + b + rest[0]) % 10, 4) if max(a, b) < 10 else None
    x = [int(q) for q in w]
    one_hot = lambda i, n: "".join(str(int(k == i)) for k in range(n))
    if name == "seven":  # which segments a digit lights; nothing is promised for 10 to 15
        lit = "abcdef bc abged abcdg bcfg acdfg acdefg abc abcdefg abcdfg".split()
        return "".join(str(int(q in lit[int(w, 2)])) for q in "abcdefg") if int(w, 2) < 10 else None
    if name in ("mux4", "mux-table"):
        return w[int(w[4:], 2)]
    if name == "mux8":
        return w[int(w[8:], 2)]
    if name in ("mux-adder", "dec-adder"):
        return bits(sum(x), 2)
    if name == "dec24":
        return one_hot(int(w[:2], 2) if x[2] else -1, 4)
    if name == "dec38":
        return one_hot(int(w, 2), 8)
    if name in ("encoder4", "priority4"):
        asks = [3 - k for k in range(4) if x[k]]
        if name == "encoder4":
            return bits(functools.reduce(lambda p, q: p | q, asks, 0), 2)
        return bits(max(asks, default=0), 2) + str(int(bool(asks)))
    if name == "compare4":
        return f"{int(a > b)}{int(a == b)}{int(a < b)}"
    if name == "parity":  # the flag only depends on how many bits were flipped
        return str(sum(x[4:]) % 2)


def stuck(gates, ins, outs, line, bit):
    """The rows in which a lamp shows that this line is held at this bit. line: a net, or "gate:input" for one branch."""
    def lamps(w, broken):
        env = {**dict(zip(ins, w)), "0": 0, "1": 1}
        def signal(n):
            if broken and n == line:
                return bit
            if n in env:
                return env[n]
            op, src = made[n]
            return GATE[op]([bit if broken and line == f"{n}:{i}" else signal(m) for i, m in enumerate(src)])
        return [signal(o) for o in outs]
    made = {g["id"]: (g["op"], g["in"]) for g in gates}
    return [r for r, w in enumerate(itertools.product([0, 1], repeat=len(ins))) if lamps(w, False) != lamps(w, True)]


def after(text, state, x):
    """One edge of the clock for a circuit given by its equations: all flip-flops read the old state."""
    letters = dict(zip(["Q3", "Q2", "Q1", "Q0"], "MNPR"))
    lines = [re.split(r"\s*=\s*", re.sub(r"Q\d", lambda m: letters[m[0]], line.strip())) for line in text.split(";")]
    regs = [name for name, _ in lines if name in "MNPR"]
    env = {**dict(zip(regs, map(int, state))), "X": x}
    new = {name: value(formula, env) for name, formula in lines}
    return "".join(str(new[r]) for r in regs), "".join(str(new[n]) for n, _ in lines if n not in regs)


def edge(name, state, x):
    """The same for the boards with flip-flops (memory.ts), as arithmetic; None where nothing is promised."""
    n = int(state, 2)
    if name.startswith("ripple"):
        if name == "ripple-mod6":
            return bits((n + 1) % 6, 3) if n < 6 else None
        return bits((n + (1 if name == "ripple-up" else -1)) % 8, 3)
    first = {"shift": x, "shift-ring": n % 2, "shift-johnson": 1 - n % 2, "shift-lfsr": (n ^ n >> 1) % 2}[name]
    return bits(first * 8 + n // 2, 4)


def walk(name, start, steps):
    """What a small circuit with memory shows after each setting of its switches, from what a latch or a flip-flop is by definition."""
    seen, was = [], start
    q = {"or-loop": 0, "majority": 0, "nor-latch": 0, "nand-latch": 0, "d-latch": 0, "camera": [0, 0], "jk-level": 0, "jk-edge": 0}[name]
    for v in [start] + steps:
        jk = lambda j, k, q: q ^ 1 if j and k else 1 if j else 0 if k else q
        if name == "or-loop":
            q |= v[0]
            shown = [q]
        elif name == "majority":
            q = v[0] if v[0] == v[1] else q
            shown = [q]
        elif name in ("nor-latch", "nand-latch"):
            s, r = v if name == "nor-latch" else (1 - v[0], 1 - v[1])
            q = 1 if s and not r else 0 if r and not s else q
            forced = 0 if name == "nor-latch" else 1
            shown = [forced, forced] if s and r else [q, 1 - q]
            if s and r:
                q = None  # whoever lets go first decides; asked below only one switch at a time
        elif name == "d-latch":
            q = v[0] if v[1] else q
            shown = [q, 1 - q]
        elif name == "camera":
            q = [v[0] if v[1] else q[0], was[0] if v[1] and not was[1] else q[1]]
            shown = list(q)
        elif name == "jk-level":
            q = jk(v[0], v[1], q) if v[2] else q
            shown = [q]
        else:
            q = jk(was[0], was[1], q) if v[2] and not was[2] else q
            shown = [q]
        seen.append(shown)
        was = v
    return seen


def detect(pattern, moore, overlap, tape):
    """Where the pattern ends, by looking at the whole tape; and how much of it is held after every bit."""
    k, hits, held, free = len(pattern), [], [], 0
    for i in range(1, len(tape) + 1):
        hit = i - free >= k and tape[i - k:i] == pattern
        if hit:
            hits.append(i - 1)
            if not overlap:
                free = i
        since = tape[free:i]
        if hit and moore:
            held.append(pattern)
        else:
            held.append(next(since[-n:] if n else "" for n in range(k - 1, -1, -1) if n <= len(since) and since.endswith(pattern[:n])))
    return [hits, held]


def same(to, out):
    """Which states no word can tell apart, and the length of the shortest word that does: by marking pairs."""
    n, moore = len(to), len(out[0]) == 1
    far = {(i, j): (0 if moore else 1) for i in range(n) for j in range(n) if out[i] != out[j]}
    deep = 0 if moore else 1
    while True:
        deep += 1
        new = {(i, j): deep for i in range(n) for j in range(n) if (i, j) not in far and any((to[i][x], to[j][x]) in far for x in (0, 1))}
        if not new:
            return [[far.get((i, j)) for j in range(n)] for i in range(n)]
        far.update(new)


def groups(cells, want, cover):
    """By minlib.py: the prime implicants, those that are forced, the price and number of the smallest answers,
    and the neighbours that the groups of `cover` leave without a common one."""
    n = len(cells).bit_length() - 1
    on = [m for m, v in enumerate(cells) if v == want]
    dc = [m for m, v in enumerate(cells) if v == "X"]
    kinds = minlib.classify(on, dc, n)
    covers = minlib.min_covers(on, dc, n)
    held = [m for m in on if any(m in minlib.cells(c) for c in cover)]
    return {"primes": sorted(minlib.primes(on, dc, n)), "forced": sorted(minlib.essential(on, dc, n)), "count": len(covers),
            "price": min(sum(minlib.literals(c) for c in x) for x in covers), "gaps": [list(p) for p in minlib.static1_hazards(cover, held)],
            "rounds": [[c for c, _ in r] for r in minlib.qm(on, dc, n)[0]] if want == "1" else None}


out = []
for c in json.load(sys.stdin):
    if c["kind"] == "table":
        out.append([value(c["text"], dict(zip(c["ins"], bits))) for bits in itertools.product([0, 1], repeat=len(c["ins"]))])
    elif c["kind"] == "board":
        out.append([board(c["name"], "".join(w)) for w in itertools.product("01", repeat=c["ins"])])
    elif c["kind"] == "stuck":
        out.append(stuck(c["gates"], c["ins"], c["outs"], c["line"], c["bit"]))
    elif c["kind"] == "after":
        out.append([after(c["text"], *a) for a in c["asks"]])
    elif c["kind"] == "edge":
        out.append([edge(c["name"], *a) for a in c["asks"]])
    elif c["kind"] == "walk":
        out.append(walk(c["name"], c["start"], c["steps"]))
    elif c["kind"] == "detect":
        out.append(detect(c["pattern"], c["moore"], c["overlap"], c["tape"]))
    elif c["kind"] == "groups":
        out.append(groups(c["cells"], c["want"], c["cover"]))
    elif c["kind"] == "same":
        out.append(same(c["to"], c["out"]))
    else:
        out.append(film(c["gates"], c["was"], c["flips"], c["until"]))
print(json.dumps(out))
