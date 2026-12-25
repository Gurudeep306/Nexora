"""Chapter 7: what the lessons and figures say, worked out from the definition of a dependency (_lib_fd.py)."""
from _figs07 import FIGS
from _lib_fd import follows, keys, plus, superkeys, word

FIGS.check()


def letters(table, text):
    """Named columns as single letters, so that one library does for both."""
    names = [n.strip() for n in table.split(",")]
    code = {n: chr(65 + i) for i, n in enumerate(names)}
    return "".join(code.values()), "; ".join("->".join("".join(code[a.strip()] for a in side.split(",")) for side in f.split("->")) for f in text.split(";")), code


# ── closure ─────────────────────────────────────────────────────────────────
schema, fs, code = letters(FIGS["form"]["schema"], FIGS["form"]["fds"])
short = lambda *names: "".join(code[n] for n in names)  # noqa: E731
assert follows(short("roll"), short("building"), schema, fs) and "roll -> building" not in FIGS["form"]["fds"]
assert plus(short("roll", "course"), schema, fs) == set(schema)
assert plus(short("dept"), schema, fs) == set(short("dept", "building"))
assert plus(short("roll"), schema, fs) == set(short("roll", "name", "dept", "building"))
# The two rows of the second figure are a legal table, and they differ exactly where the closure of roll ends.
a = FIGS["agree"]
same = {code[c] for c, x, y in zip(a["cols"], a["one"], a["other"]) if x == y}
assert same == plus(short("roll"), schema, fs)
assert (2**6) ** 2 == 4096

f = FIGS["follow"]
assert follows("AC", "E", f["schema"], f["fds"]) and not follows("AB", "E", f["schema"], f["fds"])
t = FIGS["inside"]
assert word(plus(t["from"], t["schema"], t["fds"])) == "PQRST" and "PQRST" in t["options"]
assert word(plus("AC", "ACDEF", "DE -> F; A -> D; C -> E")) == "ACDEF"
k = FIGS["key"]
assert list(map(word, keys(k["schema"], k["fds"]))) == ["AB"] and set("ABC") in superkeys(k["schema"], k["fds"]) and set("AC") not in superkeys(k["schema"], k["fds"])
assert sorted(map(word, keys("PQST", "PQ -> S; S -> T; T -> P"))) == ["PQ", "QS", "QT"]
print("chapter 7: figures and open examples agree with the definition")
