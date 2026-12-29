"""Chapter 1, "A row of numbered boxes": the decoder gate by gate, sizes, and lists of reads and writes."""
from _practice import all_answered, answer, choices
from _tricks import finish, proves


def decoder(n, broken=None):
    """For each address the outputs of all gates. broken: this bit's NOT always gives 1."""
    def line(k, a):
        return all((a >> b & 1) if k >> b & 1 else (1 if b == broken else 1 - (a >> b & 1)) for b in range(n))
    return [[int(line(k, a)) for k in range(2**n)] for a in range(2**n)]


def wires(boxes):
    n = 0
    while 2**n < boxes:
        n += 1
    return n


def play(orders, mem):
    """("r", address) gives a copy, ("w", address, word) replaces; a callable gets what was read last."""
    mem, out = dict(mem), []
    for kind, at, *word in orders:
        if kind == "r":
            out.append(mem[at])
        else:
            mem[at] = word[0](out[-1]) if callable(word[0]) else word[0]
    return out, mem


def chain(mem, start, reads):
    r = start
    for _ in range(reads):
        r = mem[r]
    return r


# fig-decoder and ex-gate: exactly one line, the right one
for n in range(1, 6):
    for a, lines in enumerate(decoder(n)):
        assert sum(lines) == 1 and lines[a] == 1
boxes = dict(enumerate([5, 9, 12, 3]))
assert play([("r", 1), ("w", 2, 7), ("r", 2)], boxes) == ([9, 7], {0: 5, 1: 9, 2: 7, 3: 3})
assert 8 * 2**30 == 2**33


@proves("trick-halve", "ex-six-hundred", "ex-bytes", "ex-line")
def how_many_wires():
    """The smallest n with 2^n boxes, for every size up to 5000; bytes are divided by the size of a box."""
    for b in range(1, 5000):
        n = wires(b)
        assert 2**n >= b and (n == 0 or 2 ** (n - 1) < b)
    assert wires(600) == 10 and 1024 - 600 == 424
    assert wires(8 * 1024 // 2) == 12 and wires(8 * 1024) == 13
    assert [a for a in range(8) if (a >> 2 & 1) and not (a >> 1 & 1) and a & 1] == [5]


@proves("trick-last-write", "ex-out", "ex-exchange", "ex-pointer")
def last_write():
    """All lists of four writes to three boxes: a read gives the last word written there."""
    from itertools import product

    for at in product(range(3), repeat=4):
        orders = [("w", a, 10 + i) for i, a in enumerate(at)]
        for x in range(3):
            last = max((i for i, a in enumerate(at) if a == x), default=None)
            assert play(orders + [("r", x)], {0: 0, 1: 1, 2: 2})[0] == [x if last is None else 10 + last]
    assert play([("w", 1, 4), ("w", 3, 6), ("w", 1, 8), ("w", 0, 2), ("r", 1)], {})[0] == [8]
    for b0, b1, a in product((0, 1), repeat=3):
        assert (b0 & (1 - a) | b1 & a) == (b1 if a else b0)
    out, mem = play([("r", 0), ("r", 1), ("w", 0, 9), ("w", 1, 5)], {0: 5, 1: 9})
    assert mem == {0: out[1], 1: out[0]}
    assert chain([2, 3, 1, 7], 0, 3) == 3


answer("nx-coa-01-05-q01", decoder(5)[7].count(0))
answer("nx-coa-01-05-q02", wires(64 * 1024 // 4))
opened = [k for k, v in enumerate(decoder(2, broken=0)[1]) if v]
answer("nx-coa-01-05-q03", choices(A=opened == [], B=opened == [0, 1], C=opened == [1], D=opened == [1, 3])[0])
answer("nx-coa-01-05-q04", play([("w", 2, 7), ("w", 3, 9), ("r", 2), ("w", 3, lambda r: r + 1), ("r", 3)], {})[0][-1])
kept = play([("r", 1)], boxes)[1] == boxes
answer("nx-coa-01-05-q05", choices(A=not kept, B=9 not in play([("w", 1, 7)], boxes)[1].values(), C=False, D=True))
answer("nx-coa-01-05-q06", chain([4, 2, 5, 1, 3, 0], 0, 4))
all_answered("nx-coa-01-05-")
finish("01-from-a-switch/05-memory-from-boxes")
