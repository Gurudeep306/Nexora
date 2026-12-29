"""Extendible hashing from its definition, apart from client/src/motion/database/rules/hash.ts: the extendible table is found by
splitting groups of keys on ever more bits.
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


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        depth, groups = extendible(c["keys"], c["size"])
        out.append({"depth": depth, "groups": groups})
    print(json.dumps(out))
