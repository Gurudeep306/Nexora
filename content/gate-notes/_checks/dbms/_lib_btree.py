"""B-trees and B+ trees, written apart from client/src/motion/database/rules/btree.ts: a tree is a nested list [keys, child, child, …], every
insert and delete is one recursion that repairs on the way back, and sizes are found by filling a node until it bursts.
tests/database-storage.test.js runs `python3 _lib_btree.py --json` and compares.

    t = build([80, 50, 10], order=3)                      # a B+ tree; type="b" for a B-tree
    drawn(t)                                              # [[[80]], [[10, 50], [80]]], level by level
"""
import json
import math
import sys


class Tree:
    """order: the most children of an inner node. leaf: the most keys of a leaf. more: the half that gets the odd key.
    post: the signpost over a new leaf is its "first" key, or the "last" key of the leaf before it. heir: "next" or "previous"."""

    def __init__(self, order, leaf=None, type="b+", more="left", post="first", heir="next", lend=False):
        self.order, self.type, self.more, self.post, self.heir, self.lend = order, type, more, post, heir, lend
        self.leaf = order - 1 if leaf is None or type == "b" else leaf
        self.root = [[]]
        self.splits = {"leaf": 0, "inner": 0}

    def least(self, node):
        if len(node) == 1 and self.type == "b+":
            return -(-self.leaf // 2)
        return -(-self.order // 2) - 1

    def most(self, node):
        return self.leaf if len(node) == 1 else self.order - 1

    def child(self, keys, v):
        return sum(k < v if self.post == "last" else k <= v for k in keys)

    # ── insert ──────────────────────────────────────────────────────────────
    def add(self, v):
        up = self._add(self.root, v)
        if up:
            self.root = [[up[0]], self.root, up[1]]
        return self

    def _halve(self, node):
        """The key that goes up and the new node to the right."""
        keys, kids = node[0], node[1:]
        copies = not kids and self.type == "b+"
        self.splits["inner" if kids else "leaf"] += 1
        share = len(keys) if copies else len(keys) - 1
        left = share // 2 if self.more == "right" else share - share // 2
        a, b = keys[:left], keys[left:] if copies else keys[left + 1:]
        post = (a[-1] if self.post == "last" else b[0]) if copies else keys[left]
        node[:] = [a, *kids[:left + 1]]
        return post, [b, *kids[left + 1:]]

    def _add(self, node, v):
        if len(node) == 1:
            assert v not in node[0], f"{v} twice"
            node[0] = sorted(node[0] + [v])
        else:
            i = self.child(node[0], v)
            below = node[i + 1]
            if self.lend and len(below) == 1 and len(below[0]) == self.leaf and i and len(node[i][0]) < self.leaf:
                all_ = sorted(below[0] + [v])
                node[i][0].append(all_[0])
                below[0] = all_[1:]
                node[0][i - 1] = all_[1]
                return None
            up = self._add(below, v)
            if up:
                node[0].insert(i, up[0])
                node.insert(i + 2, up[1])
        return self._halve(node) if len(node[0]) > self.most(node) else None

    # ── delete ──────────────────────────────────────────────────────────────
    def drop(self, v):
        self._drop(self.root, v)
        if len(self.root) == 2:
            self.root = self.root[1]
        return self

    def _drop(self, node, v):
        if len(node) == 1:
            node[0].remove(v)
            return
        if self.type == "b" and v in node[0]:
            i = node[0].index(v)
            j = i if self.heir == "previous" else i + 1
            end = node[j + 1]
            while len(end) > 1:
                end = end[-1 if self.heir == "previous" else 1]
            heir = end[0][-1 if self.heir == "previous" else 0]
            self._drop(node[j + 1], heir)
            node[0][i] = heir
        else:
            j = self.child(node[0], v)
            self._drop(node[j + 1], v)
        self._mend(node, j)

    def _mend(self, node, j):
        keys, kids = node[0], node[1:]
        low = kids[j]
        if len(low[0]) >= self.least(low):
            return
        copies = len(low) == 1 and self.type == "b+"
        for i, end in ((j - 1, -1), (j + 1, 0)):  # the left neighbour first
            if 0 <= i < len(kids) and len(kids[i][0]) > self.least(kids[i]):
                a, b = (kids[i], low) if end else (low, kids[i])
                k = min(i, j)
                every = a[0] + ([] if copies else [keys[k]]) + b[0]
                below = a[1:] + b[1:]
                n = len(a[0]) + (-1 if end else 1)
                a[:], b[:] = [every[:n], *below[:n + 1]], [every[n if copies else n + 1:], *below[n + 1:]]
                keys[k] = (a[0][-1] if self.post == "last" else b[0][0]) if copies else every[n]
                return
        k = max(j - 1, 0)
        a, b = kids[k], kids[k + 1]
        a[:] = [a[0] + ([] if copies else [keys[k]]) + b[0], *a[1:], *b[1:]]
        del keys[k], node[k + 2]


class Counted(Tree):
    """The same tree, but it notes every node it looks into: what the lab calls read and written blocks."""

    def cost(self, what, v):
        def nodes(n):
            return [n] + [x for c in n[1:] for x in nodes(c)]
        def bytes_():
            """What stands in each block: keys, pointers to children, and in a leaf of a B+ tree the pointer to the next leaf."""
            every = nodes(self.root)
            leaves = [id(n) for n in every if len(n) == 1] if self.type == "b+" else []
            behind = dict(zip(leaves, leaves[1:]))
            return {id(n): (n, [list(n[0]), [id(c) for c in n[1:]], behind.get(id(n))]) for n in every}
        self.seen = {}
        old = bytes_()
        if what == "find":
            self._find(self.root, v)
        else:
            (self.add if what == "insert" else self.drop)(v)
        written = sum(i not in old or old[i][1] != what_[1] for i, what_ in bytes_().items())
        # A node that was made just now was never read.
        return [sum(i in old for i in self.seen), written]

    def look(self, n):
        self.seen[id(n)] = n

    def _find(self, n, v):
        self.look(n)
        if len(n) > 1 and not (self.type == "b" and v in n[0]):
            self._find(n[self.child(n[0], v) + 1], v)

    def _add(self, n, v):
        self.look(n)
        return super()._add(n, v)

    def _drop(self, n, v):
        self.look(n)
        return super()._drop(n, v)

    def _mend(self, n, j):
        kids = n[1:]
        if len(kids[j][0]) < self.least(kids[j]):
            for i in (j - 1, j + 1):  # stop asking at the first neighbour that can give
                if 0 <= i < len(kids):
                    self.look(kids[i])
                    if len(kids[i][0]) > self.least(kids[i]):
                        break
        super()._mend(n, j)


def build(keys, order=None, **how):
    t = Tree(order, **how)
    for k in keys:
        t.add(k)
    return t


def drawn(t):
    """Its nodes level by level."""
    out, row = [], [t.root if isinstance(t, Tree) else t]
    while row:
        out.append([n[0] for n in row])
        row = [c for n in row for c in n[1:]]
    return out


def sound(t):
    """The definition: sorted, inside the range of its place, neither too full nor too empty, all leaves on one level."""
    depths = set()

    def go(n, lo, hi, d):
        keys, kids = n[0], n[1:]
        assert keys == sorted(set(keys)) and len(keys) <= t.most(n) and (n is t.root or len(keys) >= t.least(n)), n
        assert all((lo < k if t.type == "b" or t.post == "last" else lo <= k) and (k <= hi if t.post == "last" else k < hi) for k in keys), (n, lo, hi)
        if not kids:
            depths.add(d)
            return
        assert len(kids) == len(keys) + 1
        for c, a, b in zip(kids, [lo, *keys], [*keys, hi]):
            go(c, a, b, d + 1)
    go(t.root, -math.inf, math.inf, 1)
    assert len(depths) == 1
    return True


# ── how much fits: fill the node until the next piece bursts it ─────────────
def fill(block, one, more):
    """The most pieces: the first takes `one` bytes, each further one `more`."""
    n, used = 0, 0
    while used + (more if n else one) <= block:
        used += more if n else one
        n += 1
    return n


def inner_order(block, key, ptr):
    """Children of an inner node: a pointer, then again and again a key and a pointer."""
    return fill(block, ptr, key + ptr)


def btree_order(block, key, ptr, rec):
    return fill(block, ptr, key + rec + ptr)


def leaf_order(block, key, ptr, rec):
    return fill(block - ptr, key + rec, key + rec)


def tower(records, leaf, fan):
    """Nodes on every level, the leaves first, by dealing records and nodes out one after another."""
    out, n, per = [], records, leaf
    while True:
        n = n // per + (n % per > 0)
        out.append(n)
        per = fan
        if n == 1:
            return out


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        if "ops" in c:
            t = Counted(c["order"], type=c["type"])
            out.append([t.cost(what, v) for what, v in c["ops"]])
            continue
        if "records" in c:
            out.append(tower(c["records"], c["leaf"], c["fan"]))
            continue
        if "block" in c:
            out.append([inner_order(c["block"], c["key"], c["ptr"]), leaf_order(c["block"], c["key"], c["ptr"], c["rec"]), btree_order(c["block"], c["key"], c["ptr"], c["rec"])])
            continue
        t = build(c["add"], **c["how"])
        first = json.loads(json.dumps(drawn(t)))
        for k in c["drop"]:
            t.drop(k)
            sound(t)
        out.append({"first": first, "splits": t.splits, "last": drawn(t)})
    print(json.dumps(out))
