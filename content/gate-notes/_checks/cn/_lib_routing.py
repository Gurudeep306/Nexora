"""Routing worked out a second way, for the proofs: all-pairs costs by Floyd-Warshall, distance vectors from the
min-plus product, flooding by walking the copies. client/src/motion/network/rules/routing.ts does the same for the
figures; tests/network-routing.test.js compares the two."""
import itertools
import json
import pathlib

INF = float("inf")
ROOT = pathlib.Path(__file__).resolve().parents[4]
_bank = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}


def key(qid):
    """The key of the bank as a set of letters, or the number of a NAT."""
    a = _bank[qid]["answer"]
    if _bank[qid]["type"] == "NAT":
        return float(str(a["min"] if isinstance(a, dict) else a).split(" to ")[0])
    return set("".join(a).replace(",", " ").replace(";", " ").replace(" ", ""))


class Net:
    """Net("A B 4, B C 1"): undirected links with their costs."""

    def __init__(self, text):
        self.cost = {}
        for part in text.replace("\n", ",").split(","):
            if part.strip():
                a, b, *w = part.split()
                self.cost[frozenset((a, b))] = int(w[0]) if w else 1
        self.nodes = sorted(set().union(*self.cost))

    def c(self, a, b):
        return 0 if a == b else self.cost.get(frozenset((a, b)), INF)

    def adj(self, a):
        return [b for b in self.nodes if b != a and self.c(a, b) < INF]

    def but(self, a, b, w=None):
        """The same network with one link at another cost, or gone."""
        n = Net.__new__(Net)
        n.nodes, n.cost = self.nodes, {k: v for k, v in self.cost.items() if k != frozenset((a, b))}
        if w is not None:
            n.cost[frozenset((a, b))] = w
        return n

    def dist(self):
        d = {(a, b): self.c(a, b) for a in self.nodes for b in self.nodes}
        for k, a, b in itertools.product(self.nodes, repeat=3):
            d[a, b] = min(d[a, b], d[a, k] + d[k, b])
        return d

    def unused(self):
        """Links on no shortest path between any pair (every pair is tried)."""
        d = self.dist()
        used = {l for l, w in self.cost.items() for a, b in [tuple(l)] for s in self.nodes for t in self.nodes if s != t
                and (d[s, a] + w + d[b, t] == d[s, t] or d[s, b] + w + d[a, t] == d[s, t])}
        return set(self.cost) - used

    def first(self):
        """Vectors when every router knows only its own links."""
        return {r: {d: self.c(r, d) for d in self.nodes} for r in self.nodes}

    def round(self, v, limit=INF):
        """All routers exchange vectors and take the minimum over their neighbours."""
        cut = lambda x: INF if x >= limit else x
        return {r: {d: 0 if d == r else cut(min((self.c(r, n) + v[n][d] for n in self.adj(r)), default=INF)) for d in self.nodes} for r in self.nodes}

    def flood(self, start, once=True, ttl=None):
        """Copies sent per hop."""
        have, at, out = {start}, [(start, None)], []
        while at and (ttl is None or len(out) < ttl):
            sent = [(a, b) for a, came in at for b in self.adj(a) if b != came]
            if not sent:
                break
            at = []
            for a, b in sent:
                if b not in have or not once:
                    at.append((b, a))
                have.add(b)
            out.append(len(sent))
        return out

    def hop(self, a, t):
        """Next hops of a towards t that lie on a cheapest way."""
        d = self.dist()
        return {n for n in self.adj(a) if self.c(a, n) + d[n, t] == d[a, t] < INF}


def walk(table, start, to, links):
    """The routers a packet meets when it follows next hops for at most so many links."""
    path = [start]
    while path[-1] != to and len(path) <= links:
        path.append(table[path[-1]])
    return path


def broken(g, a, b, to, rounds, cost=None, rule="none", limit=INF):
    """The costs and next hops to one destination after the link a-b breaks (or gets a new cost): its two ends at once
    take the best offer they remember, then everybody exchanges vectors in rounds. rule: none or split."""
    d, h = g.dist(), g.but(a, b, cost)
    old = {r: (d[r, to], None if r == to else min(g.hop(r, to))) for r in g.nodes}

    def new(r, v):
        said = lambda x: INF if rule == "split" and v[x][1] == r else v[x][0]
        c, n = (0, None) if r == to else min(((h.c(r, x) + said(x), x) for x in h.adj(r)), default=(INF, None))
        return (INF, None) if c >= limit else (c, n)

    v = {r: new(r, old) if r in (a, b) else old[r] for r in g.nodes}
    out = [v]
    for _ in range(rounds):
        v = {r: new(r, v) for r in g.nodes}
        out.append(v)
    return out


def practice(qid):
    """One of our own questions, by the end of its id ("04-q02")."""
    return next(q for q in json.loads((ROOT / "content/gate-notes/cn/08-routing/practice.json").read_text()) if q["id"] == "nx-cn-08-" + qid)
