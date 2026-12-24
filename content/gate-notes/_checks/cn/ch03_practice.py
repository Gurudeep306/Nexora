"""The answers of chapter 3's own practice questions, worked out from the words of each question."""
import json
import os

from _lib_link import *  # noqa: F403
from cnlib import ROOT

Q = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "content/gate-notes/cn/03-framing-and-errors/practice.json"), encoding="utf-8"))}
DONE = set()


def key(n, value):
    q = Q[f"nx-cn-03-{n}"]
    a = q["answer"]
    if q["type"] == "NAT" and isinstance(a, list):
        assert a[0] <= value <= a[1], (n, a, value)
    else:
        assert a == value, (n, a, value)
    for x in q["common_wrong"]:
        assert x["answer"] != a, n
    DONE.add(q["id"])


def right(n, good):
    """The letters whose option passes the test."""
    return [o["l"] for o in Q[f"nx-cn-03-{n}"]["options"] if good(o["t"].replace("`", ""))]


# 1
key("01-q01", int(F(8800, 1 + 8 + 1 + 1) * 10))
key("01-q02", F(6400, 8) * F(60, 64))
assert F(19, 2) * F(4, 100) < F(1, 2) and F(2, 10) == F(20, 100)
key("01-q03", ["A", "C", "D"])
key("01-q04", *right("01-q04", lambda t: t == "".join("0" if c in (1, 2, 5) else "1" for c in range(1, 7))))
key("01-q05", 80 * F(5, 4))
# 2
key("02-q01", *right("02-q01", lambda t: t == stuff("1110111101", "011110")))
assert "011110" in "0" + "1110111101" + "0"
key("02-q02", len(stuff("0" + "1" * 41 + "0")))
key("02-q03", 2 + len(byte_stuff("EEFAFBE")))
key("02-q04", ["A", "B", "D"])  # ch03_tricks.py, byte_stuffing()
key("02-q05", "C")
# 3
key("03-q01", code_distance("000000 001111 110011 111100 101010".split()))
six = ["000000", "111111"]
assert most(detects, six) == 5 and most(corrects, six) == 2 and 2 + 3 + 1 == 6
key("03-q02", ["A", "C", "D"])
key("03-q03", max(4, 2))
key("03-q04", ["A", "B", "C"])  # ch03_tricks.py, parity_checks()
a, b = "1100101", "1011100"
key("03-q05", *right("03-q05", lambda t: all(int(x) == int(y) ^ int(z) for x, y, z in zip(t, a, b))))
# 4
key("04-q01", next(r for r in range(1, 9) if 2**r >= 32 + r + 1))
key("04-q02", *right("04-q02", lambda t: t == hamming_encode("1100")))
one = hamming_encode("0" * 11)
two = hamming_encode("".join("1" if p == 13 else "0" for p in (3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15)))
key("04-q03", distance(one, two))
wrong = syndrome("1110111")
key("04-q04", *right("04-q04", lambda t: t == flips("1110111", [wrong - 1])))
code = [hamming_encode(format(v, "04b")) for v in range(16)]
assert detects(code, 2) and len(set(code)) == 16
key("04-q05", ["A", "C", "D"])
# 5
key("05-q01", *right("05-q01", lambda t: t == "111001" + crc("111001", "1011")))
assert [crc("1" + "0" * p, "1011") for p in (5, 4, 3, 0)] == ["010", "001", "101", "011"]
key("05-q02", *right("05-q02", lambda t: crc_ok(t, "1101")))
g = poly(16, 15, 2, 0)
assert g.count("1") == 4 and len(g) == 17
key("05-q03", ["A", "B", "C"])
key("05-q04", 100 / 2**7)
key("05-q05", *right("05-q05", lambda t: crc_ok(t, "1001")))
# 6
key("06-q01", *right("06-q01", lambda t: int(t, 16) == checksum([0xB7, 0x6A, 0x21], 8)))
assert checksum([0b0101, 0b1110], 4) == 0b1011 and 15 - 0b1011 == 0b0100
key("06-q02", ["A", "B", "C"])
others = 0x1234
while checksum([0x1C46, others]) != 0x24F9:
    others = (others + 1) & 0xFFFF
key("06-q03", *right("06-q03", lambda t: int(t, 16) == checksum([0x1C40, others])))
key("06-q04", ["A", "C", "D"])
key("06-q05", "A")

assert DONE == set(Q), set(Q) - DONE
print(len(DONE), "practice answers worked out")
