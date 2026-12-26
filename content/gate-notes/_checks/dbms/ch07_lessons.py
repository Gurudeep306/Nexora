"""Chapter 7: what the lessons and figures say, worked out from the definition of a dependency (_lib_fd.py)."""
from _figs07 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_nf import legal, says
from college import rows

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

# ── why-redundancy-hurts ────────────────────────────────────────────────────
assert len(rows("enrolled")) == 12 and sum(r["course_id"] == "C1" for r in rows("enrolled")) == 4
w = FIGS["wide"]["table"]
assert [r[1] for r in w["rows"]].count("C1") == 3 and (len(w["rows"]) - len({r[1] for r in w["rows"]})) * 2 == 6
assert sum(r[1] == "C5" for r in w["rows"]) == 1 and w["rows"][FIGS["anomalies"]["remove"]["row"]][1] == "C5"
assert not any(r["course_id"] == "C6" for r in rows("enrolled"))

# ── dependencies ────────────────────────────────────────────────────────────
t = FIGS["tomorrow"]
old = [tuple(r) for r in t["table"]["rows"]]
assert says("RNDY", old, "N", "D") and not says("RNDY", old + [tuple(t["next"])], "N", "D")
assert [r["dept_id"] for r in rows("student") if r["name"] == "Ravi"] == ["CS", "ME"]
abc = [tuple(r) for r in FIGS["instance"]["table"]["rows"]]
assert abc == [(1, 5, 7), (1, 5, 8), (2, 5, 9), (3, 6, 7)] and [says("ABC", abc, x, y) for x, y in ("AB", "BA", "CB")] == [True, False, False]
assert 3**3 - 2**4 + 1 == 12

# ── armstrong ───────────────────────────────────────────────────────────────
assert legal("ABC", {(0, 0, 0), (1, 0, 1)}, "AB -> C; A -> C") and not follows("B", "C", "ABC", "AB -> C; A -> C")
assert [follows(*g, "ABCD", f) for f, g in (("AB -> C", ("A", "C")), ("A -> C", ("AB", "C")), ("A -> B", ("B", "A")), ("A -> C; B -> D", ("AB", "CD")))] == [False, True, False, True]

# ── candidate-keys ──────────────────────────────────────────────────────────
short_keys = lambda s, f: sorted(map(word, keys(s, f)))  # noqa: E731
assert short_keys("RSTC", "RS -> C; C -> T; TS -> R") == ["CS", "RS", "ST"]
assert short_keys("ABCDE", "AB -> C; C -> D") == ["ABE"]
assert short_keys("ABCD", "AB -> CD; D -> A") == ["AB", "BD"]
assert short_keys("ABCDE", "AB -> C; C -> A; C -> D") == ["ABE", "BCE"]
assert short_keys("ABCDE", FIGS["all"]["tables"][0]["fds"]) == ["A", "BC", "CD", "E"]
assert short_keys("ABC", "AB -> C; C -> A") == ["AB", "BC"]

# ── counting-superkeys ──────────────────────────────────────────────────────
assert short_keys("PQRST", "PT -> Q; Q -> R; R -> S") == ["PT"] and len(superkeys("PQRST", "PT -> Q; Q -> R; R -> S")) == 8
assert len(superkeys("ABCD", "AB -> CD; C -> ABD")) == 10 and short_keys("ABCD", "AB -> CD; C -> ABD") == ["AB", "C"]

# ── minimal-cover ───────────────────────────────────────────────────────────
same = lambda f, g, s: all(follows(x, y, s, g) for x, y in as_fds(f)) and all(follows(x, y, s, f) for x, y in as_fds(g))  # noqa: E731
F, G = "A -> BC; CD -> E; AC -> E; B -> C", "A -> B; A -> E; B -> C; CD -> E"
assert same(F, G, "ABCDE") and F == FIGS["cover"]["lists"][0]["fds"]
g = as_fds(G)
assert not any(same(G, g[:i] + g[i + 1:], "ABCDE") for i in range(4)) and not any(follows(x, "E", "ABCDE", F) for x in "CD")
for i, p in enumerate(FIGS["equal"]["pairs"]):
    assert same(p["f"], p["g"], "ABCDE") == (i == 0)
s_, f_, _ = letters("roll, name, dept, building", FIGS["two-lists"]["pairs"][0]["f"])
assert same(f_, letters("roll, name, dept, building", FIGS["two-lists"]["pairs"][0]["g"])[1], s_)
print("chapter 7: figures and open examples agree with the definition")
