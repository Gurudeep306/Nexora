"""Second engine of the live figures of Deadlock (client/src/motion/system/rules/{grants,banker}.ts), asked through _system_vectors.py.
Graphs, claims, ages and tables are judged by what the notes were checked with (oslib_c4_01 to oslib_c4_03)."""
import oslib_c4_01 as graphs
import oslib_c4_02 as banker
import oslib_c4_03 as rules


def answer(c):
    return {"grants": grants, "bank": bank, "enough": enough}[c["kind"]](c)


class World:
    """Pieces are given out one by one: `has` is a list of (kind, process), `line` a list of (process, kind), the longest wait first."""

    def __init__(self, kinds, claims, rule):
        self.kinds, self.claims, self.rule = kinds, claims, rule
        self.has, self.line = [], []

    def free(self, k):
        return self.kinds[k] - sum(1 for r, _ in self.has if r == k)

    def may(self, p, k):
        if not self.free(k):
            return False
        if self.rule != "claims":
            return True
        owner = dict(self.has)
        g = rules.ClaimRAG({f"r{r}": (f"p{owner[r]}" if r in owner else None) for r in range(len(self.kinds))},
                           {f"p{q}": {f"r{r}" for r in rs} for q, rs in enumerate(self.claims)}, {f"p{p}": f"r{k}"})
        return g.grant_ok(f"p{p}", f"r{k}")

    def drop(self, p):
        self.has = [(r, q) for r, q in self.has if q != p]
        self.line = [(q, r) for q, r in self.line if q != p]

    def settle(self):
        while True:
            can = [w for w in self.line if self.may(*w)]
            if not can:
                return
            p, k = max(can) if self.rule == "wait-die" else min(can) if self.rule == "wound-wait" else can[0]
            self.line.remove((p, k))
            self.has.append((k, p))

    def ask(self, p, k):
        if self.may(p, k):
            self.has.append((k, p))
            return "gets"
        if self.free(k):
            self.line.append((p, k))
            return "held back"
        owner = min(q for r, q in self.has if r == k)
        said = rules.wait_die(p, owner) if self.rule == "wait-die" else rules.wound_wait(p, owner) if self.rule == "wound-wait" else "wait"
        if said == "die":
            self.drop(p)
            self.settle()
            return "dies"
        if said == "wound":
            self.drop(owner)
            self.has.append((k, p))
            self.settle()
            return "wounds"
        self.line.append((p, k))
        return "waits"

    def look(self, n):
        g = graphs.RAG({k: m for k, m in enumerate(self.kinds)}, self.has, self.line)
        stuck = g.reduction()[1]
        return {"has": [sorted(r for r, q in self.has if q == p) for p in range(n)], "stuck": stuck, "ring": bool(g.wfg_cycles())}


def grants(c):
    """moves: [process, kind] asks, [process, null] ends; a move that is not possible is left out."""
    w = World(c["kinds"], c["claims"], c["rule"])
    out = []
    for p, k in c["moves"]:
        if any(q == p for q, _ in w.line):
            out.append(None)
            continue
        if k is None:
            w.drop(p)
            w.settle()
            said = "ends"
        elif k not in c["claims"][p] or sum(1 for h in w.has if h == (k, p)) >= c["kinds"][k]:
            out.append(None)
            continue
        else:
            said = w.ask(p, k)
        out.append([said, w.look(c["n"])])
    return out


def bank(c):
    names = [f"P{i}" for i in range(len(c["has"]))]
    kinds = [str(k) for k in range(len(c["free"]))]
    total = [f + sum(h[k] for h in c["has"]) for k, f in enumerate(c["free"])]
    st = banker.make_state(names, kinds, total, dict(zip(names, c["has"])), dict(zip(names, c["most"])))
    ok, seq, _ = banker.safety(st)
    r = banker.request(st, names[c["who"]], c["asks"])
    return {"safe": ok, "order": seq, "request": r["stage"]}


def enough(c):
    return graphs.min_resources(c["n"], c["k"])
