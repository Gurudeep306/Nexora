"""Chapter 11, session and presentation layers: every number of the lesson, its folded examples, tricks and practice."""
import itertools
import re
import struct
from fractions import Fraction as F

from _libapp import Practice


def transfer(pages, breaks, every):
    """Send page by page. `breaks`: the page numbers after which the line breaks, in order. Returns the pages sent."""
    sent, at, safe, breaks = 0, 0, 0, list(breaks)
    while at < pages:
        at += 1
        sent += 1
        if every and at % every == 0:
            safe = at
        if breaks and at == breaks[0]:
            breaks.pop(0)
            at = safe
    return sent


for n, b, k in itertools.product((10, 23), range(1, 10), range(1, 6)):
    assert transfer(n, [b], k) == n + b % k and transfer(n, [b], 0) == n + b
assert transfer(200, [187], 10) == 207 and transfer(200, [187], 0) == 387
assert transfer(10, [9], 4) == 11 and max(b % 4 for b in range(1, 10)) == 3 and [b for b in range(1, 10) if b % 4 == 3] == [3, 7]
assert 47 % 5 == 2
worst = lambda k: 100 + F(1, 2) * (100 // k) + (k - 1)
assert worst(5) == worst(10) == 114 and worst(7) == 113 == min(worst(k) for k in range(1, 101))

# Byte order, by really storing and reading the numbers
turned = lambda n: struct.unpack(">I", struct.pack("<I", n))[0]
assert turned(1) == 16777216 and turned(258) == 33619968 == 2 * 2**24 + 2**16
assert struct.pack(">H", 5001) == bytes([19, 137])

# UTF-8, by really encoding every character there is
size = lambda bits: 1 if bits <= 7 else 2 if bits <= 11 else 3 if bits <= 16 else 4
assert all(len(chr(c).encode()) == size(c.bit_length()) for c in range(0x110000) if not 0xD800 <= c <= 0xDFFF)
assert [7] + [7 - n + 6 * (n - 1) for n in (2, 3, 4)] == [7, 11, 16, 21]
assert ord("₹") == 8377 and (8377).bit_length() == 14 and "₹".encode().hex() == "e282b9"
assert len(("a" * 100 + "अ" * 50).encode()) == 250 and all(len(chr(c).encode()) == 3 for c in range(2304, 2432))

runs = lambda s: re.sub(r"(.)\1*", lambda m: f"{len(m[0])}{m[1]}", s)
assert runs("BBBBBBBBAAAA") == "8B4A" and F(4, 12) == F(1, 3) and runs("NETWORK") == "1N1E1T1W1O1R1K" and len(runs("NETWORK")) == 14
packed = lambda L, C, r, R: F(L) / C + F(L) * r / R
for C, R, r in itertools.product((10, 20, 40, 100), (5, 20, 60), (F(1, 4), F(2, 5), F(1, 2))):
    assert (packed(1, C, r, R) < F(1, R)) == (C > R / (1 - r))
assert packed(80, 100, F(2, 5), 20) == F(24, 10) and F(80, 20) == 4
assert packed(80, 100, F(2, 5), 100) == F(112, 100) and F(80, 100) == F(8, 10) and 100 * (1 - F(2, 5)) == 60

p = Practice("11-application-layer", "05")
p.is_("05-q01", transfer(60, [21, 46], 8))
p.is_("05-q02", struct.unpack(">H", struct.pack("<I", 1027)[:2])[0])
p.is_("05-q03", len(("a" * 20 + "é" * 6 + chr(2949) * 5).encode()))
p.is_("05-q04", int(F(30) / (1 - F(1, 4))))
LAYER = {"P": 5, "Q": 6, "R": 6, "S": 5}
p.is_("05-q05", {o: all((LAYER[j] == 5) == (j in five) for j in LAYER) for o, five in {"A": "PQS", "B": "S", "C": "PS", "D": "QR"}.items()})
p.done()
