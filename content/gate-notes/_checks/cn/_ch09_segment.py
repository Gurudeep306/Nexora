"""Lesson tcp-segment: a stream of numbered bytes, cut, lost and put together again byte by byte, and headers unpacked from their hex digits."""
import math
import struct

from _practice import answer, choices
from _tricks import proves
from cnlib import options, pick


def cut(total, mss):
    """Sizes of the segments of a stream."""
    out = []
    while total:
        out.append(min(mss, total))
        total -= out[-1]
    return out


def receiver(first):
    """Give it (seq, size); it answers with the first number it does not have. It remembers single bytes, nothing cleverer."""
    here = set()

    def take(seq, size):
        here.update(range(seq, seq + size))
        n = first
        while n in here:
            n += 1
        return n
    return take


def acks(first, size, order):
    take = receiver(first)
    return [take(first + (k - 1) * size, size) for k in order]


def header(hexa):
    b = bytes.fromhex(hexa.replace(" ", ""))
    src, dst, seq, ack, off, flags, window = struct.unpack("!HHIIBBH", b[:16])
    return dict(src=src, dst=dst, seq=seq, ack=ack, length=(off >> 4) * 4, flags={n for i, n in enumerate(["FIN", "SYN", "RST", "PSH", "ACK", "URG"]) if flags >> i & 1}, window=window)


@proves("trick-any-size", "cse-2008-cs-14", "ex-pieces-tiny", "ex-pieces-big", "ex-mss-share")
def a_stream_has_no_limit():
    """Any write can be cut into segments; a UDP datagram must fit into one IP packet."""
    assert all(sum(cut(n, 1460)) == n and max(cut(n, 1460)) <= 1460 for n in (1, 1460, 1461, 70000, 10 ** 6))
    assert 65535 - 20 - 8 == 65507
    pick("cse-2008-cs-14", {k: t == "Any size" for k, t in options("cse-2008-cs-14").items()})
    assert cut(5000, 1500 - 40) == [1460, 1460, 1460, 620]  # ex-mss
    assert len(cut(8 * 100, 1460)) == 1
    segs = cut(1500 + 3500, 1460)
    assert len(segs) == 4 and 1460 < 1500 < 2 * 1460 and 1500 - 1460 == 40 and 1460 - 40 == 1420
    assert round(1460 / (1460 + 40 + 18), 3) == 0.962 and round(1 / (max(1 + 40, 46) + 18), 3) == 0.016


@proves("trick-subtract", "it-2004-it-28", "ex-count-back", "ex-count-zero", "ex-count-two-way")
def numbers_belong_to_bytes():
    """Counting bytes one by one gives SEQ + data, and the difference of two SEQ numbers; a SYN makes the difference one larger."""
    assert receiver(2400)(2400, 600) == 3000 and 3250 - 3000 == len(range(3000, 3250)) == 250  # ex-count
    assert len(range(230, 290)) == 60
    syn_seq, next_seq = 100, 100 + 1 + 0
    assert next_seq - syn_seq == 1 != 0
    pick("it-2004-it-28", {k: t == "byte" for k, t in options("it-2004-it-28").items()})
    take = receiver(5000)
    assert [take(5000, 1000), take(6000, 1000), take(7000, 500)][-1] == 7500
    last = range(1072, 1072 + 100)
    assert 2 * 536 == 1072 and last[-1] == 1171
    assert receiver(800)(800, 120) == 920 and receiver(4000)(4000, 50) == 4050


@proves("trick-hole", "it-2007-cs-14", "ex-hole-first", "ex-hole-mid", "ex-hole-two")
def the_ack_waits_at_the_hole():
    """The first missing byte, found by looking at every byte."""
    assert acks(1001, 500, [1, 3, 4, 2]) == [1501, 1501, 1501, 3001]  # ex-hole
    assert acks(230, 60, [2, 1]) == [230, 350]
    x, y = 290 - 230, acks(230, 60, [2])[0]
    pick("it-2007-cs-14", {k: t == f"{x} and {y}" for k, t in options("it-2007-cs-14").items()})
    assert acks(230, 60, [1])[0] == 290  # the other case of the shortcut
    five = acks(3000, 1000, [1, 2, 4, 5, 3])
    assert five == [4000, 5000, 5000, 5000, 8000] and five[-1] - five[-2] == 3000
    assert acks(0, 100, [1, 3, 4, 6, 2, 5]) == [100, 100, 100, 100, 400, 600]


@proves("trick-byte-13", "ex-dump-syn", "ex-dump-synack", "ex-dump-ip")
def headers_from_hex():
    """Unpacked by the struct module, not by our own counting."""
    rest = "C350 0050 00000001 00000001 {} 2000"
    flags = {h: header(rest.format("50 " + h))["flags"] for h in ("02", "12", "10", "11", "18", "04")}
    assert flags == {"02": {"SYN"}, "12": {"SYN", "ACK"}, "10": {"ACK"}, "11": {"FIN", "ACK"}, "18": {"ACK", "PSH"}, "04": {"RST"}}
    h = header(rest.format("80 10"))
    assert h["length"] == 32 and h["length"] - 20 == 12 and h["flags"] == {"ACK"}  # ex-dump
    assert (0x45 & 15) * 4 == 20
    syn = header("D431 01BB 00002710 00000000 7002 FAF0")
    assert (syn["dst"], syn["seq"], syn["length"] - 20, syn["flags"]) == (443, 10000, 8, {"SYN"})
    back = header("01BB D431 00007530 00002711 6012 8000")
    assert back["ack"] == syn["seq"] + 1 and back["flags"] == {"SYN", "ACK"} and back["length"] == 24
    assert 1052 - 5 * 4 - 8 * 4 == 1000


answer("nx-cn-09-03-q01", choices(A=600 <= 600, B=len(cut(600, 1460)) == 1, C=300 <= 600, D=False))
answer("nx-cn-09-03-q02", math.ceil(10000 / (1000 - 40)))
answer("nx-cn-09-03-q03", receiver(3000)(3000, 250) + receiver(7000)(7000, 400))
answer("nx-cn-09-03-q04", acks(0, 500, [1, 2, 4, 5, 7, 8, 3])[-1])
answer("nx-cn-09-03-q05", receiver(9000)(9000, 640 - 20 - 6 * 4))
_h = header("0050 0050 00000000 00000000 5011 4000")
answer("nx-cn-09-03-q06", choices(A=_h["length"] > 20, B=_h["length"] == 20 and _h["flags"] == {"FIN", "ACK"}, C=_h["length"] == 50, D=_h["window"] == 4000)[0])
