"""Chapter 3: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import math
import random

from _figs03 import CODES, FIGS
from _lib_link import *  # noqa: F403
from _tricks import finish, proves
from cnlib import key, options, pick

rnd = random.Random(2)
FLAG = "01111110"


def word(n):
    return "".join(rnd.choice("01") for _ in range(n))


def character(data, parity, stop):
    """One asynchronous character: start, data, parity ('none', 'even', 'odd'), stop bits."""
    p = "" if parity == "none" else str((data.count("1") + (parity == "odd")) % 2)
    return "0" + data + p + "1" * stop


def option_with(qid, *parts):
    hits = {o: all(p in t for p in parts) for o, t in options(qid).items()}
    pick(qid, hits)


# ───────────────────────────────────────────────────────────── 1  bits on the wire
@proves("trick-start-bit", "ex-seven", "ex-baud-back", "ex-file", "it-2008-it-18", "cse-2004-cs-22", "cse-1995-b-65-a-ii", "cse-1993-ii-a-6-4")
def characters_per_second():
    """The rate over the length of a character that is really built; a synchronous block has no start bits."""
    one = lambda n, parity, stop: len(character("0" * n, parity, stop))  # noqa: E731
    assert F(2200, one(8, "none", 2)) == 200 and F(1800, one(7, "none", 1)) == 200
    assert 600 * one(8, "none", 1) == 6000 and F(1200 * one(8, "none", 1), 2400) == 5
    option_with("cse-2004-cs-22", str(9600 // one(8, "odd", 2)))
    option_with("it-2008-it-18", "12,000")
    assert 15 * 9600 // one(8, "odd", 2) == 12000
    key("cse-1995-b-65-a-ii", 1200 // one(7, "odd", 1))
    option_with("cse-1993-ii-a-6-4", str(2400 // one(8, "none", 2)))
    assert F(1200, 8) != F(1200, one(8, "none", 1))


@proves("trick-share", "ex-sync", "it-2004-it-45")
def sync_blocks():
    """A block with sync characters, counted bit by bit over a long time."""
    def rate(bps, sync, data):
        blocks = F(bps, 8 * (sync + data))
        return blocks * data
    assert int(rate(1200, 3, 30)) == 136 and F(1200, 10) * F(30, 33) != rate(1200, 3, 30)
    assert rate(2400, 2, 48) == 288 and F(2400, 10) == 240 and rate(2400, 2, 480) > 288
    option_with("it-2004-it-45", f"{1200 // (8 + 2 + 1 + 1)} characters/sec", f"{int(rate(1200, 3, 30))} characters/sec")


@proves("trick-edges", "ex-stream", "cse-1995-b-65-a-i")
def whole_stream():
    """The stream is built from its parts; start and stop bits do not belong to the parity."""
    assert character("1011001", "even", 2) == "01011001011"
    s = character("0110101", "odd", 1)
    assert s == "0" + "0110101" + "1" + "1" and len(s) == 10
    from cnlib import BANK
    assert "0 0110101 1 1" in BANK["cse-1995-b-65-a-i"]["answer"]
    whole = character("1000000", "even", 1)
    assert whole.count("1") % 2 == 1  # data and parity are even, the stop bit is one more


def reads_rightly(n, error):
    """A receiver whose clock is off looks at (i + 1/2)(1 + error); every look must fall into bit i."""
    return all(math.floor((i + F(1, 2)) * (1 + s * error)) == i for i in range(n) for s in (1, -1))


@proves("trick-half-bit", "ex-short", "ex-framing-error", "ex-longest", "cse-2002-a-11", "cse-1997-a-13", "cse-1992-a-2-v")
def clock_tolerance():
    """Sampling with a wrong clock, against 0.5 / (N - 0.5); with a new edge in each bit nothing adds up."""
    for n in range(5, 20):
        limit = F(1, 2) / (n - F(1, 2))
        assert reads_rightly(n, limit * F(999, 1000)) and not reads_rightly(n, limit * F(1001, 1000))
    assert abs(float(F(1, 2) / F(19, 2)) - 0.0526) < 1e-4
    assert reads_rightly(7, F(7, 100)) and not reads_rightly(7, F(8, 100)) and round(100 * 0.5 / 6.5, 1) == 7.7
    longest = max(n for n in range(3, 40) if reads_rightly(n, F(3, 100)))
    assert longest == 17 and longest - 2 == 15
    # Set again at every edge: each bit is a first bit.
    assert all(reads_rightly(1, F(k, 100)) for k in range(1, 50))
    # A damaged data bit leaves start and stop as they are, so they cannot find it.
    c = character("10110010", "none", 1)
    assert all(flips(c, [i])[0] == "0" and flips(c, [i])[-1] == "1" for i in range(1, 9))
    pick("cse-1992-a-2-v", {"A": False, "B": False, "C": True, "D": False})
    pick("cse-1997-a-13", {"A": True, "B": False, "C": False, "D": False})
    pick("cse-2002-a-11", {"A": True, "B": False, "C": False, "D": False})


def manchester(bits, one=(0, 1)):
    return [one if b == "1" else one[::-1] for b in bits]


def differential(bits, last=1):
    out = []
    for b in bits:
        first = 1 - last if b == "0" else last
        out.append((first, 1 - first))
        last = 1 - first
    return out


@proves("trick-boundary", "trick-turned", "ex-swapped", "it-2007-cs-61")
def waves():
    """Waves are drawn and read back, for random bits and both conventions."""
    for _ in range(300):
        b = word(rnd.randint(2, 10))
        for one in ((0, 1), (1, 0)):
            w = manchester(b, one)
            assert all((w[i][1] != w[i + 1][0]) == (b[i] == b[i + 1]) for i in range(len(b) - 1))
        assert manchester(b, (0, 1)) == manchester(flips(b, range(len(b))), (1, 0))
        d = differential(b)
        assert all((d[i][1] != d[i + 1][0]) == (b[i + 1] == "0") for i in range(len(b) - 1))
        swap = [(1 - x, 1 - y) for x, y in d]
        assert swap == differential(b, last=0)
        assert [(1 - x, 1 - y) for x, y in manchester(b)] == manchester(flips(b, range(len(b))))
    w = manchester("1100")
    assert [w[i][1] != w[i + 1][0] for i in range(3)] == [True, False, True]
    assert differential("11")[0][1] == differential("11")[1][0] and differential("01")[0][1] == differential("01")[1][0]
    assert flips("1011", range(4)) == "0100"
    # The figure of the paper: high to low in cells 1, 6 and 8 to 10.
    paper = [(1, 0) if c in (1, 6, 8, 9, 10) else (0, 1) for c in range(1, 11)]
    assert paper == manchester("1000010111", (1, 0)) == manchester("0111101000", (0, 1))
    option_with("it-2007-cs-61", "1000010111", "Differential")


@proves("ex-baud", "ex-nrzi", "ex-ami", "ex-four-five", "cse-2007-cs-19", "it-2006-cs-65")
def codes():
    """Signals per bit counted on the wave; levels of NRZ-I and AMI; the words of 4B/5B."""
    assert len([x for cell in manchester("10110") for x in cell]) == 2 * 5
    level, out = 0, ""
    for b in "101001":
        level ^= b == "1"
        out += "HL"[1 - level]
    assert out == "HHLLLH"
    sign, ami = -1, []
    for b in "10110":
        sign = -sign if b == "1" else sign
        ami.append(sign if b == "1" else 0)
    assert ami == [1, 0, -1, 1, 0]
    words = [format(v, "05b") for v in range(32)]
    fits = lambda front, back: [w for w in words if not w.startswith("0" * (front + 1)) and not w.endswith("0" * (back + 1))]  # noqa: E731
    assert len(fits(1, 2)) == 21 and 100 * F(5, 4) == 125
    assert max(len(z) for a in fits(1, 2) for b in fits(1, 2) for z in (a + b).split("1")) == 3
    option_with("it-2006-cs-65", str(len(fits(1, 1))))
    option_with("cse-2007-cs-19", "Half")


# ────────────────────────────────────────────────────────────────────── 2  framing
def frame_bits(data, flag=FLAG):
    return flag + stuff(data, flag) + flag


@proves("trick-limit", "trick-strike", "ex-eight-ones", "ex-back", "ex-other-flag", "ex-flag-inside", "ex-worst", "cse-2014-3-cs-24", "it-2004-it-80")
def bit_stuffing():
    """Random data never shows the flag after stuffing and comes back; one 1 later the flag can appear."""
    for flag in (FLAG, "0111", "01110", "011110"):
        k = flag.count("1")
        for _ in range(400):
            d = word(rnd.randint(1, 40))
            s = stuff(d, flag)
            assert unstuff(s, flag) == d and "1" * k not in s and len(s) - len(d) <= len(d) // (k - 1)
    assert stuff("0110", "0111") == "01100" and stuff("0110") == "0110"  # five of the usual flag is wrong for 0111
    assert "0111" in stuff("0111", FLAG)
    assert stuff("0111110111110") == "011111001111100" and len("0111110111110") == 13
    assert stuff("11111111") == "111110111" and unstuff("1111100111110") == "11111011111"
    assert stuff("110111", "01110") == "11001101"
    assert stuff(FLAG) == "011111010" and len(frame_bits(FLAG)) == 25 and frame_bits(FLAG)[1:-1].count("111111") == 2
    assert len(stuff("1" * 12000)) - 12000 == 2400
    option_with("cse-2014-3-cs-24", unstuff("01111100101"))
    option_with("it-2004-it-80", stuff("01110110", "0111"))


@proves("trick-count-special", "trick-next-flag", "ex-two-flags", "ex-unescape", "ex-lost-length", "ex-average")
def byte_stuffing():
    """Lengths and recovery on random byte streams."""
    for _ in range(300):
        d = [rnd.choice("AEFB") for _ in range(rnd.randint(0, 12))]
        s = byte_stuff(d)
        assert byte_unstuff(s) == d and 2 + len(s) == 2 + len(d) + sum(x in "EF" for x in d)
    assert "".join(byte_stuff("AFEB")) == "AEFEEB" and "".join(byte_stuff("FF")) == "EFEF" and byte_unstuff(list("EEEFA")) == list("EFA")
    assert F(1024 * 2, 256) == 8

    def cut(stream):
        out, i = [], 0
        while i < len(stream) and isinstance(stream[i], int) and stream[i] > 0:
            out.append(tuple(stream[i:i + stream[i]]))
            i += stream[i]
        return out
    frames = [(5, "a", "b", "c", "d"), (3, "e", "f"), (4, "g", "h", "i"), (4, "j", "k", "l")]
    good = [x for f in frames for x in f]
    bad = good[:]
    bad[5] = 4
    assert cut(good) == frames and [f for f in cut(bad) if f in frames] == frames[:1]
    # With flags: frame 2 of 9 loses a byte's value, the next flag starts frame 3.
    line = "".join("F" + "".join(byte_stuff(f"{chr(97 + i)}{i}")) + "F" for i in range(9))
    hurt = line.replace("b1", "b9")
    assert [i for i, (a, b) in enumerate(zip(line.split("FF"), hurt.split("FF"))) if a != b] == [1]


@proves("trick-bits-or-bytes", "trick-flip-20", "ex-all-stations", "ex-ppp-bytes", "ex-overhead", "ex-both-ways")
def hdlc_and_ppp():
    """RFC 1662: 7D, then the byte XOR 20. Shares of data."""
    def ppp(data):
        return [x for b in data for x in ([0x7D, b ^ 0x20] if b in (0x7E, 0x7D) else [b])]
    assert ppp([0x7E, 0x41, 0x7D]) == [0x7D, 0x5E, 0x41, 0x7D, 0x5D] and ppp([0x7E, 0x41]) == [0x7D, 0x5E, 0x41]
    assert byte_stuff("F") == ["E", "F"]  # in the general scheme the byte itself stays
    assert stuff("11111111") == "111110111"
    assert round(100 * 1500 / 1508, 1) == 99.5 and round(100 * 40 / 48, 1) == 83.3
    arrived = [0, 1, 2]
    assert next(n for n in range(8) if n not in arrived) == 3


# ───────────────────────────────────────────────────────────────────── 3  distance
def xor(a, b):
    return "".join("01"[x != y] for x, y in zip(a, b))


def closed(ws):
    return all(xor(a, b) in ws for a in ws for b in ws)


def lightest(ws):
    return min(w.count("1") for w in ws if "1" in w)


@proves("trick-same-parity", "trick-lightest", "ex-two-words", "ex-parity-bit", "ex-repeat", "ex-closed", "ex-both", "cse-2017-2-cs-34", "it-2007-cs-43", "cse-1995-a-12")
def distances():
    """Detect and correct counted by flipping bits, for the codes of the lesson and for random ones."""
    for name, d in {"four": 3, "parity": 2, "five times": 5, "closed": 3}.items():
        ws = CODES[name]
        assert (code_distance(ws), most(detects, ws), most(corrects, ws)) == (d, d - 1, (d - 1) // 2), name
    for _ in range(60):
        n = rnd.randint(3, 7)
        ws = rnd.sample([format(v, f"0{n}b") for v in range(2**n)], rnd.randint(2, 4))
        d = code_distance(ws)
        assert most(detects, ws) == d - 1 and most(corrects, ws) == (d - 1) // 2
        if len({w.count("1") % 2 for w in ws}) == 1:
            assert d % 2 == 0
    assert code_distance(["000", "011", "111"]) == 1 and code_distance(["0000", "0011", "1111"]) == 2
    ok = ["000", "011", "101", "110"]
    assert closed(ok) and lightest(ok) == code_distance(ok) == 2
    not_ok = ["000", "110", "111"]
    assert not closed(not_ok) and lightest(not_ok) == 2 and code_distance(not_ok) == 1
    assert closed(CODES["closed"]) and lightest(CODES["closed"]) == 3
    assert distance("101101", "110100") == 3 and xor("101101", "110100") == "011001"

    def both(d, t, s):
        """Two words d apart: repairs t, and no word with t+1 to s errors is within t of the other one."""
        a, b = "0" * d, "1" * d
        return 2 * t < d and all(distance(flips(a, p), b) > t for j in range(t + 1, s + 1) for p in itertools.combinations(range(d), min(j, d)))
    for t in range(1, 4):
        for s in range(t + 1, 6):
            assert min(d for d in range(1, 12) if both(d, t, s)) == t + s + 1
    p17 = "00000 01011 10101 11110".split()
    option_with("cse-2017-2-cs-34", f"p={code_distance(p17)}", f"q={most(corrects, p17)}")
    p07 = "00000000 00001111 01010101 10101010 11110000".split()
    assert {w.count("1") % 2 for w in p07} == {0}
    option_with("it-2007-cs-43", str(most(corrects, p07)))
    option_with("cse-1995-a-12", str(code_distance("000000 010101 101010 000111 011001 111111".split())))


def two_way(rows):
    wide = [r + str(r.count("1") % 2) for r in rows]
    return wide + ["".join(str(sum(r[c] == "1" for r in wide) % 2) for c in range(len(wide[0])))]


def odd(block):
    return ([i for i, r in enumerate(block) if r.count("1") % 2], [c for c in range(len(block[0])) if sum(r[c] == "1" for r in block) % 2])


def flip_places(block, places):
    n = len(block[0])
    return [flips(r, [p - 1 - i * n for p in places if i * n < p <= i * n + n]) for i, r in enumerate(block)]


@proves("trick-most", "trick-closed", "ex-single", "ex-same-row", "ex-rectangle", "ex-three-rows", "ex-span", "it-2008-it-66", "it-2004-it-84")
def parity_checks():
    """The least number of flips is searched for, for every pattern of odd rows and columns of a small block."""
    block = two_way(FIGS["two-way"]["data"]["rows"])
    cells = range(1, 21)
    assert odd(block) == ([], [])
    least = {}
    for n in range(0, 5):
        for p in itertools.combinations(cells, n):
            r, c = odd(flip_places(block, p))
            least.setdefault((len(r), len(c)), n)
            if 0 < n < 4:
                assert r or c  # up to three wrong bits are always noticed
    assert all(n == max(k) for k, n in least.items() if k != (0, 0)) and least[(3, 1)] == 3 and least[(3, 3)] == 3 and least[(2, 4)] == 4
    assert odd(flip_places(block, [1, 3, 6, 8])) == ([], [])  # and yet four are wrong
    assert [len(x) for x in odd(flip_places(block, [7, 9]))] == [0, 2]
    assert [len(x) for x in odd(flip_places(block, [2, 7, 12]))] == [3, 1]
    got = ["10111", "01101", "11101", "00011"]
    assert odd(got) == ([1], [2]) and flip_places(got, [8]) == block and block[1] == "01001"
    base = "1011001" + str("1011001".count("1") % 2)
    assert flips(base, [0, 3]).count("1") % 2 == 0 and flips(base, [0, 3, 5]).count("1") % 2 == 1
    assert xor("101100", "011010") == "110110" and xor("0110", "1100") == "1010"
    assert (xor("0001", "0111").count("1")) % 2 == 0  # two odd words give an even one
    three = ("0101011", "1001101", "1110001")
    span = {"0000000"}
    for w in three:
        span |= {xor(w, x) for x in span}
    good = [n for n, w in enumerate(("0010111", "0110110", "1011010", "0111010"), 1) if w in span]
    assert good == [1, 3]
    option_with("it-2004-it-84", "1 and 3")
    table = ["01010011", "11001110", "00010100", "01101010", "11000110"]
    option_with("it-2008-it-66", str(max(map(len, odd(table)))))


# ───────────────────────────────────────────────────────────────────── 4  Hamming
def need(m):
    return next(r for r in itertools.count(1) if 2**r >= m + r + 1)


@proves("trick-limits", "ex-four-data", "ex-byte", "ex-total", "ex-double", "cse-1992-a-1-ii")
def how_many():
    """The bound against real encodings: every single error gets its own answer."""
    for m in range(1, 60):
        w = hamming_encode(word(m))
        assert len(w) == m + need(m)
        assert {syndrome(flips(w, [i])) for i in range(len(w))} == set(range(1, len(w) + 1)) and syndrome(w) == 0
        assert need(m) == next(r for r, most_ in zip(range(2, 8), (1, 4, 11, 26, 57, 120)) if m <= most_)
    assert (need(12), need(4), need(8), need(16), need(11)) == (5, 3, 4, 5, 4)
    code = [hamming_encode(format(v, "04b")) for v in range(16)]
    wide = [w + str(w.count("1") % 2) for w in code]
    assert code_distance(code) == 3 and code_distance(wide) == 4 and len(wide[0]) == 8 and detects(wide, 3) and corrects(wide, 1)
    from cnlib import BANK
    assert BANK["cse-1992-a-1-ii"]["answer"].startswith("4 parity bits") and BANK["cse-1992-a-1-ii"]["answer"].endswith("4")


def data_places(n):
    return [p for p in range(1, n + 1) if p & (p - 1)]


@proves("trick-xor-places", "trick-one-unknown", "ex-who", "ex-eight", "ex-reversed", "ex-unknown", "cse-2021-1-cs-29")
def compute():
    """The XOR of places against the check bits made group by group."""
    for _ in range(300):
        d = word(rnd.randint(1, 20))
        w = hamming_encode(d)
        s = 0
        for p in data_places(len(w)):
            s ^= p if w[p - 1] == "1" else 0
        checks = [p for p in range(1, len(w) + 1) if not p & (p - 1)]
        assert all(w[c - 1] == str(int(bool(s & c))) for c in checks)
    assert 3 ^ 6 ^ 7 == 2 and hamming_encode("1011") == "0110011" and "0110011"[::-1] == "1100110"
    assert hamming_encode("10110101") == "001101100101" and 3 ^ 6 ^ 7 ^ 10 ^ 12 == 4
    assert hamming_encode("0110")[::-1] == "0110011" and 5 ^ 6 == 3
    a, b = hamming_encode("00000010"), hamming_encode("00000000")
    assert [i + 1 for i in range(12) if a[i] != b[i]] == [1, 2, 8, 11]
    fits = [(x, y) for x in "01" for y in "01" if syndrome(f"1{x}0011{y}"[::-1]) == 0]
    assert fits == [("1", "0")]
    paper = [(x, y) for x in "01" for y in "01" if syndrome(f"110{x}{y}0100110"[::-1]) == 0]
    # d8 d7 d6 d5 c8 d4 d3 d2 c4 d1 c2 c1 = 1 1 0 x y 0 1 0 0 1 1 0
    assert paper == [("0", "0")]
    option_with("cse-2021-1-cs-29", "$x$ is 0", "$y$ is 0")


@proves("trick-xor-all", "ex-check-bit", "ex-from-behind", "ex-innocent", "ex-nowhere", "cse-1994-b-32")
def repair():
    """One wrong bit is always named; two name an innocent place or none."""
    for _ in range(200):
        w = hamming_encode(word(rnd.randint(2, 15)))
        i, j = rnd.sample(range(len(w)), 2)
        assert syndrome(flips(w, [i])) == i + 1
        s = syndrome(flips(w, [i, j]))
        assert s == (i + 1) ^ (j + 1) and s not in (0, i + 1, j + 1)
    assert syndrome("0110111") == 5 and flips("0110111", [4]) == "0110011"
    assert syndrome(flips(hamming_encode("1011"), [3])) == 4
    got = "0010011"[::-1]
    assert syndrome(got) == 6 and flips(got, [5])[::-1] == "0110011"
    assert syndrome(flips(hamming_encode("1011"), [2, 4])) == 6
    assert syndrome(flips(hamming_encode("10110101"), [4, 7])) == 13 > 12
    from cnlib import BANK
    paper = "1000110"[::-1]
    assert syndrome(paper) == 6 and flips(paper, [5])[::-1] == "1100110" and "1100110" in BANK["cse-1994-b-32"]["answer"]


# ───────────────────────────────────────────────────────────────────────── 5  CRC
def add(a, b):
    return xor(a, b)


def by_powers(message, g):
    r, total = len(g) - 1, "0" * (len(g) - 1)
    for i, b in enumerate(reversed(message)):
        if b == "1":
            total = add(total, crc("1" + "0" * i, g))
    assert len(total) == r
    return total


def folded(message, r):
    s, total = message + "0" * r, "0" * r
    s = s.zfill(-(-len(s) // r) * r)
    for i in range(0, len(s), r):
        total = add(total, s[i:i + r])
    return total


@proves("trick-add-rests", "trick-fold", "ex-degree", "ex-zero", "ex-receive", "ex-options", "ex-fold", "cse-2026-2-cs-33", "cse-2021-2-cs-34", "cse-2017-1-cs-32", "cse-2007-cs-68", "it-2005-cs-78")
def division():
    """Long division against remainders of single powers, and against folding where G has two terms."""
    for _ in range(300):
        m, g = "1" + word(rnd.randint(0, 11)), "1" + word(rnd.randint(1, 4)) + "1"
        assert by_powers(m, g) == crc(m, g) and crc_ok(m + crc(m, g), g)
        r = rnd.randint(2, 5)
        assert folded(m, r) == crc(m, "1" + "0" * (r - 1) + "1")
    assert [crc("1" + "0" * i, "1011") for i in range(5)] == ["011", "110", "111", "101", "001"]
    assert folded("1101", 3) == "100" != crc("1101", "1011") == "001"
    assert add("001", "101") == "100" == crc("11000", "1011")
    assert len("1101011" + crc("1101011", "10011")) == 11
    assert crc("10110", "1011") == "000" and crc("10111", "1001") == "101" == folded("10111", 3)
    assert add(crc("1101", "1011"), "011") == "010" and not crc_ok("1101011", "1011")
    assert [w for w in ("1001110", "1001101", "1001011", "1001000") if crc_ok(w, "1011")] == ["1001110"]
    option_with("cse-2026-2-cs-33", folded("110001011", 3))
    option_with("cse-2021-2-cs-34", crc("11000", "1011"))
    option_with("cse-2017-1-cs-32", "01011011" + by_powers("01011011", "1011"))
    pick("cse-2007-cs-68", {o: t == "11001001" + folded("11001001", 3) for o, t in options("cse-2007-cs-68").items()})
    option_with("it-2005-cs-78", crc("1010001101", poly(5, 4, 2, 0)))


def divides(g, e):
    e = e.lstrip("0")
    return bool(e) and crc_ok(e.zfill(len(g)), g)


def bursts(n):
    return ["1" + "".join(p) + "1" for p in itertools.product("01", repeat=n - 2)]


@proves("trick-put-one", "trick-degree", "ex-terms", "ex-like-g", "ex-seven-apart", "ex-share", "cse-2009-cs-48")
def caught():
    """Every error pattern of a short frame, for every generator up to degree 5."""
    for v in range(5, 64, 2):
        g = format(v, "b")
        r = len(g) - 1
        odd_ones = any(divides(g, format(e, "011b")) for e in range(1, 2**11) if bin(e).count("1") % 2)
        assert odd_ones == (g.count("1") % 2 == 1)
        assert not any(divides(g, b) for n in range(2, r + 1) for b in bursts(n)) and not divides(g, "1000000")
        assert [b for b in bursts(r + 1) if divides(g, b)] == [g]
        for n in (r + 2, r + 3):
            assert sum(divides(g, b) for b in bursts(n)) * 2**r == len(bursts(n))
    assert divides("1001", "1001000") and "1001".count("1") == 2
    assert bin(0x11021).count("1") == 4 and "11101".count("1") == 4
    assert flips("1101001", [1, 3, 4]) == "1000101" and crc_ok("1000101", "1011") and xor("1101001", "1000101") == "0101100"
    assert [k for k in range(1, 22) if divides("1011", "1" + "0" * (k - 1) + "1")] == [7, 14, 21]
    assert sum(divides("10011", b) for b in bursts(5)) == 1 and len(bursts(5)) == 8
    option_with("cse-2009-cs-48", "$1 + x$ is a factor")


# ──────────────────────────────────────────────────────────────────── 6  checksum
def fold_sum(total, bits=16):
    return (total & (2**bits - 1)) + (total >> bits)


@proves("trick-late", "ex-four-bits", "ex-receiver", "ex-unseen", "ex-ttl", "ex-all-ones")
def sums():
    """Wrapping once at the end, twice if needed, against wrapping after each word."""
    for _ in range(500):
        ws = [rnd.randrange(65536) for _ in range(rnd.randint(1, 9))]
        s = sum(ws)
        while s > 0xFFFF:
            s = fold_sum(s)
        assert 0xFFFF - s == checksum(ws) and checksum(ws + [checksum(ws)]) == 0
        assert checksum(ws) == checksum(rnd.sample(ws, len(ws)))
    assert sum((0x8A3C, 0x9512, 0x4001)) == 0x15F4F and fold_sum(0x15F4F) == 0x5F50 and 0xFFFF - 0x5F50 == 0xA0AF
    assert fold_sum(0x1FFFF) == 0x10000 and fold_sum(0x10000) == 1
    assert checksum([11, 6, 12], 4) == 1 and 11 + 6 + 12 == 0b11101
    assert 0x4500 + 0x30 + 0xF21C == 0x1374C and checksum([0x4500, 0x30, 0xF21C]) == 0xC8B2
    assert 0x3A01 + 0x1200 == 0x3A02 + 0x11FF == 0x4C01
    assert checksum([0x4006, 0xB1E6]) == 0x0E13 and checksum([0x3F06, 0xB1E6]) == 0x0F13
    assert checksum([0, 0x4A3B]) == checksum([0xFFFF, 0x4A3B]) == 0xB5C4
    g = "1" + "0" * 3 + "1" + "0" * 6 + "1" + "0" * 4 + "1"
    assert len(g) == 17 and not divides(g, "1" * 16)


@proves("trick-hardware", "ex-header-only", "ex-swap", "ex-every-hop", "it-2006-cs-19")
def who_uses_what():
    """Two words change places: the sum stays, the CRC does not. Fields as in the RFCs."""
    a, b, c = (int(w, 2) for w in FIGS["ex-swap"]["data"]["words"])
    bits = lambda ws: "".join(format(w, "08b") for w in ws)  # noqa: E731
    assert checksum([a, b, c], 8) == checksum([b, a, c], 8) and crc(bits([a, b, c]), "10011") != crc(bits([b, a, c]), "10011")
    routers = 3
    assert (routers + 1, routers + 1, 1) == (4, 4, 1)
    option_with("it-2006-cs-19", "Ethernet frame includes a CRC field and IP packet includes a checksum field")


finish("03-framing-and-errors")
