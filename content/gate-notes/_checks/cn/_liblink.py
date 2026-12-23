"""The link layer worked out by program: framing, codes and the three ARQ protocols (framing, error control, flow control).

Every number in those lessons comes from here. The protocols are run event by event, so each formula is compared
with a run and never with itself. Times are Fractions: no rounding hides a mistake.
"""
import heapq
import itertools
from fractions import Fraction as F
from math import ceil, log2


# ------------------------------------------------------------------------------- framing
def stuff(bits, flag="01111110"):
    """Bit stuffing for a flag 0 1…1 0 or 0 1…1: after all but the last 1 of its run, put in a 0."""
    ones = flag.strip("0")
    assert set(ones) == {"1"} and flag[0] == "0"
    run, limit, out = 0, len(ones) - 1, ""
    for b in bits:
        out += b
        run = run + 1 if b == "1" else 0
        if run == limit:
            out, run = out + "0", 0
    return out


def unstuff(bits, flag="01111110"):
    """Takes out the 0 after each full run; a 1 there can only be a flag or an error."""
    limit, run, out, i = len(flag.strip("0")) - 1, 0, "", 0
    while i < len(bits):
        out += bits[i]
        run = run + 1 if bits[i] == "1" else 0
        i += 1
        if run == limit and i < len(bits):
            assert bits[i] == "0", "a flag inside the frame"
            i, run = i + 1, 0
    return out


def byte_stuff(data, flag="F", esc="E"):
    return [x for b in data for x in ([esc, b] if b in (flag, esc) else [b])]


def byte_unstuff(data, esc="E"):
    out, it = [], iter(data)
    for b in it:
        out.append(next(it) if b == esc else b)
    return out


# --------------------------------------------------------------------------------- codes
def distance(a, b):
    assert len(a) == len(b)
    return sum(x != y for x, y in zip(a, b))


def code_distance(words):
    return min(distance(a, b) for a, b in itertools.combinations(words, 2))


def flips(word, places):
    return "".join(("1" if b == "0" else "0") if i in places else b for i, b in enumerate(word))


def detects(words, k):
    """Every pattern of 1 to k wrong bits turns a codeword into a word that is not in the code."""
    ws, n = set(words), len(words[0])
    return all(flips(w, p) not in ws for w in ws for j in range(1, k + 1) for p in itertools.combinations(range(n), j))


def corrects(words, k):
    """With up to k wrong bits, the sent word is still the only nearest one."""
    n = len(words[0])
    for w in words:
        for j in range(k + 1):
            for p in itertools.combinations(range(n), j):
                got = flips(w, p)
                if any(distance(got, x) <= distance(got, w) for x in words if x != w):
                    return False
    return True


def most(test, words):
    k = 0
    while k < len(words[0]) and test(words, k + 1):
        k += 1
    return k


def crc(message, generator):
    """The remainder of message · x^r by long division modulo 2, r = degree of the generator."""
    r = len(generator) - 1
    work = [int(b) for b in message + "0" * r]
    for i in range(len(message)):
        if work[i]:
            for j, g in enumerate(generator):
                work[i + j] ^= int(g)
    return "".join(map(str, work[-r:]))


def crc_ok(word, generator):
    r = len(generator) - 1
    return int(crc(word[:-r], generator), 2) == int(word[-r:], 2)


def poly(*powers):
    """poly(3, 1, 0) is x³ + x + 1 as the bits 1011."""
    return "".join("1" if p in powers else "0" for p in range(max(powers), -1, -1))


def checksum(words, bits=16):
    """Internet checksum: one's complement of the one's complement sum."""
    s, full = 0, (1 << bits) - 1
    for w in words:
        s += w
        s = (s & full) + (s >> bits)
    return s ^ full


def hamming_encode(data):
    """Data bits d1 d2 … fill places 3, 5, 6, 7, 9 …; place 2^i makes the parity of all places with bit i even.
    The answer lists place 1 first."""
    r = 0
    while (1 << r) < len(data) + r + 1:
        r += 1
    n, it = len(data) + r, iter(data)
    at = [0] + [0 if p & (p - 1) == 0 else int(next(it)) for p in range(1, n + 1)]
    for i in range(r):
        at[1 << i] = sum(at[p] for p in range(1, n + 1) if p >> i & 1) % 2
    return "".join(map(str, at[1:]))


def syndrome(word):
    """The XOR of the places that hold a 1: 0, or the place of a single wrong bit."""
    s = 0
    for p, b in enumerate(word, 1):
        s ^= p if b == "1" else 0
    return s


# ---------------------------------------------------------------------------------- ARQ
def bits_for(numbers):
    k = 0
    while 1 << k < numbers:
        k += 1
    return k


def cycle(frame, ack, tp, proc=0):
    """From the first bit of a frame to the last bit of its acknowledgement."""
    return F(frame) + 2 * F(tp) + F(ack) + 2 * F(proc)


def busy(window, tt, tp, ack=0, frames=400):
    """The share of time an error-free sender with this window sends, measured on a run over whole cycles."""
    tt, tp, ack = F(tt), F(tp), F(ack)
    start, freed, back = [], [], F(0)
    for i in range(frames):
        t = start[-1] + tt if start else F(0)
        if i >= window:
            t = max(t, freed[i - window])
        start.append(t)
        back = max(back, t + tt + tp) + ack  # acknowledgements queue behind each other
        freed.append(back + tp)
    a, b = frames // 2 // window * window, frames // window * window - window
    return (b - a) * tt / (start[b] - start[a])


def go_back_n(frames, window, lost, tt=1, tp=1):
    """Every transmission of a Go-Back-N sender as (frame, lost?). lost(k) tells whether the k-th one is lost.
    A frame out of order is dropped without an answer; the timer of the oldest frame then sends the window again."""
    tt, tp, sent, base, nxt, want, now = F(tt), F(tp), [], 0, 0, 0, F(0)
    acks, arrivals, out, order = [], [], tt * window + 2 * tp + tt, itertools.count()
    timer = None
    while base < frames:
        while acks and acks[0][0] <= now:
            _, _, n = heapq.heappop(acks)
            if n > base:
                base, timer = n, (now + out if n < nxt else None)
        nxt = max(nxt, base)
        if base >= frames:
            break
        if timer is not None and now >= timer:
            nxt, timer = base, None
        if nxt < min(base + window, frames):
            gone = lost(len(sent) + 1)
            sent.append((nxt, gone))
            now += tt
            if timer is None:
                timer = now + out
            if not gone and nxt == want:
                want += 1
                heapq.heappush(acks, (now + 2 * tp, next(order), want))
            elif not gone and nxt < want:
                heapq.heappush(acks, (now + 2 * tp, next(order), want))
            nxt += 1
            continue
        now = min([a[0] for a in acks[:1]] + ([timer] if timer is not None else []))
    return sent


def confusion(numbers, sender, receiver):
    """Is there a run where the receiver takes an old frame for a new one? The worst case is direct: the whole
    window arrives, every acknowledgement is lost, and the sender repeats frames 0 … sender-1 while the receiver
    waits for the next `receiver` frames."""
    old = {i % numbers for i in range(sender)}
    new = {(sender + i) % numbers for i in range(receiver)}
    return bool(old & new)


__all__ = [n for n in globals() if not n.startswith("_")]
