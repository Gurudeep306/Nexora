"""The transport layer worked out by program: windows, timers, sequence numbers, buckets, states.
Every number in the transport lessons comes from here, never from memory."""
import json
import os
from fractions import Fraction as F

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
BANK = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]}


# Congestion window, in MSS, one value per round (one round = one RTT)
def rounds(n, start=1, threshold=float("inf"), events=None, cap=float("inf"), kind="reno", restart=1):
    """The window used in rounds 1..n. events: {round: "timeout" | "dup3"}, the loss seen in that round.
    Exam convention: growth per round, whole MSS, and no window inflation during fast recovery."""
    w, th, out, events = start, threshold, [], events or {}
    for r in range(1, n + 1):
        out.append(w)
        e = events.get(r)
        if e:
            th = max(w // 2, 2)
            w = restart if e == "timeout" or kind == "tahoe" else th
        elif w < th:
            w = min(2 * w, th)
        else:
            w = w + 1
        w = min(w, cap)
    return out


def by_acks(w, th, acks):
    """The same growth one ACK at a time: +1 MSS below the threshold, +1/w above it."""
    for _ in range(acks):
        w += 1 if w < th else 1 / w      # floats: exact fractions grow without end here
    return w


def round_of_segment(k, start=1, threshold=float("inf")):
    """The round in which segment k (from 1) is sent, no loss."""
    r, sent = 0, 0
    while sent < k:
        r += 1
        sent += rounds(r, start, threshold)[-1]
    return r


# Round trip time (RFC 6298): the deviation is updated first, with the old average
def rto(samples, alpha=F(1, 8), beta=F(1, 4), srtt=None, var=None, floor=0):
    rows = []
    for r in map(F, samples):
        if srtt is None:
            srtt, var = r, r / 2
        else:
            var = (1 - beta) * F(var) + beta * abs(F(srtt) - r)
            srtt = (1 - alpha) * F(srtt) + alpha * r
        rows.append((srtt, var, max(floor, srtt + 4 * var)))
    return rows


# Sequence numbers
def wrap_seconds(bits_per_second, field=32):
    return F(2**field * 8, bits_per_second)


def field_bits(bits_per_second, seconds):
    """The fewest bits so that the byte numbers do not come round within `seconds`."""
    need, n = F(bits_per_second * seconds, 8), 0
    while 2**n < need:
        n += 1
    return n


class Receiver:
    """Cumulative ACKs over byte numbers; segments out of order are kept."""

    def __init__(self, first):
        self.next, self.kept = first, {}

    def get(self, seq, size):
        self.kept[seq] = max(size, self.kept.get(seq, 0))
        for s in sorted(self.kept):
            if s <= self.next:
                self.next = max(self.next, s + self.kept.pop(s))
        return self.next


# Buckets, stepped exactly between the moments where something changes
def token_bucket(capacity, fill, peak, data):
    """(seconds at the peak rate, seconds in all) for `data` ready at time 0 and a full bucket."""
    burst = F(capacity) / (F(peak) - F(fill))
    if burst * peak >= data:
        return F(data) / peak, F(data) / peak
    return burst, burst + (F(data) - burst * peak) / fill


def token_bucket_steps(capacity, fill, peak, data, dt=F(1, 1000)):
    """A second method: small steps of time."""
    tokens, left, t = F(capacity), F(data), F(0)
    while left > 0:
        send = min(peak * dt, tokens + fill * dt, left)
        tokens = min(F(capacity), tokens + fill * dt - send)
        left, t = left - send, t + dt
    return t


# The connection states (RFC 9293, figure 5): state -> {event: (what is sent, next state)}
STATES = {
    "CLOSED": {"listen": ("", "LISTEN"), "connect": ("SYN", "SYN-SENT")},
    "LISTEN": {"SYN": ("SYN+ACK", "SYN-RECEIVED")},
    "SYN-SENT": {"SYN+ACK": ("ACK", "ESTABLISHED"), "SYN": ("SYN+ACK", "SYN-RECEIVED")},
    "SYN-RECEIVED": {"ACK": ("", "ESTABLISHED"), "SYN+ACK": ("", "ESTABLISHED"), "close": ("FIN", "FIN-WAIT-1")},
    "ESTABLISHED": {"close": ("FIN", "FIN-WAIT-1"), "FIN": ("ACK", "CLOSE-WAIT")},
    "FIN-WAIT-1": {"ACK": ("", "FIN-WAIT-2"), "FIN": ("ACK", "CLOSING"), "FIN+ACK": ("ACK", "TIME-WAIT")},
    "FIN-WAIT-2": {"FIN": ("ACK", "TIME-WAIT")},
    "CLOSING": {"ACK": ("", "TIME-WAIT")},
    "CLOSE-WAIT": {"close": ("FIN", "LAST-ACK")},
    "LAST-ACK": {"ACK": ("", "CLOSED")},
    "TIME-WAIT": {"2MSL": ("", "CLOSED")},
}


def walk(state, *events):
    path = [state]
    for e in events:
        state = STATES[state][e][1]
        path.append(state)
    return path


def transfer(segments=24, mss=1000, threshold=8, one_way=50, send_time=5, buffer=12, lose=(), nap=(0, 0), client=1000, server=5000, request=200, rto_ms=300):
    """One whole download, event by event: open, request, slow start, loss, fast recovery, zero window, timer, close.
    RFC 5681 growth, one ACK for each segment, a fixed timer. lose: segments whose first copy is lost.
    nap: (from, to) in ms, while the program at the client does not read. Rows: time, who, kind, seq, ack, window, cwnd, note."""
    import heapq
    rows, q, n = [], [], [0]

    def at(t, f, *a):
        n[0] += 1
        heapq.heappush(q, (t, n[0], f, a))

    def say(t, who, kind, seq, ack, rwnd, note=""):
        rows.append(dict(t=t, who=who, kind=kind, seq=seq, ack=ack, rwnd=rwnd, cwnd=round(S["cwnd"], 2), ssthresh=S["th"], note=note))

    c0, s0 = client + 1 + request, server + 1
    S = dict(cwnd=1.0, th=float(threshold), una=0, next=0, dup=0, fast=False, point=0, rwnd=buffer, free=0, timer=0, sent=set(), closing=False)
    R = dict(next=0, kept=set(), read=0)
    asleep = lambda t: nap[0] <= t < nap[1]
    # The window counts from the ACK number, so a segment kept out of order does not shrink it, and duplicates stay equal.
    window = lambda: buffer - (R["next"] - R["read"])

    def arm(t):
        S["timer"] += 1
        at(t + rto_ms, expire, S["timer"])

    def put(t, k, note=""):
        go = max(t, S["free"])
        S["free"] = go + send_time
        first = k not in S["sent"]
        S["sent"].add(k)
        dead = first and k in lose
        say(go, "server", "lost" if dead else "data", s0 + k * mss, c0, None, note)
        rows[-1]["segment"] = k + 1
        if not dead:
            at(go + send_time + one_way, arrive, k)

    def push(t):
        while S["next"] < segments and S["next"] - S["una"] < min(int(S["cwnd"]), S["rwnd"]):
            if S["next"] == S["una"]:
                arm(t)
            put(t, S["next"])
            S["next"] += 1

    def arrive(t, k):
        if k >= R["next"] and window() > 0:
            R["kept"].add(k)
            while R["next"] in R["kept"]:
                R["kept"].remove(R["next"])
                R["next"] += 1
        if not asleep(t):
            R["read"] = R["next"]
        reply(t)

    def reply(t, note=""):
        say(t, "client", "ack", c0, s0 + R["next"] * mss, window() * mss, note)
        at(t + one_way, acked, R["next"], window())

    def acked(t, a, rwnd):
        opened, S["rwnd"] = rwnd != S["rwnd"], rwnd
        if a > S["una"]:
            newly, S["una"], S["dup"] = a - S["una"], a, 0
            S["next"] = max(S["next"], a)
            if S["fast"]:
                S["fast"], S["cwnd"] = False, S["th"]
            else:
                S["cwnd"] += 1 if S["cwnd"] < S["th"] else 1 / S["cwnd"]
            S["timer"] += 1
            if S["una"] < S["next"]:
                arm(t)
        elif S["una"] < S["next"] and not opened:
            S["dup"] += 1
            if S["dup"] == 3:
                S["th"] = float(max((S["next"] - S["una"]) // 2, 2))
                S["cwnd"], S["fast"] = S["th"] + 3, True
                put(t, S["una"], "fast retransmit")
                arm(t)
            elif S["dup"] > 3:
                S["cwnd"] += 1
        push(t)
        if rwnd == 0 and S["una"] == S["next"] < segments:
            at(t + rto_ms, probe)
        if S["una"] == segments and not S["closing"]:
            S["closing"] = True
            end(t)

    def probe(t):
        if S["rwnd"] == 0:
            say(t, "server", "probe", s0 + S["una"] * mss - 1, c0, None, "is there room again?")
            at(t + one_way, answer)

    def answer(t):
        if not asleep(t):
            R["read"] = R["next"]
        reply(t, "answer to the probe")

    def expire(t, number):
        if number == S["timer"] and S["una"] < S["next"]:
            S["th"] = float(max((S["next"] - S["una"]) // 2, 2))
            S["cwnd"], S["fast"], S["dup"] = 1.0, False, 0
            put(t, S["una"], "timeout")
            arm(t)

    def end(t):
        fin = s0 + segments * mss
        say(t, "server", "FIN", fin, c0, None, "FIN-WAIT-1")
        say(t + one_way, "client", "ACK", c0, fin + 1, None, "CLOSE-WAIT")
        say(t + one_way, "client", "FIN", c0, fin + 1, None, "LAST-ACK")
        say(t + 2 * one_way, "server", "ACK", fin + 1, c0 + 1, None, "TIME-WAIT")

    say(0, "client", "SYN", client, None, buffer * mss, "SYN-SENT")
    say(one_way, "server", "SYN+ACK", server, client + 1, None, "SYN-RECEIVED")
    say(2 * one_way, "client", "request", client + 1, s0, buffer * mss, "ESTABLISHED")
    at(3 * one_way, push)
    while q:
        t, _, f, a = heapq.heappop(q)
        f(t, *a)
        assert t < 10**5 and len(rows) < 2000, "the transfer does not end"
    assert R["next"] == segments
    return sorted(rows, key=lambda r: r["t"])


def checksum(data):
    """The Internet checksum: ones' complement of the ones' complement sum of 16-bit words."""
    data = bytes(data) + (b"\0" if len(data) % 2 else b"")
    s = sum(int.from_bytes(data[i:i + 2], "big") for i in range(0, len(data), 2))
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return s ^ 0xFFFF


# Selective acknowledgement (RFC 2018): which stretches behind the hole have arrived
def sack_blocks(first, arrivals, room=3):
    """Byte by byte: the blocks in one SACK option, the one that holds the newest segment first."""
    have, last_told, now = set(), {}, 0
    for seq, size in arrivals:
        now += 1
        have.update(range(seq, seq + size))
        ack = first
        while ack in have:
            ack += 1
        blocks, start = [], None
        for b in range(ack, max(have) + 2):
            if b in have and start is None:
                start = b
            if b not in have and start is not None:
                blocks.append((start, b))
                start = None
        # A block that was told or grew keeps the best rank any of its bytes had.
        newest = [b for b in blocks if b[0] <= seq < b[1]]
        rest = sorted((b for b in blocks if b not in newest), key=lambda b: (min((last_told[x] for x in range(*b) if x in last_told), default=10**9), b[0]))
        order = newest + rest
        last_told = {b[0]: i for i, b in enumerate(order)}
    return [list(b) for b in order[:room]]


# Tiny segments: Nagle at the sender, Clark at the receiver
def nagle(writes, mss, rtt, on=True):
    """Millisecond by millisecond: [time, bytes] of every segment."""
    out, waiting, clear, t = [], 0, -1, 0
    left = sorted(writes)
    while left or waiting:
        while left and left[0][0] == t:
            waiting += left.pop(0)[1]
            while waiting >= mss or (waiting and (not on or t >= clear)):
                n = min(mss, waiting)
                out.append([t, n])
                waiting, clear = waiting - n, t + rtt
        if waiting and t >= clear:
            out.append([t, waiting])
            waiting, clear = 0, t + rtt
        t += 1
    return out


def silly(buffer, mss, read, reads, clark):
    out, free = [], 0
    for _ in range(reads):
        free = min(buffer, free + read)
        if clark and free < mss and 2 * free < buffer:
            continue
        out += [mss] * (free // mss) + ([free % mss] if free % mss else [])
        free = 0
    return out
