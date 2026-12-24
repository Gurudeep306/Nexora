"""Chapter 6, lesson 1: the Ethernet frame. Every number of the text, the tricks, the examples and the questions."""
from fractions import Fraction as F

from _lib_mac import frame_bytes
from _tricks import proves
from cnlib import key

FIELDS = dict(destination=6, source=6, type=2, crc=4)


def wire(data):
    """The bytes of one frame in the order of the wire, each with the name of its field, then the silence."""
    out = ["preamble"] * 7 + ["start"]
    out += ["destination"] * 6 + ["source"] * 6 + ["type"] * 2 + ["data"] * data
    while len(out) - 8 + 4 < 64:
        out.append("padding")
    return out + ["crc"] * 4 + ["gap"] * 12


def frame(data):
    return sum(1 for x in wire(data) if x not in ("preamble", "start", "gap"))


for n in range(0, 1501):
    w = wire(n)
    assert (w.count("padding"), frame(n), len(w)) == frame_bytes(n) and w.count("padding") == max(0, 46 - n)
assert sum(FIELDS.values()) == 18 and frame(400) == 418  # ex-fields
assert (frame(46), frame(1500)) == (64, 1518)


@proves("trick-18-38", "ex-fields-largest", "ex-fields-share", "ex-fields-file")
def fields():
    """1518 and 1538 bytes; 96.3 %; 1000 frames in 0.123 s."""
    assert all(frame(n) == n + 18 and len(wire(n)) == n + 38 for n in range(46, 1501))
    assert all(frame(n) == 64 and len(wire(n)) == 84 for n in range(46))
    assert (frame(1500), len(wire(1500))) == (1518, 1538) and (frame(1000), len(wire(1000))) == (1018, 1038)
    assert round(100 * 1000 / len(wire(1000)), 1) == 96.3
    assert F(1460000, 1500 - 40) == 1000 and F(1000 * 1538 * 8, 100) == 123040


@proves("trick-46", "ex-padding-none", "ex-padding-key", "ex-padding-receiver")
def padding():
    """18 bytes for ARP; none at 46 or for 10 bytes over TCP; 5 for a key press; 16 thrown away."""
    pad = lambda n: wire(n).count("padding")
    assert (pad(28), pad(46), pad(10 + 40), pad(41)) == (18, 0, 0, 5) and frame(47) == 65
    assert round(100 / len(wire(41)), 1) == 1.2
    assert frame(30) == 64 and 64 - 18 - 30 == pad(30) == 16


def kind(address):
    b = [int(x, 16) for x in address.split(":")]
    assert len(b) == 6
    first_on_wire = f"{b[0]:08b}"[::-1]  # the lowest bit of a byte leaves first
    if all(x == 255 for x in b):
        return "broadcast"
    return "group" if first_on_wire[0] == "1" else "local" if first_on_wire[1] == "1" else "maker"


@proves("trick-second-digit", "ex-address-maker", "ex-address-local", "ex-address-move", "it-2004-it-27")
def addresses():
    """01:… and 33:… are groups; 5e:… and da:… single and local; 2^24 cards for one maker; unique everywhere."""
    for first in range(255):
        assert (kind(f"{first:02x}:00:00:00:00:01") == "group") == (f"{first:02x}"[1] in "13579bdf")
    assert kind("01:00:5e:00:00:fb") == kind("33:33:00:00:00:01") == "group" and kind("ff:ff:ff:ff:ff:ff") == "broadcast"
    assert kind("da:4f:10:22:9c:01") == kind("5e:10:3c:00:12:7b") == "local" and kind("00:1a:2b:3c:4d:5e") == "maker"
    assert 2 ** (48 - 24) == 16_777_216
    key("it-2004-it-27", "D")


def arrivals(data, mbps, cables=1):
    """Time in µs between two frames, when all cables are full."""
    return F(len(wire(data)) * 8, mbps) / cables


@proves("trick-share-time", "ex-rate-large", "ex-rate-giga", "ex-rate-ports", "it-2006-cs-66")
def rate():
    """6.72 µs and 148,809 a second; 8,127; 0.672 µs; 0.084 µs; 3.36 µs."""
    assert arrivals(46, 100) == F(672, 100) and int(10**6 / arrivals(46, 100)) == 148809
    assert arrivals(1500, 100) == F(12304, 100) and int(10**6 / arrivals(1500, 100)) == 8127
    assert int(F(148809, 8127)) == 18
    assert arrivals(46, 1000) == F(672, 1000) and round(1 / float(arrivals(46, 1000)), 3) == 1.488
    assert arrivals(46, 1000, 8) == F(84, 1000)
    assert arrivals(46, 100, 2) == F(336, 100)
    key("it-2006-cs-66", "B")


# ---- practice
assert max(n for n in range(1473) if n + 28 <= 1500) == 1472 and 1518 - 28 == 1490  # q01
assert wire(38).count("padding") == 8  # q02
assert [kind(a) for a in ("33:33:00:00:00:01", "ff:ff:ff:ff:ff:ff", "01:80:c2:00:00:00", "5e:10:3c:00:12:7b")] == ["group", "broadcast", "group", "local"]  # q03
assert 10**6 / arrivals(462, 100) == 25000 and int(F(10**8, 480 * 8)) == 26041  # q04
assert round(10 * wire(20).count("data") / len(wire(20)), 2) == 2.38  # q05
assert (round(200 / 58, 2), round(200 / 64, 1)) == (3.45, 3.1)
