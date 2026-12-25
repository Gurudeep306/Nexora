"""The keys of the 54 past questions on framing, error control and flow control, each worked out from its words."""
import itertools
import json
import os
import re

from _lib_link import *  # noqa: F403

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
    BANK = {q["id"]: q for q in json.load(f)["questions"]}
KEYS = {}


def key(qid, value):
    q = BANK[qid]
    got = q["answer"]
    if q["type"] == "NAT":
        low, high = (str(got).split(" to ") * 2)[:2]
        assert float(low) <= value <= float(high), (qid, got, value)
    else:
        assert (got if isinstance(got, list) else [got]) == (value if isinstance(value, list) else [value]), (qid, got, value)
    KEYS[qid] = value


def option(qid, text):
    """The letter of the one option that holds this text."""
    exact = [o["l"] for o in BANK[qid]["options"] if o["t"].strip("$ ") == text]
    found = exact or [o["l"] for o in BANK[qid]["options"] if text in o["t"]]
    assert len(found) == 1, (qid, text, found)
    key(qid, found[0])


def nearest(qid, value, unit=1):
    """The letter of the option whose first number is nearest."""
    num = {o["l"]: float(re.search(r"[\d.,]+", o["t"])[0].replace(",", "")) * unit for o in BANK[qid]["options"]}
    key(qid, min(num, key=lambda k: abs(num[k] - value)))


# ------------------------------------------------------------------------------- framing
assert unstuff("01111100101") == "0111110101" and stuff("0111110101") == "01111100101"
option("cse-2014-3-cs-24", "0111110101")
assert stuff("01110110", "0111") == "0110101100"
option("it-2004-it-80", "0110101100")

# ------------------------------------------------------------------- bits on a serial line
nearest("cse-1993-ii-a-6-4", 2400 // (1 + 8 + 2))
nearest("cse-2004-cs-22", 9600 // (1 + 8 + 2 + 1))
nearest("it-2008-it-18", 15 * 9600 // (1 + 8 + 1 + 2))
key("cse-1995-b-65-a-i", BANK["cse-1995-b-65-a-i"]["answer"])
data = "0110101"
odd = str(1 - data.count("1") % 2)
assert f"0 {data} {odd} 1" in BANK["cse-1995-b-65-a-i"]["answer"]
key("cse-1995-b-65-a-ii", str(1200 // (1 + 7 + 1 + 1)))
t1, t2 = 1200 / (8 + 2 + 1 + 1), 1200 / 8 * 30 / 33
assert t1 == 100 and int(t2) == 136
option("it-2004-it-45", "100 characters/sec, 136")
key("cse-1992-a-2-v", ["C"])      # start and stop bits carry timing only
key("cse-1997-a-13", "A")
key("cse-2002-a-11", "A")
key("cse-2007-cs-19", "A")        # Manchester: two signal elements for one bit
words = ["".join(w) for w in itertools.product("01", repeat=5)]
option("it-2006-cs-65", str(sum(not w.startswith("00") and not w.endswith("00") for w in words)))

# The figure's cells: high-to-low in cells 1, 6, 8 to 11 is a 1 in the first option's reading.
wave = "".join("1" if c in (1, 6, 8, 9, 10, 11) else "0" for c in range(1, 12))
starts = [c for c in range(2, 12) if c in (2, 3, 4, 5, 7)]
assert wave.startswith("1000010111") and starts == [c for c in range(2, 12) if wave[c - 1] == "0"]  # a move at the start of a cell: 0
option("it-2007-cs-61", "1000010111 and Differential Manchester")

# ------------------------------------------------------------------------------ distance
book = "000000 010101 101010 000111 011001 111111".split()
option("cse-1995-a-12", str(code_distance(book)))
book = "00000 01011 10101 11110".split()
assert (code_distance(book), most(corrects, book), most(detects, book)) == (3, 1, 2)
option("cse-2017-2-cs-34", "$p=3$ and $q=1$")
book = "00000000 00001111 01010101 10101010 11110000".split()
assert code_distance(book) == 4
option("it-2007-cs-43", str(most(corrects, book)))
three = [int(w, 2) for w in ("0101011", "1001101", "1110001")]
span = {a * three[0] ^ b * three[1] ^ c * three[2] for a, b, c in itertools.product((0, 1), repeat=3)}
assert len(span) == 8 and [n for n, w in enumerate(("0010111", "0110110", "1011010", "0111010"), 1) if int(w, 2) in span] == [1, 3]
key("it-2004-it-84", "A")

# ------------------------------------------------------------------------ two-way parity
table = ["01010011", "11001110", "00010100", "01101010", "11000110"]
bad_rows = sum(r.count("1") % 2 for r in table)
bad_cols = sum(sum(int(r[c]) for r in table) % 2 for c in range(8))
cells = list(itertools.product(range(5), range(8)))


def repaired(p):
    g = [[int(b) for b in r] for r in table]
    for r, c in p:
        g[r][c] ^= 1
    return all(sum(r) % 2 == 0 for r in g) and all(sum(c) % 2 == 0 for c in zip(*g))


least = next(n for n in range(1, 5) if any(repaired(p) for p in itertools.combinations(cells, n)))
assert least == max(bad_rows, bad_cols)
option("it-2008-it-66", str(least))
option("it-2006-cs-19", "Ethernet frame includes a CRC field and IP packet includes a checksum field")

# ----------------------------------------------------------------------------------- CRC
option("cse-2007-cs-68", "11001001" + crc("11001001", poly(3, 0)))
option("cse-2017-1-cs-32", "01011011" + crc("01011011", poly(3, 1, 0)))
option("it-2005-cs-78", crc("1010001101", poly(5, 4, 2, 0)))
option("cse-2021-2-cs-34", crc("11000", poly(3, 1, 0)))
option("cse-2026-2-cs-33", crc("110001011", "1001"))


def catches_odd(g, n=11):
    r = len(g) - 1
    return all(not crc_ok(format(e, f"0{n}b"), g) for e in range(1, 1 << n) if bin(e).count("1") % 2)


for g in (format(v, "b") for v in range(3, 64) if v & 1):
    assert catches_odd(g) == (g.count("1") % 2 == 0), g  # x + 1 divides g exactly when g has an even number of terms
option("cse-2009-cs-48", "$1 + x$ is a factor")

# ------------------------------------------------------------------------------- Hamming
code = [hamming_encode(format(v, "04b")) for v in range(16)]
assert code_distance(code) == 3
wide = [w + str(w.count("1") % 2) for w in code]
assert code_distance(wide) == 4 and len(wide[0]) - 4 == 4 and corrects(wide, 1) and detects(wide, 3)
key("cse-1992-a-1-ii", BANK["cse-1992-a-1-ii"]["answer"])
fits = []
for x, y in itertools.product("01", repeat=2):
    d8, d7, d6, d5, d4, d3, d2, d1 = "1", "1", "0", x, "0", "1", "0", "1"
    c8, c4, c2, c1 = y, "0", "1", "0"
    if syndrome("".join((c1, c2, d1, c4, d2, d3, d4, c8, d5, d6, d7, d8))) == 0:
        fits.append((x, y))
assert fits == [("0", "0")]
option("cse-2021-1-cs-29", "$x$ is 0 and $y$ is 0")

got = "0110001"  # places 1 to 7 of the figure, which prints place 7 first: 1000110
assert syndrome(got) == 6 and flips(got, [5])[::-1] == "1100110"
key("cse-1994-b-32", BANK["cse-1994-b-32"]["answer"])

# ------------------------------------------------------------------------- stop-and-wait
# Half of the time or more: frame / (frame + 2 tp · rate) >= 1/2, tried frame by frame.
half = lambda rate, tp: next(b for b in itertools.count(1) if F(b, rate) / cycle(F(b, rate), 0, tp) >= F(1, 2))  # noqa: E731
key("cse-2015-1-cs-53", half(64000, F(20, 1000)) / 8)
option("it-2005-cs-72", f"{half(4000, F(20, 1000))} bits")
key("cse-2015-2-cs-8", next(p for p in range(1, 100) if F(8) / cycle(8, 0, p) == F(1, 4)))
key("cse-2016-1-cs-55", float(1000 / cycle(F(8000, 80000), F(800, 8000), F(1, 10))))
eff = F(1980 * 8, 1000) / cycle(F(2000 * 8, 1000), F(160, 1000), F(3, 4), F(1, 4))
key("cse-2017-1-cs-45", float(100 * eff))
nearest("cse-2025-2-cs-26", float(100 * F(3, 2) / cycle(F(3, 2), 0, F(1, 10))))
use = {(L, R): F(1, R) / cycle(F(1, R), 0, L) for L in (1, 10) for R in (1, 10)}
assert min(use, key=use.get) == (10, 10)
option("cse-2023-cs-7", "Longer link length and higher transmission rate")
option("it-2006-cs-68", str(int(100 / (1 - F(1, 5)))))

# ------------------------------------------------------------------------ sliding windows
# 5 packets each 450 µs are 88.9 million bits a second: the option printed as "bps" is right in BYTES a second.
nearest("cse-2003-cs-84", float(1000 * busy(5, 50, 200) / F(50, 10**6)) / 1e6)
nearest("cse-2006-cs-44", F(80, 1000) * 128000 / (32 * 8))
L, t, R, K = 7, F(1, 3), 11, 5  # distance, delay per km, rate, frame: any values, no logarithm that is whole
full = next(w for w in itertools.count(1) if busy(w, F(K, R), L * t) == 1)
assert bits_for(full) == ceil(log2((2 * L * t * R + K) / K))
option("cse-2007-cs-69", "2LtR+K}{K}")
in_flight = F(25, 1000) / F(1000, 10**6)
key("cse-2009-cs-57", {2: "A", 3: "B", 4: "C", 5: "D"}[bits_for(in_flight)])
nearest("cse-2009-cs-58", float(cycle(1, 1, 25) - 32))
tt = F(8192, 1500000)
w = next(w for w in itertools.count(1) if busy(w, tt, F(50, 1000)) >= F(6, 10))
key("cse-2014-1-cs-28", bits_for(2 * w))
w = next(w for w in itertools.count(1) if busy(w, F(8192, 128000), F(150, 1000)) == 1)
key("cse-2016-2-cs-55", bits_for(2 * w))
w = 1 + 2 * F(8000 * 1000, 4 * 10**6) / F(10**7, 500 * 10**6)
key("cse-2015-3-cs-28", bits_for(w + 1))
key("cse-2021-1-cs-49", round(F(1, 2) * cycle(2, F(1, 100), 100) / 2))
w = next(w for w in itertools.count(1) if busy(w, 10, 100) == 1)
option("cse-2026-1-cs-35", str(w))
distinct = 60 * 10**8 // 8
pipe = 10**8 * 2 * 3000 * 1000 * F(5, 10**9) / 8
key("cse-2026-2-cs-55", max(bits_for(distinct), bits_for(pipe)))
nearest("it-2004-it-83", float(20 * busy(10, 40, 400)))
tp = F(2 * 36504 * 1000, 3 * 10**8)
nearest("it-2008-it-64", float(F(1, 4) * 2 * tp / (127 - F(1, 4)) * 10**6 / 8))
N, i = 6, 48
assert F(sum(1 for s in range(i) if s + N < i), i) == 1 - F(N, i)
option("it-2006-cs-64", "1 - N/i")

# --------------------------------------------------------------------- Go-Back-N and SR
run = go_back_n(9, 3, lambda k: k % 5 == 0)
option("cse-2006-cs-46", str(len(run)))
for n in range(1, 6):
    assert max(w for w in range(1, 2**n) if not confusion(2**n, w, w)) == 2 ** (n - 1)
    assert max(w for w in range(1, 2**n + 1) if not confusion(2**n, w, 1)) == 2**n - 1
option("cse-2005-cs-25", "2^{n-1}")
for n, m in itertools.product(range(1, 8), repeat=2):
    assert next(k for k in itertools.count(1) if not confusion(k, n, m)) == n + m
option("it-2004-it-81", "M + N")

assert len(KEYS) == 54, len(KEYS)
print(len(KEYS), "keys worked out")
