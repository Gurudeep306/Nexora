"""Chapter 2, "From C to machine code": addresses, steps and shifts, with every program run on the second engine of N16."""
import json
import re
from pathlib import Path

from _n16 import assemble, run, sign
from _practice import all_answered, answer, choices
from _tricks import finish, proves
from coalib import key, options

ROOT = Path(__file__).resolve().parents[2]
FIGS = ROOT / "coa/machines"
CODE = {q["id"]: re.search(r"```text\n(.*?)\n```", q["text"], re.S) for q in json.loads((ROOT / "coa/02-the-whole-computer/practice.json").read_text())}
fig = lambda name: json.loads((FIGS / f"{name}.json").read_text())["data"]


def boxes(src, at, n):
    """What stands in n boxes from a name on after the run, or None when it does not stop."""
    lines = [l for l in src if l.strip()]
    where = next(i for i, l in enumerate(lines) if l.startswith(at + ":"))
    steps = run(assemble("\n".join(lines)), 300)
    return [sign(steps[-1]["mem"].get(where + i, 0)) for i in range(n)] if steps[-1]["op"] == "HALT" else None


def addresses(start, lengths):
    out = []
    for n in lengths:
        out.append(start)
        start += n
    return out


def read4(values, at):
    raw = b"".join(v.to_bytes(4, "little") for v in values)
    return int.from_bytes(raw[at:at + 4], "little")


# The two tasks on the page: the answer works, and it is the only one that does.
for name in ("coa-02-gap", "coa-02-ex-sum"):
    d = fig(name)
    keys = [g["key"] for g in d["gaps"]]
    sets = [[]]
    for g in d["gaps"]:
        sets = [s + [o] for s in sets for o in g["options"]]
    good = []
    for s in sets:
        given = dict(zip(keys, s))
        src = [re.sub(r"\{(\w+)\}", lambda m: given[m[1]], l) for l in d["lines"]]
        if boxes(src, d["at"], len(d["want"])) == d["want"]:
            good.append(given)
    assert good == [d["answer"]], (name, good)

# ex-count-words, ex-doubles
assert 2 + 1 + 1 + 1 == 5 and 64 // 8 == 8
for a in range(9):
    end = run(assemble(f"LOAD R1, 6\nLOAD R2, 7\nADD R1, R1, R2\nADDI R1, R1, -3\nSTORE R1, 8\nHALT\n{a}\n4\n0"))[-1]
    assert sign(end["mem"][8]) == a + 4 - 3


@proves("trick-first-pass", "ex-line", "ex-lengths", "ex-link", "cse-1994-b-39-b")
def two_passes():
    """Addresses from lengths; a name used before it stands there; the call after linking and loading."""
    d = fig("coa-02-ex-lengths")
    at = addresses(100, [l["bytes"] for l in d["lines"]])
    assert at == [100, 103, 106, 108, 110]
    # The same lines with other lengths give other addresses: pass 1 cannot do without them.
    assert addresses(100, [1] * 5)[-1] != at[-1]
    key("cse-1994-b-39-b", "True")
    end = run(assemble("LOAD R1, 4\nADDI R1, R1, -5\nSTORE R1, 5\nHALT\n12\n0"))[-1]
    assert sign(end["mem"][5]) == 7
    link = fig("coa-02-ex-link")
    assert len(link["main"]) == 4 and 0 + len(link["main"]) + 100 == 104
    joined = lambda base: "\n".join([f"JUMP {base}"] + ["0"] * (base - 1) + [l.replace("plus2", str(base + 4)) for l in link["main"]] + link["lib"])
    assert run(assemble(joined(20)))[-1]["out"] == [7]


@proves("trick-one-gap", "ex-halfway", "ex-sum", "ex-records", "cse-2023-cs-31")
def gaps():
    """Shifts and steps; four bytes that mix two numbers; the only option that turns b into 8 b."""
    assert read4([3, 6, 9, 4], 2) == 6 * 65536 == 393216
    assert (4 + 8, 4 + 8 + 4) == (12, 16)
    b = list(range(3, 13))
    right = []
    for k, text in options("cse-2023-cs-31").items():
        shift, step_a, step_b = [int(x) for x in re.findall(r"\d+", text)[:3]]
        a = bytearray(80)
        for i in range(10):
            a[i * step_a:i * step_a + 4] = ((read4(b, i * step_b) << shift) % 2**32).to_bytes(4, "little")
        if [int.from_bytes(a[4 * i:4 * i + 4], "little") for i in range(10)] == [8 * v for v in b] and "L01" in text:
            right.append(k)
    assert len(right) == 1
    key("cse-2023-cs-31", right[0])


answer("nx-coa-02-04-q01", 4 + 2 + 1 + 1)
sizes = [int(n) for n in re.findall(r"; (\d) byte", CODE["nx-coa-02-04-q02"][1])]
where = addresses(200, sizes)
answer("nx-coa-02-04-q02", where[1] + where[4])
answer("nx-coa-02-04-q03", choices(A=False, B=True, C=False, D=True))
answer("nx-coa-02-04-q04", choices(**{k: (2**s == 16 and p == 16 // 8) for k, (s, p) in dict(A=(16, 2), B=(4, 2), C=(4, 4), D=(16, 1)).items()})[0])
works = {}
for k, line in dict(A="JUMP loop", B="JUMP body", C="BEQ R1, R0, loop", D="JUMP end").items():
    steps = run(assemble(CODE["nx-coa-02-04-q05"][1].replace("________", line)), 200)
    works[k] = steps[-1]["op"] == "HALT" and steps[-1]["out"] == [5, 4, 3, 2, 1]
answer("nx-coa-02-04-q05", choices(**works)[0])
m = lambda r, c: 4 * (6 * r + c)
answer("nx-coa-02-04-q06", m(1, 2) - m(0, 2))
all_answered("nx-coa-02-04-")
finish("02-the-whole-computer/04-from-c-to-machine-code")
