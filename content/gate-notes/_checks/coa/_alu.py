#!/usr/bin/env python3
"""The ALU, worked out apart from the site's engine (client/src/motion/computer/rules/alu.ts): with whole numbers where that one uses
gates, and with gates where that one uses a formula. tests/computer-alu.test.js gives both the same cases.

As a program it reads a JSON list of [name, arguments] and prints the results.
"""
import json
import sys


def signed(v, n):
    v %= 1 << n
    return v - (1 << n) if v >> (n - 1) else v


def add_sub(a, b, sub, n):
    """[result, Z, C, N, V]: from the numbers, not from the carries."""
    size = 1 << n
    r = (a - b if sub else a + b) % size
    carry = a >= b if sub else a + b >= size
    true = signed(a, n) - signed(b, n) if sub else signed(a, n) + signed(b, n)
    return [r, int(r == 0), int(carry), r >> (n - 1), int(true != signed(r, n))]


def carries(a, b, first, n):
    """The carry into every place, and out of the last: the part of the sum below it does not fit."""
    return [first] + [int(a % (1 << i) + b % (1 << i) + first >= 1 << i) for i in range(1, n + 1)]


def arith(a, b, s, c, n):
    size = 1 << n
    return (a + [b, size - 1 - b, 0, size - 1][s] + c) % size


def _settle(gates, inputs):
    """gates: {name: (delay, [inputs])}. The longest way to each gate."""
    at = {k: 0 for k in inputs}

    def when(k):
        if k not in at:
            d, ins = gates[k]
            at[k] = d + max(when(i) for i in ins)
        return at[k]

    for k in gates:
        when(k)
    return at


def ripple_times(n, x, g):
    """[times of the carries, times of the sums]: the network of gates, and the longest way through it."""
    net = {}
    for i in range(n):
        net[f"p{i}"] = (x, [f"a{i}", f"b{i}"])
        net[f"s{i}"] = (x, [f"p{i}", f"c{i}"])
        net[f"t{i}"] = (g, [f"p{i}", f"c{i}"])
        net[f"g{i}"] = (g, [f"a{i}", f"b{i}"])
        net[f"c{i + 1}"] = (g, [f"t{i}", f"g{i}"])
    at = _settle(net, ["c0"] + [f"{k}{i}" for i in range(n) for k in "ab"])
    return [[at[f"c{i}"] for i in range(n + 1)], [at[f"s{i}"] for i in range(n)]]


def ahead_times(n, k):
    """Groups of k that look ahead, one gate = 1. [carries between groups, sums]."""
    net = {}
    for i in range(n):
        net[f"p{i}"] = net[f"g{i}"] = (1, [f"a{i}", f"b{i}"])
        net[f"s{i}"] = (1, [f"p{i}", f"c{i}"])
        base = i // k * k
        ways = []
        for j in range(base, i + 1):
            net[f"w{i}.{j}"] = (1, [f"g{j}"] + [f"p{m}" for m in range(j + 1, i + 1)])
            ways.append(f"w{i}.{j}")
        net[f"w{i}.c"] = (1, [f"c{base}"] + [f"p{m}" for m in range(base, i + 1)])
        net[f"c{i + 1}"] = (1, ways + [f"w{i}.c"])
    at = _settle(net, ["c0"] + [f"{q}{i}" for i in range(n) for q in "ab"])
    return [[at[f"c{min(i, n)}"] for i in range(0, n + k, k)][: -(-n // k) + 1], [at[f"s{i}"] for i in range(n)]]


def shift(v, by, kind, n):
    size = 1 << n
    if kind == "left":
        return (v << by) % size
    if kind == "right":
        return v >> by
    if kind == "arith":
        return (signed(v, n) >> by) % size
    return (v >> by | v << (n - by)) % size


def multiply(m, q, n):
    """[C, A, Q as one number after each cycle]: the sum of the partial products so far, moved to the right."""
    out, total = [], 0
    for i in range(n):
        total += (q >> i & 1) * m << i
        # i + 1 bits of the product have moved into Q from the left; behind them stands what is left of the multiplier.
        out.append((total >> (i + 1) << n) + ((total % (1 << (i + 1))) << (n - 1 - i)) + (q >> (i + 1)))
    return out


def divide(x, d, n):
    """[quotient bit, remainder] of each cycle: long division of the first bits of x."""
    out = []
    for i in range(n):
        part = x >> (n - 1 - i)
        out.append([part // d % 2, part % d])
    return out


def additions(x, d, n, restore):
    """How often the adder works in a whole division."""
    if restore:
        return n + sum(1 - bit for bit, _ in divide(x, d, n))
    r, last = 0, 0
    for i in range(n):
        r = 2 * r + (x >> (n - 1 - i) & 1)
        r = r - d if last >= 0 else r + d
        last = r
    return n + (r < 0)


if __name__ == "__main__":
    print(json.dumps([globals()[name](*args) for name, args in json.load(sys.stdin)]))
