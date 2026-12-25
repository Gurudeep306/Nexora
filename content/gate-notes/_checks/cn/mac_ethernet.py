"""Medium access and Ethernet: every past-question key and every formula of docs/gate/cn/parts/medium-access-ethernet.md,
worked out from the rules of the protocol."""
import json
import math
import os
import random
import re
import sys
from fractions import Fraction as F

sys.path.insert(0, os.path.dirname(__file__))
from _lib_mac import *  # noqa: F401,F403

bank = {q["id"]: q for q in json.load(open("src/gate/questions.json", encoding="utf-8"))["questions"]}
done = set()


def key(qid, value):
    """The bank's key for a question is this option letter, or a number inside the accepted range."""
    k = bank[qid]["answer"]
    if isinstance(value, str):
        assert k == value or k == [value], (qid, k, value)
    else:
        lo, hi = (map(float, str(k).split(" to ")) if " to " in str(k) else (float(k),) * 2)
        assert lo - 1e-9 <= float(value) <= hi + 1e-9, (qid, k, float(value))
    done.add(qid)


# --- sharing a channel by dividing it
rate = lambda n: tdm_station_rate(100, 10**7, F(1000, 2 * 10**8), n)
assert max(n for n in range(1, 50) if rate(n) >= F(2 * 10**6, 3)) == 10
key("it-2005-cs-75", "C")
assert 100 // 10 == 10 and 100 // (10 * F(1, 3)) == 30       # all on at once; on for 1 part in 1 + 2
key("it-2006-cs-67", "A")
sent = [6, 9, 3, 7, 2, 2, 2, 3, 4, 6, 1, 10, 7, 5, 8, 3, 6, 2, 9, 5]
assert F(sum(backlog(sent, 5)), 20) == F(445, 100)
key("it-2007-cs-62", "B")
for n in (2, 4, 8):
    codes = walsh(n)
    for i in range(n):
        for j in range(n):
            assert sum(x * y for x, y in zip(codes[i], codes[j])) == (n if i == j else 0)
    for bits in product((-1, 0, 1), repeat=min(n, 4)):       # 1, 0 (silent) or -1 per sender
        air = [sum(b * codes[i][c] for i, b in enumerate(bits)) for c in range(n)]
        assert all(sum(a * x for a, x in zip(air, codes[i])) == n * b for i, b in enumerate(bits))

# --- ALOHA
for n in range(1, 8):
    for p in (F(1, 10), F(1, 4), F(1, n)):
        assert exactly_one([p] * n) == n * p * (1 - p) ** (n - 1)
key("cse-2007-cs-65", "A")
key("cse-2015-1-cs-29", exactly_one([F(1, 10), F(2, 10), F(3, 10), F(4, 10)]))
assert max(n for n in range(1, 20) if F(2, 10) * F(8, 10) ** (n - 1) >= F(16, 100)) == 2
key("it-2004-it-85", "B")
key("cse-2021-2-cs-54", round(1000 * pure_aloha(1.0)))
grid = [i / 1000 for i in range(1, 5001)]
assert max(grid, key=pure_aloha) == 0.5 and max(grid, key=slotted_aloha) == 1.0
assert round(pure_aloha(0.5), 3) == 0.184 and round(slotted_aloha(1), 3) == 0.368
for G in (0.25, 0.5, 1.0, 1.5):
    assert abs(run_aloha(G, 200_000, False) - pure_aloha(G)) < 0.005
    assert abs(run_aloha(G, 200_000, True) - slotted_aloha(G)) < 0.005
for n in range(2, 12):                                        # the best p is 1/n in slots, 1/(2n - 1) without
    best = max((F(i, 2520) for i in range(1, 2520)), key=lambda p: n * p * (1 - p) ** (n - 1))
    assert abs(best - F(1, n)) <= F(1, 2520)
    best = max((F(i, 2520) for i in range(1, 2520)), key=lambda p: p * (1 - p) ** (2 * n - 2))
    assert abs(best - F(1, 2 * n - 1)) <= F(1, 2520)
at_best = [(1 - 1 / n) ** (n - 1) for n in range(2, 2000)]
assert at_best == sorted(at_best, reverse=True) and at_best[0] == 0.5 and abs(at_best[-1] - 1 / math.e) < 1e-3

# --- CSMA without collision detection: Q senses 0 to 5, so P's signal must arrive by 5, at 10 m a unit
assert max(d for d in range(200) if F(d, 10) <= 5) == 50
key("cse-2018-cs-55", 50)

# --- CSMA/CD: the latest news of a collision comes just under two end-to-end delays after the start
for tp in (F(1), F(7, 3)):
    heard = [collision_heard(tp, tp * i / 1000) for i in range(1001)]
    assert heard[1000] is None and max(h for h in heard if h is not None) == 2 * tp - tp / 1000
    assert heard[0] == tp                                     # and the earliest is one delay after it
assert min_frame(10**7, 2000, 2 * 10**8) == 200               # bits: 25 bytes, not an option
key("cse-2003-cs-83", "D")
assert F(464, 10) * 10 == 464 and 464 + 48 == 512             # the key adds the jam to the round trip
key("cse-2005-cs-74", "D")
assert min_frame(5 * 10**8, 2000, 2 * 10**8) == 10_000
key("cse-2013-cs-36", "B")
assert min_frame(10**8, 1000, 20_000 * 1000) == 1250 * 8
key("cse-2015-3-cs-6", "D")
key("cse-2016-2-cs-53", 2 * F(40, 10**6) * 20 * 10**6 / 8)
assert min_frame(10**9, 1000, 2 * 10**8) == 10_000
key("it-2005-cs-71", "A")
assert min_frame(10**9, 200, 2 * 10**8) / 8 == 250
key("it-2008-it-65", "B")
key("cse-2024-2-cs-45", min_frame(10**8, 500, 2 * 10**8))
assert F(512, 10**7) == F(512, 10) / 10**6                    # 64 bytes at 10 Mbps last 51.2 microseconds

# --- backoff
assert race(1, 1) == (F(1, 4), F(1, 2), F(1, 4))
assert race(1, 2) == (F(5, 8), F(1, 4), F(1, 8))
key("cse-2004-cs-54", "B")
for k in range(1, 8):                                         # the winner is always back at its first collision
    assert race(1, k) == (1 - F(3, 2 ** (k + 1)), F(1, 2**k), F(1, 2 ** (k + 1)))
for k in range(1, 11):                                        # equal windows: a tie has probability 1/2^k
    assert race(k, k)[1] == F(1, 2**k)
assert window(10) == window(15) == 1024
# "decrease" is true on retransmission: the windows grow, so a tie gets rarer
assert all(race(k, k)[1] > race(k + 1, k + 1)[1] for k in range(1, 10))
key("cse-2016-2-cs-24", "D")
assert F(2 * 36_000_000 * 2, 3 * 10**8) > F(4, 10)            # up and down to a satellite, there and back: over 0.4 s of sending
key("it-2005-cs-27", "C")

# --- CSMA/CD efficiency: e slots of 2 Tp on average, then the frame and its last bit's trip
assert abs(contention_slots(1 / math.e, 200_000) - math.e) < 0.03
assert round(2 * math.e, 2) == 5.44 and round(2 * math.e + 1, 2) == 6.44 and round(2 * (math.e - 1), 2) == 3.44

# --- 802.11: channels 1, 6 and 11 of the 2.4 GHz band are 25 MHz apart and 22 MHz wide; RTS/CTS avoids, ACK confirms
assert all((b - a) * 5 >= 22 for a, b in ((1, 6), (6, 11)))
key("cse-2016-2-cs-54", "B")

# --- taking turns
assert F(8000, 10**7) / (F(8000, 10**7) + F(80, 10**6)) * 10 == F(100, 11)
key("it-2007-cs-64", "B")
assert F(1, 10**7) * 200 * 10**6 == 20
key("cse-2007-cs-66", "C")
key("cse-2014-1-cs-26", F(2000, 2 * 10**8) * 10**6 + 10 * 2)
assert 8000 / F(token_cycle(1, 800, 400, "delayed")) == 5     # bits per microsecond; the token goes all the way round
key("it-2004-it-82", "C")
for n in (1, 2, 5, 10):
    for tt, tp in ((3, 5), (5, 3), (4, 4), (1, 9)):
        a = F(tp, tt)
        assert token_use(n, tt, tp, "early") == 1 / (1 + a / n)
        assert token_use(n, tt, tp, "delayed") == 1 / (1 + a * (n + 1) / n)
        assert token_use(n, tt, tp, "single") == (1 / (1 + a / n) if a <= 1 else 1 / (a * (1 + F(1, n))))
assert round(token_use(15, 5, 3, "single"), 3) == round(token_use(15, 5, 3, "early"), 3) == F(962, 1000)
key("it-2007-cs-75", "D")
# Its twin: 'early' gives the stored key C, but the one-token rule gives A, and only that rule uses both cases
assert round(token_use(10, 3, 5, "early"), 3) == F(857, 1000) and round(token_use(10, 3, 5, "single"), 3) == F(545, 1000)
key("it-2007-cs-74", "C")

# --- the Ethernet frame
assert frame_bytes(46)[:2] == (0, 64) and frame_bytes(1500)[1] == 1518 and frame_bytes(28) == (18, 64, 84)
assert F(84 * 8, 100) / 2 == F(336, 100)                      # two interfaces deliver a frame every 6.72 microseconds each
key("it-2006-cs-66", "B")
key("it-2006-cs-19", "C")                                     # frame: CRC-32; IPv4 header: 16-bit one's complement sum
key("it-2004-it-27", "D")                                     # addresses are given out worldwide, 24 bits per maker

# --- bridges, switches, spanning tree
key("cse-2004-cs-16", "B")
key("it-2005-cs-28", "D")
assert [switches_needed(m, 8) for m in (8, 9, 14, 15, 20, 21)] == [1, 2, 2, 3, 3, 4]
key("cse-2019-cs-49", switches_needed(15, 8))
loop = Network({1: {1: "X", 2: "Y"}, 2: {1: "X", 2: "Y"}}, {"A": "X", "B": "Y"})
assert loop.broadcast_circles() and not loop.broadcast_circles(loop.tree()[2])
key("cse-2005-cs-26", "B")
g06 = Network(                                                # read from the printed figure of 2006
    {1: {1: "TL", 2: "TR"}, 5: {2: "TL", 3: "TR", 1: "MR", 4: "ML"}, 3: {3: "TR", 4: "TL", 1: "ML", 2: "MR"},
     4: {1: "ML", 2: "MR", 3: "BL"}, 2: {1: "MR", 2: "ML", 3: "BR"}},
    {f"H{i + 1}": lan for i, lan in enumerate(["TL"] * 2 + ["TR"] * 2 + ["ML"] * 2 + ["MR"] * 2 + ["BL"] * 2 + ["BR"] * 2)})
cost, up, live = g06.tree()
assert g06.tree_by_messages() == (cost, up, live)
assert up == {5: 2, 3: 3, 4: 1, 2: 1} and cost == {1: 0, 5: 1, 3: 1, 4: 2, 2: 2}
feeds = lambda b: next(x for x, p in live if g06.bridges[x][p] == g06.bridges[b][up[b]] and up.get(x) != p)
assert {b: feeds(b) for b in up} == {5: 1, 3: 1, 4: 3, 2: 3}  # so B1, B5, B3, B4, B2 is a depth-first order
key("cse-2006-cs-82", "A")
tables, _ = g06.learn([(h, "everyone") for h in g06.hosts], live)
assert tables[3] == {**dict.fromkeys(["H1", "H2", "H3", "H4"], 3), **dict.fromkeys(["H5", "H6", "H9", "H10"], 1), **dict.fromkeys(["H7", "H8", "H11", "H12"], 2)}
key("cse-2006-cs-83", "A")

r = random.Random(7)
for _ in range(300):                                          # both ways of building the tree agree, and it is a tree
    lans = [f"L{i}" for i in range(r.randint(2, 6))]
    net = {}
    for b in range(1, r.randint(2, 6) + 1):
        net[b] = dict(enumerate(r.sample(lans, r.randint(2, min(4, len(lans)))), 1))
    joined, grown = {net[1][1]}, True
    while grown:
        more = {x for p in net.values() if joined & set(p.values()) for x in p.values()}
        grown, joined = not more <= joined, joined | more
    if any(not joined & set(p.values()) for p in net.values()):
        continue
    n = Network(net, {f"h{x}": x for x in joined})
    c, u, on = n.tree()
    assert n.tree_by_messages(r.random()) == (c, u, on)
    assert not n.broadcast_circles(on)
    _, crossed = n.learn([(h, "everyone") for h in n.hosts], on)
    assert all(sorted(x) == sorted(joined) for x in crossed)  # every LAN hears a broadcast exactly once
    _, crossed = n.learn([(h, "everyone") for h in n.hosts] + [(a, b) for a in n.hosts for b in n.hosts if a != b], on)
    assert all(len(set(x)) == len(x) for x in crossed)

# --- the worked examples of the plan
assert tdm_station_rate(200, 10**7, F(1000, 2 * 10**8), 8) == 10**6 and F(20, 25) == F(8, 10)
assert round(pure_aloha(250 * 0.002) / 0.002) == 92
assert F(600, 2 * 10**8) == F(3, 10**6)
assert min_frame(10**8, 800, 2 * 10**8, extra=F(2, 10**6)) == 1200 == 150 * 8
assert race(1, 3) == (F(13, 16), F(1, 8), F(1, 16))
latency = F(1000, 2 * 10**8) + F(20, 4 * 10**6)
assert latency == F(10, 10**6) and latency * 4 * 10**6 == 40
assert 10**8 // (84 * 8) == 148_809 and frame_bytes(1500)[2] == 1538

# --- the plan names exactly the questions proved here
plan = open("docs/gate/cn/parts/medium-access-ethernet.md", encoding="utf-8").read()
rows = re.findall(r"^\|.*\|$", plan.split("## Past questions, by category")[1].split("\n## ")[0], re.M)
named = re.findall(r"`((?:cse|it)-\d{4}[a-z0-9-]+)`", "\n".join(rows))
assert len(named) == len(set(named)) and set(named) == done, sorted(set(named) ^ done)
print(f"{len(done)} keys worked out; formulas tested against 300 random bridge networks and simulated channels")
