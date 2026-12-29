"""Second engine for the live circuits (docs/ui/chip-figures.md): reads formulas with Python's own operators, and
runs a circuit in time by asking, for every gate and every moment, what its inputs were one gate time before.
Input: a JSON list of cases on stdin; output: the answers. Used by tests/chip-figures.test.js."""
import functools, itertools, json, re, sys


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
        # Long ago everything was at rest: a delay deeper than the circuit cannot matter.
        return GATE[made[name][0]]([signal(n, t - 1) for n in made[name][1]])
    made = {g["id"]: (g["op"], g["in"]) for g in gates}
    return {g: [signal(g, t + 0.5) for t in range(until)] for g in made}


def bits(v, n):
    return "".join(str(v >> k & 1) for k in reversed(range(n)))


def board(name, w):
    """The lamps of a board (client/src/motion/chip/parts.ts) from whole-number arithmetic. w: its switches, as a string."""
    a, b, rest = (int(w[:4], 2), int(w[4:8], 2), [int(x) for x in w[8:]]) if len(w) > 3 else (0, 0, [])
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


out = []
for c in json.load(sys.stdin):
    if c["kind"] == "table":
        out.append([value(c["text"], dict(zip(c["ins"], bits))) for bits in itertools.product([0, 1], repeat=len(c["ins"]))])
    elif c["kind"] == "board":
        out.append([board(c["name"], "".join(w)) for w in itertools.product("01", repeat=c["ins"])])
    else:
        out.append(film(c["gates"], c["was"], c["flips"], c["until"]))
print(json.dumps(out))
