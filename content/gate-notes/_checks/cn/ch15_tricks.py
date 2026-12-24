"""Chapter 15: every trick is proved where it works and where it is said to fail, every folded example is worked out."""
import math
import random
from fractions import Fraction as F

from _lib_delay import equal_links
from _lib_ip import along, block, dot, forward, net, num, usable
from _lib_link import bits_for, busy, cycle
from _lib_transport import rounds
from _tricks import finish, proves

csma = lambda a: 1 / (1 + 6.44 * a)
last = lambda cidr: dot(block(cidr)[1])


# ------------------------------------------------------------------- 01 the subject on one page

@proves("trick-last", "ex-need")
def the_last_sentence_decides():
    """The count of hosts depends on the prefix alone."""
    assert usable(22) == 1022 and usable(19) == 8190 == 2 ** (32 - 19) - 2


@proves("ex-sat")
def window_for_a_satellite():
    """1000 bits at 64 kbps, 270 ms: 36 frames, and 35 are not enough."""
    tt = F(1000, 64)
    assert float(tt) == 15.625 and round(float(cycle(tt, 0, 270) / tt), 2) == 35.56
    assert busy(36, tt, 270) == 1 > busy(35, tt, 270)


@proves("ex-both")
def rounds_become_time():
    """From 8 to 32 MSS below the threshold: two rounds of 20 ms."""
    assert rounds(3, start=8, threshold=64) == [8, 16, 32]


@proves("trick-cycle", "ex-equal", "ex-full", "ex-bits")
def count_the_cycle_in_frames():
    """W / c is what a run of the sender shows, with and without an ACK that takes time; 1 + 2a is right only without."""
    rng = random.Random(4)
    for _ in range(300):
        w, tt, tp, ack = rng.randint(1, 12), rng.randint(1, 6), rng.randint(0, 20), rng.randint(0, 1)
        assert busy(w, tt, tp, ack) == min(1, w * tt / cycle(tt, ack, tp))
    assert busy(4, 1, 4, 1) == F(2, 5) != F(4, 1 + 2 * 4)
    assert busy(1, 1, 1) == F(1, 3) and busy(3, 1, 1) == 1 > busy(2, 1, 1)
    assert cycle(2, 0, 4) / 2 == 5 and (bits_for(6), bits_for(10)) == (3, 4)
    assert (busy(2**3 - 1, 1, 5), busy(2**2, 1, 5)) == (F(7, 11), F(4, 11)) and [round(100 * x / 11, 1) for x in (7, 4)] == [63.6, 36.4]


@proves("trick-ceiling", "ex-just", "ex-far", "ex-rate")
def ceilings():
    """ALOHA stays below 1/2e and 1/e for every load; a window is full up to 1 + 2a = W."""
    loads = [i / 1000 for i in range(1, 5000)]
    assert max(g * math.exp(-2 * g) for g in loads) < 0.184 and max(g * math.exp(-g) for g in loads) < 0.3679
    assert all((busy(w, 2, a) == 1) == (1 + a <= w) for w in range(1, 9) for a in range(12))
    assert (busy(2, 2, 1), busy(1, 2, 1)) == (1, F(1, 2))
    assert [round(float(100 * x), 1) for x in (busy(7, 1, 4), busy(1, 1, 4), csma(4))] == [77.8, 11.1, 3.7] and csma(4) < 1 / (2 * math.e)
    assert (round(100 * csma(0.1), 1), round(100 * csma(1), 1)) == (60.8, 13.4) and round(100 * csma(1) / (10 * csma(0.1)), 1) == 2.2
    assert round(10 * csma(0.1), 2) == 6.08 and round(100 * csma(1), 1) == 13.4


@proves("trick-divide", "ex-small", "ex-third", "ex-two-masks")
def divide_by_the_step():
    """Octet // step * step is the network octet, for every prefix and every value; the last octet of a /20 says nothing."""
    for n in range(1, 31):
        i, step = (n - 1) // 8, 256 >> ((n - 1) % 8 + 1)
        for v in range(256):
            a = [10, 20, 30, 40]
            a[i] = v
            assert int(net(".".join(map(str, a)), n).split(".")[i]) == v // step * step
    assert net("172.16.75.9", 20) == "172.16.64.0"
    assert (net("192.168.1.77", 28), last("192.168.1.64/28"), usable(28)) == ("192.168.1.64", "192.168.1.79", 14)
    assert (net("10.4.130.77", 18), last("10.4.128.0/18")) == ("10.4.128.0", "10.4.191.255")
    a, b = "172.16.79.200", "172.16.80.1"
    assert net(a, 20) != net(b, 20) and net(a, 19) == net(b, 19)


def carry(path, ttl=64):
    """(frames, ttl at the end) over a path of S and R. A router takes 1 and builds a frame, a switch does nothing."""
    frame = 1
    for i, box in enumerate(path):
        if box == "R":
            ttl -= 1
            if ttl == 0:
                return ("dropped", path[:i + 1].count("R"))
            frame += 1
    return frame, ttl


@proves("trick-routers", "ex-near", "ex-back", "ex-trace")
def only_routers_count():
    """r routers and any switches in any order: r + 1 frames, TTL - r."""
    rng = random.Random(7)
    for _ in range(200):
        r, s = rng.randint(0, 6), rng.randint(0, 6)
        path = ["R"] * r + ["S"] * s
        rng.shuffle(path)
        assert carry("".join(path)) == (r + 1, 64 - r)
    assert carry("RRRRSSSSS")[0] == 5 and carry("S") == (1, 64) and carry("RRRRR", 3) == ("dropped", 3)
    out = {("192.168.1.5", 5000): ("103.21.4.9", 40001)}     # the NAT's table
    asked = (out["192.168.1.5", 5000], ("142.250.1.1", 443))
    answer = asked[::-1]
    assert answer[1][0] == "103.21.4.9" and {v: k for k, v in out.items()}[answer[1]][0] == "192.168.1.5"


@proves("trick-jumps", "ex-reno", "ex-tahoe", "ex-round")
def jumps():
    """Doublings to the threshold, then the difference."""
    for th in (2, 4, 8, 16, 32):
        for to in range(th, 60):
            assert rounds(80, threshold=th).index(to) == math.log2(th) + to - th
    assert rounds(40, threshold=32).index(40) == 13
    assert rounds(4, 16, 32, {1: "dup3"})[1:] == [8, 9, 10] and rounds(7, 16, 32, {1: "timeout"})[1:] == [1, 2, 4, 8, 9, 10]
    assert rounds(20, threshold=8).index(16) == 11


@proves("trick-cut", "ex-page", "ex-limit", "ex-pack")
def several_chapters():
    """The two chains of the main figure, the worked example, and the folded ones."""
    w = rounds(10, start=2, threshold=8)
    sent = [sum(w[:i]) for i in range(1, 6)]
    assert w[:5] == [2, 4, 8, 9, 10] and sent == [2, 6, 14, 23, 33] and sent[3] < 30 <= sent[4] and 5 * 50 == 250
    pieces = along(3020, [1520])
    assert [p.data for p in pieces] == [1496, 1496, 8]
    wire = sum(p.total + 18 for p in pieces)
    assert wire == 3114 == 3000 + 3 * 38 and wire * 8 / 1000 == 24.912
    assert 30 + 40 + 40 == 110
    # the window or the link, whichever is slower: a run of the sender with frames of 1000 bytes
    rate = lambda window, mbps, rtt: float(busy(window, F(8, mbps), F(rtt, 2) - F(4, mbps)) * mbps)
    assert rate(64, 10, 100) == 64_000 * 8 / 0.1 / 1e6 == 5.12 and rate(64, 2, 10) == 2
    assert float(8 * cycle(F(1000 + 8 + 16, 1000), 0, 1)) == 24.192


# ------------------------------------------------------------------- 02 every formula

@proves("trick-differ", "ex-doubt-baud", "ex-doubt-pipe", "ex-doubt-loss")
def test_where_they_differ():
    """Each doubt is decided by one small case, and k = 1 decides nothing."""
    assert 2 ** (1 - 1) == 2**1 - 1 and 2 ** (2 - 1) != 2**2 - 1
    hosts = [i for i in range(4) if i not in (0, 3)]
    assert len(hosts) == 2**2 - 2 == usable(30)
    assert math.log2(2) == 1 != 2
    assert all(equal_links(n, h, 1, 1) == n + h - 1 for n in range(1, 8) for h in range(1, 6))
    rng = random.Random(2)
    for p in (0.5, 0.9):
        runs, sent = 40000, 0
        for _ in range(runs):
            sent += 1
            while rng.random() < p:
                sent += 1
        assert abs(sent / runs - 1 / (1 - p)) < 0.03 / (1 - p) and abs(sent / runs - (1 + p)) > 0.4


# ------------------------------------------------------------------- 03 every trick

@proves("trick-condition", "ex-ack", "ex-hole", "ex-bridge")
def one_changed_word():
    """Three tricks, each with the case that breaks it."""
    assert cycle(8, 0, 1) == 10 and cycle(8, 1, 1) == 11
    assert all(F(k, k + 2) == F(k) / cycle(k, 0, 1) for k in range(1, 20)) and F(8, 11) != F(8, 10)
    table = [("10.0.0.0/24", "P"), ("10.0.0.64/26", "Q")]
    to = [forward(table, dot(num("10.0.0.0") + i)) for i in range(256)]
    assert (to.count("P"), to.count("Q")) == (192, 64)
    assert carry("RRR")[0] == 4 and carry("RSR")[0] == 3 and carry("SRSRSS")[0] == 3
    # an offset counts from the first datagram, also when a fragment is cut again
    assert along(4000, [1500, 620])[3].offset == 185


finish("15-revision")
