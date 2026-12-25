"""Lesson tcp-flow-control: windows by counting bytes, a buffer filled and emptied step by step, one window per round trip, and small writes played on a clock."""
from fractions import Fraction as F

from _practice import answer, choices
from _tricks import proves
from cnlib import options, pick

K = 1024


def usable(acked, sent, cwnd, rwnd):
    """Counts the bytes after `sent` that both windows allow."""
    return sum(1 for b in range(sent, sent + 20000) if b < acked + cwnd and b < acked + rwnd)


@proves("trick-flight", "it-2005-cs-73", "ex-usable-rwnd", "ex-usable-ack", "ex-usable-shrunk")
def bytes_that_may_leave():
    """Counted one by one, against min(cwnd, rwnd) minus the flight."""
    for flight in range(0, 9000, 1500):
        for cwnd in (1000, 4096, 8192):
            for rwnd in (0, 3000, 6144):
                assert usable(5000, 5000 + flight, cwnd, rwnd) == max(0, min(cwnd, rwnd) - flight)
    n = usable(8192, 10240, 4 * K, 6 * K)
    pick("it-2005-cs-73", {k: int(t.split()[0]) == n for k, t in options("it-2005-cs-73").items()})
    assert usable(17408, 20480, 8 * K, 5 * K) == 2048 and 17408 + 5120 == 22528  # ex-usable
    assert usable(4096, 6144, 8 * K, 3 * K) == usable(4096, 6144, 16 * K, 3 * K) == 1024
    assert usable(0, 4000, 10 ** 5, 4000) == 0 and usable(1000, 4000, 10 ** 5, 3000) == 0
    assert usable(2048, 7168, 4 * K, 8 * K) == 0
    assert usable(2048 + 1024, 7168, 4 * K, 8 * K) == 0 and usable(2048 + 1025, 7168, 4 * K, 8 * K) == 1


def rounds(size, burst, read, wake, n):
    """Per round: (data that came, window after it)."""
    level, window, out = 0, size, []
    for i in range(1, n + 1):
        got = min(burst, window)
        level += got
        if i >= wake:
            level -= min(read, level)
        window = size - level
        out.append((got, window))
    return out


def fill_time(bits, into, out, step=F(1, 10 ** 6)):
    """Seconds until the tank is full, in steps of a microsecond."""
    level, t = F(0), F(0)
    while level < bits:
        level += (into - out) * step
        t += step
    return t


@proves("trick-tank", "ex-reader-stop", "ex-reader-wake", "ex-reader-speed")
def a_tank():
    """The level by small steps gives room / (in - out)."""
    assert 4096 - (5000 - 3000) == 2096  # ex-rwnd
    stop = rounds(4000, 2000, 0, 1, 6)
    assert sum(g for g, _ in stop) == 4000 and stop[1][1] == 0
    wake = rounds(4000, 2000, 2000, 4, 6)
    assert [g for g, _ in wake] == [2000, 2000, 0, 0, 2000, 2000] and wake[3][1] == 2000
    t = fill_time(64 * K * 8, 10 * 10 ** 6, 2 * 10 ** 6)
    assert round(float(t) * 1000, 1) == 65.5
    assert F(1000000, 8 * 10 ** 6) * 1000 == 125


def through(rate, window, rtt_ms):
    """Bits per second, from the bytes of 1000 round trips: a window per round trip, or as much as the link carries."""
    per = min(F(window * 8), F(rate * rtt_ms, 1000))
    return per * 1000 / rtt_ms


def shift(rate, rtt_ms):
    return next(s for s in range(15) if 65535 * 2 ** s * 8 >= F(rate * rtt_ms, 1000))


@proves("trick-half-second", "cse-2015-2-cs-34", "ex-pipe-near", "ex-pipe-sat", "ex-scale-dc", "ex-scale-limit")
def one_window_per_round_trip():
    """The link idles exactly when 8W / R is shorter than the RTT."""
    assert 65535 * 8 == 524280
    limit = F(65535 * 8, 1048560) * 1000
    assert through(1048560, 65535, 500) == 1048560 > through(1048560, 65535, 501)
    pick("cse-2015-2-cs-34", {k: t.startswith(f"{limit} ") and "{14}" in t for k, t in options("cse-2015-2-cs-34").items()})
    assert round(65535 / 1048560 * 1000) in (62, 63)  # the trap: bytes divided by bits per second
    assert round(float(through(10 ** 9, 65535, 40)) / 1e6, 1) == 13.1 and shift(10 ** 9, 40) == 7  # ex-scale
    assert (65535 * 2 ** 6, 65535 * 2 ** 7) == (4194240, 8388480) and 10 ** 9 * 40 // 8000 == 5000000
    assert through(10 ** 7, 65535, 40) == 10 ** 7 and round(65535 * 8 / 1e4, 1) == 52.4
    assert through(2 * 10 ** 6, 16000, 500) == 256000 and F(256, 2000) == F(128, 1000)
    assert shift(10 ** 8, 40) == 3 and (65535 * 4, 65535 * 8) == (262140, 524280)
    assert 65535 * 2 ** 14 == 1073725440 and round(65535 * 2 ** 14 * 8 / 0.1 / 1e9, 1) == 85.9


def nagle(writes, mss, rtt):
    """Looks at every millisecond: send a full segment, or anything when all is acknowledged."""
    out, wait, clear = [], 0, 0
    todo = dict(writes)
    t = 0
    while todo or wait:
        wait += todo.pop(t, 0)
        while wait >= mss or (wait and t >= clear):
            n = min(wait, mss)
            out.append((t, n))
            wait -= n
            clear = t + rtt
        t += 1
    return out


@proves("trick-who-waits", "ex-silly-clark", "ex-tiny-mix", "ex-tiny-delay")
def small_pieces():
    """Nagle's rule on a clock of milliseconds; Clark's rule read by read."""
    keys = nagle([(20 * i, 1) for i in range(10)], 1000, 100)
    assert keys == [(0, 1), (100, 5), (200, 4)] and 10 + 3 * 40 == 130 and 10 * 41 == 410  # ex-tiny
    # at 100 ms the key pressed at that moment is there too: 20, 40, 60, 80, 100
    assert nagle([(0, 100), (10, 300), (20, 900), (30, 200)], 1000, 100) == [(0, 100), (20, 1000), (120, 400)]
    free, reads = 0, 0
    while free < min(1000, 4000 / 2):
        free += 500
        reads += 1
    assert (reads, free) == (2, 1000)
    assert 25 + 200 + 25 == 250


answer("nx-cn-10-06-q01", usable(15000, 18000, 10000, 6000))
answer("nx-cn-10-06-q02", F(100000 * 8, 8 * 10 ** 6) * 1000)
answer("nx-cn-10-06-q03", through(10 ** 8, 50000, 50) / 10 ** 6)
answer("nx-cn-10-06-q04", shift(4 * 10 ** 8, 80))
answer("nx-cn-10-06-q05", choices(A=False, B=True, C=False, D=False)[0])
answer("nx-cn-10-06-q06", len(nagle([(10 * i, 1) for i in range(30)], 1000, 95)))
