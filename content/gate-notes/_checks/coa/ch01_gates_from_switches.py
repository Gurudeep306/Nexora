"""Chapter 1, "Gates out of switches": the circuits of transistors and of NAND gates, worked out a second time."""
from itertools import product

from _practice import all_answered, answer, choices
from _tricks import finish, proves


def conducts(net, v, ring=False):
    """("s", …) in a row, ("p", …) side by side, a letter: one transistor. With a ring it closes at 0."""
    if isinstance(net, str):
        return v[net] == (0 if ring else 1)
    return (all if net[0] == "s" else any)(conducts(x, v, ring) for x in net[1:])


def mirror(net):
    return net if isinstance(net, str) else ({"s": "p", "p": "s"}[net[0]], *map(mirror, net[1:]))


def output(lower, v):
    down, up = conducts(lower, v), conducts(mirror(lower), v, ring=True)
    assert down != up, "exactly one half pulls"
    return int(up)


def settings(names):
    return [dict(zip(names, x)) for x in product((0, 1), repeat=len(names))]


def transistors(net):
    return 2 if isinstance(net, str) else sum(map(transistors, net[1:]))


nand = lambda a, b: 1 - (a & b)
nor = lambda a, b: 1 - (a | b)
AB = list(product((0, 1), repeat=2))

# ex-read, and the numbers of the summary
assert output(("s", "A", "B"), dict(A=1, B=0)) == 1
assert transistors("A") == 2 and transistors(("s", "A", "B")) == transistors(("p", "A", "B")) == 4
# fig-from-nand and ex-or: 1, 2, 3 and 4 gates
for a, b in AB:
    n = nand(a, b)
    assert nand(a, a) == 1 - a and nand(n, n) == (a & b) and nand(nand(a, a), nand(b, b)) == (a | b)
    assert nand(nand(a, n), nand(n, b)) == (a ^ b)


@proves("trick-lower", "ex-aoi")
def read_the_lower_half():
    """Every circuit of up to three inputs in a row or side by side: Y is the lower half turned round. A NOT behind it takes the bar away."""
    for lower in (("s", "A", "B"), ("p", "A", "B"), ("p", ("s", "A", "B"), "C"), ("s", ("p", "A", "B"), "C"), ("s", "A", "B", "C")):
        for v in settings("ABC"):
            assert output(lower, v) == 1 - conducts(lower, v)
    aoi = ("p", ("s", "A", "B"), "C")
    assert sum(output(aoi, v) for v in settings("ABC")) == 3 and transistors(aoi) == 6
    assert all(output("Y", dict(Y=output(("s", "A", "B"), v))) == (v["A"] & v["B"]) for v in settings("AB"))


@proves("ex-count", "ex-nor")
def cost():
    """NAND 4, AND 6; side by side below is NOR."""
    assert transistors(("s", "A", "B")) + transistors("Y") == 6
    assert [output(("p", "A", "B"), v) for v in settings("AB")] == [nor(a, b) for a, b in AB] == [1, 0, 0, 0]


@proves("trick-two-level", "ex-two")
def both_levels():
    """AB + CD with three NANDs; AB + C needs C turned round."""
    cases = list(product((0, 1), repeat=4))
    got = [nand(nand(a, b), nand(c, d)) for a, b, c, d in cases]
    assert got == [a & b | c & d for a, b, c, d in cases] and sum(got) == 7
    three = list(product((0, 1), repeat=3))
    assert any(nand(nand(a, b), c) != (a & b | c) for a, b, c in three)
    assert all(nand(nand(a, b), nand(c, c)) == (a & b | c) for a, b, c in three)


@proves("ex-held", "ex-nor-nand")
def small_circuits():
    """A constant 1 makes a NOT; NOR takes one gate more than OR."""
    assert [nand(a, 1) for a in (0, 1)] == [1, 0]
    for a, b in AB:
        o = nand(nand(a, a), nand(b, b))
        assert nand(o, o) == nor(a, b)


def fewest(target, most):
    """The smallest number of NAND gates for a function of A and B, by trying all circuits."""
    layer = {frozenset([(0, 0, 1, 1), (0, 1, 0, 1)])}
    for n in range(most + 1):
        if any(target in s for s in layer):
            return n
        layer = {s | {tuple(nand(x, y) for x, y in zip(p, q))} for s in layer for p in s for q in s}


assert [fewest(t, 5) for t in ((1, 1, 0, 0), (0, 0, 0, 1), (0, 1, 1, 1), (0, 1, 1, 0), (1, 0, 0, 0))] == [1, 2, 3, 4, 4]

side = [output(("p", "A", "B"), v) for v in settings("AB")]
answer("nx-coa-01-02-q01", choices(A=side == [0, 0, 0, 1], B=side == [0, 1, 1, 1], C=side == [1, 1, 1, 0], D=side == [1, 0, 0, 0])[0])
answer("nx-coa-01-02-q02", transistors(("s", "A", "B", "C")))
answer("nx-coa-01-02-q03", sum(output(("s", "A", "B", "C"), v) for v in settings("ABC")))
answer("nx-coa-01-02-q04", fewest((0, 0, 0, 1), 5) + fewest((0, 1, 1, 1), 5))
can = {tuple(nand(x, other(x)) for x in (0, 1)) for other in (lambda x: 0, lambda x: 1, lambda x: x)}
answer("nx-coa-01-02-q05", choices(A=(0, 1) in can, B=(1, 0) in can, C=(1, 1) in can, D=(0, 0) in can))
four = list(product((0, 1), repeat=4))
new = [nor(nor(a, b), nor(c, d)) for a, b, c, d in four]
answer("nx-coa-01-02-q06", choices(A=new == [a & b | c & d for a, b, c, d in four], B=new == [a | b | c | d for a, b, c, d in four], C=new == [(a | b) & (c | d) for a, b, c, d in four], D=new == [1 - (a & b | c & d) for a, b, c, d in four])[0])
all_answered("nx-coa-01-02-")
finish("01-from-a-switch/02-gates-from-switches")
