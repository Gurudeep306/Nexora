"""Chapter 16, 16-04: check bits and RAID, worked out a second time, with other methods than client/src/motion/computer/beyond/rules/safe.ts."""
from itertools import combinations
from math import isclose

from _practice import all_answered, answer, choices


# Check bits: the code is the set of all words in which every check is even. The nearest one is looked for.
def even(word, places):
    return sum(word >> p & 1 for p in places) % 2 == 0


GROUPS = [range(13)] + [[p for p in range(13) if p & k] for k in (1, 2, 4, 8)]
CODE = {w for w in range(1 << 13) if all(even(w, g) for g in GROUPS)}
assert len(CODE) == 256
away = min(bin(a ^ b).count("1") for a, b in combinations(sorted(CODE), 2))
assert away == 4  # one wrong bit has one nearest word, two wrong bits have none

need = lambda m: next(r for r in range(1, 20) if 2**r >= m + r + 1)
assert need(64) == 7 and need(64) + 1 == 8 and need(8) + 1 == 5 and 2**6 < 64 + 6 + 1
assert isclose(8 / 64, 1 / 8)
assert 2**14 == 16_384
assert 10_000 * 1.2 / 100 / 12 == 10


def spelled(red):
    """The only place whose flip turns exactly these checks red."""
    places = [p for p in range(13) if [k for k in (1, 2, 4, 8) if p & k] == red]
    assert len(places) == 1
    return places[0]


answer("nx-coa-16-04-q01", "A")
answer("nx-coa-16-04-q02", spelled([1, 8]))


# RAID: the missing piece is looked for, not worked out.
def missing(others, total, bits=4):
    fits = [x for x in range(2**bits) if all((sum(v >> b & 1 for v in [*others, x]) - (total >> b & 1)) % 2 == 0 for b in range(bits))]
    assert len(fits) == 1
    return fits[0]


assert missing([0b1011, 0b0110], 0b0111) == 0b1010
answer("nx-coa-16-04-q03", missing([0b1011, 0b0110], 0b1100))
room = {0: lambda n: n, 1: lambda n: n / 2, 5: lambda n: n - 1, 6: lambda n: n - 2}
assert [room[k](4) for k in (0, 1, 5, 6)] == [4, 2, 3, 2]
assert room[5](8) * 10 == 70 and room[6](8) * 10 == 60
answer("nx-coa-16-04-q04", room[6](6) * 4)
# Pairs that RAID 1 survives: those of different twins.
assert sum(a // 2 != b // 2 for a, b in combinations(range(4), 2)) == 4
lost = 0.012
answer("nx-coa-16-04-q05", choices(A=1 - (1 - lost) ** 4 < lost, B=2 * 2 == 4, C=True, D=False))
all_answered("nx-coa-16-04-")
print("ch16 faults OK")
