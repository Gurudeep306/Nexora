"""Chapter 6, lesson 2: hubs, switches, routers, VLANs. Every network of the text and the questions is run frame by frame."""
from fractions import Fraction as F

from _lib_mac import Network, frame_bytes, switches_needed
from _tricks import proves
from cnlib import key


def domains(boxes, cables):
    """(collision, broadcast) domains. boxes: {name: 'hub' | 'switch' | 'router'}; all other names are hosts.
    A signal walks from cable to cable through hubs, a broadcast through hubs and switches."""
    def pieces(through):
        left, n = set(range(len(cables))), 0
        while left:
            n += 1
            todo = [left.pop()]
            while todo:
                for end in cables[todo.pop()]:
                    if boxes.get(end) in through:
                        more = {i for i in left if end in cables[i]}
                        left -= more
                        todo += more
        return n
    return pieces({"hub"}), pieces({"hub", "switch"})


star = lambda middle, names: [(middle, x) for x in names]


@proves("trick-erase", "ex-domains-hub", "ex-domains-router", "ex-domains-share", "it-2005-cs-28")
def circles():
    """4 and 1; 1 and 1; 6 and 2; 0.5 then 1 Mbps; a bridge leaves the broadcast domain as it is."""
    assert domains({"s": "switch", "h": "hub"}, star("s", "ABCh") + star("h", "DEF")) == (4, 1)
    assert domains({"h": "hub"}, star("h", "ABCD")) == (1, 1)
    assert domains({"s": "switch", "t": "switch", "r": "router"}, star("s", "ABr") + star("t", "CDr")) == (6, 2)
    assert (F(10, 20), F(10, 10)) == (F(1, 2), 1)
    halves = star("g", ["x", "y"]) + star("x", "ABC") + star("y", "DEF")
    one, two = domains({"g": "hub", "x": "hub", "y": "hub"}, halves), domains({"g": "switch", "x": "hub", "y": "hub"}, halves)
    assert one == (1, 1) and two == (2, 1)  # with a bridge: more collision domains, the same broadcast domain
    key("it-2005-cs-28", "D")


def star_net(names, hub=()):
    lans = {h: h.lower() for h in names} | {h: "Hub" for h in hub}
    ports = dict(enumerate(dict.fromkeys(lans.values()), 1))
    return Network({1: ports}, lans)


@proves("trick-who-spoke", "ex-learn-two", "ex-learn-hub", "ex-learn-switches")
def learning():
    """The frames of the lesson, one after another, with the LANs that each one crossed."""
    _, got = star_net("ABC").learn([("A", "B"), ("B", "A"), ("C", "B")])
    assert [sorted(x) for x in got] == [["a", "b", "c"], ["a", "b"], ["b", "c"]]
    tables, _ = star_net("ABC").learn([("A", "B"), ("B", "A")])
    assert set(tables[1]) == {"A", "B"}
    _, got = star_net("ABC").learn([("A", "C"), ("C", "A")])
    assert [len(x) for x in got] == [3, 2]  # the first is flooded, the second is not
    tables, got = star_net("A", "DE").learn([("D", "A"), ("E", "D")])
    assert got[1] == ["Hub"] and tables[1] == {"D": 2, "E": 2}  # it never leaves the hub
    two = Network({1: {1: "a", 2: "b", 3: "x"}, 2: {1: "x", 2: "c"}}, {"A": "a", "B": "b", "C": "c"})
    tables, _ = two.learn([("A", "C"), ("B", "A")])
    assert set(tables[1]) == {"A", "B"} and set(tables[2]) == {"A"}


def free(n, p, cables=None):
    return n * p - 2 * (n - 1 if cables is None else cables)


@proves("trick-first-switch", "ex-count-two", "ex-count-24", "ex-count-spare", "cse-2019-cs-49")
def counting():
    """14 machines on two; 5 for 30, for 100 and for 57 with a spare cable; 3 for 15."""
    for p in (4, 8, 12, 24):
        for m in range(p + 1, 200):
            assert switches_needed(m, p) == 1 + -((p - m) // (p - 2))
    assert [free(n, 8) for n in range(1, 6)] == [8, 14, 20, 26, 32] and switches_needed(30, 8) == 5 and free(5, 8) - 30 == 2
    assert switches_needed(100, 24) == 5 and free(5, 24) == 112 and round(76 / 22, 2) == 3.45
    assert free(4, 16) == 58 and free(4, 16, 4) == 56 < 57 <= free(5, 16, 5) == 70
    assert switches_needed(15, 8) == 3 and 2 * 8 >= 15
    key("cse-2019-cs-49", 3)


def travel(path):
    """path: [(name, box)]. The (source MAC, destination MAC, TTL drop) of the frame on every cable."""
    out, src, drop = [], path[0][0], 0
    for i, (name, box) in enumerate(path[:-1]):
        if box == "router":
            src, drop = name, drop + 1
        out.append((src, next(n for n, b in path[i + 1:] if b != "switch"), drop))
    return out


@proves("trick-end-hop", "ex-cross-switch", "ex-cross-two", "ex-cross-table", "cse-2004-cs-16")
def boxes():
    """Nothing changes at a switch; three destination MACs with two routers; 8000 entries against 40."""
    assert travel([("A", "host"), ("S", "switch"), ("R", "router"), ("B", "host")])[-1] == ("R", "B", 1)  # ex-cross
    assert len(set(travel([("A", "host"), ("S", "switch"), ("B", "host")]))) == 1
    way = travel([("A", "host"), ("R1", "router"), ("R2", "router"), ("B", "host")])
    assert [x[1] for x in way] == ["R1", "R2", "B"] and way[-1][2] == 2
    assert 40 * 200 == 8000
    key("cse-2004-cs-16", "B")


def hears(ports, who):
    """ports: {host: vlan}. Drawn once for each colour, with all switches joined by trunks."""
    return {h for h, v in ports.items() if v == ports[who] and h != who}


@proves("trick-redraw", "ex-vlan-hears", "ex-vlan-tag", "ex-vlan-router")
def colours():
    """3 domains and 7 hearers; D hears B; 1522 bytes and 4094 numbers; twice through the trunk."""
    ports = {f"{v}-{i}": v for v, n in ((10, 10), (20, 8), (30, 6)) for i in range(n)}
    assert len(ports) == 24 and len(set(ports.values())) == 3 and len(hears(ports, "20-0")) == 7
    assert hears(dict(A=10, B=20, C=10, D=20), "B") == {"D"}
    assert frame_bytes(1500)[1] + 4 == 1522 and 2**12 - 2 == 4094
    trunk = [("switch", "router", 10), ("router", "switch", 20)]  # the only door between two colours
    assert len(trunk) == 2


# ---- practice
c, b = domains({"r": "router", "s": "switch", "h": "hub"}, [("r", "s"), ("r", "h")] + star("s", "ABCDE") + star("h", "WXYZ"))
assert 10 * c + b == 72  # q01
_, got = star_net("ABCD").learn([("A", "B"), ("B", "A"), ("C", "A"), ("D", "C"), ("A", "D")])
assert sum(len(x) - 1 for x in got) == 7  # q02: every LAN but the sender's own is one copy
assert switches_needed(50, 12) == 5 and free(4, 12) == 42 and free(5, 12) == 52  # q03
assert free(4, 24) == 90  # q04
last = travel([("P", "host"), ("S", "switch"), ("R", "router"), ("T", "switch"), ("Q", "host")])[-1]
assert last == ("R", "Q", 1)  # q05
ports = {f"{s}{v}{i}": v for s in "ST" for v, n in ((10, 4), (20, 3), (30, 2)) for i in range(n)}
assert len(hears(ports, "S200")) == 5 and len(ports) - 1 == 17  # q06
