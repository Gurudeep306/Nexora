"""The answers of chapter 7's own practice questions, worked out from the words of each question."""
from _lib_fd import as_fds, follows, keys, plus, superkeys
from _practice import BANK, all_answered, answer, choices

# ── closure ─────────────────────────────────────────────────────────────────
answer("nx-dbms-07-04-q01", len(plus("BG", "ABCDEG", "AB -> C; C -> D; DE -> G; G -> A")))

F = "K -> L; LM -> N; N -> K"
answer("nx-dbms-07-04-q02", choices(A=follows("KM", "N", "KLMN", F), B=follows("MN", "L", "KLMN", F), C=follows("K", "N", "KLMN", F), D=follows("N", "L", "KLMN", F)))

F = as_fds("A -> B; B -> C; A -> C; C -> D")
spare = [letter for i, letter in enumerate("ABCD") if follows(*F[i], "ABCD", F[:i] + F[i + 1:])]
assert len(spare) == 1
answer("nx-dbms-07-04-q03", spare[0])

F = "VW -> X; X -> Y; Y -> V"
sets = {o["l"]: set(o["t"].strip("$")) for o in BANK["nx-dbms-07-04-q04"]["options"]}
good = [o for o, s in sets.items() if s in keys("VWXYZ", F)]
assert good == ["B"] and sets["D"] in superkeys("VWXYZ", F)
answer("nx-dbms-07-04-q04", good[0])

F = "A -> B; B -> A; AC -> D"
ks, sup = keys("ABCD", F), superkeys("ABCD", F)
answer("nx-dbms-07-04-q05", choices(A=set("BC") in ks, B=set("A") in sup, C=set("ABC") in sup and set("ABC") not in ks, D=all("C" in k for k in ks)))

# B book, C copy, M member, D day, U due, T city
ks = keys("BCMDUT", "C -> B; M -> T; CD -> M; D -> U")
assert ks == [set("CD")]
answer("nx-dbms-07-04-q06", len(ks[0]))

all_answered("nx-dbms-07-")
