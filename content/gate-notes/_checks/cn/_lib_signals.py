"""The physical layer worked out a second time, from the definitions: waves are sampled and measured, sums are added up
one by one. The figures' own arithmetic is client/src/motion/network/rules/physical.ts; tests/network-physical.test.js
compares the two."""
import cmath
from fractions import Fraction as F
from math import asin, ceil, cos, degrees, floor, hypot, log2, log10, pi, radians, sin

LIGHT = 3 * 10**8  # m/s


def spectrum(bits, top, samples=64):
    """The strength of the sines 0 to top in a repeated pattern of +1 and -1, measured on many samples of one turn."""
    xs = [1 if b else -1 for b in bits for _ in range(samples)]
    n = len(xs)
    return [abs(sum(x * cmath.exp(-2j * pi * k * (i + 0.5) / n) for i, x in enumerate(xs))) / n * (1 if k == 0 else 2) for k in range(top + 1)]


def turn(bits):
    """After how many bits the pattern repeats."""
    return next(k for k in range(1, len(bits) + 1) if len(bits) % k == 0 and all(b == bits[i % k] for i, b in enumerate(bits)))


def sines(bits, rate, top=12):
    """The frequencies that are really in the pattern."""
    k = turn(bits)
    s = spectrum(bits[:k], top)
    return [F(i * rate, k) for i in range(1, top + 1) if s[i] > 0.02]


def passed(bits, rate, hz, samples=64):
    """The pattern after a wire that lets only 0 to hz pass: its value in the middle of each bit."""
    piece = bits[:turn(bits)]
    xs = [1 if b else -1 for b in piece for _ in range(samples)]
    n = len(xs)
    keep = range(0, floor(F(hz) * len(piece) / rate) + 1)
    c = {k: sum(x * cmath.exp(-2j * pi * k * (i + 0.5) / n) for i, x in enumerate(xs)) / n for k in keep}
    at = lambda t: sum((c[k] * cmath.exp(2j * pi * k * t / len(piece))).real * (1 if k == 0 else 2) for k in keep)
    return [at(i + 0.5) for i in range(len(piece))]


def bits_for(things):
    """Bits that name one of so many things: count doublings."""
    n, reach = 0, 1
    while reach < things:
        n, reach = n + 1, 2 * reach
    return n


def ratio(db):
    return 10 ** (db / 10)


def nyquist(hz, m):
    return 2 * hz * log2(m)


def shannon(hz, snr):
    return hz * log2(1 + snr)


def grid(side):
    """The points of a square constellation, the farthest coordinate 1."""
    line = [2 * i / (side - 1) - 1 for i in range(side)]
    return [(x, y) for x in line for y in line]


def circle(m, start=0.0):
    return [(cos(2 * pi * (i + start) / m), sin(2 * pi * (i + start) / m)) for i in range(m)]


def closest(points):
    return min(hypot(a[0] - b[0], a[1] - b[1]) for i, a in enumerate(points) for b in points[:i])


def fdm(n, width, guard):
    """Lay band after band on the line, a guard before each but the first."""
    at = F(0)
    for i in range(n):
        at += (guard if i else 0) + width
    return at


def fit(total, width, guard):
    n = 0
    while fdm(n + 1, width, guard) <= total:
        n += 1
    return n


def tdm(sources, slot):
    """Synchronous TDM, frame by frame: (slots sent, slots with something in them). sources: units in each round."""
    sent = [bool(u) for r in zip(*sources) for u in r]
    return len(sent) * slot, sum(sent) * slot


def frames(source_rate, slot_bits):
    """Frames a second when a source fills one slot in each."""
    return F(source_rate, slot_bits)


def critical(n1, n2):
    """The first angle in steps of 0.01 degrees at which no angle outside obeys the law of refraction."""
    return next(a / 100 for a in range(9001) if n1 * sin(radians(a / 100)) >= n2)


def outside(n1, n2, deg):
    s = n1 * sin(radians(deg)) / n2
    return None if s >= 1 else degrees(asin(s))


def crossing(km):
    return F(km * 1000, LIGHT)


def boxes(length, stretch):
    """Walk along the line and set a box whenever the stretch is used up and the end is not reached."""
    at, n = F(0), 0
    while at + stretch < length:
        at, n = at + stretch, n + 1
    return n


__all__ = [n for n in dir() if not n.startswith("_")]
