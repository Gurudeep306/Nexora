"""Chapter 8: what the lessons and figures say, worked out from the definitions (_lib_nf.py)."""
import itertools

from _figs08 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_sheet import check
from _lib_nf import level, level_of_part, lossless, lost, mvd, prime, says

FIGS.check()
ks = lambda s, f: sorted(map(word, keys(s, f)))  # noqa: E731
three = lambda p, s, f: (lossless(p, s, f), not lost(p, s, f), all(level_of_part(x, s, f) == 4 for x in p))  # noqa: E731

# ── first-second-form ───────────────────────────────────────────────────────
flat = {(c, f"t{c}", b) for c, n in enumerate([2, 3, 1]) for b in range(n)}
assert len(flat) == 6 and not says("ITB", flat, "I", "B") and says("ITB", flat, "I", "T")
s, f = "ABCDE", "AB -> C; B -> D; D -> E"
assert ks(s, f) == ["AB"] and plus("B", s, f) == set("BDE") and level(s, f) == 1 and three(["BDE", "ABC"], s, f)[:2] == (True, True)
# H hostel, N number, F floor, B beds
assert level("NFB", "N -> FB") == 4 and ks("HNFB", "HN -> B; N -> F") == ["HN"] and level("HNFB", "HN -> B; N -> F") == 1
# One letter less than the key is enough: a smaller part never gives more.
assert all(plus(a, s, f) <= plus(b, s, f) for n in (1, 2) for b in itertools.combinations(s, n + 1) for a in itertools.combinations(b, n))

# ── third-form ──────────────────────────────────────────────────────────────
s, f = "ABCDE", "AB -> C; C -> D; D -> BE"
assert ks(s, f) == ["AB", "AC", "AD"] and level(s, f) < 3
assert [(word(x), a) for x, y in as_fds(f) for a in y if set(x) not in superkeys(s, f) and a not in prime(s, f)] == [("D", "E")]
# F flat, M month, T tenant, A agent
assert ks("FMTA", "FM -> TA; A -> F") == ["AM", "FM"] and "F" in prime("FMTA", "FM -> TA; A -> F") and level("FMTA", "FM -> TA; A -> F") == 3

# ── bcnf ────────────────────────────────────────────────────────────────────
assert ks("ABCD", "AB -> CD; C -> A") == ["AB", "BC"] and level("ABCD", "AB -> CD; C -> A") == 3
crew = "TD -> M; M -> D"  # T train, D duty, M member
assert level("TDM", crew) == 3 and three(["MD", "TM"], "TDM", crew) == (True, False, True)
rows = [tuple(r) for r in FIGS["cut-seat"]["table"]["rows"]]
assert says("TDM", rows, "TD", "M") and says("TDM", rows, "M", "D") and not says("TDM", rows, "D", "M")
assert level("ABCD", "A -> BCD; BC -> AD") == 4 and level("IMN", "I -> MN") == 4

# ── highest-form ────────────────────────────────────────────────────────────
assert level("ABC", "A -> B; B -> C") == 2  # every non-prime attribute depends fully on the key A, and 3NF fails

# ── dependency-preservation ─────────────────────────────────────────────────
s, f = "ABC", "A -> B; B -> C; C -> A"
assert follows("C", "B", s, f) and follows("B", "A", s, f) and not lost(["AB", "BC"], s, f) and 2**5 - 1 == 31
shown = [[three(x["parts"], x["schema"], x["fds"]) for x in FIGS[n]["splits"]] for n in ("lamps", "preserved")]
assert shown[0] == [(True, True, True), (True, False, True), (False, False, True)]
assert [x[1] for x in shown[1]] == [True, False]

# ── multivalued ─────────────────────────────────────────────────────────────
for name, want in (("swap", [True, False]), ("claims", [True, True, False])):
    cases = FIGS[name]["cases"]
    got = [mvd("ABC", {tuple(r) for r in c["table"]["rows"]}, "A", "B") for c in cases]
    assert got == want, name
assert 3 * 4 == 12 and 3 + 4 == 7

# ── the tasks under the boxes: each has an answer ──────────────────────────
assert plus("A", "ABCD", "A -> BC; C -> D") == set("ABCD") and plus("B", "ABCD", "A -> BC; C -> D") == {"B"}
assert ks("ABC", "A -> B; B -> C; C -> A") == ["A", "B", "C"]
assert level("ABC", "AB -> C; C -> B") == 3 and level("ABC", "A -> C; C -> B") == 2
assert three(["AB", "AC"], "ABC", "A -> B; B -> C")[:2] == (True, False) and three(["AB", "BC"], "ABC", "A -> B; B -> C")[:2] == (True, True)
assert three(["ABC"], "ABC", "AB -> C; C -> B") == (True, True, False) and three(["AC", "BC"], "ABC", "AB -> C; C -> B") == (True, False, True)
# ── the booking sheet ───────────────────────────────────────────────────────
check()  # its dependencies hold on the rows, and its five parts are the tables of railway.sql
# N pnr, D day, S seat, P passenger, A name, H phone, T train, U its name, C class, M amount
flat, whole = "NDSPAHTUCM", "N -> PTDS; TDS -> N; P -> AH; T -> U; TS -> C; TC -> M"
assert ks(flat, whole) == sorted(["N", word("DST")]) and level(flat, whole) == 1
assert three(["NPTDS", "PAH", "TU", "TSC", "TCM"], flat, whole) == (True, True, True)
assert level("TSUC", "TS -> C; T -> U") == 1 and level("NPAH", "N -> P; P -> AH") == 2  # seat with a train's name, booking with a phone
assert level("TDSPHC", "TDS -> P; P -> H; TS -> C") == 1  # the ladder
# the tasks of the lab have these answers
assert len(ks("ABC", "A -> B; B -> C; C -> A")) == 3 and level("ABC", "A -> B; B -> C") == 2 and lost(["CB", "AC"], "ABC", "AB -> C; C -> B")
print("chapter 8: figures and open examples agree with the definitions")
