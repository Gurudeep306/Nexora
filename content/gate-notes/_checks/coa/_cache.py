"""The second cache engine of the course: a plain simulator, written apart from computer/rules/cache.ts.

Run as a program it reads cases (JSON) and answers them, for tests/computer-cache.test.js.
"""
import json
import math
import sys
from collections import OrderedDict


class Cache:
    """sets x ways. policy lru, fifo or opt (opt needs the whole list). Counts what crosses the bus."""

    def __init__(self, sets, ways, policy="lru", write="back", allocate=None):
        self.sets, self.ways, self.policy, self.write = sets, ways, policy, write
        self.allocate = write == "back" if allocate is None else allocate
        self.content = [OrderedDict() for _ in range(sets)]  # block -> dirty, the next to go first (lru, fifo)
        self.fetched = self.back = self.words = 0

    def victim(self, here, future):
        if self.policy != "opt":
            return next(iter(here))
        far = {b: future.index(b) if b in future else math.inf for b in here}
        return max(here, key=lambda b: far[b])  # the oldest among equals: max keeps the first

    def use(self, block, kind="R", future=()):
        """True for a hit; .gone is what had to leave, as (block, dirty)."""
        here, self.gone = self.content[block % self.sets], None
        hit = block in here
        if hit:
            if self.policy == "lru":
                here.move_to_end(block)
        elif kind == "R" or self.allocate:
            if len(here) == self.ways:
                b = self.victim(here, list(future))
                self.gone = (b, here.pop(b))
                self.back += self.gone[1]
            here[block] = False
            self.fetched += 1
        if kind == "W":
            if self.write == "through" or block not in here:
                self.words += 1
            else:
                here[block] = True
        return hit

    def run(self, blocks):
        """Hit or miss for a list of reads."""
        return [self.use(b, "R", blocks[i + 1:] if self.policy == "opt" else ()) for i, b in enumerate(blocks)]

    def held(self):
        return sorted(b for s in self.content for b in s)


def misses(blocks, sets, ways, policy="lru"):
    return Cache(sets, ways, policy).run(blocks).count(False)


def kinds(blocks, sets, ways):
    """hit, first, capacity or conflict for each access."""
    real, free, seen, out = Cache(sets, ways).run(blocks), Cache(1, sets * ways).run(blocks), set(), []
    for b, r, f in zip(blocks, real, free):
        out.append("hit" if r else "first" if b not in seen else "conflict" if f else "capacity")
        seen.add(b)
    return out


def fields(bits, size, block, ways=1):
    """(tag, index, offset) in bits; sizes in units of an address. Counted by doubling, not by logarithms."""
    def width(n):
        w = 0
        while 2 ** w < n:
            w += 1
        assert 2 ** w == n, n
        return w
    index, offset = width(size // block // ways), width(block)
    return bits - index - offset, index, offset


def split(addr, sets, block):
    """(tag, set, offset)."""
    return addr // block // sets, addr // block % sets, addr % block


def loop(rows, cols, size, by="rows", start=0):
    """Byte addresses of a[r][c] in the order of the loop, `size` bytes each, stored row by row."""
    order = [(r, c) for r in range(rows) for c in range(cols)] if by == "rows" else [(r, c) for c in range(cols) for r in range(rows)]
    return [start + (r * cols + c) * size for r, c in order]


def two(blocks, a, b, inclusive):
    """Two levels with LRU; a, b are (sets, ways). Yields (found, L1, L2, forced out)."""
    one, big = Cache(*a), Cache(*b)
    for x in blocks:
        forced = None
        if one.use(x):
            yield "L1", one.held(), big.held(), forced
            continue
        # undo nothing: L1 has made room already; if L2 pushes a block out, L1 must drop it as well
        found = "L2" if big.use(x) else "memory"
        if inclusive and big.gone:
            y = big.gone[0]
            s = one.content[y % one.sets]
            was_out = one.gone and one.gone[0] == y
            if y in s or was_out:
                forced = y
                s.pop(y, None)
                if one.gone and not was_out and y % one.sets == x % one.sets:
                    # the place of y would have been free: what L1 threw out for x can stay
                    s[one.gone[0]] = one.gone[1]
                    s.move_to_end(one.gone[0], last=False)
        yield found, one.held(), big.held(), forced


if __name__ == "__main__":
    out = []
    for c in json.load(sys.stdin):
        k = Cache(c["sets"], c["ways"], c["policy"], c["write"], c["allocate"])
        ops = c["ops"]
        steps = []
        for i, (kind, b) in enumerate(ops):
            hit = k.use(b, kind, [x for _, x in ops[i + 1:]])
            steps.append([hit, k.held(), k.gone[0] if k.gone else None])
        blocks = [b for _, b in ops]
        out.append({"steps": steps, "bus": [k.fetched, k.back, k.words], "kinds": kinds(blocks, c["sets"], c["ways"]),
                    "two": {str(i): list(two(blocks, (c["sets"], c["ways"]), (c["sets"] * 2, c["ways"]), i)) for i in (True, False)}})
    print(json.dumps(out))
