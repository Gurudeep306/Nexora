"""Chapter 1, "A circuit that remembers": latches found by letting the gates settle, flip-flops and registers edge by edge."""
from itertools import product

from _practice import all_answered, answer, choices
from _tricks import finish, proves

NOR = lambda a, b: int(not (a or b))
NAND = lambda a, b: int(not (a and b))


def stable(gate, x, y):
    """All pairs (out1, out2) in which both crossed gates agree with their inputs."""
    return [(p, q) for p, q in product((0, 1), repeat=2) if p == gate(x, q) and q == gate(y, p)]


def latch(pairs, q=None):
    """Q after each (set, reset); None is not known."""
    out = []
    for s, r in pairs:
        found = stable(NOR, r, s)
        q = found[0][0] if len(found) == 1 else q
        out.append(q)
    return out


def register(ds, loads, q):
    out = []
    for d, load in zip(ds, loads):
        q = (d(q) if callable(d) else d) if load else q
        out.append(q)
    return out


def cycles(d):
    """What a flip-flop and a latch hold at the end of each cycle. D is given in pairs: at the edge, and while the clock is still 1."""
    pairs = d.split()
    return [int(p[0]) for p in pairs], [int(p[1]) for p in pairs]


# fig-latch and ex-push: one stable state for a push, two for (0, 0)
assert stable(NOR, 0, 1) == [(1, 0)] and stable(NOR, 1, 0) == [(0, 1)] and stable(NOR, 0, 0) == [(0, 1), (1, 0)]
assert cycles("10 01 11") == ([1, 0, 1], [0, 1, 1])


@proves("trick-last", "ex-hold", "ex-sequence", "ex-both")
def last_push():
    """Every sequence of up to five pushes: only the last one counts. With both wires at 1 both outputs are 0."""
    for n in range(1, 6):
        for seq in product(((1, 0), (0, 1), (0, 0)), repeat=n):
            last = next((s for s, r in reversed(seq) if s or r), None)
            assert latch(seq)[-1] == last
    assert latch([(1, 0), (0, 1), (1, 0), (1, 0), (0, 0)])[-1] == 1
    assert latch([(1, 0), (0, 0), (0, 1), (0, 1), (0, 0)]) == [1, 1, 0, 0, 0]
    assert stable(NOR, 1, 1) == [(0, 0)] and latch([(1, 1), (1, 0)])[-1] == 1
    # both fall at once: from (0, 0) both gates jump to 1 and back, for ever
    p, q = 0, 0
    for _ in range(4):
        p, q = NOR(0, q), NOR(0, p)
        assert p == q


@proves("trick-edges", "ex-edges", "ex-period", "ex-toggle")
def at_the_edges():
    """D at the edges alone; a flip-flop fed with its own opposite goes up once in two cycles."""
    assert cycles("01 10 11 01")[0] == [0, 1, 1, 0]
    assert cycles("10 01 11")[0] != cycles("10 01 11")[1]
    assert 1 + 8 + 1 == 10 and 1000 / 10 == 100
    q, up = 0, 0
    for _ in range(100):
        new = 1 - q
        up += new > q
        q = new
    assert up == 50


@proves("trick-load", "ex-words", "ex-swap", "ex-mux")
def words():
    """The last load decides, for all patterns of four loads; not for a counter. Two registers exchange their words."""
    ds = [5, 9, 3, 7]
    for loads in product((0, 1), repeat=4):
        last = max((i for i in range(4) if loads[i]), default=None)
        assert register(ds, loads, 2)[-1] == (2 if last is None else ds[last])
    assert register(ds, (1, 1, 0, 0), 2)[-1] == 9 and register(ds, (1, 0, 0, 1), 2) == [5, 5, 5, 7]
    count = lambda q: q + 1
    assert register([count] * 4, (1, 1, 0, 0), 5)[-1] == 7
    a, b = 3, 5
    a, b = b, a
    assert (a, b) == (5, 3)
    for load, d, q in product((0, 1), repeat=3):
        assert (load & d | (1 - load) & q) == (d if load else q)


answer("nx-coa-01-04-q01", sum(latch([(1, 0), (0, 0), (0, 1), (0, 0), (0, 0), (1, 0), (0, 0)])))
answer("nx-coa-01-04-q02", choices(**{x: len(stable(NAND, *v)) == 2 for x, v in zip("ABCD", ((0, 0), (0, 1), (1, 0), (1, 1)))})[0])
high = lambda t: any(a <= t < b for a, b in ((4, 12), (14, 19), (27, 43)))
answer("nx-coa-01-04-q03", sum(10 for e in (10, 20, 30, 40, 50) if high(e)))
answer("nx-coa-01-04-q04", 800 // 2 // 2)
answer("nx-coa-01-04-q05", register([7, 20, 33, 4], (0, 1, 0, 0), 12)[-1])
answer("nx-coa-01-04-q06", register([lambda q: (q + 1) % 16] * 5, (1,) * 5, 14)[-1])
all_answered("nx-coa-01-04-")
finish("01-from-a-switch/04-circuit-that-remembers")
