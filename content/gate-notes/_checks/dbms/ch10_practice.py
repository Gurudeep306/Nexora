"""The answers of chapter 10's own practice questions, worked out from the words of each question."""
import math

from _lib_storage import lay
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

all_answered(P)
