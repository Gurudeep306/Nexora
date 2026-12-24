"""Lesson ports-and-udp: sockets found by comparing values, checksums added bit by bit, and what each protocol promises."""
import struct

from _practice import answer, choices
from _tricks import proves
from cnlib import options, pick

# What a protocol does, from RFC 768 and RFC 9293 with RFC 2018 and RFC 5681.
UDP = {"ports"}
TCP = {"ports", "order", "repair", "no duplicates", "slows down", "full duplex", "sack option", "byte stream"}


def checksum(words):
    """Added in 16 single-bit columns with an end-around carry, not with Python's big numbers."""
    total = [0] * 16
    for w in words:
        carry = 1
        while carry:  # the second round brings the carry in at the right
            carry_in = 0 if carry == 1 else 1
            add = [w >> i & 1 for i in range(16)] if carry == 1 else [0] * 16
            c = carry_in
            for i in range(16):
                s = total[i] + add[i] + c
                total[i], c = s & 1, s >> 1
            carry = 2 if c else 0
    s = sum(b << i for i, b in enumerate(total))
    return s, 0xFFFF ^ s


def sockets(proto, segments):
    """How many different sockets the (source, destination) pairs reach."""
    return len({d if proto == "UDP" else (s, d) for s, d in segments})


@proves("trick-must", "cse-2003-cs-28", "ex-swap-web", "ex-swap-dns", "ex-port-count")
def program_to_program():
    """What UDP does is the common part."""
    asked = {"A": "repair", "B": "no duplicates", "C": "order", "D": "ports"}
    pick("cse-2003-cs-28", {k: v in UDP & TCP for k, v in asked.items()})
    assert all(v in TCP for v in asked.values())
    assert 65535 - 49152 + 1 == 16384 and 2 * 16384 == 32768


@proves("trick-two-or-four", "ex-sockets-udp", "ex-sockets-tcp", "ex-count-sockets")
def two_values_or_four():
    """The number of sockets is the number of different keys."""
    web = ("S", 80)
    assert sockets("UDP", [(("A", 5000), web), (("B", 5000), web)]) == 1 and sockets("TCP", [(("A", 5000), web), (("B", 5000), web)]) == 2  # ex-demux
    assert sockets("UDP", [(("A", 5000), web), (("A", 5001), web)]) == 1 and sockets("TCP", [(("A", 5000), web), (("A", 5001), web)]) == 2
    three = [(("A", 5000), web), (("B", 5000), web), (("A", 5001), web)]
    assert sockets("UDP", three) == 1
    open_now = {(("A", 5000), web), (("B", 5000), web)}
    assert (("A", 5001), web) not in open_now
    assert sockets("TCP", [((c, p), web) for c in range(40) for p in range(6)]) + 1 == 241


@proves("trick-hex-sum", "trick-sum-blind", "ex-udp-max", "ex-sum-two", "ex-sum-swap")
def sums():
    """The hex shortcut equals the column sum on many inputs; one flipped bit is always seen, a swap never."""
    import random
    r = random.Random(9)
    for _ in range(300):
        w = [r.randrange(65536) for _ in range(r.randrange(2, 6))]
        t = sum(w)
        while t > 0xFFFF:
            t = (t & 0xFFFF) + (t >> 16)
        s, c = checksum(w)
        assert t == s and checksum(w + [c])[0] == 0xFFFF
        assert checksum([w[1], w[0]] + w[2:])[1] == c
        bit = [w[0] ^ 1 << r.randrange(16)] + w[1:]
        assert checksum(bit + [c])[0] != 0xFFFF
    assert checksum([0x6660, 0xD555, 0x8F0C]) == (0xCAC2, 0x353D) and 0x6660 + 0xD555 + 0x8F0C == 0x1CAC1  # ex-sum
    assert checksum([0xF0F0, 0x1234]) == (0x0325, 0xFCDA)
    good = checksum([0x4500, 0x0028, 0xC0A8])[1]
    assert checksum([0x0028, 0x4500, 0xC0A8])[1] == good == checksum([0x4501, 0x0027, 0xC0A8])[1]
    src, dst, length, _ = struct.unpack("!4H", bytes.fromhex("C350003500241A2B"))
    assert (length - 8, length + 20) == (28, 56)  # ex-length
    assert 65507 + 8 == 65515 and 65515 + 20 == 65535 == 2 ** 16 - 1


@proves("trick-late", "ex-choose-call", "ex-choose-dns", "ex-choose-false", "cse-2015-3-cs-22", "cse-2013-cs-12", "cse-2012-cs-22", "it-2004-it-23")
def which_protocol():
    """A program that needs something only TCP has takes TCP, any other one UDP."""
    needs = {"real time multimedia": set(), "file transfer": {"repair", "order"}, "DNS": set(), "email": {"repair", "order"}}
    chosen = ["TCP" if v & (TCP - UDP) else "UDP" for v in needs.values()]
    pick("cse-2013-cs-12", {k: t.replace(" and ", ", ").replace(" ", "") == ",".join(chosen) for k, t in options("cse-2013-cs-12").items()})
    pick("cse-2012-cs-22", {k: t == chosen[3] for k, t in options("cse-2012-cs-22").items()})
    truth = {"I": "full duplex" in TCP, "II": "sack option" not in TCP, "III": "message stream" in TCP}
    pick("cse-2015-3-cs-22", {"A": truth == {"I": True, "II": False, "III": False}, "B": False, "C": False, "D": all(truth.values())})
    pick("it-2004-it-23", {"A": "minimum rate" not in TCP, "B": "order" not in TCP, "C": "slows down" not in TCP, "D": "repair" not in TCP})
    assert (40, 40 + 40) == (40, 80)


answer("nx-cn-09-01-q01", choices(A="ports" in UDP & TCP, B="repair" in UDP, C="ports" in UDP, D="slows down" in UDP))
answer("nx-cn-09-01-q02", sockets("UDP", [((c, p), ("S", 5353)) for c in range(3) for p in range(2)]) + sockets("TCP", [((c, p), ("S", 80)) for c in range(3) for p in range(4)]) + 1)
answer("nx-cn-09-01-q03", {0x8000: "A", 0x7FFF: "B", 0xFFFF: "C", 0x8001: "D"}[checksum([0x8000, 0x8001, 0x7FFE])[1]])
answer("nx-cn-09-01-q04", (1208 - 8) + (1208 + 20))
answer("nx-cn-09-01-q05", ["A", "C", "D"])  # only the statement needs repair and order; a connection has two ends
