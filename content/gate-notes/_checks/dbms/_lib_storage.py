"""Files, blocks and the buffer by brute force, apart from client/src/motion/database/rules/storage.ts: records are laid down byte by byte, a
buffer is a plain list in the order of use. tests/database-storage.test.js runs `python3 _lib_storage.py --json` and compares."""
import json
import sys


def lay(n, record, block, spanned=False):
    """Blocks used when n records are laid down one after another."""
    used, free = 1, block
    for _ in range(n):
        if spanned:
            left = record
            while left > free:
                left -= free
                used, free = used + 1, block
            free -= left
        else:
            if record > free:
                used, free = used + 1, block
            free -= record
    return used


def index_levels(entries, entry, block):
    """Blocks of each level of an index over `entries` things, the lowest level first."""
    out = [lay(entries, entry, block)]
    while out[-1] > 1:
        out.append(lay(out[-1], entry, block))
    return out


def worst_halvings(n):
    """Looks at the middle of n blocks until at most one place is left, in the worst case (the exam's ⌈log₂ n⌉)."""
    steps, reach = 0, 1
    while reach < n:
        reach, steps = reach * 2, steps + 1
    return steps


def faults(pages, frames, policy):
    """Pages read from disk. LRU and MRU: a list in the order of the last use. FIFO: in the order of arrival."""
    here, reads = [], 0
    for p in pages:
        if p in here:
            if policy != "FIFO":
                here.remove(p)
                here.append(p)
            continue
        reads += 1
        if len(here) == frames:
            here.pop(-1 if policy == "MRU" else 0)
        here.append(p)
    return reads


def clock(pages, frames):
    slots, bit, hand, reads = [], [], 0, 0
    for p in pages:
        if p in slots:
            bit[slots.index(p)] = 1
            continue
        reads += 1
        if len(slots) < frames:
            slots.append(p)
            bit.append(1)
            continue
        while bit[hand]:
            bit[hand] = 0
            hand = (hand + 1) % frames
        slots[hand], bit[hand] = p, 1
        hand = (hand + 1) % frames
    return reads


def pool(requests, frames):
    """LRU with pins and changes: requests are "read A", "change A", "pin A", "free A". Returns (reads, writes, requests that had to wait)."""
    order, dirty, pins = [], set(), {}
    reads = writes = waits = 0
    for what, p in (r.split() for r in requests):
        if what == "free":
            pins[p] -= 1
            continue
        if p in order:
            order.remove(p)
        else:
            if len(order) == frames:
                free = [q for q in order if not pins.get(q)]
                if not free:
                    waits += 1
                    continue
                order.remove(free[0])
                writes += free[0] in dirty
                dirty.discard(free[0])
            reads += 1
        order.append(p)
        if what == "change":
            dirty.add(p)
        if what == "pin":
            pins[p] = pins.get(p, 0) + 1
    return reads, writes, waits


class Page:
    """A slotted page kept as a real list of bytes: every byte says whose it is."""

    def __init__(self, size, head, slot):
        self.bytes, self.head, self.slot, self.slots = [None] * size, head, slot, []

    def middle(self):
        """Free bytes between the slots and the first record."""
        n, i = 0, self.head + self.slot * len(self.slots)
        while i < len(self.bytes) and self.bytes[i] is None:
            n, i = n + 1, i + 1
        return n

    def add(self, name, size):
        old = self.slots.index(None) if None in self.slots else len(self.slots)
        if self.middle() < size + (self.slot if old == len(self.slots) else 0):
            return None
        end = self.head + self.slot * len(self.slots) + self.middle()
        self.bytes[end - size:end] = [name] * size
        self.slots[old:old + 1] = [name]
        return old

    def drop(self, slot):
        self.bytes = [None if b == self.slots[slot] else b for b in self.bytes]
        self.slots[slot] = None

    def press(self):
        used = [b for b in self.bytes if b is not None]
        self.bytes = [None] * (len(self.bytes) - len(used)) + used

    def begins(self, slot):
        return self.bytes.index(self.slots[slot])


def look(blocks, key):
    """Halving a sorted list of blocks: the numbers of the blocks that are read, from 1, and whether the key is there."""
    left, read = list(range(len(blocks))), []
    while left:
        m = left[(len(left) - 1) // 2]
        read.append(m + 1)
        if blocks[m][0] <= key <= blocks[m][-1]:
            return read, key in blocks[m]
        left = [b for b in left if (b < m if key < blocks[m][0] else b > m)]
    return read, False


def organised(keys, per, org):
    """The records dealt into blocks one at a time."""
    if org == "hash":
        out = [[] for _ in range(lay(len(keys), 1, per))]
        for k in keys:
            out[k % len(out)].append(k)
        return out
    out = [[]]
    for k in sorted(keys) if org == "sorted" else keys:
        if len(out[-1]) == per:
            out.append([])
        out[-1].append(k)
    return out


def visits(blocks, org, op, a, b):
    """The blocks that are read and the blocks that are written, as two sorted lists of different numbers from 0."""
    every, end = list(range(len(blocks))), len(blocks) - 1
    if op == "scan" or (org != "sorted" and op == "range"):
        return [every, []]
    if org == "hash":
        return [[a % len(blocks)], [a % len(blocks)] if op == "insert" else []]
    if org == "heap":
        if op == "insert":
            return [[end], [end]]
        read = []
        for i in every:
            read.append(i)
            if a in blocks[i]:
                break
        return [read, []]
    read = {i - 1 for i in look(blocks, a)[0]}
    if op == "find":
        return [sorted(read), []]
    if op == "range":
        i = 0
        while i <= end and max(blocks[i]) < a:
            i += 1
        while i <= end:
            read.add(i)
            if max(blocks[i]) >= b:
                break
            i += 1
        return [sorted(read), []]
    # Every block from the place of the new key to the end hands one record on.
    new = sorted([k for x in blocks for k in x] + [a])
    place = min(new.index(a) // len(blocks[0]), end)
    moved = list(range(place, end + 1))
    return [sorted(read | set(moved)), moved]


def int_bytes(digits, signed):
    big = int("9" * digits)
    for b in (1, 2, 4, 8):
        try:
            big.to_bytes(b, "big", signed=signed)
            return b
        except OverflowError:
            pass
    return None


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        if "org" in c:
            blocks = organised(c["keys"], c["per"], c["org"])
            out.append([blocks, visits(blocks, c["org"], c["op"], c["a"], c["b"])])
            continue
        if "digits" in c:
            out.append(int_bytes(c["digits"], c["signed"]))
            continue
        if "pages" in c:
            out.append([faults(c["pages"], c["frames"], p) for p in ("LRU", "FIFO", "MRU")] + [clock(c["pages"], c["frames"])])
        else:
            out.append([lay(c["n"], c["record"], c["block"]), lay(c["n"], c["record"], c["block"], True), index_levels(c["n"], c["record"], c["block"]), worst_halvings(c["n"])])
    print(json.dumps(out))
