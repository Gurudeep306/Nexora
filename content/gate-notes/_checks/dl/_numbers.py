"""The second engine for client/src/motion/chip/numbers.ts: the same questions, answered another way.

Reads a list of cases on stdin, writes their answers on stdout. Fractions are exact, IEEE words go through struct.
"""
import json
import math
import struct
import sys
from fractions import Fraction


def text(x):
    return f"{x.numerator}/{x.denominator}"


def group(bits, after, k):
    """The number itself, written in base 2^k with as many places behind the point as it needs."""
    places = -(-after // k)
    v = Fraction(int(bits, 2), 2**after) * (2**k) ** places
    assert v.denominator == 1
    whole = -(-(len(bits) - after) // k)
    s = format(int(v), "X" if k == 4 else "o").rjust(whole + places, "0")
    return s[:whole] + ("." + s[whole:] if places else "")


def signed(bits, how):
    """By search: the number whose pattern this is."""
    n = len(bits)
    top = 2 ** (n - 1)
    put = {
        "unsigned": lambda v: v, "excess": lambda v: v + top, "twos": lambda v: v % 2**n,
        "ones": lambda v: v if v >= 0 else 2**n - 1 + v, "size": lambda v: v if v >= 0 else top - v,
    }[how]
    span = range(0, 2**n) if how == "unsigned" else range(-top, top) if how in ("twos", "excess") else range(1 - top, top)
    found = [v for v in span if put(v) == int(bits, 2)]
    return found[0] if found else 0  # only the second zero has no number of its own


def word(bits):
    v = struct.unpack(">f", int(bits, 2).to_bytes(4, "big"))[0]
    return "nan" if math.isnan(v) else repr(v)


def add(m1, e1, m2, e2, minus):
    """The exact sum, then the nearest number with 5 significant bits, ties to even: Python's round does that."""
    x = Fraction(m1, 16) * 2**e1 + (-1 if minus else 1) * Fraction(m2, 16) * 2**e2
    if not x:
        return [text(x), text(x)]
    e = math.floor(math.log2(abs(x)))
    unit = Fraction(2) ** (e - 4)
    return [text(x), text(round(x / unit) * unit)]


def hamming(word):
    """The nearest good word: good words are found by trying all, with even parity over the places of each check."""
    good = [w for v in range(128) for w in [format(v, "07b")] if all(sum(int(w[p - 1]) for p in range(1, 8) if p & c) % 2 == 0 for c in (1, 2, 4))]
    near = min(good, key=lambda g: sum(a != b for a, b in zip(g, word)))
    wrong = [i + 1 for i in range(7) if near[i] != word[i]]
    return [len(good), wrong[0] if wrong else 0]


def disc(turn, ahead, how):
    code = [format(s ^ (s >> 1) if how == "gray" else s, "04b") for s in range(16)]
    bits = "".join(code[math.floor(turn + a) % 16][i] for i, a in enumerate(ahead))
    return [bits, code.index(bits)]


ASK = {"group": group, "signed": signed, "word": word, "add": add, "hamming": hamming, "disc": disc}
print(json.dumps([ASK[name](*args) for name, *args in json.load(sys.stdin)]))
