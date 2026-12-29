"""Chapter 15: every number of the lessons on GPUs, with a second engine for the runs of the labs and figures."""
from collections import deque
from math import floor, isclose

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)

# 15-01. Pixels.
hd = 1920 * 1080
assert hd == 2_073_600 and near(hd * 60, 124e6) and near(1e9 / (hd * 60), 8.04) and near(hd * 60 * 100, 12.4e9)
inside = lambda x, y, side: x > 0 and y > 0 and x + y < side
assert inside(2.5, 3.5, 8) and not inside(4.5, 4.5, 8)
answer("nx-coa-15-01-q01", 2000 * 1000 * 120 / 1e6)
answer("nx-coa-15-01-q02", "B")
answer("nx-coa-15-01-q03", sum(inside(x + 0.5, y + 0.5, 4) for x in range(8) for y in range(8)))


def nearest(first, *others):
    now = first
    for o in others:
        now = o if o[1] < now[1] else now
    return now


answer("nx-coa-15-01-q04", {("green", 9): "A", ("blue", 4): "B", ("red", 7): "C"}[nearest(("red", 7), ("green", 9), ("blue", 4))])
tree, wall = 400_000, 1_000_000
assert tree + wall == 1_400_000
answer("nx-coa-15-01-q05", choices(A=True, B=False, C=tree + wall != wall, D=True))
all_answered("nx-coa-15-01-")


# 15-02. Two queues, or one. Counted with piles, not with places.
def frame(corners, pixels, a, b=None):
    """Steps for one picture: a places for corners and b for pixels, or a places for everything (pixels first)."""
    c, p, n = 0, 0, 0
    while c < corners or p < pixels:
        ready = floor(pixels * c / corners) - p
        if b is None:
            q = min(a, ready)
            d = min(a - q, corners - c)
        else:
            q, d = min(b, ready), min(a, corners - c)
        c, p, n = c + d, p + q, n + 1
    return n


assert [frame(72, 40, 4, 12), frame(72, 40, 16)] == [19, 8]
assert all(frame(*f, 16) <= frame(*f, 4, 12) for f in ((28, 84), (72, 40), (4, 108)))
assert max(48 / 4, 48 / 12) == 12 and 96 / 16 == 6 and 8 / (8 + 24) == 1 / 4
answer("nx-coa-15-02-q01", "B")
answer("nx-coa-15-02-q02", max(80 // 8, 120 // 24))
answer("nx-coa-15-02-q03", (80 + 120) // 40)
answer("nx-coa-15-02-q04", "B")
answer("nx-coa-15-02-q05", "B")
all_answered("nx-coa-15-02-")


# 15-03. Warps in a ring: whoever had the lanes goes to the end, the first in the ring that is ready is next.
def busy(program, warps, wait):
    """Share of cycles with work, and all cycles. program: True for a load."""
    ring, work, clock, end = deque((0, 0) for _ in range(warps)), 0, 0, 0
    while ring:
        clock += 1
        ready = next((k for k, (_, since) in enumerate(ring) if since <= clock), None)
        if ready is None:
            continue
        ring.rotate(-ready)
        done, _ = ring.popleft()
        work += 1
        free = clock + 1 + (wait if program[done] else 0)
        end = max(end, free - 1)
        ring.append((done + 1, free))
        finished = [w for w in ring if w[0] < len(program)]
        if len(finished) < len(ring):
            ring = deque(finished)
    return work / end, end


CODE = [True, False, False, True, False, False]
assert [round(100 * busy(CODE, n, 12)[0]) for n in (1, 2, 4, 8)] == [20, 35, 57, 83] and busy(CODE, 4, 12)[1] == 42
assert (4 + 36) / 4 == 10 and 10 * 32 == 320
assert 170 * 128 == 21_760 and 8 * 2 * 8 == 128 and 21_760 / 128 == 170 and 21_760 / 8 == 2720 and 16 * 24 * 32 == 12_288
answer("nx-coa-15-03-q01", "B")
answer("nx-coa-15-03-q02", 60 * 4 * 32)
answer("nx-coa-15-03-q03", next(n for n in range(1, 99) if n * 5 >= 5 + 45))
answer("nx-coa-15-03-q04", 100 * 4 * 5 / (5 + 45))
answer("nx-coa-15-03-q05", "B")
all_answered("nx-coa-15-03-")

# 15-04. An if on a warp: the ways that somebody takes.
walked = lambda lanes, yes, no: (yes if any(lanes) else 0) + (no if not all(lanes) else 0)
every, same, one = [i % 2 == 0 for i in range(32)], [True] * 32, [i == 13 for i in range(32)]
assert [3 + walked(v, 4, 4) for v in (same, every, one)] == [7, 11, 11]
assert walked(one, 20, 5) == 25 and walked([False] * 32, 20, 5) == 5
data = [12, 81, 33, 95, 70, 8, 64, 27, 55, 19, 90, 41, 3, 77, 22, 68]
cost = lambda d: sum(3 + walked([v > 50 for v in d[k:k + 8]], 3, 3) for k in (0, 8))
assert cost(data) == 18 and cost(sorted(data)) == 12
assert near((31 * 10 + 100) / (100 * 32), 0.128) and sum([2, 3, 3, 2, 4, 3, 2, 10]) == 29
answer("nx-coa-15-04-q01", "B")
answer("nx-coa-15-04-q02", walked([i < 20 for i in range(32)], 12, 30))
answer("nx-coa-15-04-q03", 8 * walked(same, 12, 30) + 2 * walked(every, 12, 30))
rounds = [2, 2, 2, 2, 4, 4, 4, 20]
answer("nx-coa-15-04-q04", 100 * sum(rounds) / (max(rounds) * len(rounds)))
answer("nx-coa-15-04-q05", "B")
all_answered("nx-coa-15-04-")

# 15-05. Neurons and grids: when the last product of each result is made, cell by cell.
fit = lambda x, w: sum(a * b for a, b in zip(x, w))
assert fit([1, 0, 1, 1], [2, 5, -1, 3]) == 4
SHAPE = {k: [int(c) for c in v] for k, v in {"X": "101010101", "+": "010111010", "O": "111101111"}.items()}
score = lambda seen: [fit(SHAPE[seen], [1 if v else -1 for v in SHAPE[k]]) for k in "X+O"]
assert score("+") == [-3, 5, 3] and all("X+O"[score(s).index(max(score(s)))] == s and score(s).count(max(score(s))) == 1 for s in "X+O")


def ticks(rows, inside, cols):
    """Row k of X meets cell (i, j) in tick k + i + j + 1."""
    return max(k + i + j + 1 for k in range(rows) for i in range(inside) for j in range(cols))


assert ticks(1, 9, 3) == 11 and all(ticks(n, n, n) == 3 * n - 2 for n in (2, 4, 8, 16))
assert 256 * 256 == 65_536 and near(65_536 * 2 * 700e6, 92e12) and near(256 ** 3 / 766, 21_900)
answer("nx-coa-15-05-q01", "B")
answer("nx-coa-15-05-q02", fit([2, 0, 3, 1], [4, 7, -2, 5]))
answer("nx-coa-15-05-q03", 100 ** 3 / 1e6)
answer("nx-coa-15-05-q04", ticks(100, 100, 100))
answer("nx-coa-15-05-q05", choices(A=True, B=True, C=False, D=True))
all_answered("nx-coa-15-05-")

# 15-06. The way there and back.
assert isclose(1.2 / 60 * 1000 + 1, 21) and isclose(1 + 9 / 30, 1.3) and near(10 / 1.3, 7.7) and near(1792 / 63, 28.4)
way, work = 4e8 / 6.3e10 * 1e3, 1e8 * 1e4 / 1e14 * 1e3
assert round(4 * (2 * way + work)) == 91 and round(2 * way + 4 * work) == 53
answer("nx-coa-15-06-q01", "C")
answer("nx-coa-15-06-q02", 6 / 60 * 1000 + 20)
answer("nx-coa-15-06-q03", round(0.4 / (1 - 0.05 - 0.15), 6))
answer("nx-coa-15-06-q04", 5 + 15 / 15)
answer("nx-coa-15-06-q05", "B")
all_answered("nx-coa-15-06-")
