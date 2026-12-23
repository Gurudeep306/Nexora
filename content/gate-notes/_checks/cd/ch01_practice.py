"""Chapter 1: every practice answer worked out from the question."""
import re

from _bank import Practice
from _lib01 import address, meaning, offsets, phase, three_address, two_passes
from _lib02 import scan

P = Practice("01-compiler-pipeline")
code = lambda k: re.search(r"```c?\n(.*?)\n```", P.all[k]["text"], re.S)[1].split("\n")

# each phase: what it reads and what it writes
READS = [("characters", "tokens"), ("tokens", "tree"), ("tree", "three-address code"), ("three-address code", "machine code")]
form = {"P": "three-address code", "Q": "tokens", "R": "machine code", "S": "tree", "T": "characters"}
chain = ["characters"]
while chain[-1] in dict(READS):
    chain.append(dict(READS)[chain[-1]])
P.is_("01-q01", {l: [form[x] for x in t.split(", ")] == chain for l, t in P.options("01-q01").items()})

assert [t for _, t, _ in scan("x /* one */ = 1;")] == ["x", "=", "1", ";"]
P.is_("01-q02", {"A": True, "B": chain.index("tree") < chain.index("tokens"), "C": "real" not in three_address("x = 2 * 3")["code"][0], "D": False})
P.is_("01-q03", {l: t == "P–3, Q–1, R–2, S–4" for l, t in P.options("01-q03").items()})
P.is_("01-q04", {"A": True, "B": True, "C": False, "D": True})
P.is_("01-q05", ((6 + 2) * (5 + 1) - 6 * 5) - (2 + 1))
P.is_("01-q06", {"A": True, "B": True, "C": False, "D": True})
P.is_("01-q07", {"scanner": "A", "parser": "B", "types": "C", "linker": "D"}[phase("int a[10]; a = 5")])
assert phase("int a[10]; a = 5;") == "types", "with the semicolon the type error shows"
P.is_("01-q08", {l: phase(t) == "types" for l, t in P.options("01-q08").items()})

P.is_("02-q01", {"A": False, "B": True, "C": True, "D": False})
types = [l.split()[0] for l in code("02-q02")]
P.is_("02-q02", offsets(types)[-1])
P.is_("02-q03", sum(range(1, 16)) // 15)
lines = [re.sub(r"^\s*\d+\s+", "", l) for l in code("02-q04")]
[(_, _, line, _)] = [m for m in meaning(lines) if m[0] == 8]
P.is_("02-q04", {l: t == f"Line {line}" for l, t in P.options("02-q04").items()})


def run(program):
    """Runs the program with one dictionary for each open block."""
    env, out = [], []
    find = lambda n: next(e for e in reversed(env) if n in e)
    value = lambda s: eval(s, {}, {k: v for e in env for k, v in e.items()})
    for l in program:
        l = l.strip()
        if l.endswith("{"):
            env.append({})
        elif l == "}":
            env.pop()
        elif l.startswith("int "):
            for d in l[4:-1].split(","):
                n, v = d.split("=")
                env[-1][n.strip()] = value(v.strip())
        elif l.startswith("printf"):
            out.append(value(re.search(r'", (.*)\);', l)[1]))
        else:
            n, v = l[:-1].split(" = ")
            find(n)[n] = value(v)
    return out


P.is_("02-q05", run(code("02-q05"))[0])

P.is_("03-q01", {l: t == "P link, Q compile, R run time" for l, t in P.options("03-q01").items()})
P.is_("03-q02", address([(80, {}), (200, {}), (120, {"f": 30})], "f", 1000))
assert phase("int x; x = f(1);") == "linker"
P.is_("03-q03", {"A": True, "B": False, "C": False, "D": True})
words = [l.split(": ")[1] for l in code("03-q04")] if "```c" in P.all["03-q04"]["text"] else re.findall(r"\d: (.*)", P.all["03-q04"]["text"])
P.is_("03-q04", sum(bool(re.search(r" \d", w)) for w in words))
asm = re.search(r"```\n(.*?)\n```", P.all["03-q05"]["text"], re.S)[1].split("\n")
where, early = two_passes(asm, 50)
assert early == {"n", "out"}
P.is_("03-q05", len(early) + where["out"])
P.done()
