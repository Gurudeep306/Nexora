#!/usr/bin/env python3
"""Main memory, worked out apart from the site's engine (client/src/motion/computer/rules/memory.ts).

tests/computer-memory.test.js gives both the same cases. Lessons import this file to check their numbers.
As a program it reads a JSON list of [name, arguments] and prints the results.
"""
import json
import sys
from fractions import Fraction
from math import gcd


def lines(things):
    """Wires that can tell so many things apart."""
    return (things - 1).bit_length()


def refresh(rows, ns, period_ms):
    """(time for all rows in ns, its share, ns between two rows)."""
    t = sum(ns for _ in range(rows))
    whole = Fraction(period_ms) * 10**6
    return t, Fraction(t) / whole, whole / rows


def chips(words, bits, chip_words, chip_bits):
    """(side by side, rows): lay chips until every bit of every word has a place."""
    wide = deep = 0
    while wide * chip_bits < bits:
        wide += 1
    while deep * chip_words < words:
        deep += 1
    return wide, deep


def decoders(rows, outs):
    """All decoders of the tree: every group of `outs` wires needs one, and these are chosen in the same way."""
    n = 0
    while True:
        rows = -(-rows // outs)
        n += rows
        if rows == 1:
            return n


def awake(pattern):
    """Every address that wakes the chip, tried one by one. '1' and '0' are tested, 'x' and '?' are not."""
    n = len(pattern)
    care = int("".join("1" if c in "01" else "0" for c in pattern), 2)
    want = int("".join(c if c in "01" else "0" for c in pattern), 2)
    return [a for a in range(1 << n) if a & care == want]


def stretches(numbers):
    """Neighbours joined: [[from, to], ...]."""
    out = []
    for a in numbers:
        if out and out[-1][1] == a - 1:
            out[-1][1] = a
        else:
            out.append([a, a])
    return out


def banks_met(step, banks):
    return banks // gcd(step, banks)


def read_block(words, banks, ask, work, send):
    """End of the last word: tick by tick, each bank working or waiting for the bus."""
    left = {b: list(range(b, words, banks)) for b in range(banks)}
    state = {b: [work, left[b].pop(0)] for b in range(banks) if left[b]}
    t, carried, bus = ask, 0, None
    while carried < words:
        if bus is None:
            # The words leave in order.
            b = carried % banks
            if state.get(b) and state[b][0] <= 0 and state[b][1] == carried:
                bus = [b, send]
        for b, s in state.items():
            if s:
                s[0] -= 1
        if bus:
            bus[1] -= 1
            if bus[1] == 0:
                b = bus[0]
                carried += 1
                state[b] = [work, left[b].pop(0)] if left[b] else None
                bus = None
        t += 1
    return t


def stores(until, banks, send, rest):
    """Stores that can be started before `until`."""
    free, bus, n = [0] * banks, 0, 0
    while True:
        at = max(bus, free[n % banks])
        if at >= until:
            return n
        bus = at + send
        free[n % banks] = bus + rest
        n += 1


def average(levels, in_turn):
    """levels: (time, hit ratio). Worked out from the bottom up."""
    if in_turn:
        t = Fraction(0)
        for time, hit in reversed(levels):
            t = time + (1 - Fraction(hit)) * t
        return t
    t = Fraction(0)
    for time, hit in reversed(levels):
        t = Fraction(hit) * time + (1 - Fraction(hit)) * t
    return t


def block_hits(trace, block):
    return sum(a // block == b // block for a, b in zip(trace, trace[1:]))


def walk(rows, cols, by_row):
    return [r * cols + c for r in range(rows) for c in range(cols)] if by_row else [r * cols + c for c in range(cols) for r in range(rows)]


if __name__ == "__main__":
    DO = {
        "lines": lines,
        "refresh": lambda *a: [float(v) for v in refresh(*a)],
        "chips": lambda *a: list(chips(*a)),
        "decoders": decoders,
        "ranges": lambda p: stretches(awake(p)),
        "banks_met": banks_met,
        "read_block": read_block,
        "stores": stores,
        "average": lambda ls, turn: float(average([(t, Fraction(str(h))) for t, h in ls], turn)),
        "block_hits": block_hits,
        "walk": walk,
    }
    print(json.dumps([DO[name](*args) for name, args in json.load(sys.stdin)]))
