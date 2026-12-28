"""Chapter 16: every number of the lessons on memory chips, on moving numbers and on flash, with a second engine for the runs."""
from collections import OrderedDict
from math import isclose

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)


# 16-01. Reads in banks. Counted by the clock of the banks and of the wires, not as a list of commands.
def bank_time(jobs, close=20, open_=20, read=20, burst=5):
    ready, lying, wires = {}, {}, 0
    for row, bank in jobs:
        t = ready.get(bank, 0)
        if lying.get(bank) != row:
            t += open_ + (close if bank in lying else 0)
        lying[bank] = row
        wires = max(t + read - burst, wires) + burst
        ready[bank] = wires
    return max(ready.values())


one = lambda *rows: bank_time([(r, 0) for r in rows])
assert one(2) == 40 and one(2, 2) == 60 and one(2, 3) == 40 + 60
assert one(*[2] * 8) == 180 and one(*range(8)) == 460 and one(*[1, 5] * 4) == 460
assert one(3, 3, 7, 3) == 180 and one(3, 3, 3, 7) == 140
assert [bank_time([(i // n, i % n) for i in range(8)]) for n in (1, 2, 4, 8)] == [460, 225, 115, 75]
assert 8 * 4 == 32
left = lambda ms, half=96: 0.5 ** (ms / half)
assert left(32) > 0.5 and left(64) > 0.5 and left(128) < 0.5
gbs = lambda wires, speed: wires * speed / 8
assert near(gbs(64, 5.6), 44.8) and near(gbs(128, 9.6), 153.6) and gbs(2048, 8) == 2048 and round(2048 / 44.8) == 46
assert 8 * 2 == 16 and near(5 / 16_000, 0.001 / 3, 0.1)
answer("nx-coa-16-01-q01", "B")
answer("nx-coa-16-01-q02", one(1, 2, 2, 1))
answer("nx-coa-16-01-q03", one(4, 9, 4, 9, 4, 9) - one(4, 4, 4, 9, 9, 9))
answer("nx-coa-16-01-q04", "B")
answer("nx-coa-16-01-q05", round(gbs(1024, 6.4)))
all_answered("nx-coa-16-01-")

# 16-02. What travels.
ADD, CACHE, MAIN = 0.1, 5, 640
assert near(CACHE / ADD, 50) and near(MAIN / ADD, 6400)


def lines(n, order, line=8, room=8):
    """Lines fetched for one walk over an n × n matrix; the cache forgets what was not used for longest."""
    cells = {"rows": lambda k: divmod(k, n), "columns": lambda k: divmod(k, n)[::-1]}
    if order == "tiles":
        walk = [(r + i, c + j) for r in range(0, n, 8) for c in range(0, n, 8) for j in range(8) for i in range(8)]
    else:
        walk = [cells[order](k) for k in range(n * n)]
    assert len(set(walk)) == n * n
    cache, count = OrderedDict(), 0
    for r, c in walk:
        at = (r * n + c) // line
        if at in cache:
            cache.move_to_end(at)
        else:
            count += 1
            cache[at] = True
            if len(cache) > room:
                cache.popitem(last=False)
    return count


assert [lines(16, o) for o in ("rows", "columns", "tiles")] == [32, 256, 32]
assert [lines(32, o) for o in ("rows", "columns", "tiles")] == [128, 1024, 128]
energy = lambda n, order: n * n * (ADD + CACHE) + lines(n, order) * 8 * MAIN
assert near(energy(16, "columns") / energy(16, "rows"), 8, 0.02)
total = 1000 * ADD + 1000 * CACHE + 20 * MAIN
assert near(total, 17_900) and near(20 * MAIN / total, 0.72) and 1000 * ADD / total < 0.01
answer("nx-coa-16-02-q01", "B")
answer("nx-coa-16-02-q02", round(3 * CACHE / ADD))
answer("nx-coa-16-02-q03", lines(64, "rows"))
answer("nx-coa-16-02-q04", lines(64, "columns") / lines(64, "rows"))
answer("nx-coa-16-02-q05", "B")
all_answered("nx-coa-16-02-")

# 16-03. Flash. The run of the lab itself is held by tests/computer-beyond.test.js.
assert 1200 * 4 / 3 == 1600 and 2**4 == 16 and [2**b for b in (1, 3, 4)] == [2, 8, 16]
assert near((160 + 64) / 160, 1.4)
days = lambda size, times, daily, more: size * times / (daily * more)
assert days(1000, 2000, 50, 2) == 20_000 and round(20_000 / 365) == 55


def pages_for_new(block, needed, new=48 * 100):
    """Writes `new` pages into blocks that each still hold `needed` pages in use, one page at a time."""
    written, room = 0, 0
    for _ in range(new):
        if not room:
            written += needed
            room = block - needed
        written += 1
        room -= 1
    return written / new


answer("nx-coa-16-03-q01", "B")
answer("nx-coa-16-03-q02", 2**5)
answer("nx-coa-16-03-q03", round(pages_for_new(64, 16), 2))
answer("nx-coa-16-03-q04", days(500, 1000, 200, 2.5))
answer("nx-coa-16-03-q05", choices(A=True, B=160 + 64 < 160, C=pages_for_new(64, 60) > pages_for_new(64, 16), D=False))
all_answered("nx-coa-16-03-")
