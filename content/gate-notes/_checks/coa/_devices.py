#!/usr/bin/env python3
"""Input and output, worked out apart from the site's engine (client/src/motion/computer/rules/io.ts).

tests/computer-io.test.js gives both the same cases. Lessons import this file to check their numbers.
As a program it reads a JSON list of [name, arguments] and prints the results.
"""
import heapq
import json
import sys
from fractions import Fraction


def frame(value, data, parity, stop):
    """The levels on the line for one character, start bit first."""
    word = [value >> i & 1 for i in range(data)]
    return [0] + word + ([sum(word) & 1] if parity else []) + [1] * stop


def found_at(pressed, every):
    """The first look at or after the moment the key is pressed."""
    t = 0
    while t < pressed:
        t += every
    return t


def refills(units, bits):
    """Fill the count register until nothing is left."""
    n = 0
    while units > 0:
        units -= (1 << bits) - 1
        n += 1
    return n


def serve(requests, until, nested):
    """[(id, from, to)]: event by event, with a queue. requests: (id, at, needs, level), level 1 first."""
    coming = sorted(requests, key=lambda r: r[1])
    waiting, out, t = [], [], 0
    now = None  # (level, at, id, left)

    def add(name, a, b):
        if a == b:
            return
        if out and out[-1][0] == name:
            out[-1][2] = b
        else:
            out.append([name, a, b])

    while t < until:
        while coming and coming[0][1] <= t:
            r = coming.pop(0)
            heapq.heappush(waiting, (r[3], r[1], r[0], r[2]))
        if now and nested and waiting and waiting[0] < now:
            now = heapq.heapreplace(waiting, now) if waiting[0] < now else now
        if not now and waiting:
            now = heapq.heappop(waiting)
        nxt = min(coming[0][1] if coming else until, until)
        if now:
            end = min(t + now[3], nxt)
            add(now[2], t, end)
            now = (*now[:3], now[3] - (end - t)) if now[3] > end - t else None
            t = end
        else:
            add("main", t, nxt)
            t = nxt
    return out


def bus(mode, words, gap, cycles):
    """(cycles in which the controller has the bus, cycles in which the processor waits for it)."""
    wants = [t % 4 != 3 for t in range(cycles)]
    ready = [(i + 1) * gap for i in range(words)]
    if mode == "burst":
        mine = [ready[-1] + i for i in range(words)]
    else:
        mine, free = [], 0
        for r in ready:
            t = max(r, free)
            while mode == "hidden" and t < cycles and wants[t]:
                t += 1
            mine.append(t)
            free = t + 1
    mine = [t for t in mine if t < cycles]
    return mine, [t for t in mine if wants[t]]


def polling(every_ms, look, events=0, work=0):
    """Microseconds of one second."""
    return Fraction(1000, 1) / Fraction(every_ms) * look + events * work


def block_share(mhz, cycles, block, rate):
    """The processor's time for one block over the device's time for it. rate in units of block a second."""
    return Fraction(cycles) / (Fraction(mhz) * 10**6) / (Fraction(block) / Fraction(rate))


def stolen(hz, share, size):
    """Bytes a second."""
    return Fraction(hz) * Fraction(share) * size


if __name__ == "__main__":
    print(json.dumps([globals()[name](*args) for name, args in json.load(sys.stdin)]))
