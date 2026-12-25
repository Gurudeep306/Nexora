"""Tools for medium access and Ethernet: each answers a question from its rules, so formulas can be tested against them.

Units: seconds, bits, metres, bits per second, unless a name says otherwise. Exact answers are Fractions.
"""
import heapq
import math
import random
from fractions import Fraction as F
from itertools import product


# ---------------------------------------------------------------- sharing by slots and frequencies
def tdm_station_rate(bits, bandwidth, prop, stations):
    """Bits per second for one station when a slot lasts one burst plus the end-to-end delay."""
    return F(bits) / (stations * (F(bits) / bandwidth + F(prop)))


def backlog(arrivals, capacity):
    """Packets left waiting at the end of each time unit in a multiplexer with a buffer."""
    waiting, out = 0, []
    for a in arrivals:
        waiting = max(0, waiting + a - capacity)
        out.append(waiting)
    return out


def walsh(n):
    """The n chip sequences of length n (n a power of two)."""
    rows = [[1]]
    while len(rows) < n:
        rows = [r + r for r in rows] + [r + [-x for x in r] for r in rows]
    return rows


# ---------------------------------------------------------------- ALOHA
def exactly_one(ps):
    """Probability that exactly one station sends in a slot, by listing every send or stay-silent pattern."""
    total = F(0)
    for pattern in product((0, 1), repeat=len(ps)):
        if sum(pattern) == 1:
            p = F(1)
            for sends, q in zip(pattern, ps):
                p *= F(q) if sends else 1 - F(q)
            total += p
    return total


def pure_aloha(G):
    return G * math.exp(-2 * G)


def slotted_aloha(G):
    return G * math.exp(-G)


def run_aloha(G, frames, slotted, seed=1):
    """Successful frames per frame time in a simulated channel with Poisson traffic G."""
    r = random.Random(seed)
    t, starts = 0.0, []
    for _ in range(frames):
        t += r.expovariate(G)
        starts.append(float(math.ceil(t)) if slotted else t)
    clear = lambda a, b: b - a >= 1 if not slotted else b != a
    good = sum((i == 0 or clear(starts[i - 1], s)) and (i + 1 == frames or clear(s, starts[i + 1])) for i, s in enumerate(starts))
    return good / t


# ---------------------------------------------------------------- CSMA/CD
def collision_heard(tp, start_b):
    """A starts at 0, B at start_b, tp apart. When A hears B's signal, or None if B heard A first and stayed silent."""
    return None if start_b >= tp else start_b + tp


def min_frame(bandwidth, length, speed, extra=0):
    """Fewest bits A must send so that it is still sending when the latest possible news of a collision arrives."""
    tp = F(length) / F(speed) + F(extra)
    return 2 * tp * bandwidth


def contention_slots(q, runs, seed=1):
    """Mean number of slots up to and including the first with exactly one sender, when that has probability q."""
    r = random.Random(seed)
    total = 0
    for _ in range(runs):
        total += 1
        while r.random() >= q:
            total += 1
    return total / runs


# ---------------------------------------------------------------- backoff
def window(collisions):
    """Number of slots to choose from after this many collisions of one frame (802.3: the exponent stops at 10)."""
    return 2 ** min(collisions, 10)


def race(a, b):
    """(A first, tie, B first) when A's frame has had a collisions and B's frame b."""
    wa, wb = window(a), window(b)
    n = F(1, wa * wb)
    first = sum(x < y for x in range(wa) for y in range(wb))
    tie = min(wa, wb)
    return first * n, tie * n, 1 - first * n - tie * n


# ---------------------------------------------------------------- token ring
def token_cycle(n, tt, tp, release):
    """Time for the token to go once round n equally spaced stations that each send one frame.

    release: 'early'   as soon as the last bit is sent
             'single'  when the last bit is sent and the frame's first bit is back (one token rule, IEEE 802.5)
             'delayed' when the whole frame is back and removed
    """
    tt, tp = F(tt), F(tp)
    t = F(0)
    for _ in range(n):
        head_back = t + tp
        last_sent = t + tt
        last_back = t + tt + tp
        t = {"early": last_sent, "single": max(last_sent, head_back), "delayed": last_back}[release]
        t += tp / n
    return t


def token_use(n, tt, tp, release):
    return n * F(tt) / token_cycle(n, tt, tp, release)


# ---------------------------------------------------------------- bridges and switches
class Network:
    """LANs joined by bridges. bridges: {number: {port: lan}}, hosts: {host: lan}. The lower number is the better one."""

    def __init__(self, bridges, hosts=()):
        self.bridges, self.hosts = bridges, dict(hosts)

    def tree(self):
        """{bridge: (cost, root port)} and the forwarding ports, worked out from distances."""
        root = min(self.bridges)
        cost = {root: 0}
        layer = [root]
        while layer:
            lans = {lan for b in layer for lan in self.bridges[b].values()}
            new = [b for b in self.bridges if b not in cost and lans & set(self.bridges[b].values())]
            for b in new:
                cost[b] = cost[layer[0]] + 1
            layer = new
        chosen = {}
        for lan in {x for p in self.bridges.values() for x in p.values()}:
            chosen[lan] = min((cost[b], b, port) for b, ports in self.bridges.items() for port, x in ports.items() if x == lan)
        up, live = {}, {(b, port) for _, b, port in chosen.values()}
        for b, ports in self.bridges.items():
            if b == root:
                continue
            near = [(chosen[lan][0], port) for port, lan in ports.items() if chosen[lan][1] != b]
            up[b] = min(near)[1]
            live.add((b, up[b]))
        return cost, up, live

    def tree_by_messages(self, seed=1):
        """The same three answers, by letting the bridges exchange (root, cost, sender, port) until nothing changes."""
        r = random.Random(seed)
        belief = {b: (b, 0, None) for b in self.bridges}
        offer = lambda b, port: (belief[b][0], belief[b][1], b, port)
        best_on = lambda lan: min(offer(b, p) for b, ports in self.bridges.items() for p, x in ports.items() if x == lan)
        changed = True
        while changed:
            changed = False
            order = list(self.bridges)
            r.shuffle(order)
            for b in order:
                heard = [(root, c + 1, port) for port, lan in self.bridges[b].items() for root, c, who, _ in [best_on(lan)] if who != b]
                now = min(heard + [(b, 0, 0)])
                now = (b, 0, None) if now[0] == b else now
                if now != belief[b]:
                    belief[b], changed = now, True
        live = {best_on(lan)[2:] for ports in self.bridges.values() for lan in ports.values()}
        live |= {(b, x[2]) for b, x in belief.items() if x[2] is not None}
        return {b: x[1] for b, x in belief.items()}, {b: x[2] for b, x in belief.items() if x[2] is not None}, live

    def learn(self, frames, live=None, tables=None):
        """Sends (source, target) frames one after another. Returns the tables and the LANs each frame crossed."""
        live = live if live is not None else {(b, p) for b, ports in self.bridges.items() for p in ports}
        tables = tables if tables is not None else {b: {} for b in self.bridges}
        crossed = []
        for src, dst in frames:
            queue, seen = [(self.hosts[src], None)], []
            while queue:
                lan, sender = queue.pop(0)
                seen.append(lan)
                assert len(seen) < 1000, "the frame circles for ever"
                for b, ports in self.bridges.items():
                    for port, x in ports.items():
                        if x != lan or b == sender or (b, port) not in live:
                            continue
                        tables[b][src] = port
                        to = tables[b].get(dst)
                        out = [to] if to else [p for p in ports if (b, p) in live]
                        queue += [(ports[p], b) for p in out if p != port]
            crossed.append(seen)
        return tables, crossed

    def broadcast_circles(self, live=None):
        """Does one broadcast frame go round for ever?"""
        a = next(iter(self.hosts))
        try:
            self.learn([(a, "everyone")], live)
            return False
        except AssertionError:
            return True


def switches_needed(machines, ports):
    """Fewest switches with this many ports, joined as a tree by ordinary ports."""
    n = 1
    while n * ports - 2 * (n - 1) < machines:
        n += 1
    return n


# ---------------------------------------------------------------- the Ethernet frame
HEADER, CRC, MIN_DATA, MAX_DATA, PREAMBLE, GAP = 14, 4, 46, 1500, 8, 12


def frame_bytes(data):
    """(padding, frame size, bytes of time on the wire) for this many bytes of data."""
    assert data <= MAX_DATA
    pad = max(0, MIN_DATA - data)
    size = HEADER + data + pad + CRC
    return pad, size, PREAMBLE + size + GAP
