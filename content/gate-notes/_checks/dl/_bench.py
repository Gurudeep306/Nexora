"""
The second engine for the figures of chapter 7 (client/src/motion/chip/bench.ts).
Memories are kept word by word, converters are searched, capacitors are followed
with exact halvings: no rule is copied from the first engine.

It is asked by tests/chip-figures.test.js: a JSON list of [name, ...arguments] in,
a list of answers out.
"""
import json
import math
import sys
from fractions import Fraction


def chosen(address, row_bits):
    """Row and column by walking through the cells, row after row."""
    cols = 2 ** (6 - row_bits)
    seen = [(r, c) for r in range(2**row_bits) for c in range(cols)]
    return list(seen[address])


def refresh(period, ticks):
    """Every row on its own: when it was filled, and whether it still held at its turn."""
    start = ["1011", "0110", "1101", "0011", "1110", "1001", "0101", "1111"]
    lost, left = 0, []
    for row, bits in enumerate(start):
        filled, ones = 0, bits.count("1")
        for t in range(4, 4 * ticks + 1, 4):
            if period and t >= row * period / 8 and (t - row * period / 8) % period == 0:
                if t - filled > 80:
                    lost, ones = lost + ones, 0
                filled = t
        left.append([4 * ticks - filled, ones])
    return [lost, left]


def grid(words, width, chip_words, chip_width):
    """Put chips until every bit of every word has a place, then look each quarter address up."""
    rows = 0
    while rows * chip_words < words:
        rows += 1
    cols = 0
    while cols * chip_width < width:
        cols += 1
    bits = 0
    while 2**bits < rows:
        bits += 1
    return [rows, cols, bits, 2**bits]


def answers(want):
    """The 4K blocks in which some address fits what the chip select wants."""
    hit = set()
    for a in range(0, 65536, 512):
        word = format(a, "016b")
        if all(w in ("-", b) for w, b in zip(want, word)):
            hit.add(a // 4096)
    return sorted(hit)


def convert(tenths, clock):
    """Tenths of a volt, 1 V steps, 4 bits: code, codes still possible for the halving one, place of the counter."""
    code = max(k for k in range(16) if 10 * k <= tenths)
    room = list(range(16))
    for _ in range(min(clock, 4)):
        half = room[len(room) // 2]
        room = [k for k in room if (k >= half) == (tenths >= 10 * half)]
    return [code, room[0], room[-1] + 1, min(clock, code)]


def through(kind, bit, n, drives):
    """An NMOS passes at most gate − 0.7 V, a PMOS at least gate + 0.7 V; follow the voltage from switch to switch, in tenths."""
    v = 50 * bit
    gate = {"n": 50, "p": 0}
    for _ in range(n):
        n_out, p_out = min(v, gate["n"] - 7), max(v, gate["p"] + 7)
        v = n_out if kind == "n" else p_out if kind == "p" else (p_out if bit else n_out)
        if drives and kind != "tg":
            gate[kind] = v
    return v / 10


def most(ol, oh, il, ih):
    """Add inputs until one of the two currents is used up."""
    low = high = 0
    while (low + 1) * il <= ol:
        low += 1
    while (high + 1) * ih <= oh:
        high += 1
    return [low, high]


def share(bit):
    """Charge is neither made nor lost: a line of nine parts at one half meets a cell of one part."""
    return float((9 * Fraction(1, 2) + bit) / 10)


def error(bits, samples):
    """The largest distance at the moments of measuring, in thousandths: every height is tried."""
    far = 0.0
    for i in range(samples):
        t = i / samples
        v = 0.5 + 0.34 * math.sin(2 * math.pi * t) + 0.12 * math.sin(6 * math.pi * t + 0.6)
        far = max(far, min(abs(k / 2**bits - v) for k in range(2**bits)))
    return round(far * 1000)


ASK = {"chosen": chosen, "refresh": refresh, "grid": grid, "answers": answers, "convert": convert, "through": through, "most": most, "share": share, "error": error}
print(json.dumps([ASK[name](*args) for name, *args in json.load(sys.stdin)]))
