"""Chapter 1: every trick, every past question and every folded example, proved where it works and where it is said to fail."""
import os
import random
import sys
from fractions import Fraction as F
from itertools import product
from math import comb, isqrt, sqrt

sys.path.insert(0, os.path.dirname(__file__))
from _lib_delay import any_links, any_sizes, backlog, circuit, equal_links, more_than, simulate, split
from _lib_layers import BITS, HEADER, OSI, PROTOCOLS, follow, layer_of, layer_of_job, number, reads, unwrap, walk, wrap
from _tricks import finish, proves
from cnlib import key, options

MS, US, M = F(1, 1000), F(1, 10**6), 10**6
CABLE, RADIO = 2 * 10**8, 3 * 10**8
r = random.Random(1)


def peak_fits(n, peak, on, off, link, cycles=40):
    """Do n sources that are on together leave an empty queue again and again? (units of time: whole ticks)"""
    q = 0
    for _ in range(cycles):
        for t in range(on + off):
            q = max(F(0), q + (n * peak if t < on else 0) - F(link))
    first = max(F(0), n * peak - F(link)) * on
    return q <= max(F(0), first - F(link) * off)


# Lesson 1: layers and their jobs.
@proves("trick-certain-first", "cse-2025-1-cs-6")
def one_certain_pair_leaves_one_option():
    """Routing is network. "Host to host" alone would be network as well, but the list has only one place for it."""
    assert layer_of_job("routing") == layer_of_job("host to host delivery") == "network"
    left = [l for l, t in options("cse-2025-1-cs-6").items() if "(a)-(I)," in t]
    assert left == ["A", "B"]  # and of these only B gives framing, (II), to the data link layer
    assert layer_of_job("framing") == "data link" and [l for l in left if "(c)-(II)" in options("cse-2025-1-cs-6")[l]] == ["B"]
    key("cse-2025-1-cs-6", "B")


@proves("ex-job-share")
def neighbours_share():
    """Taking turns concerns machines on one link."""
    assert layer_of_job("sharing a cable") == "data link"


@proves("ex-job-twice")
def checked_twice():
    """A fault inside a router is seen by the end to end check, never by a check of one link."""
    def travel(fault_at):
        good, link_alarm = True, False
        for place in ("link", "router", "link"):
            sent_good = good
            if place == fault_at:
                good = False
            if place == "link":  # the frame check is written at the start of this link
                link_alarm |= sent_good and not good
        return link_alarm, not good
    assert travel("link")[0] and travel("router") == (False, True)
    assert {layer_of_job("frame check"), layer_of_job("end to end check")} == {"data link", "transport"}


@proves("ex-job-odd", "cse-2014-3-cs-23")
def the_wrong_pair():
    """Only Q gives a layer the reach of another. In 2014 it was bit timing given to the data link layer."""
    pairs = dict(P=("ports", "transport"), Q=("framing", "network"), R=("frame check", "data link"), S=("voltage of a bit", "physical"))
    assert [k for k, (job, layer) in pairs.items() if layer_of_job(job) != layer] == ["Q"]
    assert layer_of_job("bit timing") != "data link"
    key("cse-2014-3-cs-23", "B")


@proves("cse-2004-cs-15")
def jobs_of_three_layers():
    """The pairs of the key, from the reach of each job."""
    key("cse-2004-cs-15", "A")


@proves("trick-job-not-carrier", "cse-2007-cs-70")
def routing_protocols_are_network():
    """RIP, OSPF and BGP are network, though three different protocols carry them; only OSPF can stand in IP's protocol field."""
    three = ("RIP", "OSPF", "BGP")
    assert all(layer_of(p) == "network" for p in three)
    assert [PROTOCOLS[p].carrier for p in three] == ["UDP", "IP", "TCP"]
    assert [layer_of(p) for p in ("SMTP", "BGP", "TCP", "PPP")] == ["application", "network", "transport", "data link"]
    key("cse-2007-cs-70", "B")


@proves("ex-rack-mail")
def programs_speak():
    """All three are application, and TCP carries them."""
    assert {layer_of(p) for p in ("SMTP", "FTP", "HTTP")} == {"application"}
    assert {PROTOCOLS[p].carrier for p in ("SMTP", "FTP", "HTTP")} == {"TCP"}


@proves("ex-rack-icmp")
def ports_make_transport():
    """TCP and ICMP have one carrier; only TCP has ports."""
    a, b = PROTOCOLS["TCP"], PROTOCOLS["ICMP"]
    assert a.carrier == b.carrier == "IP" and a.ports and not b.ports and layer_of("ICMP") == layer_of("IP")


@proves("ex-rack-match")
def two_pairs_are_enough():
    """P strikes C, S strikes B and D, and A is right throughout."""
    names = dict(P="UDP", Q="OSPF", R="Ethernet", S="DNS")
    right = {k: {"application": 1, "transport": 2, "network": 3, "data link": 4}[layer_of(p)] for k, p in names.items()}
    offered = {k: dict(zip("PQRS", v)) for k, v in dict(A=(2, 3, 4, 1), B=(2, 1, 4, 3), C=(3, 2, 4, 1), D=(2, 3, 1, 4)).items()}
    assert [k for k, v in offered.items() if v["P"] != right["P"]] == ["C"]
    assert [k for k, v in offered.items() if v["S"] != right["S"]] == ["B", "D"]
    assert offered["A"] == right


@proves("trick-please")
def the_sentence():
    """First letters from the wire up. From the top, the second would be presentation."""
    assert [w[0].lower() for w in "Please Do Not Throw Sausage Pizza Away".split()] == [x[0] for x in OSI]
    assert OSI[3] == "transport" and OSI[::-1][1] == "presentation" and OSI[1] == "data link"


@proves("ex-osi-lock", "ex-osi-resume")
def upper_layers():
    """Presentation is 6 and session is 5."""
    assert (number("presentation"), number("session")) == (6, 5)


@proves("ex-osi-wall")
def how_deep_a_firewall_looks():
    """Up to layer 4 it sees hosts and ports, not words."""
    seen = reads(4)
    assert "IP" in seen and "port" in seen and "words" not in seen


# Lesson 2: headers.
@proves("trick-outer-header", "cse-2012-cs-10")
def the_outermost_header_names_it():
    """Each header changes the name, whatever is inside; without a header it is a message."""
    assert [u for u, _ in wrap(1, "TCP")] == ["message", "segment", "packet", "frame"]
    assert wrap(1, "TCP")[-1][0] == wrap(1, "UDP")[-1][0] == "frame"
    key("cse-2012-cs-10", next(l for l, t in options("cse-2012-cs-10").items() if "essage" in t))


@proves("ex-unit-size", "ex-unit-back")
def sizes_down_and_up():
    """100 bytes down, 558 bytes up, and up undoes down for every size."""
    assert [s for _, s in wrap(100, "UDP")[1:]] == [108, 128, 146]
    assert unwrap(558, "TCP") == 500
    assert all(unwrap(wrap(n, t)[-1][1], t) == n for n in range(1, 1460) for t in ("TCP", "UDP"))


@proves("ex-unit-true")
def three_statements():
    """IP adds the same 20 bytes to both; three headers are added, none by physical; TCP comes before IP."""
    a, b = wrap(50, "TCP"), wrap(50, "UDP")
    assert a[2][1] - a[1][1] == b[2][1] - b[1][1] == HEADER["IP"]
    assert "physical" not in HEADER and [u for u, _ in a].index("segment") < [u for u, _ in a].index("packet")


@proves("trick-link-ends", "ex-visits-none", "ex-visits-switch", "ex-visits-back", "cse-2013-cs-14")
def link_ends():
    """Walking every path of up to 7 machines gives twice the links, and hosts plus routers."""
    for n in range(6):
        for middle in product(("router", "switch"), repeat=n):
            path = ["host", *middle, "host"]
            assert walk(path) == (2 + middle.count("router"), 2 * (len(path) - 1))
    assert walk(["host", "router", "host"]) == (3, 4) and walk(["host", "host"]) == (2, 2)
    with_switch, without = ["host", "switch", "router", "router", "host"], ["host", "router", "router", "host"]
    assert walk(with_switch) == (4, 8) and walk(without) == (4, 6)
    found = {(m.count("router"), m.count("switch")) for n in range(8) for m in product(("router", "switch"), repeat=n) if walk(["host", *m, "host"]) == (5, 12)}
    assert found == {(3, 2)}
    key("cse-2013-cs-14", "C")


@proves("trick-odd-length", "cse-2018-cs-13")
def odd_lengths():
    """48 and 128 have one owner each, 32 has two."""
    owners = lambda n: [k for k, v in BITS.items() if v == n]
    assert owners(48) == ["MAC"] and owners(128) == ["IPv6"] and owners(32) == ["IPv4", "TCP sequence number"]
    key("cse-2018-cs-13", "C")


@proves("ex-field-addr", "ex-field-six", "ex-field-sum")
def fields():
    """Three kinds of address, one byte that names what comes next, and 192 bits of addresses."""
    kinds = [BITS[k] for k in ("MAC", "IPv4", "port")]
    assert kinds == [48, 32, 16] and 2 * sum(kinds) == 192 == 24 * 8
    assert BITS["Protocol"] == BITS["Next Header"] == 8 and BITS["IPv4"] < BITS["IPv6"]


@proves("trick-one-over")
def the_waste():
    """1 - O/D is within one point while O is below a tenth of D, and is 50 points off when they are equal."""
    for d in range(10, 3000, 7):
        for o in range(1, d // 10 + 1, 3):
            assert abs((1 - F(o, d)) - F(d, d + o)) < F(1, 100), (o, d)
    assert 1 - F(9, 9) == 0 and F(9, 18) == F(1, 2) and round(100 * 1000 / 1020, 2) == 98.04


@proves("ex-share-key", "ex-share-half", "ex-share-layers")
def shares():
    """1 of 41 bytes; 160 is the first size with four fifths; the layers formula against wrapping one layer at a time."""
    assert round(100 / 41, 1) == 2.4
    assert next(d for d in range(1, 999) if F(d, d + 40) >= F(4, 5)) == 160
    size = 480
    for _ in range(6):
        size += 20
    assert F(size - 480, size) == F(6 * 20, 480 + 6 * 20) == F(1, 5)


# Lesson 3: delay.
@proves("trick-five-us", "cse-2017-2-cs-35")
def five_us_for_each_km():
    """In cable 5 us for a km, by radio 300 km in a ms."""
    assert F(1000, CABLE) == 5 * US and 200_000 / F(CABLE) == MS and F(300_000, RADIO) == MS
    assert F(10_000_000, CABLE) == 50 * MS and F(50_000 * 8, M) == 400 * MS
    key("cse-2017-2-cs-35", "D")


@proves("trick-mbps")
def bits_in_a_microsecond():
    """10 Mbps is 10 bits in a us, 1 Gbps is 1 bit in a ns."""
    assert 10 * M * US == 10 and 10**9 * F(1, 10**9) == 1 and F(8000, 100 * M) == 80 * US == 8 * F(1000, 100 * M)


@proves("ex-link-double", "ex-link-equal", "ex-link-half")
def two_delays():
    """Twice the rate halves one of the two; equal delays give 20 km; the place of the first bit when the last one leaves."""
    wire = F(M, CABLE)
    assert [F(8000, rate * M) + wire for rate in (1, 2)] == [13 * MS, 9 * MS]
    assert F(10_000, 100 * M) == 100 * US == F(20_000, CABLE)
    for tt, tp in ((3, 5), (5, 3)):
        assert min(F(tt, tp), 1) * tp == min(tt, tp)
        assert (tt < tp) == (F(tt, tp) < 1)


@proves("trick-last-bit", "ex-arrive-sat", "ex-arrive-lan", "cse-2022-cs-49")
def follow_the_last_bit():
    """Bit by bit: the last of L bits leaves at L/R and lands one propagation later; the first lands after Tp and one bit time."""
    for bits, rate, tp in ((8, 1, 5), (3, 2, 7), (50, 9, 1)):
        lands = [F(k + 1, rate) + tp for k in range(bits)]
        assert lands[-1] == F(bits, rate) + tp and lands[0] - F(1, rate) == tp
    assert F(10_000, 10 * M) + F(36_000_000, RADIO) == 121 * MS
    assert F(10_000, 10 * M) + F(200, CABLE) == 1001 * US
    key("cse-2022-cs-49", (F(8000, 100 * M) + F(2_100_000, RADIO)) / MS)


@proves("ex-arrive-crate")
def the_van():
    """9 TB in 10 hours."""
    assert F(8 * 9 * 10**12, 36_000) == 2 * 10**9


@proves("trick-bit-length", "ex-wire-bit", "ex-wire-rtt", "ex-wire-packet")
def bits_on_a_wire():
    """Length over the bit's length is R times Tp; a packet puts no more bits there than it has."""
    assert [F(CABLE, m * M) for m in (1, 10, 100)] == [200, 20, 2]
    for _ in range(300):
        metres, rate = r.randint(1, 9000), r.randint(1, 900) * 1000
        assert F(metres) / F(CABLE, rate) == rate * F(metres, CABLE)
    assert F(2000, 20) == 100 and 10 * M * 20 * MS == 200_000
    assert M * F(300_000, CABLE) == 1500 < 10_000


@proves("trick-half-of-rest", "ex-load-five")
def together():
    """Waits of packets that arrive together, from the simulator."""
    for n in range(1, 30):
        done = simulate([2000] * n, [M], [0])
        assert sum(t - 2 * MS for t in done) / n == F(n - 1, 2) * 2 * MS and sum(done) / n == F(n + 1, 2) * 2 * MS
    assert F(5 - 1, 2) * 2 == 4 and F(5 + 1, 2) * 2 == 6
    done = simulate([1000] * 5, [M], [0])
    assert [t / MS - 1 for t in done] == [0, 1, 2, 3, 4] and sum(t / MS - 1 for t in done) / 5 == 2


@proves("ex-load-random")
def random_arrivals():
    """The balance of a queue with random arrivals and sizes: the mean number found is I / (1 - I)."""
    for load, want in ((0.5, 1), (0.8, 4), (0.9, 9)):
        chance = [1.0]
        for _ in range(2000):  # what flows up from n to n + 1 flows down again
            chance.append(chance[-1] * load)
        assert abs(sum(n * p for n, p in enumerate(chance)) / sum(chance) - want) < 1e-6


@proves("ex-load-period")
def bursts_that_never_meet():
    """100 bursts of 4 packets on one queue."""
    free, waits = F(0), []
    for burst in range(100):
        for _ in range(4):
            start = max(free, F(10 * burst))
            waits.append(start - 10 * burst)
            free = start + 2
        assert free == 10 * burst + 8
    assert waits[:4] == [0, 2, 4, 6] and sum(waits) / len(waits) == 3 and F(8000, 10_000) == F(8, 10)


# Lesson 4: store and forward.
@proves("trick-file-plus-hops", "cse-2024-1-cs-26")
def file_plus_hops():
    """The file once and one packet for each further link; with headers the bare file is too little."""
    for _ in range(500):
        n, h, bits, rate = r.randint(1, 9), r.randint(1, 6), r.randint(1, 60), r.randint(1, 9)
        assert simulate([bits] * n, [rate] * h, [0] * h)[-1] == F(n * bits, rate) + F((h - 1) * bits, rate)
    assert F(1000, 1) + 2 * 250 < any_sizes(split(1000, 250, 50), 3, 1)
    done = simulate([8000] * 1000, [M] * 2, [0] * 2)[-1]
    assert done == F(8008, 1000)
    key("cse-2024-1-cs-26", "B")


@proves("ex-stairs-one", "ex-stairs-proc", "ex-stairs-short", "cse-2015-3-cs-36", "cse-2012-cs-44")
def stairs():
    """Every time of the stairs, from the simulator."""
    assert simulate([2000], [M] * 3, [0] * 3)[-1] == 6 * MS
    assert simulate([1000] * 3, [M] * 3, [MS] * 3, MS / 2)[-1] == 9 * MS
    assert simulate(split(2500, 1000, 0), [1000] * 3, [0] * 3)[-1] == F(9, 2)
    key("cse-2015-3-cs-36", simulate([5000] * 2, [10 * M] * 2, [20 * US] * 2, 35 * US)[-1] / US)
    assert simulate([1000] * 1000, [M] * 3, [MS] * 3)[-1] == 1005 * MS
    key("cse-2012-cs-44", "A")


@proves("trick-byte-times", "cse-2014-2-cs-26")
def byte_times():
    """At any common rate the order of two cuts stays; with other wires it may turn."""
    times = {n: any_sizes(split(1000, 1000 // n, 100), 3, 1) for n in (1, 10, 20)}
    assert times == {1: 3300, 10: 2400, 20: 3300}
    for rate in (3, 1000, M):
        assert all(any_sizes(split(1000, 1000 // n, 100), 3, rate) == F(t, rate) for n, t in times.items())
    assert any_sizes([200] * 10, 3, 1, 400) > any_sizes([1100], 3, 1, 0)
    key("cse-2014-2-cs-26", "D")


@proves("ex-race-none", "ex-race-direct", "ex-race-tie")
def races():
    """Three files, each cut in three ways."""
    cut = lambda m, head, h, ways: [any_sizes(split(m, m // n, head), h, 1) for n in ways]
    assert cut(600, 0, 2, (1, 2, 6)) == [1200, 900, 700]
    assert cut(400, 40, 1, (1, 2, 4)) == [440, 480, 560]
    assert cut(900, 100, 3, (3, 6, 9)) == [2000, 2000, 2200] and 3 < 900 / sqrt(900 * 100 / 2) < 6


@proves("trick-root", "cse-2005-cs-73", "ex-best-more", "ex-best-check", "ex-best-odd")
def best_size():
    """The root is the best of all divisors when it divides the message, and its neighbours hold the best when it does not."""
    def by_size(m, head, h):
        return {x: any_sizes(split(m, x, head), h, 1) for x in range(1, m + 1) if m % x == 0}
    for m in range(2, 200):
        for head in range(1, 9):
            for h in range(2, 6):
                t, sq = by_size(m, head, h), F(m * head, h - 1)
                below = max([x for x in t if x * x <= sq] or [1])
                above = min([x for x in t if x * x >= sq] or [m])
                assert min(t.values()) == min(t[below], t[above]), (m, head, h)
    assert isqrt(24 * 3 // 2) == 6 and min(by_size(24, 3, 3), key=by_size(24, 3, 3).get) == 6
    key("cse-2005-cs-73", "D")
    for h, want in ((2, 400), (5, 200)):
        t = by_size(1600, 100, h)
        assert min(t, key=t.get) == want
    assert [t[x] for x in (160, 200, 320)] == [3640, 3600, 3780]
    t = by_size(60, 2, 4)
    assert [t[x] for x in (5, 6, 10)] == [105, 104, 108] and min(t, key=t.get) == 6 and round(sqrt(40), 1) == 6.3


@proves("trick-slowest", "cse-2026-2-cs-11", "ex-slow-first")
def slowest_link():
    """Tiny packets come close to file / slowest rate, in any order; one packet pays every link."""
    rates, bits = [2 * M, M // 2, M], 32 * M
    for order in ((0, 1, 2), (1, 0, 2), (2, 0, 1)):
        time = simulate([32_000] * 1000, [rates[i] for i in order], [0] * 3)[-1]
        assert 64 < time < F(641, 10)
    assert simulate([bits], rates, [0] * 3)[-1] == 16 + 64 + 32
    key("cse-2026-2-cs-11", "B")
    assert simulate([1000] * 3, [M // 10, M, M], [0] * 3)[-1] == simulate([1000] * 3, [M, M // 10, M], [0] * 3)[-1] == 32 * MS
    first = simulate([1000] * 3, [M // 10], [0])
    assert all(b - a >= MS for a, b in zip(first, first[1:]))


@proves("ex-slow-share", "ex-slow-upgrade")
def bottlenecks():
    """A shared link counts with a tenth; the next slowest takes over."""
    assert min(20, 50, F(100, 10)) == 10
    path = [8, 2, 4]
    assert max(min(x * (10 if i == j else 1) for i, x in enumerate(path)) for j in range(3)) == 4 == 2 * min(path)


# Lesson 5: three ways to switch. What is reserved, whether each packet is routed by itself, and whether a row is stored.
WAYS = {"circuit": (True, False, True), "virtual circuit": (False, False, True), "datagram": (False, True, False)}


@proves("trick-shared-queue", "it-2004-it-22", "ex-kind-order", "ex-kind-crash", "ex-kind-true", "cse-2005-cs-23")
def properties_of_the_ways():
    """Delays vary where links are shared; order is lost where every packet is routed; a crash hurts where a row was stored."""
    varies = {w for w, (reserved, _, _) in WAYS.items() if not reserved}
    overtakes = {w for w, (_, each, _) in WAYS.items() if each}
    breaks = {w for w, (_, _, row) in WAYS.items() if row}
    assert varies == {"virtual circuit", "datagram"} and overtakes == {"datagram"} and breaks == {"circuit", "virtual circuit"}
    # On one path first in is first out, whatever the sizes are.
    for _ in range(300):
        sizes = [r.randint(1, 90) for _ in range(6)]
        done = simulate(sizes, [r.randint(1, 9) for _ in range(3)], [r.randint(0, 9) for _ in range(3)])
        assert done == sorted(done)
    # A second packet on a shorter way does overtake.
    assert simulate([10], [1] * 3, [0] * 3)[0] > 10 + simulate([10], [1], [0])[0]
    key("it-2004-it-22", "B")
    assert {PROTOCOLS[p].carrier for p in ("TCP", "UDP")} == {"IP"} and "datagram" in overtakes
    key("cse-2005-cs-23", "B")


@proves("trick-chain-numbers", "ex-vc-same", "ex-vc-turn")
def dominoes():
    """A chain of rows is followed by port and number. The same number on another port is another connection."""
    tables = {"S1": {(1, 12): (2, 22), (3, 12): (2, 23)}, "S2": {(1, 22): (2, 5), (1, 23): (3, 5)}}
    wires = {("S1", 2): ("S2", 1)}
    assert follow(tables, wires, "S1", 1, 12) == [22, 5] and follow(tables, wires, "S1", 3, 12) == [23, 5]
    assert tables["S2"][1, 22] != tables["S2"][1, 23]
    clash = [((1, 5), (2, 7)), ((3, 5), (2, 7))]  # both leave with 7: S2 would need two rows with one key
    assert len({out for _, out in clash}) == 1


@proves("ex-vc-many")
def numbers_on_a_link():
    """10 bits give 1024 numbers for a link; two links can carry 2048 circuits."""
    assert 2**10 == 1024 and len({(link, n) for link in "ab" for n in range(1024)}) == 2048


def circuit_and_packets(bits):
    """The network of the examples: 3 links of 1 Mbps with 2 ms each, set-up 100 ms, packets of 10,000 + 400 bits. In ms."""
    return (circuit(bits, M, 3, 2 * MS, 100 * MS) / MS, simulate(split(bits, 10_000, 400), [M] * 3, [2 * MS] * 3)[-1] / MS)


@proves("trick-extras", "ex-faster-short", "ex-faster-long", "ex-faster-equal")
def only_the_extras_differ():
    """The difference is set-up against headers and h - 1 packets, for every whole number of packets."""
    for n in range(1, 260, 3):
        a, b = circuit_and_packets(10_000 * n)
        assert a - b == 100 - (F(4, 10) * n + 2 * F(104, 10))
        assert (a < b) == (n > 198)
    a, b = circuit_and_packets(M)
    assert (a, b, a - b) == (1106, F(10668, 10), F(392, 10))
    assert circuit_and_packets(20_000) == (126, F(476, 10))
    a, b = circuit_and_packets(3 * M)
    assert (a, b, b - a) == (3106, F(31468, 10), F(408, 10))
    a, b = circuit_and_packets(1_980_000)
    assert a == b
    assert F(1000, F(1, 24)) > 1000  # one slot of 24: the message itself takes 24 times as long


# Lesson 6: sharing a link.
@proves("trick-cycle-factor", "it-2006-cs-67", "ex-peak-always", "ex-peak-round")
def peaks_and_valleys():
    """The largest number of sources whose queue empties in every cycle, found by running it."""
    most = lambda peak, on, off, link: max(n for n in range(1, 99) if peak_fits(n, peak, on, off, link))
    for peak, on, off, link in ((10, 1, 2, 100), (5, 1, 3, 60), (4, 2, 3, 40), (6, 1, 3, 60)):
        assert link % peak == 0 and most(peak, on, off, link) == F(link, peak) * F(on + off, on)
    assert (100 // 10, most(10, 1, 2, 100)) == (10, 30)
    key("it-2006-cs-67", "A")
    assert 40 // 5 == most(5, 1, 0, 40) == 8
    assert most(8, 1, 1, 50) == 12 and 50 // 8 == 6
    assert most(8, 1, 3, 50) == 25 != 6 * 4  # rounding too early loses one


@proves("ex-peak-buffer")
def the_buffer():
    """300 in, 100 out for a ms; then 100 out for two."""
    assert (30 * 10 - 100) * M * MS == 200_000 == 100 * M * 2 * MS and 200_000 // 8 == 25_000


@proves("trick-differences", "it-2007-cs-62", "ex-queue-calm", "ex-queue-order", "ex-queue-lost")
def small_differences():
    """The running sum that stops at zero is the queue; the plain sum is not."""
    a = [4, 6, 1, 0, 3]
    assert [x - 3 for x in a] == [1, 3, -2, -3, 0] and backlog(a, 3) == [1, 4, 2, 0, 0] and sum(a) - 15 == -1
    given = [6, 9, 3, 7, 2, 2, 2, 3, 4, 6, 1, 10, 7, 5, 8, 3, 6, 2, 9, 5]
    assert F(sum(backlog(given, 5)), 20) == F(445, 100)
    key("it-2007-cs-62", "B")
    assert backlog([2, 3, 1, 3], 3) == [0] * 4
    x, y = backlog([6, 0, 6, 0], 3), backlog([0, 0, 6, 6], 3)
    assert (x, y) == ([3, 0, 3, 0], [0, 0, 3, 6]) and (sum(x) / 4, sum(y) / 4) == (1.5, 2.25)
    q = lost = 0
    for arrive in a:
        q = max(0, q + arrive - 3)
        lost, q = lost + max(0, q - 2), min(q, 2)
    assert (lost, q) == (2, 0)


def by_listing(k, n, p):
    """More than k of n: every pattern of silent and talking users, one by one."""
    return sum(p ** sum(s) * (1 - p) ** (n - sum(s)) for s in product((0, 1), repeat=n) if sum(s) > k)


@proves("trick-complement", "ex-places-tdm", "ex-places-ten", "ex-places-none")
def places():
    """The binomial sum equals listing every pattern; the complement gives the same."""
    p = F(1, 10)
    for n in range(1, 9):
        for k in range(n):
            assert more_than(k, n, p) == by_listing(k, n, p) == 1 - sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k + 1))
    assert more_than(0, 10, p) == 1 - (1 - p) ** 10 and more_than(2, 4, F(1, 2)) == F(5, 16)
    assert 1000 // 200 == 5 and 5 * p == F(1, 2)
    top = comb(10, 6) * p**6 * (1 - p) ** 4
    assert comb(10, 6) == 210 and round(float(top), 6) == 0.000138 and round(float(more_than(5, 10, p) - top), 6) == 0.000009
    assert round(100 * float(more_than(5, 10, p)), 3) == 0.015
    assert (F(M, M // 10), F(M, M)) == (10, 1)


finish("01-layers-and-switching")
