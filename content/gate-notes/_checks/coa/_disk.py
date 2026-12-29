#!/usr/bin/env python3
"""Disks and virtual memory, worked out apart from the site's engine (client/src/motion/computer/rules/disk.ts).

tests/computer-disk.test.js gives both the same cases. Lessons import this file to check their numbers.
As a program it reads a JSON list of [name, arguments] and prints the results.
"""
import json
import sys
from fractions import Fraction as F


def number_of(c, h, s, surfaces, sectors):
    """Sectors that stand before this one: whole cylinders, whole tracks, sectors."""
    return c * (surfaces * sectors) + h * sectors + s


def place_of(n, surfaces, sectors):
    """Walk: turn the page of the sector, then of the surface, then of the cylinder."""
    cylinder, rest = divmod(n, surfaces * sectors)
    return [cylinder, *divmod(rest, sectors)]


def turn(rpm):
    """One turn in ms."""
    return F(60_000, rpm)


def wait_for(rpm, sectors, over, want, seek):
    """ms until the start of `want` is under a head that left sector start `over` and moved for `seek` ms."""
    one = turn(rpm) / sectors
    angle = (F(over) + F(str(seek)) / one) % sectors
    d = F(want) - angle
    return (d if d >= 0 else d + sectors) * one


def file_time(n, rpm, seek, sectors, scattered):
    one = F(str(seek)) + turn(rpm) / 2
    read = turn(rpm) / sectors
    return sum(one + read for _ in range(n)) if scattered else one + n * read


def tour(start, stops):
    total = 0
    for s in stops:
        total += max(s, start) - min(s, start)
        start = s
    return total


def page_bits(bits, levels, entry):
    """Try every page size: the first table fills exactly one page, and nothing of the address is left over."""
    for p in range(1, bits):
        entries = (1 << p) // entry
        if entries > 1 and entries**levels * (1 << p) == 1 << bits:
            return p
    return None


def levels_for(bits, page, entry):
    """Take tables away until one page is enough."""
    pages, n = (1 << bits) // page, 0
    while True:
        pages = -(-pages * entry // page)
        n += 1
        if pages <= 1:
            return n


def colours(cache, ways, block, page):
    """Sets that one physical block could be put in, tried over all virtual pages it could be seen through."""
    sets = cache // ways // block
    offset = 0
    return len({((v * page + offset) // block) % sets for v in range(max(1, sets * block // page * 2))})


def with_tlb(tlb, hit, memory, levels):
    hit = F(str(hit))
    return hit * (tlb + memory) + (1 - hit) * (tlb + levels * memory + memory)


if __name__ == "__main__":
    DO = {
        "number": number_of,
        "place": place_of,
        "wait": lambda *a: float(wait_for(*a)),
        "file": lambda *a: float(file_time(*a)),
        "tour": tour,
        "page_bits": page_bits,
        "levels": levels_for,
        "colours": colours,
        "tlb": lambda *a: float(with_tlb(*a)),
    }
    print(json.dumps([DO[name](*args) for name, args in json.load(sys.stdin)]))
