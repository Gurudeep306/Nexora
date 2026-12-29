"""Chapter 7: what the lessons and figures say, worked out from the definition of a dependency (_lib_fd.py)."""
import _lib_sheet
from _figs07 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_nf import legal, says
from railway import rows

FIGS.check()


def letters(table, text):
    """Named columns as single letters, so that one library does for both."""
    names = [n.strip() for n in table.split(",")]
    code = {n: chr(65 + i) for i, n in enumerate(names)}
    return "".join(code.values()), "; ".join("->".join("".join(code[a.strip()] for a in side.split(",")) for side in f.split("->")) for f in text.split(";")), code


# ── closure ─────────────────────────────────────────────────────────────────
schema, fs, code = letters(FIGS["form"]["schema"], FIGS["form"]["fds"])
short = lambda *names: "".join(code[n] for n in names)  # noqa: E731
assert follows(short("pnr"), short("amount"), schema, fs) and "pnr -> amount" not in FIGS["form"]["fds"]
assert plus(short("pnr"), schema, fs) == set(schema)
assert plus(short("train_no"), schema, fs) == set(short("train_no", "tname"))
seat = plus(short("train_no", "seat_no"), schema, fs)
assert seat == set(schema) - set(short("pnr"))
# The two rows of the second figure are two tickets of the sheet, and they differ exactly where the closure of the seat ends.
a = FIGS["agree"]
assert {code[c] for c, x, y in zip(a["cols"], a["one"], a["other"]) if x == y} == seat - set(short("tname"))
# Every dependency that a figure of the chapter takes for granted is one of the sheet, or follows from them.
big, all_, names = letters(", ".join(_lib_sheet.COLS), _lib_sheet.FDS)
for text in (FIGS["form"]["fds"], FIGS["plan"]["fds"], FIGS["two-lists"]["pairs"][0]["f"], FIGS["two-lists"]["pairs"][0]["g"], "pid -> pname, phone; train_no -> tname"):
    for x, y in (f.split("->") for f in text.split(";")):
        assert follows("".join(names[c.strip()] for c in x.split(",")), "".join(names[c.strip()] for c in y.split(",")), big, all_), (x, y)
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
_lib_sheet.check()
t = [r[2] for r in FIGS["anomalies"]["table"]["rows"]]
assert len(t) == 10 and sorted(t.count(i) for i in set(t)) == [1, 1, 1, 2, 2, 3] and t.count(1) == 3  # Asha has 3 tickets, and 6 passengers have one
assert (len(t) - len(set(t))) * 2 == 8 and 10 * 5 - (10 * 3 + 6 * 3) == 2
a = FIGS["anomalies"]["acts"]
gone = lambda i: t.count(t[a[i]["remove"]])  # noqa: E731
assert gone(3) == 3 and gone(4) == 1 and a[2]["add"]["pid"] not in t

# ── dependencies ────────────────────────────────────────────────────────────
t = FIGS["tomorrow"]
old = [tuple(r) for r in t["table"]["rows"]]
assert says("PNC", old, "N", "C") and not says("PNC", old + [tuple(t["next"])], "N", "C")
assert [r["city"] for r in rows("passenger") if r["name"] == "Ravi Kumar"] == ["Jaipur", "Delhi"] and len(rows("passenger")) == 8
o = FIGS["overlay"]  # three of the four rows are real bookings
assert {(2, 29101), (2, 29311), (6, 29101)} <= {(b["pid"], b["train_no"]) for b in rows("booking")} and o["other"][1] == o["one"][1]
abc = [tuple(r) for r in FIGS["instance"]["table"]["rows"]]
assert abc == [(1, 5, 7), (1, 5, 8), (2, 5, 9), (3, 6, 7)] and [says("ABC", abc, x, y) for x, y in ("AB", "BA", "CB")] == [True, False, False]
assert 3**3 - 2**4 + 1 == 12

# ── armstrong ───────────────────────────────────────────────────────────────
assert legal("ABC", {(0, 0, 0), (1, 0, 1)}, "AB -> C; A -> C") and not follows("B", "C", "ABC", "AB -> C; A -> C")
assert [follows(*g, "ABCD", f) for f, g in (("AB -> C", ("A", "C")), ("A -> C", ("AB", "C")), ("A -> B", ("B", "A")), ("A -> C; B -> D", ("AB", "CD")))] == [False, True, False, True]

# ── candidate-keys ──────────────────────────────────────────────────────────
short_keys = lambda s, f: sorted(map(word, keys(s, f)))  # noqa: E731
assert short_keys("TDSPC", FIGS["exchange"]["tables"][0]["fds"]) == ["DST", "P"] and plus("TDP", "TDSPC", FIGS["exchange"]["tables"][0]["fds"]) == set("TDSPC")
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
two = FIGS["two-lists"]["pairs"][0]
s_, f_, _ = letters("pnr, train_no, class, amount", two["f"])
assert same(f_, letters("pnr, train_no, class, amount", two["g"])[1], s_)
print("chapter 7: figures and open examples agree with the definition")
