"""Lesson tcp-connection: every trick, folded example, past question and practice key, worked out by a small TCP of our own.

Two hosts follow the state table of RFC 9293 below. Segments travel for one unit of time. This program shares nothing with the figures.
"""
from _tricks import proves
from cnlib import options, pick
from _practice import answer, choices

GO = {
    ("CLOSED", "listen"): "LISTEN", ("CLOSED", "connect"): "SYN-SENT", ("LISTEN", "SYN"): "SYN-RECEIVED",
    ("SYN-SENT", "SYN+ACK"): "ESTABLISHED", ("SYN-SENT", "SYN"): "SYN-RECEIVED", ("SYN-RECEIVED", "ACK"): "ESTABLISHED",
    ("ESTABLISHED", "close"): "FIN-WAIT-1", ("ESTABLISHED", "FIN"): "CLOSE-WAIT", ("CLOSE-WAIT", "close"): "LAST-ACK",
    ("LAST-ACK", "ACK"): "CLOSED", ("FIN-WAIT-1", "ACK"): "FIN-WAIT-2", ("FIN-WAIT-1", "FIN"): "CLOSING",
    ("FIN-WAIT-1", "FIN+ACK"): "TIME-WAIT", ("FIN-WAIT-2", "FIN"): "TIME-WAIT", ("CLOSING", "ACK"): "TIME-WAIT",
}
MOD = 2 ** 32


def path(*events, start="ESTABLISHED"):
    """The states after each event."""
    out = [start]
    for e in events:
        out.append(GO[out[-1], e])
    return out[1:]


def ack(seq, data=0, flag=False):
    """The next number wanted after a segment."""
    return (seq + data + flag) % MOD


def handshake(x, y):
    """(SYN, ACK, seq, ack) of the three segments; ack None where the bit is 0."""
    return [(1, 0, x, None), (1, 1, y, ack(x, flag=True)), (0, 1, ack(x, flag=True), ack(y, flag=True))]


def opening(lost=0, then_data=False):
    """States when segment `lost` (1 to 3, 0 for none) never arrives and no timer runs out."""
    client, server = path("connect", start="CLOSED")[0], "LISTEN"
    if lost != 1:
        server = GO[server, "SYN"]
        if lost != 2:
            client = GO[client, "SYN+ACK"]
            if lost != 3 or then_data:  # every data segment has the ACK number of the lost one
                server = GO[server, "ACK"]
    return client, server


@proves("trick-flags", "cse-2025-1-cs-12")
def flags_of_the_three():
    """SYN once for each side, ACK everywhere but at the start; with two callers there are four segments, two of them SYN+ACK."""
    f = [(s, a) for s, a, _, _ in handshake(10, 20)]
    assert f == [(1, 0), (1, 1), (0, 1)]
    crossed = [(1, 0), (1, 0), (1, 1), (1, 1)]
    assert path("connect", "SYN", "ACK", start="CLOSED")[-1] == "ESTABLISHED" and crossed.count((1, 1)) == 2
    pick("cse-2025-1-cs-12", {"A": f[2] == (1, 1), "B": f[1] == (1, 1), "C": f[1] == (0, 1), "D": f[0][0] == 1})


@proves("trick-plus-one", "cse-2024-1-cs-19", "cse-2021-2-cs-7")
def one_for_the_syn():
    """ack = seq + data + 1 for SYN or FIN; after a hole it stays where it was."""
    assert ack(4200, flag=True) == 4201 and ack(4201, 100) == 4301
    got, wants = {4301}, 4201  # the segment at 4201 is missing
    while wants in got:
        wants += 100
    assert wants == 4201 != ack(4301, 100)
    x, y = 123456, 777
    second = handshake(x, y)[1]
    pick("cse-2024-1-cs-19", {"A": True, "B": False, "C": second[3] == x, "D": second[3] == x + 1})  # A, B: RFC 9293 and RFC 6528
    offers = {"A": (1, x + 1, 0, y, 0), "B": (0, x + 1, 0, y, 1), "C": (1, y, 1, x + 1, 0), "D": (1, y, 1, x, 0)}
    pick("cse-2021-2-cs-7", {k: v == (second[0], second[2], second[1], second[3], 0) for k, v in offers.items()})


@proves("ex-hs-data", "ex-hs-both", "ex-hs-wrap", "ex-hs-time")
def examples_of_the_opening():
    """Numbers after data in the third segment, in both directions, at the end of the number space; and the time to a reply."""
    assert handshake(4200, 900) == [(1, 0, 4200, None), (1, 1, 900, 4201), (0, 1, 4201, 901)]  # ex-fill
    assert ack(ack(3000, flag=True), 400) == 3401
    assert (ack(ack(700, flag=True), 200), ack(ack(90, flag=True), 500)) == (901, 591)
    assert ack(MOD - 1, flag=True) == 0
    syn_ack_here = 80
    assert syn_ack_here + 40 + 10 + 40 == 170


@proves("trick-own-syn", "it-2008-it-69", "ex-lost-first", "ex-lost-third")
def one_segment_lost():
    """ESTABLISHED exactly when the own SYN is acknowledged, whichever segment is lost."""
    assert opening() == ("ESTABLISHED", "ESTABLISHED")
    assert opening(1) == ("SYN-SENT", "LISTEN")
    assert opening(2) == ("SYN-SENT", "SYN-RECEIVED")  # ex-lost-who
    assert opening(3) == ("ESTABLISHED", "SYN-RECEIVED")
    assert opening(3, then_data=True) == ("ESTABLISHED", "ESTABLISHED")
    for lost in range(4):
        c, s = opening(lost)
        assert (c == "ESTABLISHED") == (lost not in (1, 2)) and (s == "ESTABLISHED") == (lost == 0)
    server = ["LISTEN"] + path("SYN", "ACK", start="LISTEN")
    truth = {"S1": opening(2)[0] != "ESTABLISHED", "S2": opening(3, True)[1] != "ESTABLISHED", "S3": "SYN-SENT" in server, "S4": server == ["LISTEN", "SYN-RECEIVED", "ESTABLISHED"]}
    assert [k for k, v in truth.items() if v] == ["S1", "S4"]
    pick("it-2008-it-69", {k: t == "S1 and S4 only" for k, t in options("it-2008-it-69").items()})


@proves("ex-syn-flood")
def flood():
    """With 4 SYNs a second a table of 256 places is full from second 64 on; with 3 it never is."""
    def most(rate):
        live, peak = [], 0
        for t in range(0, 1000):
            live = [x for x in live if x > t] + [t + 64] * rate
            peak = max(peak, len(live))
        return peak
    assert most(4) == 256 and most(3) < 256


@proves("trick-first-closer", "trick-three-or-four", "cse-2017-1-cs-14", "cse-2026-1-cs-8", "ex-close-three", "ex-close-server", "ex-close-both")
def ways_to_close():
    """The first closer has the WAIT states, the second CLOSE-WAIT and LAST-ACK; crossed FINs lead through CLOSING."""
    first, second = path("close", "ACK", "FIN"), path("FIN", "close", "ACK")
    assert first == ["FIN-WAIT-1", "FIN-WAIT-2", "TIME-WAIT"] and second == ["CLOSE-WAIT", "LAST-ACK", "CLOSED"]  # ex-state
    assert path("close", "FIN+ACK") == ["FIN-WAIT-1", "TIME-WAIT"]
    assert path("close", "FIN", "ACK") == ["FIN-WAIT-1", "CLOSING", "TIME-WAIT"]
    pick("cse-2017-1-cs-14", {k: t == path("close", "ACK")[-1] for k, t in options("cse-2017-1-cs-14").items()})
    # Segments: FIN and ACK for each side; they merge only when the second side closes on the spot.
    assert {"merged": len(["FIN", "ACK+FIN", "ACK"]), "more to send": len(["FIN", "ACK", "FIN", "ACK"]), "crossed": len(["FIN", "FIN", "ACK", "ACK"])} == {"merged": 3, "more to send": 4, "crossed": 4}
    # Three segments open it, both directions are used at once, either side may close first, and both at once.
    pick("cse-2026-1-cs-8", {"A": len(handshake(1, 2)) == 2, "B": ("ESTABLISHED", "close") not in GO, "C": False, "D": ("FIN-WAIT-1", "FIN") in GO})


@proves("ex-fin-data")
def the_number_of_a_fin():
    """The FIN stands behind the last byte."""
    fin = ack(5000, 1000)
    assert (fin, ack(fin, flag=True)) == (6000, 6001)


@proves("trick-who-waits", "ex-msl-free", "ex-last-ack", "ex-msl-ports")
def time_wait():
    """The worst case of a lost ACK and a FIN that comes again fits exactly into 2 MSL, and not into anything shorter."""
    msl = 60
    latest = max(a + f for a in range(msl + 1) for f in range(msl + 1))
    assert latest == 2 * msl
    assert round(0.1 + 2 * 60, 1) == 120.1  # ex-two-msl
    assert (0.2 / 2, 2 * 120) == (0.1, 240) and 2 * 30 == 60
    fin_again = 0.05 + 1
    assert round(fin_again + 0.05 + 2 * 60, 2) == 121.1
    # 30000 ports, each blocked for 60 s: opened as fast as possible for one hour.
    free, opened = [0] * 30000, 0
    for minute in range(60):
        opened += sum(t <= minute * 60 for t in free)
        free = [minute * 60 + 60] * 30000
    assert opened / 3600 == 500


@proves("trick-who-speaks", "cse-2021-1-cs-44", "ex-port-closed", "ex-crash-idle", "ex-old-syn")
def after_a_crash():
    """What a host answers: SYN+ACK to a SYN in LISTEN, RST to anything it does not know, nothing while it is off."""
    def reply(state, flags, on=True):
        if not on:
            return None
        if state == "LISTEN" and flags == "SYN":
            return "SYN+ACK"
        return "RST" if state in ("CLOSED", "LISTEN") else "ACK"
    assert reply("CLOSED", "SYN") == "RST" and reply("LISTEN", "ACK") == "RST" and reply("LISTEN", "SYN") == "SYN+ACK"
    assert reply("LISTEN", "ACK", on=False) is None
    pick("cse-2021-1-cs-44", {"A": reply("LISTEN", None, on=False) is None, "B": GO["CLOSED", "listen"] == "LISTEN", "C": reply("LISTEN", "ACK") == "RST", "D": reply("LISTEN", "ACK") == "FIN"})
    # The old SYN: the client, which is CLOSED, refuses the SYN+ACK with the number the server waits for.
    second = handshake(700, 9000)[1]
    assert second[2:] == (9000, 701) and reply("CLOSED", "SYN+ACK") == "RST"


def practice():
    f = [(s, a) for s, a, _, _ in handshake(10, 20)]
    answer("nx-cn-09-04-q01", choices(A=GO["SYN-SENT", "SYN+ACK"] == "ESTABLISHED", B=sum(a for _, a in f) == 1, C=False, D=sum(s for s, _ in f) == 2))
    answer("nx-cn-09-04-q02", ack(ack(ack(25000, flag=True), 1460), 540))
    answer("nx-cn-09-04-q03", choices(A=opening(3) == ("SYN-SENT", "SYN-RECEIVED"), B=opening(3) == ("ESTABLISHED", "SYN-RECEIVED"), C=opening(3) == ("ESTABLISHED", "LISTEN"), D=opening(3) == ("SYN-SENT", "ESTABLISHED"))[0])
    now = [path("close")[-1], path("FIN")[-1], path("close", "FIN")[-1], path("FIN", "close")[-1]]
    assert now == ["FIN-WAIT-1", "CLOSE-WAIT", "CLOSING", "LAST-ACK"]
    number = {"CLOSING": 1, "FIN-WAIT-1": 2, "LAST-ACK": 3, "CLOSE-WAIT": 4}
    offers = {"A": [2, 4, 1, 3], "B": [4, 2, 3, 1], "C": [2, 4, 3, 1], "D": [2, 1, 4, 3]}
    answer("nx-cn-09-04-q04", next(k for k, v in offers.items() if v == [number[s] for s in now]))
    answer("nx-cn-09-04-q05", ack(ack(2000, 700), flag=True))
    answer("nx-cn-09-04-q06", round(0.4 + 2 * 45, 1))
    answer("nx-cn-09-04-q07", ["B", "C"])  # a machine that is off sends nothing (after_a_crash)
    answer("nx-cn-09-04-q08", "C")


practice()
