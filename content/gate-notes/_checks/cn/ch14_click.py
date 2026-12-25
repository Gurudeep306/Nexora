"""Chapter 14, one click: the order of the packets and every time, worked out by trying all orders and by running the clock."""
from itertools import permutations

import _ch14_whole as whole
from _libapp import Practice, fetch
from _tricks import finish, proves

PACKETS = {"DHCP": (set(), "address"), "ARP": ({"address"}, "mac"), "DNS": ({"address", "mac"}, "name"), "SYN": ({"name", "mac"}, "connection"),
           "GET": ({"connection"}, "html"), "image": ({"html", "connection"}, "image"),
           "DNS2": ({"html"}, "name2"), "SYN2": ({"name2"}, "connection2"), "image2": ({"connection2"}, "image2")}


def orders(names, known=()):
    """All orders in which every packet has what it needs when it leaves."""
    good = []
    for o in permutations(names):
        have = set(known)
        for p in o:
            needs, brings = PACKETS[p]
            if not needs <= have:
                break
            have.add(brings)
        else:
            good.append(o)
    return good


HOME = ("address", "mac")
time = lambda n, dns, **k: dns + fetch(n, **k)[0]                    # one RTT for each server asked, then the page


@proves("trick-needs", "ex-order-restart", "cse-2014-1-cs-25", "cse-2016-2-cs-25", "cse-2024-1-cs-6")
def one_order_only():
    """Of all orders exactly one works, from the power button and with empty caches; a cached name only leaves its packet out."""
    assert orders(["DHCP", "ARP", "DNS", "SYN", "GET", "image"]) == [("DHCP", "ARP", "DNS", "SYN", "GET", "image")]
    assert orders(["DNS", "SYN", "GET", "image"], HOME) == [("DNS", "SYN", "GET", "image")]
    assert orders(["SYN", "GET", "image"], HOME + ("name",)) == [("SYN", "GET", "image")]
    assert orders(["DNS", "SYN", "GET"], HOME) == [("DNS", "SYN", "GET")]


@proves("ex-order-other", "ex-order-proxy")
def another_server_and_a_proxy():
    """The second chain waits for the HTML. With a proxy the host's packets need only the proxy's address."""
    assert orders(["DNS", "SYN", "GET", "DNS2", "SYN2", "image2"], HOME) == [("DNS", "SYN", "GET", "DNS2", "SYN2", "image2")]
    host_knows = HOME + ("name",)            # here the machine it connects to is the proxy
    assert orders(["SYN", "GET"], host_knows) == [("SYN", "GET")]


def close(n, k, d=0):
    return time(n, d, persistent=False, connections=k)


def stays(n, d=0, pipe=False):
    return time(n, d, persistent=True, pipelining=pipe)


@proves("trick-blocks", "ex-trips-again", "ex-trips-best", "cse-2023-cs-42")
def three_blocks():
    """D + 2 + objects agrees with the clock for every way of HTTP."""
    for d in range(4):
        for n in range(1, 12):
            assert stays(n, d) == d + 2 + n and stays(n, d, True) == d + 2 + 1
            assert all(close(n, k, d) == d + 2 + 2 * -(-n // k) for k in range(1, 7))
    assert (stays(6, 2, True), close(6, 3, 2), stays(6, 2)) == (5, 8, 10)
    assert (close(10, 5, 3), stays(10, 3, True)) == (9, 6)
    assert stays(5, 3) == 10 and stays(0) - 1 == 1


def clock(dns, rtt, kbytes, mbps, tls=0):
    t = 0
    for x in dns:
        t += x
    for _ in range(1 + tls + 1):
        t += rtt
    return t + kbytes * 8 / mbps


@proves("ex-trips-ms")
def milliseconds():
    """75 + 120 + 40."""
    assert clock([5, 30, 40], 60, 50, 10) == 235 and clock([5, 30, 40], 60, 50, 10, 1) == 295


p = Practice("14-whole-journey", "01")
name = {"P": "ARP", "Q": "DNS", "R": "DHCP", "S": "SYN"}
right = orders(["DHCP", "ARP", "DNS", "SYN"])
p.is_("01-q01", {k: tuple(name[x] for x in o) in right for k, o in {"A": "PRQS", "B": "RPQS", "C": "RQPS", "D": "QRPS"}.items()})
after = lambda x: all(o.index(x) > o.index("GET") for o in orders(["DNS", "SYN", "GET", "DNS2", "SYN2", "image2"], HOME))
p.is_("01-q02", {"A": after("DNS2"), "B": after("DNS"), "C": after("SYN2"), "D": after("SYN")})
p.is_("01-q03", close(7, 4, 3))
p.is_("01-q04", clock([4, 26, 50], 80, 100, 8, 1))
p.is_("01-q05", (90 + 2 * 50) - 50)
p.done()
p = Practice("14-whole-journey", "02")
whole.practice(p)
p.done()
finish("14-whole-journey")
