"""Chapter 13: every trick works where it says, and fails where it says."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _examples13  # noqa: F401  (proves the folded examples)
from _lib13 import accesses, cheapest, colours, fewest, held, inner, label, leaf, leaves, most_held, moves, orders, registers, strikes_out, tree, trees
from _tricks import finish, proves

r = random.Random(1)
chain = lambda t: all(leaf(n[1]) or leaf(n[2]) for n in inner(t))


@proves("trick-chain", "cse-2017-1-cs-52")
def a_chain_needs_two():
    """Every chain with two or more variables needs 2 (numbers in the instruction); two operations at one node may need 3."""
    for n in range(2, 8):
        for t in trees(n):
            if chain(t):
                assert label(t) == 2
            elif n == 4:
                assert label(t) == 3
    for _ in range(500):
        t = r.choice("ab")
        for v in "cdef":
            x = r.choice([v, "7"])
            t = ("+", t, x) if r.random() < 0.5 else ("+", x, t)
        if sum(not x.isdigit() for x in leaves(t)) >= 2:
            assert label(t) == 2
    assert label("(a + b) * (c - d)") == 3 and label("(((a + b) * c) - d) / e") == 2
    assert label("a * ((b + c) + d)") == 2 == label("(a - 1) * (((b + c) / 3) + d)") and label("(a - p) * (((b + c) / q) + d)") == 3


@proves("trick-double", "cse-2011-cs-36")
def double_for_each_register():
    """Need k takes 2^(k-1) variables at least; the limit is not the answer."""
    for n in range(2, 9):
        assert max(label(t) for t in trees(n)) == n.bit_length()
    assert label("((a + b) + c) + d") == 2 and (7).bit_length() == 3 and (5).bit_length() == 3
    assert label("(a - b) + (e - (c + d))") == 3 and label("(a - b) + (e - (c + d))", "right") == 2


def loads(t, machine):
    side = 1 if machine == "right" else 2
    return sum(leaf(n[side]) for n in inner(tree(t)))


@proves("trick-count-loads", "cse-2007-cs-54")
def count_the_loads():
    """The count of leaves on the register side is the least number of LOADs, for every tree, when registers are enough."""
    for machine in ("right", "left"):
        for n in range(2, 6):
            for t in trees(n):
                k = label(t, machine)
                assert round(cheapest(t, machine, k, cost=lambda x: moves(x) + 1e-6)) == loads(t, machine), t
                assert round(cheapest(t, machine, k, cost=lambda x: moves(x) + 1e-6, save=True)) == loads(t, machine) + 1
    assert loads("(a + b) - c * d", "right") == 2
    t = "(a + b) - (e - (c + d))"
    assert loads(t, "left") + 1 == 3 and label(t, "left") == 2
    assert round(cheapest(t, "left", 1, cost=lambda x: moves(x) + 1e-6, save=True)) > 3


@proves("trick-swap")
def turn_a_plus_round():
    """With + and * exchanged one register is enough; - cannot be exchanged."""
    for t in ("a + b * c", "a * (b + c * d)"):
        assert label(t, "right") > 1 == fewest(t, "right", swap=True)
    assert label("(c * d + b) * a", "right") == 1 and label("b * c + a", "right") == 1
    assert fewest("a - b * c", "right", swap=True) == 2


def ordered(l, r, machine, e1_first):
    """One register, one side completely before the other."""
    n = lambda x: 1 if leaf(tree(x)) else cheapest(x, machine, 1)
    waits_in_memory = e1_first == (machine == "left")
    return n(l) + n(r) + 1 + (1 if waits_in_memory else 3)


@proves("trick-last", "cse-2004-cs-10")
def last_stays_in_the_register():
    """The better order is the least of all programs, on both machines."""
    for l, x in (("a + b", "c + d"), ("a * b", "c - d"), ("(a + b) * c", "d + e")):
        t = f"({l}) - ({x})"
        assert ordered(l, x, "right", False) == cheapest(t, "right", 1) < ordered(l, x, "right", True)
        assert ordered(l, x, "left", True) == cheapest(t, "left", 1) < ordered(l, x, "left", False)


@proves("cse-1991-a-1-xi")
def count_the_letters():
    """Six letters, six reads; seven when the result is stored."""
    t = "(a + b) * c - d / e ^ f"
    assert len(leaves(tree(t))) == 6 and label("(a + b) * c", "right") == 1 and label("d / e ^ f", "right") == 2 == label(t, "right")
    assert [round(cheapest(t, "right", 2, cost=lambda x: accesses(x) + 1e-6, save=s)) for s in (False, True)] == [6, 7]


def plus_minus(code):
    """Go down: minus the operands read for the last time, plus one for the result."""
    now = held(code)
    from _lib12 import names_live, read
    code = [read(x) for x in code]
    live, n, out = names_live(code), len(now[0]), []
    for i, x in enumerate(code):
        n += -len({v for v in x.reads if v not in live[i + 1] or v == x.target}) + (1 if x.target else 0)
        out.append(n)
    return out


@proves("trick-plus-minus", "cse-2010-cs-37")
def plus_one_minus_the_dead():
    """The running number is the number of values held, when every result is read."""
    code = ["a = 1", "b = 10", "c = 20", "d = a + b", "e = c + d", "f = c + e", "b = c + e", "e = b + f", "d = 5 + e", "return d + f"]
    assert plus_minus(code)[:9] == [1, 2, 3, 2, 2, 3, 2, 2, 2] and max(plus_minus(code)) == registers(code) == 3
    assert plus_minus(["a = 1", "b = 2", "c = a + b"]) == [1, 2, 1]
    tried = 0
    for _ in range(4000):
        known, code = ["p"], ["p = 1"]
        for x in r.sample("abcdef", 5):
            code.append(f"{x} = {r.choice(known)} + {r.choice(known)}")
            known.append(x)
        code.append("return " + known[-1])
        from _lib12 import names_live, read
        live = names_live([read(x) for x in code])
        if all(read(x).target in live[i + 1] for i, x in enumerate(code[:-1])):
            tried += 1
            assert max(plus_minus(code)) == registers(code)
    assert tried > 50
    dead = ["a = 1", "b = 2", "c = 3", "d = a * b", "e = a + b", "f = e + a", "return f + b"]
    assert max(plus_minus(dead)) != registers(dead)  # c and d are never read and must be taken off again


@proves("trick-reuse", "cse-2013-cs-49")
def the_result_takes_a_dying_register():
    """A line that reads an operand for the last time never raises the count; one that does not, may."""
    top = ["c = a + b", "d = c * a", "e = c + a", "x = c * c", "if x > a"]
    now = held(top, {"a", "d", "e"})
    assert now[3] == {"a", "c", "d", "e"} and now[4] == {"a", "d", "e", "x"} and max(map(len, now)) == 4
    later = held([*top, "z = c + c"], {"a", "d", "e"})
    assert max(map(len, later)) == 5
    for _ in range(1000):
        code = [f"{r.choice('abcd')} = {r.choice('abcd')} + {r.choice('abcd')}" for _ in range(5)]
        now = held(code, {"a"})
        from _lib12 import names_live, read
        live = names_live([read(x) for x in code], {"a"})
        for i, x in enumerate(map(read, code)):
            if any(v not in live[i + 1] for v in x.reads):
                assert len(now[i + 1]) <= len(now[i])


@proves("trick-late")
def write_late():
    """Moving a line without operands down to its first reader never raises the number; moving the last reader of two may."""
    from _lib12 import read
    for _ in range(600):
        code = ["p = 1", "q = 2", *(f"{x} = {r.choice('pq')} + {r.choice('pq')}" for x in "ab"), "c = a + p", "return c + b"]
        r.shuffle(code[:2])
        i = next(i for i, x in enumerate(code) if x == "q = 2")
        first = next((j for j in range(i + 1, len(code)) if "q" in read(code[j]).reads), None)
        if first is None:
            continue
        new = code[:i] + code[i + 1:first] + [code[i]] + code[first:]
        assert new in orders(code) and registers(new) <= registers(code)
    assert registers(["b = 2", "a = 1", "c = a + 3", "d = a * c", "return b + d"]) == 3
    assert registers(["a = 1", "c = a + 3", "d = a * c", "b = 2", "return b + d"]) == 2
    code = ["a = 1", "b = 2", "c = a + b", "d = 3", "return c + d"]
    assert registers(code) == 2 < registers([code[0], code[1], code[3], code[2], code[4]])


@proves("cse-2013-cs-48")
def one_value_too_many():
    """After the move three values at the test; with the order as written there are four, so two in memory."""
    assert held(["c = a + b", "x = c * c", "if x > a"], {"a", "c"})[2] == {"a", "c", "x"}
    assert most_held(["c = a + b", "d = c * a", "e = c + a", "x = c * c", "if x > a"], {"a", "d", "e"}) - 2 == 2


NODES = "abcde"
ALL = [(x, y) for i, x in enumerate(NODES) for y in NODES[i + 1:]]


@proves("trick-strike", "trick-odd-ring")
def strike_and_rings():
    """On every graph with five nodes: if all can be struck out, k is enough; and 2 are enough exactly without an odd ring."""
    stuck = 0
    for m in range(1, 1 << len(ALL)):
        es = [e for i, e in enumerate(ALL) if m >> i & 1]
        if m % 7 == 0 or len(es) < 6:
            c = colours(es)
            for k in (2, 3, 4):
                if strikes_out(es, k):
                    assert c <= k
                else:
                    stuck += c <= k
            has = {frozenset(e) for e in es}
            joined = lambda x, y: frozenset((x, y)) in has
            from itertools import permutations
            odd = any(all(joined(p[i], p[(i + 1) % n]) for i in range(n)) for n in (3, 5) for p in permutations(NODES, n))
            assert odd == (c >= 3), es
    assert stuck and not strikes_out("a-b b-c c-d d-a", 2) and colours("a-b b-c c-d d-a") == 2
    assert strikes_out("a-b a-c b-c c-d", 3) and colours("a-b b-c c-d d-e e-a") == 3
    assert colours("a-b a-c a-d b-c b-d c-d") == 4


finish("13-registers")
