"""Chapter 14, the whole network: every answer read from the frames of the course's model, the numbers of the acts, and the search for a fault."""
from _libjourney import IP, journey
from _tricks import proves

RUN, _ = journey(3000)


def frames(says):
    return [f for f in RUN if f["says"] == says]


def way(boxes, ttl=64):
    """A packet from the first box to the last. S: switch, R: router. Gives the MAC addresses on the frames and the last TTL."""
    macs, last = set(), None
    for i, b in enumerate(boxes):
        if b == "S":
            continue
        if last is not None:
            macs |= {(last, "out"), (i, "in")}
            if b == "R":
                ttl -= 1
        last = i
    return len(macs), ttl


def headers(names, link):
    """MAC and IP ends on one link of a way without NAT."""
    ends = [n for n in names if not n.startswith("S")]
    return (ends[link], ends[link + 1]), (ends[0], ends[-1])


def common():
    assert len(RUN) == 56
    get = frames("GET /")
    assert [(f["from"], f["to"]) for f in get] == [("laptop", "home"), ("home", "R1"), ("R1", "R2"), ("R2", "server")]
    r1r2 = get[2]
    assert (r1r2["src"], r1r2["dst"]) == (IP["public"], IP["server"])
    assert r1r2["smac"] != get[1]["dmac"] and r1r2["dmac"] != get[3]["smac"]            # a router has a card for each link
    for a, b in zip(get, get[1:]):
        assert a["smac"] != b["smac"] and a["dmac"] != b["dmac"] and b["ttl"] == a["ttl"] - 1 and a["sum"] != b["sum"]
        assert all(a[k] == b[k] for k in ("dst", "dport", "seq", "ack", "data"))
        assert ((a["src"], a["sport"]) != (b["src"], b["sport"])) == (a["from"] == "laptop")
    page = frames("200 OK and the page") + frames("the page goes on")
    assert max(f["data"] for f in page) == 1460 and max(f["bytes"] for f in page) == 1460 + 58


common()


@proves("trick-ends", "ex-hops-count")
def ends():
    """Neighbours in the run share a link; eight cards on a way with four links."""
    for says in ("GET /", "SYN+ACK", "A record of www.example.com?"):
        f = frames(says)
        assert all(a["to"] == b["from"] for a, b in zip(f, f[1:]))
    assert headers(["A", "S1", "R", "B"], 1) == (("R", "B"), ("A", "B"))
    assert way("HSRRSRH")[0] == 8


@proves("ex-hops-dns")
def query():
    """The first frame of the query is for the gateway, its packet for the resolver."""
    first = frames("A record of www.example.com?")[0]
    assert first["dst"] == IP["resolver"] and first["dmac"] == frames("GET /")[0]["dmac"]        # the gateway's card, both times


@proves("ex-hops-back")
def back():
    """NAT gives the laptop its address back; three routers have taken one each."""
    last = frames("SYN+ACK")[-1]
    assert (last["dst"], last["ttl"]) == (IP["laptop"], 61)


NEEDS = [("address", {"DHCP"}), ("gateway", {"DHCP", "ARP"}), ("server", {"DHCP", "ARP", "NAT", "route"}),
         ("number", {"DHCP", "ARP", "NAT", "route", "program"}), ("name", {"DHCP", "ARP", "NAT", "route", "program", "DNS"})]
ALL = NEEDS[-1][1]


def suspects(good, bad):
    """The single faults that let every test in `good` work and every one in `bad` fail."""
    n = dict(NEEDS)
    return {f for f in ALL if all(f not in n[t] for t in good) and all(f in n[t] for t in bad)}


@proves("trick-first", "ex-missing-dns", "ex-missing-program")
def first_failure():
    """The first test that fails leaves exactly the parts that are new in it."""
    for i in range(len(NEEDS)):
        before = NEEDS[i - 1][1] if i else set()
        assert before < NEEDS[i][1]
        assert suspects([t for t, _ in NEEDS[:i]], [t for t, _ in NEEDS[i:]]) == NEEDS[i][1] - before
    assert suspects(["number"], ["name"]) == {"DNS"} and suspects(["server"], ["number"]) == {"program"}


@proves("ex-missing-nat")
def silence():
    """Both faults fail at the same test; only a missing route is reported."""
    assert suspects(["gateway"], ["server"]) == {"NAT", "route"}
    assert IP["laptop"].startswith("192.168.")                                                   # private: no router outside has a row for it


def practice(p):
    a, r1, r2, b = "A", "R1", "R2", "B"
    truth = headers([a, r1, r2, b], 2)
    p.is_("02-q01", {k: v == truth for k, v in {"A": ((a, b), (a, b)), "B": ((r2, b), (r2, b)), "C": ((r2, b), (a, b)), "D": ((a, b), (r2, b))}.items()})
    one, two = frames("GET /")[:2]
    p.is_("02-q02", {k: one[f] != two[f] for k, f in {"A": "ttl", "B": "sport", "C": "seq", "D": "sum"}.items()})
    m, t = way("HSRRSRRH")
    p.is_("02-q03", m + t)
    use = {"P": 2, "Q": 3, "R": 4, "S": 1}
    p.is_("02-q04", {"A": use == {"P": 3, "Q": 2, "R": 4, "S": 1}, "B": use == {"P": 2, "Q": 3, "R": 4, "S": 1}, "C": use == {"P": 2, "Q": 4, "R": 3, "S": 1}, "D": use == {"P": 4, "Q": 3, "R": 2, "S": 1}})
    left = suspects(["address", "gateway", "server"], ["name"])
    p.is_("02-q05", {k: f in left for k, f in {"A": "ARP", "B": "DNS", "C": "route", "D": "program"}.items()})
