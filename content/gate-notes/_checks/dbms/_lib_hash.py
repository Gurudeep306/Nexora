"""Extendible and linear hashing from their definitions, apart from client/src/motion/database/rules/hash.ts: the extendible table is found by
splitting groups of keys on ever more bits, the linear one by keeping the rule "h_i, or h_i+1 before the split pointer".
tests/database-storage.test.js runs `python3 _lib_hash.py --json` and compares."""
import json
import sys


def bits(v, n):
    return "".join(str(v >> i & 1) for i in reversed(range(n)))


def extendible(keys, size, start=1):
    """{ending in bits: keys} and the global depth, whatever the order of the inserts: a group is split while it is too large.
    Only good for keys that are inserted and never deleted."""
    def part(group, n):
        if n >= start and len(group) <= size:
            return {n: [(group[0] if group else None, sorted(group))]}
        out = {}
        for bit in (0, 1):
            for d, gs in part([k for k in group if (k >> n & 1) == bit], n + 1).items():
                out.setdefault(d, []).extend(gs)
        return out
    all_ = part(list(keys), 0)
    return max(all_), sorted(g for gs in all_.values() for _, g in gs if g)


class Linear:
    def __init__(self, first, size):
        self.first, self.size, self.keys, self.count = first, size, [], first

    def place(self):
        """The buckets for the present number of them: `count` alone fixes level and split pointer."""
        n = self.first
        while 2 * n <= self.count:
            n *= 2
        out = [[] for _ in range(self.count)]
        for k in self.keys:
            b = k % (2 * n)
            out[b if b < self.count else k % n].append(k)
        return out, self.count - n

    def add(self, k):
        buckets, _ = self.place()
        n = self.first
        while 2 * n <= self.count:
            n *= 2
        b = k % (2 * n)
        mine = buckets[b if b < self.count else k % n]
        over = len(mine) >= self.size and len(mine) % self.size == 0
        self.keys.append(k)
        if over:
            self.count += 1
        return over


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        depth, groups = extendible(c["keys"], c["size"])
        lin = Linear(c["first"], c["size"])
        for k in c["keys"]:
            lin.add(k)
        buckets, nxt = lin.place()
        out.append({"depth": depth, "groups": groups, "linear": [sorted(b) for b in buckets], "next": nxt})
    print(json.dumps(out))
