"""Chapter 4: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import math
import random

from _figs04 import FIGS
from _lib_link import *  # noqa: F403
from _tricks import finish, proves
from cnlib import key, options, pick

rnd = random.Random(3)
two_up = lambda x: math.ceil(F(x))  # noqa: E731


def option_with(qid, *parts):
    pick(qid, {o: all(p in t for p in parts) for o, t in options(qid).items()})


def option_is(qid, text):
    pick(qid, {o: t.strip() == text for o, t in options(qid).items()})


def ms(bits, bps):
    return F(bits * 1000, bps)


def eta(a, window=1):
    return min(F(1), window / (1 + 2 * F(a)))


# ───────────────────────────────────────────────────────────── 1  Stop-and-Wait
@proves("trick-length-over-cycle", "ex-slow-back", "cse-2016-1-cs-55")
def frame_over_cycle():
    """Length over cycle, against the busy share of a run; with a larger window more than one frame goes in a cycle."""
    for _ in range(50):
        tt, tp, ack = rnd.randint(1, 9), rnd.randint(1, 20), rnd.randint(0, 3)
        assert busy(1, tt, tp, ack) == F(tt) / cycle(tt, ack, tp)
    assert busy(3, 5, 10) == 3 * busy(1, 5, 10)
    assert 600 / F(3, 10) == 2000
    assert cycle(ms(4000, 40_000), ms(400, 8000), 25) == 200 and 500 / F(200, 1000) == 2500
    key("cse-2016-1-cs-55", 1000 * 1000 / cycle(ms(8000, 80_000), ms(800, 8000), 100))


@proves("trick-fraction", "ex-short-link", "cse-2025-2-cs-26")
def a_as_a_fraction():
    """k/(k+2) for a = 1/k, for many k; an ACK that takes time breaks it."""
    assert all(eta(F(1, k)) == F(k, k + 2) for k in range(1, 60))
    assert F(8) / cycle(8, 0, 1) == F(8, 10) and F(8) / cycle(8, 1, 1) == F(8, 11)
    d = FIGS["ex-short-link"]["data"]
    assert F(ms(d["bits"], 2_000_000)) / cycle(ms(d["bits"], 2_000_000), 0, d["tp"]) == F(1, 2)
    x = eta(F(100, 1500))
    assert x == F(15, 17)
    pick("cse-2025-2-cs-26", {o: abs(float(t) - 100 * x) < 0.01 for o, t in options("cse-2025-2-cs-26").items()})
    assert F(15, 16) * 100 == F(9375, 100)


@proves("ex-header", "cse-2017-1-cs-45")
def every_part():
    """Handling at both ends; the past question in bytes at one byte for each 8 microseconds."""
    d = FIGS["ex-header"]["data"]["tries"][0]
    whole = cycle(ms(d["bits"] + d["head"], d["rate"]), ms(d["ack"], d["rate"]), d["tp"], F(1, 2))
    assert whole == 12 and ms(d["bits"], d["rate"]) / whole == F(64, 100)
    c = cycle(ms(1980 * 8, 10**6), ms(20 * 8, 10**6), F(3, 4), F(1, 4))
    assert c == 18 and c * 125 == 1980 + 20 + 2 * 125 == 2250
    key("cse-2017-1-cs-45", float(100 * ms(1960 * 8, 10**6) / c))


@proves("trick-wait-in-frames", "ex-half", "ex-find-delay", "ex-eighty", "ex-longest-link", "it-2005-cs-72", "cse-2015-1-cs-53", "cse-2015-2-cs-8")
def the_wait_in_frames():
    """Smallest frames found by trying every size, not by the formula."""
    def smallest(kbps, tp, share, step=1):
        bits = step
        while F(bits, kbps) / cycle(F(bits, kbps), 0, tp) < share:
            bits += step
        return bits
    for n in range(2, 9):
        tt = F(4)
        assert tt / (tt + (n - 1) * tt) == F(1, n)
    assert smallest(8, 30, F(1, 2)) == 480 == 60 * 8
    assert ms(8000, 2_000_000) / cycle(ms(8000, 2_000_000), 0, 8) == F(1, 5)
    assert smallest(100, 5, F(4, 5)) == 4000 and smallest(100, 5, F(1, 2)) == 1000 == 125 * 8
    assert F(2) / cycle(2, 0, F(3, 2)) == F(2, 5) and 2 * 10**8 * F(15, 10000) == 300_000
    option_is("it-2005-cs-72", f"{smallest(4, 20, F(1, 2))} bits")
    key("cse-2015-1-cs-53", smallest(64, 20, F(1, 2)) // 8)
    tp = next(t for t in range(1, 99) if F(8) / cycle(8, 0, t) == F(1, 4))
    key("cse-2015-2-cs-8", tp)


@proves("trick-product", "ex-double-frame", "ex-most-harm", "ex-ten-times", "cse-2023-cs-7")
def only_the_product():
    """The order of d·R/L is the order of the efficiencies; the throughput still grows with the rate."""
    use = lambda d, R, L, v=1: eta(F(d * R, v * L))  # noqa: E731
    for _ in range(300):
        x, y = [[rnd.randint(1, 9) for _ in range(3)] for _ in "ab"]
        px, py = [F(q[0] * q[1], q[2]) for q in (x, y)]
        assert (px < py) == (use(*x) > use(*y)) and (px == py) == (use(*x) == use(*y))
    assert use(100, 1, 7) == use(10, 10, 7)
    assert use(1, 1, 1) == F(1, 3) and use(1, 1, 2) == F(1, 2)
    assert use(2, 1, 1) == use(1, 1, F(1, 2)) == use(1, 1, 1, F(1, 2)) == F(1, 5)
    slow, fast = cycle(1, 0, 5), cycle(F(1, 10), 0, 5)
    assert (slow, fast) == (11, F(101, 10)) and round(1000 / slow, 1) == F(909, 10) and round(float(1000 / fast), 1) == 99.0
    assert round(float(100 / slow), 1) == 9.1 and round(float(10 / fast), 2) == 0.99 and round(float(slow / fast), 2) == 1.09
    link = {"Longer": 2000, "Shorter": 20, "lower": 1, "higher": 100}
    got = {o: use(*[link[w] for w in t.replace(" and ", " ").split() if w in link], 1000) for o, t in options("cse-2023-cs-7").items()}
    pick("cse-2023-cs-7", {o: x == min(got.values()) for o, x in got.items()})


def tries_until(p, most=4000):
    """The mean number of tries, added up term by term."""
    return sum(n * p ** (n - 1) * (1 - p) for n in range(1, most))


@proves("trick-arrivals", "ex-both-lost", "ex-lossy-link", "it-2006-cs-68")
def average_sendings():
    """The sum of the series, and a sender that gives up."""
    for p in (0.1, 0.2, 0.25, 0.5):
        assert abs(tries_until(p) - 1 / (1 - p)) < 1e-9
        assert sum(n * p ** (n - 1) * (1 - p) for n in range(1, 3)) + 2 * p**2 < 1 / (1 - p) - 1e-3
    assert F(60) / F(3, 4) == 80 and F(90) / F(9, 10) == 100 and 90 * F(11, 10) == 99
    assert F(8, 10) * F(9, 10) == F(72, 100) and 72 / F(72, 100) == 100
    assert F(8, 10) * F(5) / cycle(5, 0, 10) * 2000 == 320
    option_is("it-2006-cs-68", str(round(100 * tries_until(0.2))))


def stop_and_wait(frames, lose_frame=(), lose_ack=(), number=True, ack_number=True, early=False):
    """A little Stop-and-Wait of its own. Returns what the receiver hands up. With `early` every first frame goes twice."""
    up, want, sends, acks, waiting = [], 0, 0, 0, []
    for i in range(frames):
        while True:
            answered = False
            for _ in range(2 if early and i == 0 else 1):
                sends += 1
                if sends not in lose_frame:
                    if not number or i % 2 == want % 2:
                        up.append(i)
                        want += 1
                    acks += 1
                    if acks not in lose_ack:
                        waiting.append(i)
            while waiting and not answered:
                a = waiting.pop(0)
                answered = not ack_number or a == i
            if answered:
                break
    return up


@proves("ex-no-number", "ex-early")
def what_numbers_are_for():
    """Without numbers a lost ACK doubles a frame, and an unnamed second ACK hides a lost one."""
    assert stop_and_wait(3, lose_ack={1}) == [0, 1, 2] and stop_and_wait(3, lose_ack={1}, number=False)[:2] == [0, 0]
    assert stop_and_wait(3, lose_frame={1, 3}, number=False) == [0, 1, 2]
    assert stop_and_wait(2, lose_frame={3}, early=True) == [0, 1]
    assert stop_and_wait(2, lose_frame={3}, early=True, ack_number=False) == [0]


# ─────────────────────────────────────────────────────────── 2  the sliding window
@proves("trick-window-over-cycle", "ex-two-out", "ex-too-wide", "cse-2003-cs-84")
def window_over_cycle():
    """W frames in a cycle, against runs; above the cycle the link's rate is the limit."""
    for _ in range(60):
        w, tt, tp, ack = rnd.randint(1, 12), rnd.randint(2, 6), rnd.randint(0, 15), rnd.randint(0, 2)
        assert busy(w, tt, tp, ack) == min(F(1), w * F(tt) / cycle(tt, ack, tp))
    assert F(8 * 1000, 20) == 400 and busy(2, 5, 10) == F(2, 5) and busy(8, 5, 10) == 1
    rate = F(5 * 1000, 1) / cycle(50, 0, 200) * 10**6
    pick("cse-2003-cs-84", {o: abs(float(t.split("\\times")[0].strip("$ ")) * 1e6 - rate) < 1e4 for o, t in options("cse-2003-cs-84").items()})


@proves("trick-share-of-cycle", "ex-sixty", "cse-2021-1-cs-49")
def window_for_a_share():
    """The first window that reaches the share, found by trying."""
    def first(tt, tp, ack, share):
        return next(w for w in range(1, 500) if min(F(1), w * F(tt) / cycle(tt, ack, tp)) >= share)
    assert first(2, 20, 0, F(6, 10)) == 13 and F(6, 10) * 42 / 2 == F(126, 10)
    assert first(2, 9, 1, F(6, 10)) == 7 and round(100 * 12 / 21, 1) == 57.1
    key("cse-2021-1-cs-49", first(2, 100, F(1, 100), F(1, 2)))


@proves("ex-idle", "cse-2009-cs-58")
def idle_time():
    """When the window is used up, and when the first ACK is back."""
    assert cycle(1, 0, 12) - 10 == 15 and cycle(1, 1, 12) - 10 == 16
    option_is("cse-2009-cs-58", f"{cycle(1, 1, 25) - 32}ms")
    assert cycle(1, 0, 25) - 32 == 19


@proves("ex-start-up", "it-2006-cs-64")
def just_started():
    """Counts the acknowledged packets one by one, and tries each option at two moments."""
    good = lambda N, i: F(sum(j + N <= i for j in range(1, i + 1)), i)  # noqa: E731
    assert good(20, 50) == F(3, 5)
    values = {"A": lambda N, i: 1 - N / i, "B": lambda N, i: i / (N + i), "C": lambda N, i: 1, "D": lambda N, i: 1 - math.exp(i / N)}
    assert "1 - N/i" in options("it-2006-cs-64")["A"] and "i/(N+i)" in options("it-2006-cs-64")["B"]
    pick("it-2006-cs-64", {o: all(abs(f(10, i) - good(10, i)) < 1e-9 for i in (20, 30)) for o, f in values.items()})


@proves("trick-round-trip", "ex-frame-units", "ex-round-up", "ex-double-rate", "cse-2006-cs-44", "cse-2026-1-cs-35")
def fill_the_pipe():
    """The smallest window of a run that never stops."""
    full = lambda tt, tp: next(w for w in range(1, 200) if busy(w, tt, tp) == 1)  # noqa: E731
    assert full(2, 3) == 4 and full(6, 10) == 5 and round(float(100 * busy(4, 6, 10)), 1) == 92.3
    assert full(1, 10) == 21 and full(F(1, 2), 10) == 41 and F(64 * 100, 800) == 8
    option_is("cse-2006-cs-44", str(F(128 * 80, 32 * 8)))
    option_is("cse-2026-1-cs-35", str(full(10, 100)))
    wrong = {options("cse-2026-1-cs-35")[o]: o for o in "CD"}
    assert wrong == {"20": "C", "11": "D"}


@proves("trick-between", "ex-one-bit", "ex-all-used", "cse-2007-cs-69")
def powers():
    """Bits by counting up powers; the options of the formula question with one set of numbers."""
    assert bits_for(100) == 7 and bits_for(32) == 5 and bits_for(33) == 6 and bits_for(2) == 1 and bits_for(21) == 5
    assert confusion(4, 4, 1) and not confusion(4, 3, 1)
    K = R = Lt = 1
    inside = {"A": F(2 * Lt * R + 2 * K, K), "B": F(2 * Lt * R, K), "C": F(2 * Lt * R + K, K), "D": F(2 * Lt * R + K, 2 * K)}
    texts = {"A": "2LtR+2K}{K}", "B": "2LtR}{K}", "C": "2LtR+K}{K}", "D": "2LtR+K}{2K}"}
    assert all(texts[o] in t for o, t in options("cse-2007-cs-69").items())
    pick("cse-2007-cs-69", {o: x == cycle(1, 0, 1) for o, x in inside.items()})


@proves("trick-count-then-double", "ex-wrap", "ex-thirty-seconds", "cse-2026-2-cs-55")
def numbers_for_a_time():
    """What is sent in the time, against the powers of two; close to a power the round estimate misleads."""
    assert bits_for(6 * 10**6) == 23 and bits_for(1_050_000_000) == 30 and 1_050_000_000 > 10**9
    assert F(2**16, 10**6) * 1000 == F(65536, 1000)
    assert 10**9 * 30 // 8 == 3_750_000_000 and bits_for(3_750_000_000) == 32 and bits_for(10**9 * 40 // 1000 // 8) == 23
    key("cse-2026-2-cs-55", max(bits_for(10**8 * 60 // 8), bits_for(10**8 * 30 // 1000 // 8)))
    assert 2**29 < 10**8 * 60 // 8


@proves("ex-on-the-way", "cse-2009-cs-57")
def on_the_link():
    """Frames whose bits are on the link at one moment, and frames without an ACK."""
    t = 200
    assert sum(t - 25 <= s < t for s in range(400)) == 25 and cycle(1, 0, 25) == 51
    option_with("cse-2009-cs-57", f"l = {bits_for(25)}")
    assert bits_for(51) == 6


@proves("trick-ack-as-frame", "ex-goes-alone", "ex-rides-at-once", "ex-sw-both")
def acks_that_ride():
    """The ACK takes the time of the frame that carries it."""
    assert cycle(1, 1, 7) == 16 and cycle(1, 0, 7) == 15
    d = FIGS["ex-goes-alone"]["data"]
    got = 5 + 10
    assert d["ready"] > got + d["patience"] and got + d["patience"] + 10 == 35
    assert FIGS["ex-rides-at-once"]["data"]["ready"] <= got and got + 5 + 10 == 30 and got + 10 == 25
    assert 1 / cycle(1, 1, 2) == F(1, 6) and 1 / cycle(1, 0, 2) == F(1, 5)


# ───────────────────────────────────────────────────────────────── 3  Go-Back-N
def rows(frames, window, lost):
    """The trick: rows of sendings, each from the lost frame on, to the end of the window that starts with the next lost one."""
    base, n, out = 1, 0, []
    while base <= frames:
        row, end, back = [], frames, None
        f = base
        while f <= end:
            n += 1
            row.append(f)
            if back is None and lost(n):
                back, end = f, min(frames, f + window - 1)
            f += 1
        out.append(row)
        base = back or frames + 1
        assert len(out) < 200, "no end"
    return out


@proves("trick-new-row", "trick-window-per-loss", "ex-near-end", "ex-every-fourth", "cse-2006-cs-46")
def rows_of_sendings():
    """The rows against a run of the protocol with random losses; and a pattern that never ends."""
    for _ in range(300):
        n, w = rnd.randint(1, 12), rnd.randint(2, 5)
        gone = {k for k in range(1, 40) if rnd.random() < 0.15}
        assert sum(rows(n, w, gone.__contains__), []) == [f + 1 for f, _ in go_back_n(n, w, gone.__contains__, 1, w)], (n, w, gone)
    assert rows(4, 2, {3}.__contains__) == [[1, 2, 3, 4], [3, 4]]
    try:
        rows(9, 4, lambda k: k % 4 == 0)
        raise SystemExit("this one should never end")
    except AssertionError as e:
        assert "no end" in str(e)
    assert len(go_back_n(20, 5, {4, 17}.__contains__, 1, 3)) == 30 and len(go_back_n(6, 4, {5}.__contains__, 5, 10)) == 8
    assert rows(6, 3, lambda k: k % 4 == 0) == [[1, 2, 3, 4, 5, 6], [4, 5, 6], [5, 6]]
    past = rows(9, 3, lambda k: k % 5 == 0)
    assert past == [[1, 2, 3, 4, 5, 6, 7], [5, 6, 7, 8, 9], [7, 8, 9], [9]]
    option_is("cse-2006-cs-46", str(sum(map(len, past))))


@proves("ex-cumulative")
def cumulative():
    """A later ACK names everything before it."""
    acks = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5}
    del acks[2]
    assert max(acks[k] for k in acks if k <= 3) == 3


@proves("trick-hops", "ex-full-rate", "ex-frame-for-half", "it-2004-it-83", "it-2008-it-64")
def satellites():
    """Four heights for the round trip; the frame for a share put back into the cycle."""
    assert F(30_000 * 1000, 3 * 10**8) == F(1, 10) and busy(7, 5, 10) == 1
    tt = F(520) * F(1, 2) / (7 - F(1, 2))
    assert tt == 40 and 7 * tt / cycle(tt, 0, 260) == F(1, 2)
    rate = 20 * busy(10, 40, 400)
    pick("it-2004-it-83", {o: abs(int(t.split()[0]) - rate) == min(abs(int(x.split()[0]) - rate) for x in options("it-2004-it-83").values()) for o, t in options("it-2004-it-83").items()})
    assert round(float(rate), 2) == 9.52
    tp = F(2 * 36_504_000, 3 * 10**8) * 1000
    good = {o: 127 * F(int(t.split()[0]) * 8, 1000) / cycle(F(int(t.split()[0]) * 8, 1000), 0, tp) for o, t in options("it-2008-it-64").items()}
    pick("it-2008-it-64", {o: abs(x - F(1, 4)) < F(1, 1000) for o, x in good.items()})
    once = 127 * F(480, 1000) / cycle(F(480, 1000), 0, tp / 2)
    assert abs(once - F(1, 4)) < F(1, 1000)


@proves("ex-loss-cost", "ex-one-in-ten")
def cost_of_a_loss():
    """The rate of a full window with random losses, from long runs of the protocol; one loss costs 1 + 2a frame times."""
    formula = lambda a, p: (1 - p) / (1 + 2 * a * p)  # noqa: E731
    for a, p in ((2, 0.1), (1, 0.2)):
        w, n, sent = 1 + 2 * a, 1000, 0
        for _ in range(8):
            gone = {k for k in range(1, 9000) if rnd.random() < p}
            sent += len(go_back_n(n, w, gone.__contains__, 1, a))  # the sender never stops: a sending is a frame time
        assert abs(8 * n / sent - formula(a, p)) < 0.02
    assert len(go_back_n(30, 5, {3}.__contains__, 5, 10)) - 30 == 5
    assert round(100 * formula(2, 0.1), 1) == 64.3 and round(100 * formula(20, 0.1), 6) == 18


@proves("trick-one-more", "ex-three-safe", "ex-from-field", "ex-sixty-four", "cse-2015-3-cs-28")
def one_number_free():
    """The largest safe window by trying all of them, and the design from the link to the bits."""
    for k in range(1, 7):
        assert max(w for w in range(1, 2**k + 1) if not confusion(2**k, w, 1)) == 2**k - 1
    bits = lambda w: next(k for k in range(12) if w <= 2**k and not confusion(2**k, w, 1))  # noqa: E731
    assert bits(two_up(30.4)) == 5 and bits(3) == 2 and eta(10, 7) == F(1, 3)
    assert two_up(cycle(1, 0, F(63, 2))) == 64 and bits(64) == 7
    w = two_up(cycle(F(10**7, 5 * 10**8), 0, 2) / F(1, 50))
    assert w == 201
    key("cse-2015-3-cs-28", bits(w))
    assert bits_for(2 * w) == 9


# ────────────────────────────────────────────────────────── 4  Selective Repeat
@proves("trick-add-windows", "ex-three-bits", "ex-unequal", "ex-old-for-new", "it-2004-it-81", "cse-2005-cs-25")
def windows_side_by_side():
    """The least number of numbers for every pair of windows, by trying."""
    least = lambda s, r: next(n for n in range(max(s, r), 99) if not confusion(n, s, r))  # noqa: E731
    assert all(least(s, r) == s + r for s in range(1, 10) for r in range(1, s + 1))
    assert bits_for(least(6, 3)) == 4 and least(4, 4) == 8 and max(s for s in range(1, 9) if not confusion(8, s, 3)) == 5
    assert confusion(4, 3, 3) and not confusion(4, 2, 2) and [i % 4 for i in range(3, 6)] == [3, 0, 1]
    f = {"min (M,N)": min, "max (M,N)": max, "M + N": lambda m, n: m + n, "MN": lambda m, n: m * n}
    texts = {o: t.replace("$", "").strip() for o, t in options("it-2004-it-81").items()}
    pick("it-2004-it-81", {o: f[t](1, 1) == 2 and f[t](1, 3) == least(3, 1) for o, t in texts.items()})
    g = {"$2^n$": lambda n: 2**n, "$2^{n-1}$": lambda n: 2 ** (n - 1), "$2^n - 1$": lambda n: 2**n - 1, "$2^{n-2}$": lambda n: F(2**n, 4)}
    largest = lambda n: max(w for w in range(1, 2**n + 1) if not confusion(2**n, w, w))  # noqa: E731
    pick("cse-2005-cs-25", {o: all(g[t.strip()](n) == largest(n) for n in (1, 2, 3, 4)) for o, t in options("cse-2005-cs-25").items()})


@proves("trick-bits-plus-one", "ex-from-use", "ex-kilobyte", "ex-back-from-bits", "cse-2014-1-cs-28", "cse-2016-2-cs-55")
def from_use_to_bits():
    """Bits of the window plus one is always bits of twice the window."""
    assert all(bits_for(2 * w) == bits_for(w) + 1 for w in range(1, 3000)) and bits_for(41 + 1) == 6
    def design(bits, bps, tp, share):
        tt = ms(bits, bps)
        w = next(w for w in range(1, 999) if min(F(1), w * tt / cycle(tt, 0, tp)) >= share)
        return w, bits_for(2 * w)
    assert design(1000, 10**6, 20, F(1, 2)) == (21, 6) and design(8192, 256_000, 80, 1) == (6, 4)
    assert (eta(12, 8), eta(12, 15)) == (F(32, 100), F(60, 100))
    w, k = design(8192, 1_500_000, 50, F(6, 10))
    assert w == 12
    key("cse-2014-1-cs-28", k)
    w, k = design(8192, 128_000, 150, 1)
    assert w == 6 and bits_for(w + 1) == 3
    key("cse-2016-2-cs-55", k)


@proves("trick-same-speed", "ex-no-loss", "ex-buffer", "ex-same-loss")
def same_losses():
    """Without losses both send the same frames at the same times; after a loss a window or one frame goes again."""
    def last_ack(frames, window, tt=5, tp=10):
        ends = []
        for i in range(frames):
            ends.append(max(ends[-1] if ends else 0, ends[i - window] + 2 * tp if i >= window else 0) + tt)
        return ends[-1] + 2 * tp
    assert last_ack(6, 1) == 150 and last_ack(6, 4) == 55
    assert [f for f, _ in go_back_n(12, 4, lambda k: False, 5, 10)] == list(range(12)) and eta(2, 5) == 1
    assert eta(12, 2**4 - 1) != eta(12, 2**3)
    window, stored = 4, [f for f in range(4) if f != 0]
    assert len(stored) == window - 1
    assert len(go_back_n(40, 7, {9}.__contains__, 1, 3)) - 40 == 7


finish("04-flow-control")
