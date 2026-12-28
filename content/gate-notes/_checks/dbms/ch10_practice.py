"""The answers of chapter 10's own practice questions, worked out from the words of each question."""
import math

from _lib_storage import lay, worst_halvings
from _practice import all_answered, answer, choices, near

P = "nx-dbms-10-"
# ── index-kinds ─────────────────────────────────────────────────────────────
answer(P + "01-q01", "A")
answer(P + "01-q02", 600 - math.ceil(600 / 40))
answer(P + "01-q03", choices(A=True, B=False, C=True, D=False))
answer(P + "01-q04", "C")
towns = {1: ("Pune", 7, 30), 2: ("Agra", 9, 10), 3: ("Kochi", 4, 20), 4: ("Delhi", 2, 40)}
fits = [c for c in range(3) if (col := [towns[i][c] for i in (4, 3, 1, 2)]) == sorted(col)]
assert len(fits) == 1
answer(P + "01-q05", "ABC"[fits[0]])
people = {1: (1, "Zoya"), 2: (3, "Omar"), 3: (2, "Asha"), 4: (1, "Kiran")}
answer(P + "01-q06", {"1432": "A", "4132": "B", "3421": "C", "4123": "D"}["".join(map(str, sorted(people, key=people.get)))])

# ── index-sizes ─────────────────────────────────────────────────────────────
def stack(entries, fan):
    out = [math.ceil(entries / fan)]
    while out[-1] > 1:
        out.append(math.ceil(out[-1] / fan))
    return out


answer(P + "02-q01", stack(80_000, 2048 // 32)[0])
answer(P + "02-q02", sum(stack(9000, 50)))
first = lambda key=12, block=1200, record=100, dense=False: stack(100_000 if dense else lay(100_000, record, block), block // (key + 8))[0]
assert 1200 // 100 == 12
answer(P + "02-q03", choices(A=first(key=6) < first(), B=first(block=2400) < first(), C=first(record=60) < first(), D=first(dense=True) < first()))
answer(P + "02-q04", worst_halvings(stack(lay(40_000, 250, 1000), 1000 // 20)[0]) + 1)
answer(P + "02-q05", {3: "A", 4: "B", 7: "C", 21: "D"}[len(stack(10**6, 100)) + 1])

all_answered(P)
