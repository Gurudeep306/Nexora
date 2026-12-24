"""Chapter 14: the practice questions of the revision pages, worked out from their words."""
import math
from fractions import Fraction as F
from itertools import combinations

from _lib_ip import aggregate, along, block, forward, fragment, vlsm
from _lib_link import bits_for, code_distance, crc, crc_ok, cycle, go_back_n
from _lib_mac import min_frame, window as picks
from _lib_signals import shannon
from _lib_transport import rounds, token_bucket
from _practice import all_answered, answer, choices, near

# ---- every formula
# Units as (bits, seconds, metres): a formula is a number of bits when its unit is (1, 0, 0).
UNIT = {"R": (1, -1, 0), "Tp": (0, 1, 0), "d": (0, 0, 1), "v": (0, -1, 1), "L": (1, 0, 0)}


def unit(**powers):
    return tuple(sum(UNIT[k][i] * p for k, p in powers.items()) for i in range(3))


BITS = (1, 0, 0)
answer("nx-cn-14-02-q01", choices(A=unit(R=1, Tp=1) == BITS, B=unit(Tp=1, L=-1, R=1) == BITS, C=unit(d=1, L=-1) == BITS, D=unit(d=1, R=1, v=-1) == BITS))
near("nx-cn-14-02-q02", 64 * 1024 * 8 / 0.128 / 1e6)
answer("nx-cn-14-02-q03", {1: "A", 5: "B", 10: "C", 0.1: "D"}[10])  # L v = 2 d R: d times R is constant
answer("nx-cn-14-02-q04", next(tp for tp in range(1, 100) if 4 / (4 + 2 * tp) == 0.25))
answer("nx-cn-14-02-q05", choices(A=2**0 != 2**1 - 1, B=2**1 != 2**2 - 1, C=2**2 != 2**3 - 1, D=False))


def store_and_forward(packets, links, tt):
    free, at = [0] * links, 0
    for _ in range(packets):
        at = 0
        for i in range(links):
            free[i] = at = max(at, free[i]) + tt
    return at


answer("nx-cn-14-02-q06", store_and_forward(6, 4, 2))
wait = [i / (1 - i) for i in (0.9, 0.99, 0.999, 0.9999)]
assert all(b > 5 * a for a, b in zip(wait, wait[1:]))
answer("nx-cn-14-02-q07", "B")
n, rate = 32, 10**9
answer("nx-cn-14-02-q08", next(k for k, t in dict(A=2**n / rate, B=2**n * rate / 8, C=2**n / 8 / rate, D=8 * 2**n / rate).items() if math.isclose(t * rate / 8, 2**n)))


# ---- the whole subject on one page
def sr_bits(bits, rate, tp):
    """Bits per second and seconds: cycle, full window, two windows of numbers."""
    tt = F(bits, rate)
    full = math.ceil(cycle(tt, 0, tp) / tt)
    return bits_for(2 * full)


pieces = lambda total, mtu: len(along(total, [mtu]))
answer("nx-cn-14-01-q01", choices(A=False, B=pieces(2000, 700) != pieces(4000, 700), C=False, D=pieces(2000, 700) != pieces(2000, 1500)))
answer("nx-cn-14-01-q02", sr_bits(4000, 2_000_000, F(8, 1000)))
EFF = {"A": lambda a: 1 / (1 + 2 * a), "B": lambda a: 1 / (1 + 6.44 * a), "C": lambda a: 1 / math.e, "D": lambda a: 1 / (1 + a)}
answer("nx-cn-14-01-q03", next(k for k, f in EFF.items() if f(0.05) == f(0.1)))
first, last = next((a, z) for a, z in (block(f"10.20.{x}.0/19") for x in range(0, 256, 32)) if a <= (10 << 24) + (20 << 16) + (77 << 8) + 4 <= z)
assert (last - 1) & 255 == 254
answer("nx-cn-14-01-q04", (last - 1) >> 8 & 255)


def frames_on(path):
    """The source address of the frame on each link: only a host and a router (R, or N with a NAT) write their own."""
    src, seen = "host", ["host"]
    for i, box in enumerate(path):
        src = f"{box}{i}" if box in "RN" else src
        seen.append(src)
    return len(set(seen))


answer("nx-cn-14-01-q05", frames_on("SRRSNSR"))
w = rounds(60, start=1, threshold=12)
answer("nx-cn-14-01-q06", w.index(24))
answer("nx-cn-14-01-q07", "A")
answer("nx-cn-14-01-q08", code_distance(["00000", "01011", "10101", "11110"]) - 1)
answer("nx-cn-14-01-q09", ["A", "B", "D"])
answer("nx-cn-14-01-q10", 4001 + 600)
answer("nx-cn-14-01-q11", "A")
answer("nx-cn-14-01-q12", {"101": "A", "111": "B", "011": "C", "110": "D"}[crc("110101", "1011")[-3:]])
answer("nx-cn-14-01-q13", min_frame(10**9, 200, 2 * 10**8) / 8)
answer("nx-cn-14-01-q14", along(4000, [1500])[2].offset)
answer("nx-cn-14-01-q15", {"P": "A", "Q": "B", "R": "C", "S": "D"}[forward([("10.0.0.0/8", "P"), ("10.32.0.0/11", "Q"), ("10.48.0.0/12", "R"), ("default", "S")], "10.50.1.1")])


def page(files, rtt, at_once):
    """Non-persistent HTTP: the HTML file alone, then the others in groups. Two round trips for each group."""
    return (1 + math.ceil((files - 1) / at_once)) * 2 * rtt


answer("nx-cn-14-01-q16", page(6, 40, 1))
answer("nx-cn-14-01-q17", picks(3))
answer("nx-cn-14-01-q18", "B")
one = lambda *p: len(aggregate(p)) == 1
answer("nx-cn-14-01-q19", choices(A=one("192.168.4.0/24", "192.168.5.0/24"), B=one("192.168.5.0/24", "192.168.6.0/24"), C=one("192.168.6.0/24", "192.168.7.0/24"), D=one("192.168.4.0/24", "192.168.5.0/25")))
answer("nx-cn-14-01-q20", shannon(4000, 15) / 1000)
answer("nx-cn-14-01-q21", "A")
answer("nx-cn-14-01-q22", len(go_back_n(8, 4, lambda k: k == 3, 1, 3)))
answer("nx-cn-14-01-q23", min(2 + 9, 5 + 4))
w = rounds(20, threshold=8, events={8: "dup3"})
assert w[7] == 12
answer("nx-cn-14-01-q24", w[7 + 4])
answer("nx-cn-14-01-q25", token_bucket(2, 2, 10, 100)[0] * 1000)
used = vlsm("10.0.0.0/22", {"a": 500, "b": 200, "c": 100})
answer("nx-cn-14-01-q26", 1024 - sum(2 ** (32 - int(p.split("/")[1])) for p in used.values()))

# ---- when a trick fails
answer("nx-cn-14-03-q01", 100 * 4 / cycle(4, 2, 2))
table = [("10.1.0.0/24", "P"), ("10.1.0.128/26", "Q")]
answer("nx-cn-14-03-q02", sum(forward(table, f"10.1.0.{i}") == "P" for i in range(256)))
answer("nx-cn-14-03-q03", frames_on("SRSRS"))
sees = lambda mask, me, other: me // 2 ** (32 - mask) == other // 2 ** (32 - mask)
answer("nx-cn-14-03-q04", {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[sees(25, 100, 130), sees(24, 130, 100)])
second = along(4000, [1500])[1]
assert second.offset == 185 and second.data == 1480 and second.more
answer("nx-cn-14-03-q05", fragment(second, 620)[2].offset)
answer("nx-cn-14-03-q06", min(16, 10) - 6)
answer("nx-cn-14-03-q07", 700 + 1 + 100)
answer("nx-cn-14-03-q08", 100 * min(F(1), F(10, 6)))
always = lambda errors: all(not crc_ok("".join("1" if i in e else "0" for i in range(10)), "1011") for e in errors)
answer("nx-cn-14-03-q09", choices(A=always(combinations(range(10), 1)), B=always(combinations(range(10), 2)), C=always(combinations(range(10), 3)), D=always((i, *m, i + 2) for i in range(8) for m in ((), (i + 1,)))))
answer("nx-cn-14-03-q10", page(8, 25, 3))

all_answered("nx-cn-14")
